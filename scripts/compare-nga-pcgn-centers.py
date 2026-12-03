#!/usr/bin/env python3
"""Download NGA GNS Russia and compare it with a curated PCGN 83-centre table.

This is review-only: it writes outputs under the selected review directory and
never edits the canonical administrative-centers register.
"""
from __future__ import annotations
import argparse, csv, hashlib, html, json, math, re, sys, urllib.request, zipfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin
from html.parser import HTMLParser

INDEX_URL = "https://geonames.nga.mil/geonames/GNSData/"
EXPECTED_PCgn_ROWS = 83
POPULATED_DESIGNATIONS = {"PPL", "PPLC", "PPLA", "PPLA2", "PPLA3", "PPLA4", "PPLA5", "PPLG", "PPLX"}

class TableRows(HTMLParser):
    def __init__(self):
        super().__init__(); self.rows=[]; self.row=None; self.cell=None
    def handle_starttag(self, tag, attrs):
        if tag == "tr": self.row=[]
        elif tag in ("td","th") and self.row is not None: self.cell={"text":"","links":[]}
        elif tag == "a" and self.cell is not None:
            href=dict(attrs).get("href")
            if href: self.cell["links"].append(href)
    def handle_data(self, data):
        if self.cell is not None: self.cell["text"] += data
    def handle_endtag(self, tag):
        if tag in ("td","th") and self.cell is not None:
            self.row.append(self.cell); self.cell=None
        elif tag == "tr" and self.row is not None:
            self.rows.append(self.row); self.row=None

def fetch_bytes(url):
    req=urllib.request.Request(url, headers={"User-Agent":"RusTuristo-Research/1.0"})
    with urllib.request.urlopen(req, timeout=90) as response:
        return response.read(), response.headers

def discover_russia_zip(index_html):
    parser=TableRows(); parser.feed(index_html)
    for row in parser.rows:
        texts=[re.sub(r"\s+"," ",html.unescape(c["text"])).strip() for c in row]
        if texts and texts[0].casefold() == "russia":
            links=[urljoin(INDEX_URL,h) for c in row for h in c["links"]]
            if not links: raise ValueError("Russia row found on NGA index but ZIP link is missing")
            date=next((t for t in texts if re.fullmatch(r"\d{4}-\d{2}-\d{2}",t)), "")
            return links[0], date
    raise ValueError("Could not locate the Russia row in the official NGA GNS download index")

def norm(s):
    s=html.unescape(str(s or "")).casefold().replace("ё","е").replace("ë","e").replace("’","").replace("'","").replace("”","")
    s=re.sub(r"[^0-9a-zа-я]+"," ",s)
    return " ".join(s.split())

def first(row, *keys):
    for key in keys:
        value=row.get(key)
        if value not in (None,""): return str(value).strip()
    return ""

def haversine_m(lat1,lon1,lat2,lon2):
    radius=6371008.8
    p1,p2=math.radians(lat1),math.radians(lat2)
    dp=math.radians(lat2-lat1); dl=math.radians(lon2-lon1)
    a=math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 2*radius*math.asin(math.sqrt(a))

def read_pcgn(path):
    with Path(path).open(encoding="utf-8-sig",newline="") as f:
        rows=list(csv.DictReader(f,delimiter=";"))
    required={"region_slug","region_name","settlement_name","gns_adm1_code","latitude","longitude"}
    if not rows or not required.issubset(rows[0]):
        raise ValueError("PCGN CSV must contain: "+", ".join(sorted(required)))
    if len(rows)!=EXPECTED_PCgn_ROWS:
        raise ValueError(f"Expected exactly {EXPECTED_PCgn_ROWS} PCGN rows; found {len(rows)}")
    seen=set(); adm1_codes=set()
    for r in rows:
        key=r["region_slug"]
        if not key or key in seen: raise ValueError(f"Missing or duplicate region_slug: {key}")
        seen.add(key)
        adm1=r["gns_adm1_code"].strip().upper()
        if not adm1:
            raise ValueError(f"Missing explicit NGA ADM1 crosswalk for {key}")
        if adm1 in adm1_codes:
            raise ValueError(f"Duplicate NGA ADM1 crosswalk code {adm1}; each PCGN ADM1 must be distinct")
        adm1_codes.add(adm1)
        if not r.get("name_aliases","").strip():
            raise ValueError(f"Missing GNS romanized name alias for {key}")
        try: lat,lon=float(r["latitude"]),float(r["longitude"])
        except ValueError: raise ValueError(f"Missing/non-numeric PCGN coordinates for {key}")
        if not (-90<=lat<=90 and -180<=lon<=180): raise ValueError(f"Invalid PCGN coordinates for {key}")
    return rows

def load_gns_rows(zip_path):
    with zipfile.ZipFile(zip_path) as zf:
        names=[n for n in zf.namelist() if n.lower().endswith((".txt",".tsv")) and "generic" not in n.lower() and "disclaimer" not in n.lower()]
        if not names: raise ValueError("No tabular GNS data file found in Russia ZIP")
        preferred=next((n for n in names if Path(n).name.casefold() in {"russia.txt","rus.txt"}),names[0])
        with zf.open(preferred) as raw:
            import io
            text=io.TextIOWrapper(raw,encoding="utf-8-sig",newline="")
            reader=csv.DictReader(text,delimiter="\t")
            if not reader.fieldnames: raise ValueError("GNS data file has no header row")
            required={"ufi","lat_dd","long_dd","adm1","full_name","desig_cd","fc"}
            missing=required-set(reader.fieldnames)
            if missing: raise ValueError("GNS schema mismatch; missing required fields: "+", ".join(sorted(missing)))
            return list(reader), preferred, reader.fieldnames

def compare(pcgn_rows, gns_rows):
    index={}
    for g in gns_rows:
        name=first(g,"full_name","name","name_full")
        adm1=first(g,"adm1","adm1_code")
        lat=first(g,"lat_dd","latitude","lat")
        lon=first(g,"long_dd","longitude","lon")
        if not name or not adm1 or not lat or not lon: continue
        try: lat,lon=float(lat),float(lon)
        except ValueError: continue
        if not (-90<=lat<=90 and -180<=lon<=180): continue
        dsg=first(g,"desig_cd","dsg","designation_code").upper()
        if first(g,"fc","feature_class").upper() not in ("","P"): continue
        if dsg and dsg not in POPULATED_DESIGNATIONS: continue
        for adm1_code in (x.strip().upper() for x in adm1.split(",") if x.strip()):
            key=(norm(name),adm1_code)
            index.setdefault(key,[]).append((g,lat,lon,name,dsg))
    output=[]; ambiguous=[]; missing=[]
    for p in pcgn_rows:
        names=[p["settlement_name"]]+[x.strip() for x in p.get("name_aliases","").split("|") if x.strip()]
        candidates=[]
        for name in names:
            candidates.extend(index.get((norm(name),p["gns_adm1_code"].strip().upper()),[]))
        unique={first(x[0],"ufi","feature_id"):x for x in candidates}
        candidates=list(unique.values())
        base={"region_slug":p["region_slug"],"region_name":p["region_name"],"settlement_name":p["settlement_name"],
              "gns_adm1_code":p["gns_adm1_code"],"pcgn_latitude":p["latitude"],"pcgn_longitude":p["longitude"]}
        if len(candidates)==1:
            g,lat,lon,matched,dsg=candidates[0]
            distance=haversine_m(float(p["latitude"]),float(p["longitude"]),lat,lon)
            quality="unique_name_and_adm1_match"
            note=f"Exact normalized name+ADM1; matched GNS name={matched}; designation={dsg or 'not supplied'}; UFI={first(g,'ufi','feature_id')}."
            result={**base,"nga_latitude":f"{lat:.6f}","nga_longitude":f"{lon:.6f}","distance_m":f"{distance:.1f}",
                    "match_quality":quality,"match_count":1,"nga_ufi":first(g,"ufi","feature_id"),
                    "nga_designation":dsg,"notes":note}
        elif len(candidates)>1:
            result={**base,"nga_latitude":"","nga_longitude":"","distance_m":"","match_quality":"ambiguous",
                    "match_count":len(candidates),"nga_ufi":"","nga_designation":"",
                    "notes":f"{len(candidates)} GNS features share normalized name and ADM1; manual resolution required."}
            ambiguous.append(result)
        else:
            result={**base,"nga_latitude":"","nga_longitude":"","distance_m":"","match_quality":"not_found",
                    "match_count":0,"nga_ufi":"","nga_designation":"",
                    "notes":"No populated-place feature matched both normalized name and explicit ADM1 code."}
            missing.append(result)
        output.append(result)
    return output,ambiguous,missing

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--pcgn-csv",required=True)
    ap.add_argument("--out-dir",default="data/catalog/review/nga-pcgn")
    ap.add_argument("--zip",dest="zip_path",help="Use an already downloaded NGA ZIP instead of downloading")
    args=ap.parse_args()
    out=Path(args.out_dir); out.mkdir(parents=True,exist_ok=True)
    pcgn=read_pcgn(args.pcgn_csv)
    if args.zip_path:
        zip_path=Path(args.zip_path); zip_bytes=zip_path.read_bytes()
        source_url="local-input"; source_date=""
    else:
        index_bytes,_=fetch_bytes(INDEX_URL)
        source_url,source_date=discover_russia_zip(index_bytes.decode("utf-8",errors="replace"))
        zip_bytes,_=fetch_bytes(source_url)
        zip_path=out/"nga-russia.zip"; zip_path.write_bytes(zip_bytes)
    digest=hashlib.sha256(zip_bytes).hexdigest()
    gns,member,columns=load_gns_rows(zip_path)
    available_adm1={code.strip().upper() for row in gns
                    for code in first(row,"adm1","adm1_code").split(",") if code.strip()}
    required_adm1={row["gns_adm1_code"].strip().upper() for row in pcgn}
    absent_adm1=sorted(required_adm1-available_adm1)
    if absent_adm1:
        raise ValueError("PCGN ADM1 crosswalk codes absent from the downloaded Russia dataset: "+", ".join(absent_adm1))
    results,ambiguous,missing=compare(pcgn,gns)
    fields=list(results[0].keys())
    for filename,rows in (("pcgn-nga-coordinate-comparison.csv",results),("ambiguous-matches.csv",ambiguous),("missing-matches.csv",missing)):
        with (out/filename).open("w",encoding="utf-8-sig",newline="") as f:
            writer=csv.DictWriter(f,fieldnames=fields,delimiter=";",extrasaction="ignore"); writer.writeheader(); writer.writerows(rows)
    manifest={"generated_at_utc":datetime.now(timezone.utc).isoformat(),"nga_index_url":INDEX_URL,
      "nga_zip_url":source_url,"nga_dataset_change_date":source_date,"nga_zip_sha256":digest,
      "nga_zip_bytes":len(zip_bytes),"gns_member":member,"gns_columns":columns,
      "gns_rows_read":len(gns),"gns_adm1_codes_validated":sorted(required_adm1),
      "pcgn_source_file":str(args.pcgn_csv),"pcgn_rows":len(pcgn),
      "comparison_rows":len(results),"unique_matches":sum(r["match_quality"]=="unique_name_and_adm1_match" for r in results),
      "ambiguous_matches":len(ambiguous),"missing_matches":len(missing),
      "safety":"Review-only output. Canonical administrative-centers-verification.csv is never read or modified."}
    (out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(manifest,ensure_ascii=False,indent=2))
    return 0 if len(results)==EXPECTED_PCgn_ROWS else 2

if __name__=="__main__":
    try: raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}",file=sys.stderr); raise
