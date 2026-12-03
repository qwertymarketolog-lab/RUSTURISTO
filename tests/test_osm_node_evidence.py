import csv
import importlib.util
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "fetch-osm-node-evidence.py"
SPEC = importlib.util.spec_from_file_location("osm_evidence", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class OSMNodeEvidenceTests(unittest.TestCase):
    def test_extract_node_id(self):
        self.assertEqual(MODULE.extract_node_id("node 34395341"), "34395341")
        self.assertEqual(MODULE.extract_node_id("way 123"), "")
        self.assertEqual(MODULE.extract_node_id(""), "")

    def test_parse_node_xml_preserves_tags_and_metadata(self):
        xml = b'<osm><node id="34395341" lat="43.1667" lon="44.8048" version="7" timestamp="2026-01-01T00:00:00Z" changeset="99" uid="5" user="mapper"><tag k="place" v="town"/><tag k="name:ru" v="\xd0\x9c\xd0\xb0\xd0\xb3\xd0\xb0\xd1\x81"/></node></osm>'
        node = MODULE.parse_node_xml(xml)
        self.assertEqual(node["id"], "34395341")
        self.assertEqual(node["version"], 7)
        self.assertEqual(node["tags"]["place"], "town")
        self.assertEqual(node["tags"]["name:ru"], "Магас")

    def test_supplemental_node_id_resolves_missing_register_reference(self):
        with tempfile.TemporaryDirectory() as tmp:
            register = Path(tmp) / "register.csv"
            supplemental = Path(tmp) / "supplemental.csv"
            with register.open("w", encoding="utf-8", newline="") as handle:
                writer = csv.DictWriter(handle, fieldnames=[
                    "reference_provenance", "reference_source", "reference_record_id",
                    "settlement_name", "region_name", "reference_url"
                ], delimiter=";")
                writer.writeheader()
                writer.writerow({
                    "reference_provenance": "OpenStreetMap",
                    "reference_source": "Mapcarta",
                    "reference_record_id": "",
                    "settlement_name": "Магас",
                    "region_name": "Республика Ингушетия",
                    "reference_url": "https://mapcarta.com/Magas"
                })
            with supplemental.open("w", encoding="utf-8", newline="") as handle:
                writer = csv.DictWriter(handle, fieldnames=[
                    "osm_node_id", "settlement_name", "region_name",
                    "pcgn_latitude", "pcgn_longitude", "osm_latitude",
                    "osm_longitude", "osm_reference_url"
                ], delimiter=";")
                writer.writeheader()
                writer.writerow({
                    "osm_node_id": "34395341",
                    "settlement_name": "Магас",
                    "region_name": "Республика Ингушетия",
                    "pcgn_latitude": "43.166667",
                    "pcgn_longitude": "44.8",
                    "osm_latitude": "43.1666497",
                    "osm_longitude": "44.8048191",
                    "osm_reference_url": "https://mapcarta.com/Magas"
                })
            candidates, missing = MODULE.collect_candidates(register, supplemental)
            self.assertEqual(len(candidates), 1)
            self.assertEqual(candidates[0]["node_id"], "34395341")
            self.assertEqual(missing, [])

    def test_parse_nodes_xml_returns_multiple_node_ids(self):
        xml = b'<osm><node id="1" lat="43.1" lon="44.8" version="1" timestamp="2026-01-01T00:00:00Z"><tag k="place" v="city"/></node><node id="2" lat="54.7" lon="55.9" version="2" timestamp="2026-01-02T00:00:00Z"><tag k="place" v="town"/></node></osm>'
        nodes = MODULE.parse_nodes_xml(xml)
        self.assertEqual(set(nodes), {"1", "2"})
        self.assertEqual(nodes["1"]["tags"]["place"], "city")
        self.assertEqual(nodes["2"]["tags"]["place"], "town")

    def test_haversine(self):
        self.assertAlmostEqual(MODULE.haversine_m(43.166667, 44.8, 43.1667, 44.8048), 389, delta=3)


if __name__ == "__main__":
    unittest.main()
