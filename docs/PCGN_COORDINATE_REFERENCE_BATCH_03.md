# Coordinate reference review — batch 03 (2026-12-03)

## Scope and method

This batch adds 11 Mapcarta-displayed OpenStreetMap city-node references. PCGN input coordinates and the canonical register remain unchanged. Distances are recalculated using the Haversine formula with a 6,371,000 m mean Earth radius.

Mapcarta pages expose the OSM node ID and `place=city` feature and show the city/region location. Mapcarta itself notes that its pages may draw on OSM, GeoNames, Wikidata and other sources. Accordingly, these are **OSM reference points**, not official administrative coordinates or independent legal evidence. A matching GeoNames ID, where present, is not independent entity confirmation.

Machine-readable records:
- `data/catalog/review/pcgn-geonames/coordinate-reference-batch-2026-12-03-03.csv`

## Results

| Centre | Reference point (lat, lon) | Distance to PCGN | OSM node |
|---|---:|---:|---|
| Kaliningrad | 54.7101, 20.5106 | 412.9 m | 27048976 |
| Kaluga | 54.5101, 36.2598 | 2,343.7 m | 246459003 |
| Kirov | 58.6036, 49.6666 | 860.5 m | 113548786 |
| Kostroma | 57.7679, 40.9269 | 168.0 m | 148901123 |
| Kurgan | 55.4409, 65.3421 | 1,153.1 m | 179374935 |
| Kursk | 51.7309, 36.1923 | 785.1 m | 27090043 |
| Magadan | 59.5646, 150.8079 | 269.1 m | 2893369031 |
| Moscow | 55.7505, 37.6175 | 226.9 m | 1686293227 |
| Murmansk | 68.9707, 33.0750 | 1,172.1 m | 269342417 |
| Nizhny Novgorod | 56.3265, 44.0051 | 156.0 m | 27505889 |
| Orenburg | 51.7671, 55.0979 | 635.0 m | 27505509 |

## Review notes

- Nizhny Novgorod (156 m), Kostroma (168 m), Magadan (269 m), Moscow (227 m), and Kaliningrad (413 m) have close OSM city-node references. Proximity is not proof that either point represents the intended administrative-centre location.
- Kaluga differs by 2.344 km. UNGEGN also lists a near-exact point, but its coordinate provenance explicitly names NGA GNS; that is the same source family as PCGN and is not independent confirmation.
- Kostroma has an additional UNGEGN/GNS point 57.767222, 40.926111, also from the NGA source family.
- Kirov's Mapcarta page has a district/location description that should be checked against the OSM node's current administrative boundary before accepting the regional affiliation.
- Kurgan must be distinguished from same-name settlements in Perm Krai; this batch uses the Kurgan city page explicitly located in Kurgan Oblast.
- Moscow is one city entity. The page describes it as a federal city while also showing Moscow Oblast in its location metadata. The two register associations (Moscow federal city and Moscow Oblast's administrative-seat relationship) must remain separate; this coordinate point does not prove that Moscow is geographically inside Moscow Oblast.
- The rows remain `osm_reference_not_official`; no coordinates are approved for replacement.

## Progress accounting

The initial review had 57 rows without a reference. Batch 02 added 22 references; this batch adds 11 more. **24 rows remain without a reviewed reference** in the current accounting. The 83-row PCGN source and canonical administrative-centres register have not been modified.

The NGA ZIP workflow remains unchanged and blocked by the previously documented authoritative DNS resolution failure.
