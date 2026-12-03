import importlib.util
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "fetch-gkgn-registers.py"
SPEC = importlib.util.spec_from_file_location("gkgn_fetch", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class GKGNFetchTests(unittest.TestCase):
    def test_aliases_cover_nonstandard_region_names(self):
        self.assertEqual(MODULE.candidate_names("Кемеровская область - Кузбасс"), [
            "Кемеровская область - Кузбасс", "Кемеровская область"
        ])
        self.assertEqual(MODULE.candidate_names("Приморский край"), ["Приморский край"])

    def test_safe_slug(self):
        self.assertEqual(MODULE.safe_slug("Приморский край"), "приморский-край")


if __name__ == "__main__":
    unittest.main()
