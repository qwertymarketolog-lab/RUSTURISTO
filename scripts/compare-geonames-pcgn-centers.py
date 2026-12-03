#!/usr/bin/env python3
"""Review-only comparison of PCGN centres with the official GeoNames Russia extract."""
from __future__ import annotations
import argparse, csv, hashlib, io, json, math, re, shutil, sys, urllib.request, zipfile
from datetime import datetime, timezone
from pathlib import Path

BASE="https://download.geonames.org/export/dump/"
RU_URL=BASE+"RU.zip"
ADMIN1_URL=BASE+"admin1CodesASCII.txt"
EXPECTED=83
POPULATED={"PPL","PPLC","PPLA","PPLA2","PPLA3","PPLA4","PPLA5","PPLG","PPLX"}

def norm(value):
    value=str(value or "").casefold().replace("ё","е").replace("ë","e")
    value=value.replace("’","").replace("'","").replace("ʻ","")
    return " ".join(re.sub(r"[^0-9a-zа-я]+"," ",value).split())

def fetch(url):
    req=urllib.request.Request(url,headers={"User-Agent":"RusTuristo-GeoNames-Review/1.0"})
    with urllib.request.urlopen(req,timeout=120) as response:
        data=response.read()
        return data,{"url":url,"last_modified":response.headers.get("Last-Modified"),"etag":response.headers.get("ETag")}

def read_pcgn(path):
    with Path(path).open(encoding="utf-8-sig",newline="") as f:
        rows=list(csv.DictReader(f,delimiter=";"))
    required={"region_slug","region_name","settlement_name","latitude","longitude","name_aliases"}
    if len(rows)!=EXPECTED or not required.issubset(rows[0] if rows else {}):
        raise ValueError(f"PCGN input must have exactly {EXPECTED} rows and fields {sorted(required)}")
    seen=set()
    for r in rows:
        slug=r["region_slug"]
        if not slug or slug in seen: raise ValueError(f"Missing/duplicate PCGN region slug: {slug}")
        seen.add(slug)
        if not r["name_aliases"].strip(): raise ValueError(f"Missing aliases: {slug}")
        lat,lon=float(r["latitude"]),float(r["longitude"])
        if not (-90<=lat<=90 and -180<=lon<=180): raise ValueError(f"Invalid coordinates: {slug}")
    return rows

def read_crosswalk(path):
    with Path(path).open(encoding="utf-8-sig",newline="") as f:
        rows=list(csv.DictReader(f,delimiter=";"))
    required={"region_slug","geonames_admin1_code","geonames_admin1_name","region_admin1_code","region_admin1_name","seat_admin1_relationship"}
    if len(rows)!=EXPECTED or not required.issubset(rows[0] if rows else {}):
        raise ValueError("GeoNames crosswalk must contain exactly 83 rows and required fields")
    result={}; region_codes=set()
    for r in rows:
        slug=r["region_slug"]; code=r["geonames_admin1_code"].strip()
        if not slug or slug in result: raise ValueError(f"Missing/duplicate crosswalk region: {slug}")
        region_code=r["region_admin1_code"].strip()
        if not code.startswith("RU.") or not region_code.startswith("RU.") or region_code in region_codes:
            raise ValueError(f"Invalid/duplicate GeoNames region ADM1 code: {region_code}")
        if r["seat_admin1_relationship"] not in {"same_administrative_division","administrative_seat_in_separate_federal_city"}:
            raise ValueError(f"Invalid seat relationship for {slug}")
        result[slug]=r; region_codes.add(region_code)
    return result

def parse_admin1(data):
    result={}
    for line in data.decode("utf-8-sig").splitlines():
        if not line or line.startswith("#"): continue
        c=line.split("\t")
        if len(c)>=4: result[c[0]]={"name":c[1],"asciiname":c[2],"geonameid":c[3]}
    return result

def parse_ru_zip(data):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        members=[n for n in z.namelist() if n.lower().endswith(".txt")]
        member=next((n for n in members if Path(n).name.casefold()=="ru.txt"),members[0] if members else None)
        if not member: raise ValueError("RU.zip contains no TXT country extract")
        rows=[]
        with z.open(member) as raw:
            for line in io.TextIOWrapper(raw,encoding="utf-8",newline=""):
                c=line.rstrip("\r\n").split("\t")
                if len(c)<19: continue
                rows.append(dict(geonameid=c[0],name=c[1],asciiname=c[2],alternatenames=c[3],
                    latitude=c[4],longitude=c[5],feature_class=c[6],feature_code=c[7],
                    country_code=c[8],admin1_code=c[10],admin2_code=c[11],modification_date=c[18]))
        return rows,member

def distance_m(a,b,c,d):
    radius=6371008.8; p1,p2=math.radians(a),math.radians(c)
    dp=math.radians(c-a); dl=math.radians(d-b)
    h=math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 2*radius*math.asin(math.sqrt(h))

def compare(pcgn,crosswalk,records):
    index={}
    for g in records:
        if g["country_code"]!="RU" or g["feature_class"]!="P" or g["feature_code"] not in POPULATED: continue
        try: lat,lon=float(g["latitude"]),float(g["longitude"])
        except ValueError: continue
        if not (-90<=lat<=90 and -180<=lon<=180): continue
        names={norm(g["name"]),norm(g["asciiname"])}
        names.update(norm(x) for x in g["alternatenames"].split(",") if x)
        for name in names-{""}: index.setdefault((g["admin1_code"],name),[]).append((g,lat,lon))
    out=[]; ambiguous=[]; missing=[]
    for p in pcgn:
        cw=crosswalk[p["region_slug"]]; code=cw["geonames_admin1_code"]
        names={norm(p["settlement_name"])}|{norm(x) for x in p["name_aliases"].split("|") if x}
        candidates={}
        for name in names:
            for item in index.get((code.split(".",1)[1],name),[]): candidates[item[0]["geonameid"]]=item
        base=dict(region_slug=p["region_slug"],region_name=p["region_name"],settlement_name=p["settlement_name"],
            geonames_admin1_code=code,geonames_admin1_name=cw["geonames_admin1_name"],
            region_admin1_code=cw["region_admin1_code"],region_admin1_name=cw["region_admin1_name"],
            seat_admin1_relationship=cw["seat_admin1_relationship"],pcgn_latitude=p["latitude"],pcgn_longitude=p["longitude"])
        found=sorted(candidates.values(), key=lambda item: (
            distance_m(float(p["latitude"]), float(p["longitude"]), item[1], item[2]),
            item[0]["geonameid"]))
        candidate_details={
            "candidate_geonameids":"|".join(item[0]["geonameid"] for item in found),
            "candidate_names":"|".join(item[0]["name"].replace("|","/") for item in found),
            "candidate_coordinates":"|".join(f"{item[1]:.6f},{item[2]:.6f}" for item in found),
            "candidate_distances_m":"|".join(f"{distance_m(float(p['latitude']), float(p['longitude']), item[1], item[2]):.1f}" for item in found),
            "candidate_feature_codes":"|".join(item[0]["feature_code"] for item in found),
            "candidate_admin1_codes":"|".join("RU."+item[0]["admin1_code"] for item in found),
        }
        if len(found)==1:
            g,lat,lon=found[0]
            row={**base,"geonames_latitude":f"{lat:.6f}","geonames_longitude":f"{lon:.6f}",
                "distance_m":f"{distance_m(float(p['latitude']),float(p['longitude']),lat,lon):.1f}",
                "match_status":"unique_name_and_admin1","match_count":1,"geonameid":g["geonameid"],
                "feature_code":g["feature_code"],"record_modified":g["modification_date"],
                **candidate_details,
                "notes":"Unique normalized settlement name/alias within explicit GeoNames ADM1."}
        elif len(found)>1:
            row={**base,"geonames_latitude":"","geonames_longitude":"","distance_m":"","match_status":"ambiguous",
                "match_count":len(found),"geonameid":"","feature_code":"","record_modified":"",
                **candidate_details,
                "notes":"Candidate details are ordered by distance to PCGN point; nearest is not automatically accepted."}
            ambiguous.append(row)
        else:
            row={**base,"geonames_latitude":"","geonames_longitude":"","distance_m":"","match_status":"not_found",
                "match_count":0,"geonameid":"","feature_code":"","record_modified":"",
                **candidate_details,
                "notes":"No populated-place match in explicit GeoNames ADM1."}
            missing.append(row)
        out.append(row)
    return out,ambiguous,missing

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--pcgn-csv",required=True)
    ap.add_argument("--crosswalk-csv",default="data/catalog/review/geonames-admin1-crosswalk-83.csv")
    ap.add_argument("--out-dir",default="data/catalog/review/geonames-pcgn")
    ap.add_argument("--ru-zip"); ap.add_argument("--admin1-file")
    args=ap.parse_args(); out=Path(args.out_dir); out.mkdir(parents=True,exist_ok=True)
    pcgn=read_pcgn(args.pcgn_csv); cw=read_crosswalk(args.crosswalk_csv)
    if {r["region_slug"] for r in pcgn}!=set(cw): raise ValueError("PCGN and GeoNames crosswalk region slugs differ")
    if args.ru_zip:
        ru_path=Path(args.ru_zip); ru=ru_path.read_bytes(); shutil.copyfile(ru_path,out/"RU.zip")
        ru_meta={"url":"local-input","last_modified":None,"original_path":str(ru_path)}
    else:
        ru,ru_meta=fetch(RU_URL); (out/"RU.zip").write_bytes(ru)
    if args.admin1_file:
        admin_path=Path(args.admin1_file); admin=admin_path.read_bytes(); shutil.copyfile(admin_path,out/"admin1CodesASCII.txt")
        admin_meta={"url":"local-input","last_modified":None,"original_path":str(admin_path)}
    else:
        admin,admin_meta=fetch(ADMIN1_URL); (out/"admin1CodesASCII.txt").write_bytes(admin)
    admin_rows=parse_admin1(admin)
    for slug,r in cw.items():
        for field_code,field_name in (("geonames_admin1_code","geonames_admin1_name"),("region_admin1_code","region_admin1_name")):
            actual=admin_rows.get(r[field_code])
            if not actual: raise ValueError(f"Crosswalk code absent from official admin1CodesASCII.txt: {slug}/{r[field_code]}")
            if norm(actual["name"])!=norm(r[field_name]):
                raise ValueError(f"Crosswalk label mismatch for {slug}/{field_code}: source says {actual['name']!r}")
    records,member=parse_ru_zip(ru)
    present={"RU."+r["admin1_code"] for r in records if r["country_code"]=="RU" and r["admin1_code"]}
    required_codes={r[field] for r in cw.values() for field in ("geonames_admin1_code","region_admin1_code")}
    absent=sorted(required_codes-present)
    if absent: raise ValueError("Crosswalk codes absent from RU.zip: "+", ".join(absent))
    results,amb,miss=compare(pcgn,cw,records); fields=list(results[0])
    for name,rows in (("pcgn-geonames-coordinate-comparison.csv",results),("ambiguous-matches.csv",amb),("missing-matches.csv",miss)):
        with (out/name).open("w",encoding="utf-8-sig",newline="") as f:
            w=csv.DictWriter(f,fieldnames=fields,delimiter=";",extrasaction="ignore"); w.writeheader(); w.writerows(rows)
    manifest={"generated_at_utc":datetime.now(timezone.utc).isoformat(),"source":"official GeoNames Russia extract",
        "ru_zip":{**ru_meta,"sha256":hashlib.sha256(ru).hexdigest(),"bytes":len(ru)},
        "admin1_reference":{**admin_meta,"sha256":hashlib.sha256(admin).hexdigest(),"bytes":len(admin)},
        "ru_zip_url":RU_URL,"admin1_reference_url":ADMIN1_URL,"ru_zip_member":member,
        "admin1_reference_rows":len(admin_rows),"ru_zip_records":len(records),"crosswalk_rows":len(cw),
        "crosswalk_region_codes_validated":len(cw),"crosswalk_seat_codes_validated":len(cw),"external_seat_relationships":sum(r["seat_admin1_relationship"]=="administrative_seat_in_separate_federal_city" for r in cw.values()),"comparison_rows":len(results),
        "unique_matches":sum(x["match_status"]=="unique_name_and_admin1" for x in results),
        "ambiguous_matches":len(amb),"missing_matches":len(miss),
        "limitations":"GeoNames is not legal evidence. Review-only outputs; PCGN input and canonical register are not modified."}
    (out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(manifest,ensure_ascii=False,indent=2))
    return 0 if len(results)==EXPECTED else 2

if __name__=="__main__":
    try: raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}",file=sys.stderr); raise
