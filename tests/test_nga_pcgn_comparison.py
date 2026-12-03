import importlib.util
import unittest

spec=importlib.util.spec_from_file_location("nga_compare","scripts/compare-nga-pcgn-centers.py")
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)

class NgaPcgnComparisonTests(unittest.TestCase):
    def test_distance_zero(self):
        self.assertEqual(m.haversine_m(55,37,55,37),0)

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

if __name__=="__main__": unittest.main()
