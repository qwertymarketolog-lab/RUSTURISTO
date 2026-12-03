import importlib.util
import tempfile
import unittest
import zipfile
from pathlib import Path

spec=importlib.util.spec_from_file_location("nga_compare","scripts/compare-nga-pcgn-centers.py")
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)

class NgaPcgnComparisonTests(unittest.TestCase):
    def test_distance_zero(self):
        self.assertEqual(m.haversine_m(55,37,55,37),0)

    def test_romanization_normalization(self):
        self.assertEqual(m.norm("Nal’chik"),"nalchik")
        self.assertEqual(m.norm("Orël"),"orel")
        self.assertEqual(m.norm("Nar’yan-Mar"),"naryan mar")

    def test_discover_russia_zip_and_dataset_date(self):
        page='<table><tr><td>Russia</td><td>RUS</td><td>896041</td><td>2026-09-24</td><td><a href="/files/RUS.zip">RUS</a></td></tr></table>'
        url, changed=m.discover_russia_zip(page)
        self.assertEqual(url,"https://geonames.nga.mil/files/RUS.zip")
        self.assertEqual(changed,"2026-09-24")

    def test_load_gns_tabular_schema(self):
        with tempfile.TemporaryDirectory() as tmp:
            archive=Path(tmp)/"Russia.zip"
            with zipfile.ZipFile(archive,"w") as z:
                z.writestr("Russia.txt","ufi\tlat_dd\tlong_dd\tadm1\tfull_name\tdesig_cd\tfc\n1\t55\t37\tRU-01\tAlpha\tPPLA\tP\n")
            rows,member,fields=m.load_gns_rows(archive)
            self.assertEqual(member,"Russia.txt")
            self.assertEqual(rows[0]["full_name"],"Alpha")
            self.assertIn("adm1",fields)

    def test_exact_name_and_adm1_and_ambiguous(self):
        pcgn=[{"region_slug":f"r{i}","region_name":"Region","settlement_name":"Alpha","gns_adm1_code":"RU-01","latitude":"55","longitude":"37"} for i in range(83)]
        gns=[{"full_name":"Alpha","adm1":"RU-01","lat_dd":"55.001","long_dd":"37.001","ufi":"1","desig_cd":"PPLA","fc":"P"}]
        out,amb,miss=m.compare(pcgn,gns)
        self.assertEqual(len(out),83); self.assertFalse(amb); self.assertFalse(miss)
        self.assertEqual(out[0]["match_quality"],"unique_name_and_adm1_match")
        gns.append({"full_name":"Alpha","adm1":"RU-01","lat_dd":"55.002","long_dd":"37.002","ufi":"2","desig_cd":"PPLA","fc":"P"})
        out,amb,miss=m.compare(pcgn,gns)
        self.assertEqual(len(amb),83); self.assertFalse(miss)
        self.assertEqual(out[0]["match_quality"],"ambiguous")

    def test_other_adm1_does_not_match(self):
        pcgn=[{"region_slug":f"r{i}","region_name":"Region","settlement_name":"Alpha","gns_adm1_code":"RU-01","latitude":"55","longitude":"37"} for i in range(83)]
        gns=[{"full_name":"Alpha","adm1":"RU-02","lat_dd":"55","long_dd":"37","ufi":"1","desig_cd":"PPLA","fc":"P"}]
        out,amb,miss=m.compare(pcgn,gns)
        self.assertEqual(len(miss),83); self.assertFalse(amb)


    def test_pcgn_input_requires_complete_unique_crosswalk_and_aliases(self):
        with tempfile.TemporaryDirectory() as tmp:
            source=Path(tmp)/"pcgn.csv"
            rows=["region_slug;region_name;settlement_name;gns_adm1_code;latitude;longitude;name_aliases"]
            for i in range(83):
                rows.append(f"r{i};Region {i};Alpha {i};RU-{i:02d};55;37;Alpha {i}")
            source.write_text("\n".join(rows)+"\n",encoding="utf-8")
            self.assertEqual(len(m.read_pcgn(source)),83)
            rows[2]=rows[2].replace("RU-01","RU-00")
            source.write_text("\n".join(rows)+"\n",encoding="utf-8")
            with self.assertRaisesRegex(ValueError,"Duplicate NGA ADM1"):
                m.read_pcgn(source)
            rows[2]=rows[2].replace("RU-00","RU-01")
            rows[3]=rows[3].rsplit(";",1)[0]+";"
            source.write_text("\n".join(rows)+"\n",encoding="utf-8")
            with self.assertRaisesRegex(ValueError,"name alias"):
                m.read_pcgn(source)

if __name__=="__main__": unittest.main()
