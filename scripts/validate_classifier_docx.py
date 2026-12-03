#!/usr/bin/env python3
"""Cross-check classifier candidate code + control number against official Rosstat DOCX tables."""

import argparse
import csv
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def digits(value):
    return re.sub(r"\D", "", str(value or ""))


def cell_text(cell):
    return " ".join("".join(node.text or "" for node in cell.iter(W + "t")).split())


def parse_row_code_control(cells, candidate_codes):
    if not cells:
        return None
    raw_code = digits(cells[0])
    raw_control = digits(cells[1]) if len(cells) > 1 else ""
    if raw_code in candidate_codes and raw_control:
        return raw_code, raw_control
    if not raw_control:
        matches = [
            code for code in candidate_codes
            if len(raw_code) == len(code) + 1 and raw_code.startswith(code)
        ]
        if len(matches) == 1:
            code = matches[0]
            return code, raw_code[len(code):]
    return None


def extract_docx_code_map(docx_path, candidate_codes):
    result = {}
    with zipfile.ZipFile(docx_path) as archive:
        with archive.open("word/document.xml") as source:
            for _, row in ET.iterparse(source, events=("end",)):
                if row.tag == W + "tr":
                    cells = [cell_text(cell) for cell in row.findall("./" + W + "tc")]
                    pair = parse_row_code_control(cells, candidate_codes)
                    if pair:
                        code, control = pair
                        result.setdefault(code, set()).add(control)
                    row.clear()
    return result


def read_candidates(path):
    with open(path, encoding="utf-8-sig", newline="") as source:
        return list(csv.DictReader(source, delimiter=";"))


def crosscheck(candidate_path, docx_files, label):
    candidates = read_candidates(candidate_path)
    candidate_rows_with_code = sum(
        1 for row in candidates if row.get("official_code_candidate", "").strip()
    )
    candidate_codes = {
        row.get("official_code_candidate", "").strip()
        for row in candidates
        if row.get("official_code_candidate", "").strip()
    }
    combined = {}
    for docx in docx_files:
        for code, controls in extract_docx_code_map(docx, candidate_codes).items():
            combined.setdefault(code, set()).update(controls)

    skipped = [
        {
            "region": row.get("region_name", ""),
            "settlement": row.get("settlement_name", ""),
            "match_status": row.get("match_status", "")
        }
        for row in candidates
        if not row.get("official_code_candidate", "").strip()
    ]
    base = {
        "classifier": label,
        "candidate_rows": len(candidates),
        "candidate_rows_with_code": candidate_rows_with_code,
        "unique_candidate_codes": len(candidate_codes),
        "rows_without_candidate_code": skipped,
        "official_docx_code_count": len(combined),
        "docx_files": [str(path) for path in docx_files]
    }

    if docx_files and not combined:
        return {
            **base,
            "matched_code_control_pairs": 0,
            "unverified_code_control_pairs": candidate_rows_with_code,
            "missing_codes": [],
            "control_number_mismatches": [],
            "status": "unusable_documents",
            "status_note": "No classifier code/control rows were extractable from the supplied DOCX files."
        }

    matched = []
    missing = []
    mismatches = []
    for row in candidates:
        code = row.get("official_code_candidate", "").strip()
        control = row.get("control_number_candidate", "").strip()
        if not code:
            continue
        if code not in combined:
            missing.append({
                "region": row.get("region_name", ""),
                "settlement": row.get("settlement_name", ""),
                "code": code,
                "control_number": control
            })
        elif control not in combined[code]:
            mismatches.append({
                "region": row.get("region_name", ""),
                "settlement": row.get("settlement_name", ""),
                "code": code,
                "candidate_control_number": control,
                "official_control_numbers": sorted(combined[code])
            })
        else:
            matched.append(code)

    return {
        **base,
        "matched_code_control_pairs": len(matched),
        "unverified_code_control_pairs": 0,
        "missing_codes": missing,
        "control_number_mismatches": mismatches,
        "status": "passed" if docx_files and not missing and not mismatches else "failed",
        "status_note": ""
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--okato-dir", required=True)
    parser.add_argument("--oktmo-dir", required=True)
    parser.add_argument("--okato-csv", required=True)
    parser.add_argument("--oktmo-csv", required=True)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    okato_dir = Path(args.okato_dir)
    oktmo_dir = Path(args.oktmo_dir)
    okato_docs = sorted(okato_dir.glob("*razdel*.docx"))
    oktmo_docs = sorted(oktmo_dir.glob("OKTMO_tom*.docx"))
    if not okato_docs:
        raise SystemExit("Official OKATO section DOCX files are missing; archive extraction did not produce the expected files.")
    if len(oktmo_docs) != 8:
        raise SystemExit(f"Expected 8 official OKTMO volume DOCX files, found {len(oktmo_docs)}.")

    results = {
        "as_of_date": "2026-12-03",
        "okato": crosscheck(args.okato_csv, okato_docs, "OKATO"),
        "oktmo": crosscheck(args.oktmo_csv, oktmo_docs, "OKTMO")
    }
    results["overall_status"] = (
        "passed" if all(results[key]["status"] == "passed" for key in ("okato", "oktmo"))
        else "partial" if results["oktmo"]["status"] == "passed" and results["okato"]["status"] == "unusable_documents"
        else "failed"
    )
    output = Path(args.out)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "overall_status": results["overall_status"],
        "okato_matched": results["okato"]["matched_code_control_pairs"],
        "okato_candidates": results["okato"]["candidate_rows_with_code"],
        "oktmo_matched": results["oktmo"]["matched_code_control_pairs"],
        "oktmo_candidates": results["oktmo"]["candidate_rows_with_code"],
        "output": str(output)
    }, ensure_ascii=False))
    if results["overall_status"] == "failed":
        sys.exit(1)


if __name__ == "__main__":
    main()
