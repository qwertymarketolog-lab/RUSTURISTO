#!/usr/bin/env python3
"""Create conservative exact-name candidate matches against downloaded Rosstat classifiers.

This tool never writes codes into the source register and never marks records verified.
It produces reviewable candidate rows only.
"""
import argparse, csv, hashlib, json, re, sys, unicodedata
from collections import defaultdict
from pathlib import Path

def norm(value):
    value = unicodedata.normalize("NFKC", str(value or "")).casefold().replace("ё", "е")
    value = re.sub(r"[^0-9a-zа-я]+", " ", value)
    value = " ".join(value.split())
    # Classifier names may carry the generic settlement prefix (г., город).
    value = re.sub(r"^(?:г|город)\s+", "", value)
    return value

def read_table(path):
    raw = Path(path).read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    text = raw.decode("utf-8-sig", errors="replace")
    lines = text.splitlines()
    # Rosstat open-data CSVs may have a metadata preamble. Locate a header containing
    # recognizable code and name fields rather than assuming a fixed line number.
    header_idx = None
    delimiter = None
    for i, line in enumerate(lines[:40]):
        try:
            dialect = csv.Sniffer().sniff(line, delimiters=";,	|")
            fields = next(csv.reader([line], dialect))
        except Exception:
            continue
        keys = [norm(x) for x in fields]
        has_code = any(("код" in k) or ("code" in k) for k in keys)
        has_name = any(("наимен" in k) or ("назван" in k) or ("name" in k) for k in keys)
        if has_code and has_name:
            header_idx, delimiter = i, dialect.delimiter
            break
    if header_idx is None:
        raise ValueError(f"Cannot identify header with code/name columns in {path}")
    reader = csv.DictReader(lines[header_idx:], delimiter=delimiter)
    rows = []
    for row in reader:
        clean = {str(k or "").strip(): str(v or "").strip() for k,v in row.items()}
        if any(clean.values()):
            rows.append(clean)
    return rows, digest, lines[header_idx]

def find_columns(rows):
    if not rows: raise ValueError("Classifier table is empty")
    fields = list(rows[0])
    code_fields = [f for f in fields if "код" in norm(f) or "code" in norm(f)]
    name_fields = [f for f in fields if any(x in norm(f) for x in ("наимен","назван","name"))]
    if not code_fields or not name_fields:
        raise ValueError(f"Cannot identify code/name fields: {fields}")
    return code_fields[0], name_fields[0]

def match(register, classifier, kind, release, source_url):
    rows, digest, header = read_table(classifier)
    code_col, name_col = find_columns(rows)
    index = defaultdict(list)
    for row in rows:
        n = norm(row.get(name_col))
        if n:
            index[n].append(row)
    output = []
    for rec in register:
        city = rec["settlement_name"]
        key = norm(city)
        hits = index.get(key, [])
        # Candidate output preserves all same-name rows; no arbitrary first-match selection.
        status = "unique_exact_candidate" if len(hits)==1 else ("ambiguous_exact_candidates" if hits else "no_exact_candidate")
        if not hits:
            output.append({
                "region_slug":rec["region_slug"],"region_name":rec["region_name"],"settlement_name":city,
                "classifier":kind,"release":release,"match_status":status,"candidate_count":0,
                "candidate_code":"","candidate_name":"","classifier_level":"","review_note":"Exact normalized name not found; manual/alias search required.",
                "classifier_source_url":source_url,"classifier_sha256":digest
            })
        for hit in hits:
            output.append({
                "region_slug":rec["region_slug"],"region_name":rec["region_name"],"settlement_name":city,
                "classifier":kind,"release":release,"match_status":status,"candidate_count":len(hits),
                "candidate_code":hit.get(code_col,""),"candidate_name":hit.get(name_col,""),
                "classifier_level":" | ".join(f"{k}={v}" for k,v in hit.items() if k not in (code_col,name_col) and v)[:1000],
                "review_note":"Candidate only. Confirm territorial parent and code level before adopting.",
                "classifier_source_url":source_url,"classifier_sha256":digest
            })
    return output, {"sha256":digest,"header":header,"rows":len(rows),"code_column":code_col,"name_column":name_col}

def write_csv(path, rows):
    cols=list(rows[0]) if rows else []
    with open(path,"w",encoding="utf-8-sig",newline="") as f:
        w=csv.DictWriter(f,fieldnames=cols,delimiter=";",quoting=csv.QUOTE_MINIMAL)
        w.writeheader(); w.writerows(rows)

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--register",required=True); p.add_argument("--okato",required=True); p.add_argument("--oktmo",required=True)
    p.add_argument("--out",required=True); p.add_argument("--manifest",required=True); p.add_argument("--okato-release",required=True); p.add_argument("--oktmo-release",required=True); p.add_argument("--historical",action="store_true",help="Label candidates as historical baseline only")
    a=p.parse_args()
    with open(a.register,encoding="utf-8-sig",newline="") as f:
        register=list(csv.DictReader(f,delimiter=";"))
    if len(register)!=89: raise SystemExit(f"Expected 89 register rows, got {len(register)}")
    okato,meta_a=match(register,a.okato,"OKATO",a.okato_release,"https://rosstat.gov.ru/opendata/7708234640-okato")
    oktmo,meta_m=match(register,a.oktmo,"OKTMO",a.oktmo_release,"https://rosstat.gov.ru/opendata/7708234640-oktmo")
    if a.historical:
        for row in okato + oktmo:
            row["match_status"] = "historical_" + row["match_status"]
            row["review_note"] = "Historical baseline candidate only. Later official amendments exist; do not transfer to canonical register or verify until all amendments are applied and parent/code level is checked."
    Path(a.out).mkdir(parents=True,exist_ok=True)
    write_csv(Path(a.out)/"okato-candidates.csv",okato)
    write_csv(Path(a.out)/"oktmo-candidates.csv",oktmo)
    summary={}
    for name,rows in (("OKATO",okato),("OKTMO",oktmo)):
        by={}
        for r in rows:
            k=r["region_slug"]
            by.setdefault(k,{"status":r["match_status"],"candidates":0})
            by[k]["candidates"] += 1 if r["candidate_code"] else 0
        summary[name]={"unique_exact":sum(v["status"]=="unique_exact_candidate" for v in by.values()),
                       "ambiguous":sum(v["status"]=="ambiguous_exact_candidates" for v in by.values()),
                       "not_found":sum(v["status"]=="no_exact_candidate" for v in by.values()),
                       "regions":len(by)}
    manifest={"warning":"Historical candidate matches only; snapshots predate later official amendments. No codes copied into source register and no records verified.","snapshot_status":"historical_baseline" if a.historical else "unconfirmed","snapshot_releases":{"OKATO":a.okato_release,"OKTMO":a.oktmo_release},
              "register_rows":len(register),"classifier_files":{"OKATO":meta_a,"OKTMO":meta_m},"summary":summary}
    Path(a.manifest).write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(manifest,ensure_ascii=False,indent=2))
if __name__=="__main__": main()
