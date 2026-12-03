import importlib.util
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "fetch-rosstat-classifier-docs.py"
SPEC = importlib.util.spec_from_file_location("rosstat_docs", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class RosstatClassifierDocsTests(unittest.TestCase):
    def test_select_resources_uses_nearby_titles_when_anchor_text_is_generic(self):
        links = [
            {"href": "/archive.rar", "text": "RAR", "context_before": "Общероссийский классификатор объектов административно-территориального деления (ОКАТО) ОК 019-95"},
            {"href": "/intro.docx", "text": "DOCX", "context_before": "Общероссийский классификатор территорий муниципальных образований (ОКТМО) Введение к ОКТМО"},
        ] + [
            {"href": f"/volume-{n}.docx", "text": "DOCX", "context_before": f"Том {n}. Федеральный федеральный округ"}
            for n in range(1, 9)
        ]
        okato, intro, volumes = MODULE.select_resources(links, MODULE.PAGE)
        self.assertTrue(okato["url"].endswith("/archive.rar"))
        self.assertTrue(intro["url"].endswith("/intro.docx"))
        self.assertEqual(sorted(volumes), list(range(1, 9)))

    def test_select_resources_identifies_okato_and_all_eight_oktmo_volumes(self):
        links = [
            {"href": "/okato.zip", "text": "Общероссийский классификатор объектов административно-территориального деления (ОКАТО) ОК 019-95"},
            {"href": "/intro.docx", "text": "Введение к ОКТМО"},
        ] + [
            {"href": f"/vol{n}.docx", "text": f"Том {n}. Федеральный округ"} for n in range(1, 9)
        ]
        okato, intro, volumes = MODULE.select_resources(links, MODULE.PAGE)
        self.assertTrue(okato["url"].endswith("/okato.zip"))
        self.assertTrue(intro["url"].endswith("/intro.docx"))
        self.assertEqual(sorted(volumes), list(range(1, 9)))


if __name__ == "__main__":
    unittest.main()
