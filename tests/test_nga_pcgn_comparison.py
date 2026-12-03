import importlib.util, tempfile, zipfile, csv
from pathlib import Path
spec=importlib.util.spec_from_file_location("nga_compare","scripts/compare-nga-pcgn-centers.py")
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)

def test_distance_zero():
    assert m.haversine_m(55,37,55,37)==0

def test_exact_name_and_adm1_and_ambiguous():
    pcgn=[{"region_slug":f"r{i}","region_name":"Region","settlement_name":"Alpha","gns_adm1_code":"RU-01","latitude":"55","longitude":"37"} for i in range(83)]
    gns=[{"full_name":"Alpha","adm1":"RU-01","lat_dd":"55.001","long_dd":"37.001","ufi":"1","dsg":"PPLA"}]
    out,amb,miss=m.compare(pcgn,gns)
    assert len(out)==83 and not amb and not miss
    assert out[0]["match_quality"]=="unique_name_and_adm1_match"
    gns.append({"full_name":"Alpha","adm1":"RU-01","lat_dd":"55.002","long_dd":"37.002","ufi":"2","dsg":"PPLA"})
    out,amb,miss=m.compare(pcgn,gns)
    assert len(amb)==83 and not miss and out[0]["match_quality"]=="ambiguous"

def test_other_adm1_does_not_match():
    pcgn=[{"region_slug":f"r{i}","region_name":"Region","settlement_name":"Alpha","gns_adm1_code":"RU-01","latitude":"55","longitude":"37"} for i in range(83)]
    gns=[{"full_name":"Alpha","adm1":"RU-02","lat_dd":"55","long_dd":"37","ufi":"1","dsg":"PPLA"}]
    out,amb,miss=m.compare(pcgn,gns)
    assert len(miss)==83 and not amb
