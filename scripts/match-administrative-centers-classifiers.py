#!/usr/bin/env python3
"""Create conservative review-only candidates from official Rosstat OKATO/OKTMO CSVs.

The Rosstat data exports are headerless. Core code, control-number, name and section
semantics are cross-checked against official classifier tables; separate CSV structure
resources currently return HTTP 500, so non-core metadata positions remain pending.
Candidate output is never copied into the source register and never marks a settlement
verified or published.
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

def okato_section_rows(rows):
    """Derive OKATO section from official code length, never from КЧ.

    Section 1 uses 2-8 code digits and is padded in the CSV with a zero fourth
    block. Section 2 uses an 11-digit code whose final three digits identify
    the rural settlement. Field row[4] is the separate control number (КЧ).
    """
    for row in rows:
        if len(row) < 6:
            continue
        parts = [str(value).strip() for value in row[:4]]
        if parts == ["00", "000", "000", "000"]:
            continue
        section = 1 if parts[3] == "000" else 2
        yield row, section


def official_okato_code(row, section):
    parts = [str(value).strip() for value in row[:4]]
    if section == 1:
        if parts[3] != "000":
            raise ValueError("Unexpected non-zero fourth OKATO block in section 1")
        last = 2 if parts[2] != "000" else (1 if parts[1] != "000" else 0)
        return "".join(parts[:last + 1])
    return "".join(parts) if section == 2 else ""


def official_oktmo_code(row, section):
    parts = [str(value).strip() for value in row[:4]]
    return "".join(parts[:3]) if section == 1 else ("".join(parts) if section == 2 else "")

def find_region_rows(okato_rows, region_name):
    key = norm_region(region_name)
    if not key:
        return []
    found = []
    for row, section in okato_section_rows(okato_rows):
        # Subject-level records have zero third/fourth blocks. Autonomous okrugs
        # legitimately use a non-zero second block (e.g. 11 100, 71 100, 71 140).
        if section != 1 or len(row) < 7 or row[2:4] != ["000", "000"]:
            continue
        if norm_region(row[5]) == key:
            found.append(row)
    return found

def match_okato(register, rows, release, digest):
    sectioned = list(okato_section_rows(rows))
    output = []
    for rec in register:
        city_key = norm(rec["settlement_name"])
        region_key = norm_region(rec["region_name"])
        region_rows = find_region_rows(rows, rec["region_name"])
        if not region_rows and region_key == norm_region(rec["settlement_name"]):
            region_rows = [
                row for row, section in sectioned
                if section == 1 and row[1:4] == ["000", "000", "000"] and city_key in norm(row[5])
            ]
        region_prefixes = sorted({row[0] for row in region_rows})
        center_rows = [row for row in region_rows if norm(row[6]) == city_key]
        same_federal_subject = region_key == norm_region(rec["settlement_name"])
        candidates = []
        for row, section in sectioned:
            if section != 1:
                continue
            name_key = norm(row[5])
            exact_city = name_key == city_key and row[0] in region_prefixes
            external_federal_center = bool(
                center_rows and row[0] not in region_prefixes
                and (name_key == city_key or name_key.startswith(city_key + " "))
                and row[1:4] == ["000", "000", "000"]
            )
            federal_city_subject = bool(
                same_federal_subject and row[0] in region_prefixes
                and city_key in name_key and row[1:4] == ["000", "000", "000"]
            )
            if exact_city or external_federal_center or federal_city_subject:
                candidates.append((row, section, external_federal_center, federal_city_subject))
        status = "unique_exact_candidate" if len(candidates) == 1 else (
            "ambiguous_exact_candidates" if candidates else "no_exact_candidate"
        )
        if not candidates:
            candidates = [(None, None, False, False)]
        for row, section, external_center, federal_subject in candidates:
            code = code_of(row) if row else ""
            official_code = official_okato_code(row, section) if row else ""
            row_prefix = row[0] if row else ""
            if external_center or federal_subject:
                parent_code = code
                parent_official_code = official_code
                parent_name = row[5] if row else ""
                parent_level = "federal city subject"
                parent_match_status = "found" if row else ""
            else:
                parent_row = next((item for item in region_rows if item[0] == row_prefix), None) if row else None
                parent_code = code_of(parent_row) if parent_row else ""
                parent_official_code = official_okato_code(parent_row, 1) if parent_row else ""
                parent_name = parent_row[5] if parent_row else ""
                parent_level = "subject of the Russian Federation" if parent_row else (
                    "parent subject row not found" if row else ""
                )
                parent_match_status = "found" if parent_row else ("missing" if row else "")
            output.append({
                "region_slug": rec["region_slug"], "region_name": rec["region_name"],
                "settlement_name": rec["settlement_name"], "classifier": "OKATO",
                "release": release, "match_status": status, "candidate_count": len(candidates),
                "candidate_code": code, "official_code_candidate": official_code,
                "control_number_candidate": row[4] if row else "",
                "code_section": section if section is not None else "",
                "code_representation": "section_1_variable_length_2_to_8_digits" if row else "",
                "candidate_name": row[5] if row else "",
                "candidate_admin_center": row[6] if row and len(row) > 6 else "",
                "candidate_extra": row[7] if row and len(row) > 7 else "",
                "candidate_effective_from": row[10] if row and len(row) > 10 else "",
                "candidate_effective_to": row[11] if row and len(row) > 11 else "",
                "classifier_level": "section_1_administrative_territorial_object" if row else "",
                "region_prefix": row_prefix, "region_subject_prefix": ";".join(region_prefixes),
                "region_record_match_count": len(region_rows),
                "region_center_field_match": "yes" if center_rows else "no",
                "center_relationship": "external_federal_city" if external_center else (
                    "federal_city_subject" if federal_subject else ("same_subject" if row else "")
                ),
                "parent_code": parent_code, "parent_official_code_candidate": parent_official_code,
                "parent_name": parent_name, "parent_level": parent_level,
                "parent_match_status": parent_match_status,
                "structure_schema_status": (
                    "OKATO code-length and КЧ field semantics checked against official classifier documentation; official RAR extracted but both DOCX files contain no extractable code/control rows, so row-by-row value cross-check is unavailable; CSV structure endpoint HTTP500"
                ),
                "review_note": (
                    "КЧ — отдельное контрольное число (поле 5), не номер раздела. Раздел 1 определяется по длине кода: 2–8 значащих цифр (четвёртый блок 000); раздел 2 использует 11-значный код. "
                    "candidate_code — нормализованный 11-значный ключ; official_code_candidate — фактический код переменной длины."
                ) if row else "No exact city record in this snapshot; check aliases, federal-city representation and amendments.",
                "classifier_source_url": "https://rosstat.gov.ru/opendata/7708234640-okato",
                "classifier_sha256": digest
            })
    return output

def match_oktmo(register, okato_candidates, rows, release, digest):
    output = []
    okato_by_region = defaultdict(list)
    for item in okato_candidates:
        if item["candidate_code"]:
            okato_by_region[item["region_slug"]].append(item)
    for rec in register:
        city_key = norm(rec["settlement_name"])
        okato_records = okato_by_region[rec["region_slug"]]
        okato_prefixes = sorted({item["region_prefix"] for item in okato_records if item["region_prefix"]})
        candidates = []
        for row in rows:
            if len(row) < 7 or row[5] != "2":
                continue
            if norm(row[6]) != city_key:
                continue
            if okato_prefixes and row[0] not in okato_prefixes:
                continue
            candidates.append(row)
        if candidates:
            status = "unique_exact_candidate" if len(candidates) == 1 else "ambiguous_exact_candidates"
        elif any(item.get("center_relationship") == "external_federal_city" for item in okato_records):
            status = "not_applicable_external_federal_city_center"
        elif norm_region(rec["region_name"]) == norm_region(rec["settlement_name"]):
            status = "not_applicable_federal_city_subject"
        else:
            status = "no_exact_candidate"
        if not candidates and status.startswith("not_applicable_"):
            aggregate = next((
                item for item in rows
                if item[5] == "1" and item[1:4] == ["000", "000", "000"]
                and item[0] in okato_prefixes and "муниципальные образования" in norm(item[6])
            ), None)
            if aggregate:
                candidates = [aggregate]
        if not candidates:
            candidates = [None]
        for row in candidates:
            code = code_of(row) if row else ""
            section = int(row[5]) if row else None
            is_aggregate = bool(row and section == 1 and status.startswith("not_applicable_"))
            parent_code = code if is_aggregate else (code[:8] + "000" if code else "")
            parent = next((
                item for item in rows if item[5] == "1" and code_of(item) == parent_code
            ), None) if parent_code and not is_aggregate else None
            official_code = official_oktmo_code(row, section) if row else ""
            output.append({
                "region_slug": rec["region_slug"], "region_name": rec["region_name"],
                "settlement_name": rec["settlement_name"], "classifier": "OKTMO",
                "release": release, "match_status": status, "candidate_count": len(candidates),
                "candidate_code": code, "official_code_candidate": official_code,
                "control_number_candidate": row[4] if row else "",
                "code_section": section if section is not None else "",
                "code_representation": (
                    "section_1_8_digit_municipal_formation" if is_aggregate
                    else ("section_2_11_digit_populated_place" if row else "")
                ),
                "candidate_name": row[6] if row else "",
                "candidate_admin_center": row[7] if row and len(row) > 7 else "",
                "candidate_extra": row[8] if row and len(row) > 8 else "",
                "candidate_effective_from": row[11] if row and len(row) > 11 else "",
                "candidate_effective_to": row[12] if row and len(row) > 12 else "",
                "classifier_level": "section_1_municipal_formation_aggregate" if is_aggregate else (
                    "section_2_populated_place" if row else ""
                ),
                "region_prefix": row[0] if row else "",
                "parent_code": parent_code,
                "parent_official_code_candidate": (
                    official_oktmo_code(row, 1) if is_aggregate else (parent_code[:8] if parent_code else "")
                ),
                "parent_name": row[6] if is_aggregate else (parent[6] if parent else ""),
                "parent_level": "federal-city aggregate root" if is_aggregate else (
                    "municipal formation (section 1)" if parent else (
                        "parent row not found in snapshot" if row else ""
                    )
                ),
                "parent_match_status": "root" if is_aggregate else (
                    "found" if parent else ("missing" if row else "")
                ),
                "structure_schema_status": "Official OKTMO introduction and eight DOCX volumes cross-checked: 89/89 candidate code+КЧ pairs; CSV structure endpoint HTTP500",
                "review_note": (
                    "КЧ — отдельное контрольное число (поле 5), section — поле 6. Раздел 2 содержит 11-значный код населённого пункта; "
                    "первые 8 цифр задают родительское муниципальное образование, последние 3 — населённый пункт. "
                    "Административный центр города имеет суффикс 001."
                ) if row and not is_aggregate else (
                    "Section 1 aggregate code only; not a settlement-level code for this federal-city relationship."
                    if is_aggregate else "No exact settlement-level row in the current snapshot; review aliases."
                ),
                "classifier_source_url": "https://rosstat.gov.ru/opendata/7708234640-oktmo",
                "classifier_sha256": digest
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
        "warning":"Current-as-of-2026-12-03 candidates only. Do not mark verified until structure schema, administrative role and coordinates are confirmed.",
        "as_of_date":"2026-12-03",
        "snapshot_status":"historical_baseline" if a.historical else "current_as_of_2026-12-03",
        "snapshot_releases":{"OKATO":a.okato_release,"OKTMO":a.oktmo_release},
        "source_files":{"OKATO":{"sha256":okato_sha,"rows":len(okato_rows),"columns":12},"OKTMO":{"sha256":oktmo_sha,"rows":len(oktmo_rows),"columns":13}},
        "summary":{"OKATO":summary(okato),"OKTMO":summary(oktmo)},
        "structure_schema_status":"OKATO: code-length and КЧ field semantics checked; official DOCX archive has no extractable code/control rows, so row-by-row cross-check is unavailable. OKTMO: official introduction and eight DOCX volumes cross-checked 89/89 code+КЧ pairs. Separate Rosstat CSV structure resources return HTTP 500; non-core metadata positions remain pending.",
        "future_amendments_effective":"2027-01-01"
    }
    Path(a.manifest).write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(manifest,ensure_ascii=False,indent=2))
if __name__=="__main__": main()
