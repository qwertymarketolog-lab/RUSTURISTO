import importlib.util
import tempfile
import unittest
import zipfile
from pathlib import Path

spec=importlib.util.spec_from_file_location("geonames_compare","scripts/compare-geonames-pcgn-centers.py")
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)

class GeoNamesComparisonTests(unittest.TestCase):
    def test_distance_zero(self):
        self.assertEqual(m.distance_m(55,37,55,37),0)

    def test_normalization(self):
        self.assertEqual(m.norm("Орёл"),"орел")
        self.assertEqual(m.norm("Nal’chik"),"nalchik")

    def test_admin1_reference_parse(self):
        rows=m.parse_admin1("RU.01\tAdygeya Republic\tAdygeya Republic\t584222\n".encode())
        self.assertEqual(rows["RU.01"]["geonameid"],"584222")

    def test_ru_zip_schema(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/"RU.zip"
            cols=["1","Alpha","Alpha","Alpha,Alfa","55","37","P","PPLA","RU","","01","0","0","0","1","","","Europe/Moscow","2026-01-01"]
            with zipfile.ZipFile(path,"w") as z: z.writestr("RU.txt","\t".join(cols)+"\n")
            rows,member=m.parse_ru_zip(path.read_bytes())
            self.assertEqual(member,"RU.txt")
            self.assertEqual(rows[0]["admin1_code"],"01")
            self.assertEqual(rows[0]["feature_code"],"PPLA")

    def test_region_scoped_unique_ambiguous_missing(self):
        pcgn=[{"region_slug":f"r{i}","region_name":"Region","settlement_name":"Alpha","name_aliases":"Alpha City","latitude":"55","longitude":"37"} for i in range(83)]
        cross={f"r{i}":{"geonames_admin1_code":"RU.01","geonames_admin1_name":"Adygeya Republic",
            "region_admin1_code":f"RU.{i+1:02d}","region_admin1_name":f"Region {i}",
            "seat_admin1_relationship":"same_administrative_division"} for i in range(83)}
        g=[{"country_code":"RU","feature_class":"P","feature_code":"PPLA","admin1_code":"01","name":"Alpha","asciiname":"Alpha","alternatenames":"Alfa","latitude":"55.001","longitude":"37.001","geonameid":"1","modification_date":"2026-01-01"}]
        out,amb,miss=m.compare(pcgn,cross,g)
        self.assertEqual(out[0]["match_status"],"unique_name_and_admin1")
        g.append({**g[0],"geonameid":"2"})
        out,amb,miss=m.compare(pcgn,cross,g)
        self.assertEqual(len(amb),83)
        self.assertEqual(amb[0]["candidate_geonameids"],"1|2")
        self.assertEqual(amb[0]["candidate_names"],"Alpha|Alpha")
        self.assertEqual(amb[0]["candidate_feature_codes"],"PPLA|PPLA")
        self.assertEqual(amb[0]["candidate_admin1_codes"],"RU.01|RU.01")
        self.assertEqual(amb[0]["candidate_distances_m"].count("|"),1)
        self.assertIn("nearest is not automatically accepted",amb[0]["notes"])
        out,amb,miss=m.compare(pcgn,cross,[{**g[0],"admin1_code":"02"}])
        self.assertEqual(len(miss),83)

    def test_external_seat_can_differ_from_region_admin1(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/"crosswalk.csv"
            lines=["region_slug;geonames_admin1_code;geonames_admin1_name;region_admin1_code;region_admin1_name;seat_admin1_relationship"]
            lines += [f"r{i};RU.{i+100:03d};Seat {i};RU.{i+100:03d};Region {i};same_administrative_division" for i in range(83)]
            lines[1]="r0;RU.48;Moscow;RU.47;Moscow Oblast;administrative_seat_in_separate_federal_city"
            path.write_text("\n".join(lines)+"\n",encoding="utf-8")
            crosswalk=m.read_crosswalk(path)
            self.assertEqual(crosswalk["r0"]["geonames_admin1_code"],"RU.48")
            self.assertEqual(crosswalk["r0"]["region_admin1_code"],"RU.47")

    def test_crosswalk_requires_83_unique_codes(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/"crosswalk.csv"
            lines=["region_slug;geonames_admin1_code;geonames_admin1_name;region_admin1_code;region_admin1_name;seat_admin1_relationship"]
            lines += [f"r{i};RU.{i:02d};Region {i};RU.{i:02d};Region {i};same_administrative_division" for i in range(83)]
            path.write_text("\n".join(lines)+"\n",encoding="utf-8")
            self.assertEqual(len(m.read_crosswalk(path)),83)
            lines[2]=lines[2].replace("RU.01","RU.00")
            path.write_text("\n".join(lines)+"\n",encoding="utf-8")
            with self.assertRaisesRegex(ValueError,"duplicate"):
                m.read_crosswalk(path)

if __name__=="__main__": unittest.main()
