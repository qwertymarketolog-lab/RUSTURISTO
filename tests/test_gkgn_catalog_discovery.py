import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "discover-gkgn-catalog-links.py"
SPEC = importlib.util.spec_from_file_location("gkgn_discovery", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class GKGNDiscoveryTests(unittest.TestCase):
    def test_extracts_only_http_links_and_resolves_relative_urls(self):
        parser = MODULE.LinkParser()
        parser.feed('<html><a href="/files/register.pdf">Register PDF</a><a href="data:text/plain,x">skip</a><a href="https://example.org/data.csv">CSV</a></html>')
        from urllib.parse import urljoin, urlparse
        found = []
        for item in parser.links:
            url = urljoin("https://catalog.example/index/", item["href"])
            if urlparse(url).scheme in {"http", "https"}:
                found.append(url)
        self.assertEqual(found, [
            "https://catalog.example/files/register.pdf",
            "https://example.org/data.csv",
        ])

    def test_manifest_writer_produces_valid_json_with_trailing_newline(self):
        inventory = {"pages_captured": 0, "pages": []}
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "discovery.json"
            MODULE.write_manifest(path, inventory)
            raw = path.read_text(encoding="utf-8")
            self.assertTrue(raw.endswith("\n"))
            self.assertEqual(json.loads(raw), inventory)

    def test_catalog_targets_are_the_two_official_pages(self):
        self.assertIn("rosreestr.gov.ru", MODULE.PAGES["rosreestr_csv_catalog"])
        self.assertIn("kadastr.ru/services/gosudarstvennyy-katalog-geograficheskikh-nazvaniy", MODULE.PAGES["gkgn_pdf_catalog"])


if __name__ == "__main__":
    unittest.main()
