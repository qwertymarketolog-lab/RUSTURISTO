import importlib.util
import ssl
import unittest
import urllib.error
from pathlib import Path
from unittest.mock import patch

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

    @patch.object(MODULE.urllib.request, "urlopen", side_effect=urllib.error.HTTPError(
        "https://example.test/file.pdf", 403, "Forbidden", {}, None
    ))
    def test_http_403_is_forbidden_and_not_retried(self, mocked):
        with self.assertRaises(MODULE.FetchFailure) as caught:
            MODULE.fetch_pdf("https://example.test/file.pdf")
        self.assertEqual(caught.exception.status, "forbidden")
        self.assertEqual(mocked.call_count, 1)

    @patch.object(MODULE.urllib.request, "urlopen", side_effect=urllib.error.HTTPError(
        "https://example.test/file.pdf", 404, "Not Found", {}, None
    ))
    def test_http_404_is_not_found(self, mocked):
        with self.assertRaises(MODULE.FetchFailure) as caught:
            MODULE.fetch_pdf("https://example.test/file.pdf")
        self.assertEqual(caught.exception.status, "not_found")
        self.assertEqual(mocked.call_count, 1)

    def test_unverified_or_guessed_pdf_urls_are_not_accepted(self):
        self.assertFalse(MODULE.validate_official_pdf_url("https://kadastr.ru/upload/export_kadastr_files/guessed.pdf"))
        self.assertTrue(MODULE.validate_official_pdf_url("https://cgkipd.ru/files/verified.pdf"))
        self.assertFalse(MODULE.validate_official_pdf_url("http://cgkipd.ru/files/verified.pdf"))

    @patch.object(MODULE.urllib.request, "urlopen", side_effect=ssl.SSLError("certificate verify failed"))
    def test_tls_failure_is_classified(self, mocked):
        with self.assertRaises(MODULE.FetchFailure) as caught:
            MODULE.fetch_pdf("https://example.test/file.pdf")
        self.assertEqual(caught.exception.status, "tls_error")


if __name__ == "__main__":
    unittest.main()
