import importlib.util
import csv
import tempfile
import unittest
import zipfile
from pathlib import Path

MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "validate_classifier_docx.py"
SPEC = importlib.util.spec_from_file_location("validate_classifier_docx", MODULE_PATH)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class ClassifierDocxCrosscheckTests(unittest.TestCase):
    def test_parses_separate_code_and_control_number_cells(self):
        self.assertEqual(
            MODULE.parse_row_code_control(["79 401", "1", "г Майкоп"], {"79401"}),
            ("79401", "1")
        )

    def test_parses_control_number_appended_to_code_cell(self):
        self.assertEqual(
            MODULE.parse_row_code_control(["79 401 1", "Майкоп"], {"79401"}),
            ("79401", "1")
        )

    def test_parses_eleven_digit_oktmo_code(self):
        self.assertEqual(
            MODULE.parse_row_code_control(["79 701 000 001", "8", "г Майкоп"], {"79701000001"}),
            ("79701000001", "8")
        )

    def test_blank_docx_produces_no_code_rows(self):
        xml = """<?xml version="1.0" encoding="UTF-8"?>
        <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
          <w:body><w:p><w:r><w:t></w:t></w:r></w:p></w:body>
        </w:document>"""
        with tempfile.TemporaryDirectory() as tmp:
            docx = Path(tmp) / "blank.docx"
            with zipfile.ZipFile(docx, "w") as archive:
                archive.writestr("word/document.xml", xml)
            result = MODULE.extract_docx_code_map(docx, {"79401"})
        self.assertEqual(result, {})

    def test_blank_official_docx_marks_pairs_unverified_not_missing(self):
        xml = """<?xml version="1.0" encoding="UTF-8"?>
        <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
          <w:body><w:p /></w:body>
        </w:document>"""
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            docx = root / "blank.docx"
            candidates = root / "candidates.csv"
            with zipfile.ZipFile(docx, "w") as archive:
                archive.writestr("word/document.xml", xml)
            with candidates.open("w", encoding="utf-8", newline="") as target:
                writer = csv.DictWriter(target, fieldnames=[
                    "region_name", "settlement_name", "official_code_candidate",
                    "control_number_candidate", "match_status"
                ], delimiter=";")
                writer.writeheader()
                writer.writerow({
                    "region_name": "Test region", "settlement_name": "Test city",
                    "official_code_candidate": "79401", "control_number_candidate": "1",
                    "match_status": "unique_exact_candidate"
                })
            result = MODULE.crosscheck(candidates, [docx], "OKATO")
        self.assertEqual(result["status"], "unusable_documents")
        self.assertEqual(result["candidate_rows_with_code"], 1)
        self.assertEqual(result["unique_candidate_codes"], 1)
        self.assertEqual(result["unverified_code_control_pairs"], 1)
        self.assertEqual(result["missing_codes"], [])

    def test_extracts_pairs_from_docx_table_rows(self):
        xml = """<?xml version="1.0" encoding="UTF-8"?>
        <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
          <w:body><w:tbl><w:tr>
            <w:tc><w:p><w:r><w:t>79 701 000 001</w:t></w:r></w:p></w:tc>
            <w:tc><w:p><w:r><w:t>8</w:t></w:r></w:p></w:tc>
            <w:tc><w:p><w:r><w:t>г Майкоп</w:t></w:r></w:p></w:tc>
          </w:tr></w:tbl></w:body>
        </w:document>"""
        with tempfile.TemporaryDirectory() as tmp:
            docx = Path(tmp) / "test.docx"
            with zipfile.ZipFile(docx, "w") as archive:
                archive.writestr("word/document.xml", xml)
            result = MODULE.extract_docx_code_map(docx, {"79701000001"})
        self.assertEqual(result, {"79701000001": {"8"}})


if __name__ == "__main__":
    unittest.main()
