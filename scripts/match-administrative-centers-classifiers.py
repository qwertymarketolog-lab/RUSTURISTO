#!/usr/bin/env python3
"""Create conservative review-only candidates from official Rosstat OKATO/OKTMO CSVs.

The Rosstat data exports are headerless; their stable positional record layouts are
validated by expected field counts. Candidate output is never copied into the source
register and never marks a settlement verified or published.
"""
import argparse, csv, hashlib, json, re, unicodedata
from collections import defaultdict
from pathlib import Path

def norm(value):
    value = unicodedata.normalize("NFKC", str(value or "")).casefold().replace("ё", "е")
    value = re.sub(r"^(?:г\.?|город)\s+", "", value)
    value = re.sub(r"[^0-9a-zа-я]+", " ", value)
    return " ".join(value.split())

def norm_region(value):
    value = re.sub(r"\([^)]*\)", "", str(value or ""))
    return norm(value)

def read_rows(path, expected_columns):
    raw = Path(path).read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    text = raw.decode("utf-8-sig")
    rows = list(csv.reader(text.splitlines(), delimiter=";"))
    if not rows:
        raise ValueError(f"Empty classifier export: {path}")
    bad = [(i+1,len(row)) for i,row in enumerate(rows) if len(row) != expected_columns]
    if bad:
        raise ValueError(f"{path}: expected {expected_columns} columns; first malformed rows: {bad[:5]}")
    return rows, digest

def code_of(row):
    return "".join(part.strip().strip('"') for part in row[:4])

def find_region_rows(okato_rows, region_name):
    key = norm_region(region_name)
    if not key:
        return []
    rows = []
    for row in okato_rows:
        if row[4] != "1" or row[2:4] != ["000","000"]:
            continue
        candidate = norm_region(row[5])
        if candidate == key:
            rows.append(row)
    return rows

def match_okato(register, rows, release, digest):
    output = []
    for rec in register:
        city_key = norm(rec["settlement_name"])
        region_key = norm_region(rec["region_name"])
        region_rows = find_region_rows(rows, rec["region_name"])
        if not region_rows and norm_region(rec["region_name"]) == norm_region(rec["settlement_name"]):
            region_rows = [row for row in rows if row[4]=="1" and row[1:4]==["000","000","000"] and city_key in norm(row[5])]
        region_prefixes = sorted({row[0] for row in region_rows})
        center_rows = [row for row in region_rows if norm(row[6]) == city_key]
        same_federal_subject = region_key == norm_region(rec["settlement_name"])
        candidates = []
        for row in rows:
            if row[4] != "1":
                continue
            name_key = norm(row[5])
            exact_city = name_key == city_key and row[0] in region_prefixes
            external_federal_center = bool(center_rows and row[0] not in region_prefixes and (name_key == city_key or name_key.startswith(city_key + " ")) and row[1:4] == ["000","000","000"])
            federal_city_subject = bool(same_federal_subject and row[0] in region_prefixes and city_key in name_key and row[1:4] == ["000","000","000"])
            if exact_city or external_federal_center or federal_city_subject:
                candidates.append(row)
        status = "unique_exact_candidate" if len(candidates)==1 else ("ambiguous_exact_candidates" if candidates else "no_exact_candidate")
        if not candidates:
            candidates=[None]
        for row in candidates:
            code = code_of(row) if row else ""
            row_prefix = row[0] if row else ""
            external_center = bool(row and region_prefixes and row_prefix not in region_prefixes)
            federal_subject = bool(row and same_federal_subject and row[1:4] == ["000","000","000"])
            if external_center or federal_subject:
                parent_code = code
                parent_name = row[5] if row else ""
                parent_level = "federal city subject"
                parent_match_status = "found" if row else ""
            else:
                parent_row = next((r for r in region_rows if r[0]==row_prefix),None) if row else None
                parent_code = code_of(parent_row) if parent_row else ""
                parent_name = parent_row[5] if parent_row else ""
                parent_level = "subject of the Russian Federation" if parent_row else ("parent subject row not found" if row else "")
                parent_match_status = "found" if parent_row else ("missing" if row else "")
            output.append({
                "region_slug":rec["region_slug"],"region_name":rec["region_name"],"settlement_name":rec["settlement_name"],
                "classifier":"OKATO","release":release,"match_status":status,
                "candidate_count":len(candidates),"candidate_code":code,"candidate_name":row[5] if row else "",
                "classifier_level":"administrative-territorial record (row status=1; 11-digit code)" if row else "",
                "region_prefix":row_prefix,
                "region_subject_prefix":";".join(region_prefixes),
                "region_record_match_count":len(region_rows),
                "region_center_field_match":"yes" if center_rows else "no",
                "center_relationship":"external_federal_city" if external_center else ("federal_city_subject" if federal_subject else ("same_subject" if row else "")),
                "parent_code":parent_code,"parent_name":parent_name,"parent_level":parent_level,"parent_match_status":parent_match_status,
                "structure_schema_status":"positional_layout_checked_by_column_count_only",
                "review_note":"Current-as-of-2026-12-03 candidate only. Amendments identified for 2027-01-01 are not yet effective. The official structure CSV endpoint returned HTTP 500; field positions are inferred from the 12-column export layout and require schema confirmation before adoption." if row else "No exact city record in this snapshot; check aliases, federal-city representation and source amendments.",
                "classifier_source_url":"https://rosstat.gov.ru/opendata/7708234640-okato",
                "classifier_sha256":digest
            })
    return output

def match_oktmo(register, okato_candidates, rows, release, digest):
    output=[]
    okato_by_region=defaultdict(list)
    for row in okato_candidates:
        if row["candidate_code"]:
            okato_by_region[row["region_slug"]].append(row)
    for rec in register:
        city_key=norm(rec["settlement_name"])
        okato_records=okato_by_region[rec["region_slug"]]
        okato_prefixes=sorted({r["region_prefix"] for r in okato_records if r["region_prefix"]})
        subject_prefixes=sorted({p for r in okato_records for p in r.get("region_subject_prefix","").split(";") if p})
        candidates=[]
        for row in rows:
            if row[5] != "2":
                continue
            if norm(row[6]) != city_key:
                continue
            if okato_prefixes and row[0] not in okato_prefixes:
                continue
            candidates.append(row)
        if candidates:
            status="unique_exact_candidate" if len(candidates)==1 else "ambiguous_exact_candidates"
        elif any(r.get("center_relationship")=="external_federal_city" for r in okato_records):
            status="not_applicable_external_federal_city_center"
        elif norm_region(rec["region_name"]) == norm_region(rec["settlement_name"]):
            status="not_applicable_federal_city_subject"
        else:
            status="no_exact_candidate"
        if not candidates and status.startswith("not_applicable_"):
            aggregate=next((r for r in rows if r[5]=="1" and r[1:4]==["000","000","000"] and r[0] in okato_prefixes and "муниципальные образования" in norm(r[6])),None)
            if aggregate:
                candidates=[aggregate]
        if not candidates and status.startswith("not_applicable_"):
            aggregate=next((r for r in rows if r[5]=="1" and r[1:4]==["000","000","000"] and r[0] in okato_prefixes and "муниципальные образования" in norm(r[6])),None)
            if aggregate:
                candidates=[aggregate]
        if not candidates:
            candidates=[None]
        for row in candidates:
            code=code_of(row) if row else ""
            is_aggregate=bool(row and row[5]=="1" and status.startswith("not_applicable_"))
            parent_code=(code if is_aggregate else (code[:8]+"000" if code else ""))
            parent=next((r for r in rows if r[5]=="1" and code_of(r)==parent_code),None) if parent_code and not is_aggregate else None
            output.append({
                "region_slug":rec["region_slug"],"region_name":rec["region_name"],"settlement_name":rec["settlement_name"],
                "classifier":"OKTMO","release":release,"match_status":status,
                "candidate_count":len(candidates),"candidate_code":code,"candidate_name":row[6] if row else "",
                "classifier_level":("federal-city municipal-formation aggregate (section=1; not settlement-level)" if is_aggregate else "settlement record (section=2; 11-digit code)") if row else "",
                "region_prefix":row[0] if row else "",
                "parent_code":parent_code,"parent_name":(row[6] if is_aggregate else (parent[6] if parent else "")),
                "parent_level":("federal-city aggregate root" if is_aggregate else ("municipal formation (section=1)" if parent else ("parent row not found in snapshot" if row else ""))),
                "parent_match_status":("root" if is_aggregate else ("found" if parent else ("missing" if row else ""))),
                "structure_schema_status":"positional_layout_checked_by_column_count_only",
                "review_note":"Current-as-of-2026-12-03 candidate only. Code is selected from section 2; parent is matched by first 8 code digits plus 000. Future amendments are scheduled for 2027-01-01. The official structure CSV endpoint returned HTTP 500; verify field labels before adoption." if row else ("No settlement-level code is expected for an external federal-city center in this snapshot." if status=="not_applicable_external_federal_city_center" else ("Federal-city subject is not represented as a settlement-level code in this snapshot." if status=="not_applicable_federal_city_subject" else "No exact settlement-level row in this snapshot; later amendments or an alias may apply.")),
                "classifier_source_url":"https://rosstat.gov.ru/opendata/7708234640-oktmo",
                "classifier_sha256":digest
            })
    return output

def write_csv(path, rows):
    fields=list(rows[0]) if rows else []
    with open(path,"w",encoding="utf-8-sig",newline="") as f:
        w=csv.DictWriter(f,fieldnames=fields,delimiter=";",quoting=csv.QUOTE_MINIMAL)
        w.writeheader(); w.writerows(rows)

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--register",required=True)
    p.add_argument("--okato",required=True)
    p.add_argument("--oktmo",required=True)
    p.add_argument("--out",required=True)
    p.add_argument("--manifest",required=True)
    p.add_argument("--okato-release",required=True)
    p.add_argument("--oktmo-release",required=True)
    p.add_argument("--historical",action="store_true")
    a=p.parse_args()
    with open(a.register,encoding="utf-8-sig",newline="") as f:
        register=list(csv.DictReader(f,delimiter=";"))
    if len(register)!=89: raise SystemExit(f"Expected 89 register rows, got {len(register)}")
    okato_rows,okato_sha=read_rows(a.okato,12)
    oktmo_rows,oktmo_sha=read_rows(a.oktmo,13)
    okato=match_okato(register,okato_rows,a.okato_release,okato_sha)
    oktmo=match_oktmo(register,okato,oktmo_rows,a.oktmo_release,oktmo_sha)
    if a.historical:
        for row in okato+oktmo:
            row["match_status"]="historical_"+row["match_status"]
            row["review_note"]="HISTORICAL BASELINE ONLY — later amendments are listed in classifier-source-register.json. "+row["review_note"]
    out=Path(a.out); out.mkdir(parents=True,exist_ok=True)
    write_csv(out/"okato-candidates.csv",okato)
    write_csv(out/"oktmo-candidates.csv",oktmo)
    def summary(rows):
        by_region={}
        for row in rows:
            by_region[row["region_slug"]]=row["match_status"]
        return {
            "regions":len(by_region),
            "unique":sum(v.endswith("unique_exact_candidate") for v in by_region.values()),
            "ambiguous":sum(v.endswith("ambiguous_exact_candidates") for v in by_region.values()),
            "not_found":sum(v.endswith("no_exact_candidate") for v in by_region.values()),
            "not_applicable":sum(v.endswith("not_applicable_external_federal_city_center") or v.endswith("not_applicable_federal_city_subject") for v in by_region.values()),
            "parent_rows_found":sum(r.get("parent_match_status")=="found" for r in rows),
            "parent_rows_missing":sum(r.get("parent_match_status")=="missing" for r in rows),
            "aggregate_codes_found":sum(r.get("parent_match_status")=="root" for r in rows)
        }
    manifest={
        "warning":"Historical candidates only. Do not transfer codes into the canonical register or mark records verified.",
        "snapshot_status":"historical_baseline" if a.historical else "unconfirmed",
        "snapshot_releases":{"OKATO":a.okato_release,"OKTMO":a.oktmo_release},
        "source_files":{"OKATO":{"sha256":okato_sha,"rows":len(okato_rows),"columns":12},"OKTMO":{"sha256":oktmo_sha,"rows":len(oktmo_rows),"columns":13}},
        "summary":{"OKATO":summary(okato),"OKTMO":summary(oktmo)},
        "structure_schema_status":"official structure CSV retrieval returned HTTP 500; positional layout validated by expected column counts only",
        "future_amendments_effective":"2027-01-01",
        "future_amendments_effective":"2027-01-01"
    }
    Path(a.manifest).write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(manifest,ensure_ascii=False,indent=2))
if __name__=="__main__": main()
