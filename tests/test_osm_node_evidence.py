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

    def test_haversine(self):
        self.assertAlmostEqual(MODULE.haversine_m(43.166667, 44.8, 43.1667, 44.8048), 389, delta=3)


if __name__ == "__main__":
    unittest.main()
