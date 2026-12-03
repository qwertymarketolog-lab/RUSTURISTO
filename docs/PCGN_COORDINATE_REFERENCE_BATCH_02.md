# Coordinate reference review — batch 02 (2026-12-03)

## Scope

This batch records 22 additional reference points for the PCGN administrative-centre coordinate review. It does not alter the 83-row PCGN input, the canonical administrative-centres register, or any production data.

Machine-readable records:
- `data/catalog/review/pcgn-geonames/coordinate-reference-batch-2026-12-03-02.csv`

## Method

- Reference points were taken from Mapcarta pages that expose an OpenStreetMap node ID, `place=city` feature, coordinates, and geographic location.
- Distances were recalculated from the unchanged PCGN latitude/longitude using the Haversine formula (Earth mean radius 6,371,000 m).
- The page's geographic location and the OSM feature identity were checked to reduce same-name/region mix-ups.
- These are **reference points**, not official administrative coordinates. Mapcarta states that its pages can be based on OpenStreetMap, GeoNames, Wikidata and other sources. Where the displayed GeoNames ID is also the same as the comparison candidate, the identity is not independent of GeoNames even though the displayed OSM node is a separate point.
- No nearest-point rule is applied. A distance is a triage signal only; it does not establish that the PCGN point or the reference point is the legally or cartographically correct administrative-centre point.

## Results

| Centre | Reference point (lat, lon) | Distance to PCGN | Reference feature |
|---|---:|---:|---|
| Ulan-Ude | 51.8358, 107.5839 | 1,816.0 m | OSM node 1457469393 |
| Makhachkala | 42.9830, 47.5049 | 766.7 m | OSM node 191644503 |
| Nalchik | 43.4770, 43.5967 | 2,947.2 m | OSM node 93711720 |
| Elista | 46.3073, 44.2692 | 1,028.1 m | OSM node 191648647 |
| Cherkessk | 44.2285, 42.0483 | 948.9 m | OSM node 191638748 |
| Petrozavodsk | 61.7892, 34.3688 | 1,286.6 m | OSM node 26903504 |
| Syktyvkar | 61.6685, 50.8352 | 1,182.9 m | OSM node 191650708 |
| Yoshkar-Ola | 56.6316, 47.8869 | 1,133.8 m | OSM node 191640862 |
| Vladikavkaz | 43.0246, 44.6821 | 1,776.4 m | OSM node 1168567868 |
| Kyzyl | 51.7191, 94.4301 | 1,845.8 m | OSM node 191655065 |
| Izhevsk | 56.8530, 53.2103 | 509.5 m | OSM node 1679639726 |
| Abakan | 53.7207, 91.4406 | 945.1 m | OSM node 1588233141 |
| Perm | 58.0109, 56.2319 | 3,244.5 m | OSM node 27504531 |
| Blagoveshchensk | 50.2600, 127.5337 | 2,246.5 m | OSM node 1643102325 |
| Astrakhan | 46.3498, 48.0326 | 632.0 m | OSM node 4736064990 |
| Belgorod | 50.5956, 36.5873 | 1,764.8 m | OSM node 27119039 |
| Bryansk | 53.2424, 34.3668 | 1,139.2 m | OSM node 27073428 |
| Vladimir | 56.1289, 40.4075 | 1,093.8 m | OSM node 191698855 |
| Volgograd | 48.7082, 44.5153 | 1,588.5 m | OSM node 27504363 |
| Vologda | 59.2189, 39.8934 | 274.4 m | OSM node 26951330 |
| Voronezh | 51.6606, 39.2006 | 1,695.8 m | OSM node 27505044 |
| Ivanovo | 56.9957, 40.9812 | 617.9 m | OSM node 148901125 |

## Additional gazetteer cross-checks

Two entries have a second, non-OSM gazetteer reference surfaced during this batch:
- Makhachkala: Getty Thesaurus of Geographic Names (TGN 1056638), 42.9833, 47.5000; record hierarchy places it in Dagestan.
- Cherkessk: Getty TGN 1051292, 44.2333, 42.0833; record hierarchy places it in Karachayevo-Cherkesiya Republic.

These TGN coordinates are rounded to minutes and describe inhabited-place gazetteer points. They are not presumed to represent an official administrative reference point.

## Review notes

- The closest OSM/Mapcarta references in this batch are Vologda (274 m), Izhevsk (510 m), Astrakhan (632 m), Ivanovo (618 m), and Makhachkala (767 m). Closeness does not itself validate the PCGN coordinate.
- Perm has the largest discrepancy in this batch (3.245 km); its GeoNames match was already ambiguous, so the point purpose and candidate identity require manual resolution.
- Nalchik and Elista also require care because Mapcarta displays the same GeoNames identity as the candidate being compared. The OSM node is a separate coordinate reference, but this is not independent entity identification.
- Ulan-Ude has an OSM city node distinct from the GeoNames PPLA candidate; the OSM point is 1.816 km from PCGN. Neither should be accepted solely by distance.
- The page for Blagoveshchensk explicitly places the city in Amur Oblast; a separate same-name town exists in Bashkortostan, so region affiliation must remain part of matching.
- The 22 rows are marked `osm_reference_not_official`. They are not final verified coordinates and do not authorize any change to the PCGN input.

## Progress accounting

The prior 83-row review register had 57 rows with no reference reviewed. This batch adds a reference record for 22 of those rows, leaving **35 rows without a reviewed coordinate reference** in that register's current accounting. The original 83-row register remains unchanged; this batch is a separate append-only review artifact.

The NGA archive workflow remains unchanged and blocked by the documented authoritative DNS resolution failure. This OSM/Mapcarta batch does not substitute for the pending reproducible NGA ZIP acquisition.
