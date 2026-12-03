import importlib.util
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "fetch-gkgn-open-data.py"
SPEC = importlib.util.spec_from_file_location("gkgn_open_data", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class GKGNOpenDataTests(unittest.TestCase):
    def test_select_resources_separates_data_and_structure(self):
        links = [
            {"href": "/opendata/id/data-20261201T1201-structure-abc.csv", "text": "Набор данных"},
            {"href": "/opendata/id/structure-abc.csv", "text": "Структура"},
            {"href": "/opendata/id/meta.csv", "text": "Метаданные"},
        ]
        data, structure = MODULE.select_resources(links, "https://rosreestr.gov.ru/opendata/id/")
        self.assertEqual(len(data), 1)
        self.assertEqual(len(structure), 1)
        self.assertTrue(data[0]["url"].endswith("data-20261201T1201-structure-abc.csv"))
        self.assertTrue(structure[0]["url"].endswith("structure-abc.csv"))


if __name__ == "__main__":
    unittest.main()
