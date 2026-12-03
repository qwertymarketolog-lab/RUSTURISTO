import importlib.util
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "match-administrative-centers-classifiers.py"
SPEC = importlib.util.spec_from_file_location("classifier_matcher", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class ClassifierCodeStructureTests(unittest.TestCase):
    def test_okato_section_comes_from_code_length_not_control_number(self):
        rows = [
            ["00", "000", "000", "000", "1", "Объекты административно-территориального деления,^ кроме сельских населенных пунктов", "", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["80", "000", "000", "000", "3", "Республика Башкортостан", "г Уфа", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["80", "401", "000", "000", "5", "Уфа", "", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["00", "000", "000", "000", "2", "Сельские населенные пункты", "", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["80", "230", "884", "001", "4", "село Ванзеват", "", "", "000", "0", "31.12.1996", "31.12.1996"],
        ]
        sectioned = list(MODULE.okato_section_rows(rows))
        ufa = next((row, section) for row, section in sectioned if row[5] == "Уфа")
        rural = next((row, section) for row, section in sectioned if row[5] == "село Ванзеват")
        self.assertEqual(ufa[1], 1)
        self.assertEqual(rural[1], 2)
        self.assertEqual(MODULE.official_okato_code(ufa[0], ufa[1]), "80401")
        self.assertEqual(ufa[0][4], "5")  # КЧ is separate from section.
        self.assertEqual(MODULE.official_okato_code(rural[0], rural[1]), "80230884001")

    def test_match_okato_uses_code_length_and_keeps_control_number_separate(self):
        rows = [
            ["00", "000", "000", "000", "1", "Объекты административно-территориального деления,^ кроме сельских населенных пунктов", "", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["80", "000", "000", "000", "3", "Республика Башкортостан", "г Уфа", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["80", "401", "000", "000", "5", "Уфа", "", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["00", "000", "000", "000", "2", "Сельские населенные пункты", "", "", "000", "0", "31.12.1996", "31.12.1996"],
        ]
        register = [{
            "region_slug": "bashkortostan",
            "region_name": "Республика Башкортостан",
            "settlement_name": "Уфа"
        }]
        result = MODULE.match_okato(register, rows, "2026-11-01", "sha")[0]
        self.assertEqual(result["match_status"], "unique_exact_candidate")
        self.assertEqual(result["candidate_code"], "80401000000")
        self.assertEqual(result["official_code_candidate"], "80401")
        self.assertEqual(result["control_number_candidate"], "5")
        self.assertEqual(result["code_section"], 1)

    def test_oktmo_section_one_and_two_have_different_official_code_lengths(self):
        municipality = ["80", "701", "000", "000", "1", "1", "город Уфа", "г Уфа", "", "000", "0", "14.06.2013", "01.01.2014"]
        settlement = ["80", "701", "000", "001", "2", "2", "г Уфа", "", "", "000", "0", "14.06.2013", "01.01.2014"]
        self.assertEqual(MODULE.official_oktmo_code(municipality, 1), "80701000")
        self.assertEqual(MODULE.official_oktmo_code(settlement, 2), "80701000001")
        self.assertEqual(municipality[4], "1")  # КЧ
        self.assertEqual(municipality[5], "1")  # Section 1
        self.assertEqual(settlement[4], "2")    # КЧ
        self.assertEqual(settlement[5], "2")    # Section 2


    def test_okato_subject_rows_support_autonomous_okrug_second_block(self):
        rows = [
            ["00", "000", "000", "000", "1", "Объекты административно-территориального деления, кроме сельских населенных пунктов", "", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["11", "100", "000", "000", "1", "Ненецкий автономный округ (Архангельская область)", "г Нарьян-Мар", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["11", "111", "000", "000", "1", "Нарьян-Мар", "", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["71", "100", "000", "000", "1", "Ханты-Мансийский автономный округ - Югра (Тюменская область)", "г Ханты-Мансийск", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["71", "131", "000", "000", "1", "Ханты-Мансийск", "", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["71", "140", "000", "000", "1", "Ямало-Ненецкий автономный округ (Тюменская область)", "г Салехард", "", "000", "0", "31.12.1996", "31.12.1996"],
            ["71", "171", "000", "000", "1", "Салехард", "", "", "000", "0", "31.12.1996", "31.12.1996"],
        ]
        register = [
            {"region_slug": "nao", "region_name": "Ненецкий автономный округ", "settlement_name": "Нарьян-Мар"},
            {"region_slug": "khmao", "region_name": "Ханты-Мансийский автономный округ - Югра", "settlement_name": "Ханты-Мансийск"},
            {"region_slug": "yanao", "region_name": "Ямало-Ненецкий автономный округ", "settlement_name": "Салехард"},
        ]
        result = MODULE.match_okato(register, rows, "2026-11-01", "sha")
        self.assertEqual([item["match_status"] for item in result], ["unique_exact_candidate"] * 3)
        self.assertEqual([item["candidate_count"] for item in result], [1, 1, 1])
        self.assertEqual([item["official_code_candidate"] for item in result], ["11111", "71131", "71171"])
        self.assertEqual([item["parent_match_status"] for item in result], ["found"] * 3)
        self.assertEqual([item["parent_official_code_candidate"] for item in result], ["11100", "71100", "71140"])


if __name__ == "__main__":
    unittest.main()
