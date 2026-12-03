# PCGN / GeoNames coordinate discrepancy review

**Review date:** 2026-12-03  
**Branch:** data/administrative-centers-verification-2026-12-03  
**Scope:** manual review of the largest coordinate differences in the 83-centre PCGN/GeoNames comparison.  
**Status:** preliminary evidence review; no canonical coordinates or main register changed.

## Interpretation

The PCGN table labels its values as "Centre location". GeoNames supplies a point for its populated-place record. A distance between the two is not, by itself, evidence that either coordinate is wrong: the sources may represent different reference points within the same settlement.

The PCGN Russia factfile is a source of the 83 centre-location coordinates:
- https://assets.publishing.service.gov.uk/media/68419a05578282a4b102c093/Russia_Toponymic_Factfile.pdf
- GOV.UK publication page (last updated 30 November 2026): https://www.gov.uk/government/publications/toponymic-factfiles

## Cases with independent corroboration

| Centre | PCGN point | GeoNames point | Difference | Independent evidence | Preliminary assessment |
|---|---|---|---:|---|---|
| Ufa | 54.785278, 56.045556 | 54.743060, 55.967790 (ID 479561) | 6,850.3 m | UNGEGN city record identifies its coordinate source as NGA GEOnet Names Server and gives 54.775, 56.0375: https://ungegn.un.org/dashboard/cities/details?id=1693 | Independent NGA-derived point is much closer to PCGN than to GeoNames. GeoNames coordinate requires review; do not replace either point yet. |
| Magas | 43.166667, 44.800000 | 43.222570, 44.772610 (ID 6313621) | 6,600.8 m | Yandex Maps gives 43.166787, 44.803574: https://yandex.com/maps/geo/magas/53119697/ ; Mapcarta gives 43.1667, 44.8048: https://mapcarta.com/Magas | Two independent map references closely corroborate PCGN. GeoNames coordinate is a strong outlier and should be checked against the source record/history. |
| Saint Petersburg | 59.894444, 30.264167 | 59.938630, 30.314130 (ID 498817) | 5,647.6 m | UNGEGN city record identifies NGA GNS as coordinate source and gives exactly 59.894444, 30.264167: https://ungegn.un.org/dashboard/cities/details?id=1680 | PCGN point is independently corroborated by the UNGEGN GNS-sourced record. GeoNames identifies the correct city and PPLA role but its coordinate is a different point. Same city appears twice in comparison because it serves as centre for Leningrad Oblast and for the federal city; this is expected. |
| Vladivostok | 43.121111, 131.922500 | 43.105620, 131.873530 (ID 2013348) | 4,332.2 m | UNGEGN city record identifies NGA GNS as source and gives 43.128056, 131.901111: https://ungegn.un.org/dashboard/cities/details?id=1705 | Independent NGA-derived point is closer to PCGN than to GeoNames. Keep both coordinates pending a point-purpose check. |

## Other high-distance cases requiring the same treatment

The following unique GeoNames matches exceed 2 km and remain unresolved:
- Krasnoyarsk — 4,515.1 m
- Kemerovo — 2,671.0 m
- Petropavlovsk-Kamchatsky — 2,669.2 m
- Gorno-Altaysk — 2,521.3 m
- Khabarovsk — 2,503.2 m
- Barnaul — 2,377.7 m
- Omsk — 2,172.7 m
- Lipetsk — 2,158.0 m
- Novosibirsk — 2,098.9 m

Also retain all other rows from the generated comparison CSV for the final review; the list above is a priority queue, not an exhaustive list of discrepancies.

## Rules for the next review pass

1. Verify that each candidate still refers to the correct settlement and first-order administrative division.
2. Compare PCGN with an independent source whose coordinate provenance is stated (prefer NGA GNS / UNGEGN record, then an official regional or municipal source).
3. Determine whether the coordinate denotes a city reference point, administrative building, historic centre, or another feature. Do not assume these are interchangeable.
4. Preserve source coordinates and source IDs separately. Do not average coordinates.
5. Do not modify `administrative-centers-verification.csv`, the PCGN input CSV, or published settlement records during review.
6. GeoNames remains a name/feature/coordinate cross-check, not legal evidence for administrative status.

## Known limitations

- NGA ZIP retrieval from `geonames.nga.mil` is still blocked by the authoritative DNS failure recorded in the NGA review. The UNGEGN records above expose NGA GNS as their coordinate source, but are not a substitute for the requested archived NGA Russia ZIP comparison.
- The four independent cases above do not settle the remaining 10+ km/2+ km cohort or establish a universal preferred coordinate source.
- The eight GeoNames ambiguous matches remain excluded from unique-match distance analysis until manually resolved.


## Second review pass: nine centres with differences above 2 km

Independent/reference coordinates below are compared to the PCGN point and the GeoNames point. Distances in the final column are recalculated with the same spherical great-circle method (rounded to 0.1 m); they are not new source coordinates.

| Centre | PCGN | GeoNames | Independent/reference coordinate | Distance to PCGN | Source and interpretation |
|---|---|---|---|---:|---|
| Krasnoyarsk | 56.018333, 92.867222 | 56.037420, 92.931360 | 56.0008, 92.8860 | 2,272.3 m | Mapcarta page identifies an OSM city node (place=city): https://mapcarta.com/Krasnoyarsk . It is closer to PCGN than GeoNames, but remains an OSM reference point, not an official administrative point. |
| Kemerovo | 55.333333, 86.083333 | 55.354170, 86.104350 | 55.333333, 86.083333 | 0.0 m | UNGEGN City Details (ID 1598) explicitly gives NGA GNS as coordinate source: https://ungegn.un.org/dashboard/cities/details?id=1598 . This independently accessible reference reproduces PCGN exactly; it is not independent of NGA provenance. |
| Petropavlovsk-Kamchatsky | 53.044444, 158.650833 | 53.063930, 158.627510 | 53.0569, 158.6220 | 2,373.3 m | Mapcarta identifies an OSM place=city node: https://mapcarta.com/Petropavlovsk-Kamchatsky . This point is marginally closer to PCGN than GeoNames (2,669.2 m), but does not settle which city reference point is intended. |
| Gorno-Altaysk | 51.956111, 85.955000 | 51.960560, 85.918920 | 51.9578, 85.9637 | 625.0 m | Mapcarta identifies an OSM place=city node: https://mapcarta.com/Gorno-Altaisk . It is substantially closer to PCGN than GeoNames. |
| Khabarovsk | 48.482778, 135.083889 | 48.462040, 135.097100 | 48.4813, 135.0763 | 583.0 m | Mapcarta identifies an OSM place=city node: https://mapcarta.com/Khabarovsk . It is substantially closer to PCGN than GeoNames. OSM Wiki separately gives rounded 48.47, 135.09: https://wiki.openstreetmap.org/wiki/Khabarovsk . |
| Barnaul | 53.360556, 83.763611 | 53.361990, 83.727860 | 53.360556, 83.763611 | 0.0 m | UNGEGN City Details (ID 1569) explicitly gives NGA GNS as coordinate source: https://ungegn.un.org/dashboard/cities/details?id=1569 . Exact reproduction of PCGN; same NGA provenance, not a wholly independent geodetic survey. |
| Omsk | 55.000000, 73.400000 | 54.992440, 73.368590 | 55.000000, 73.400000 | 0.0 m | UNGEGN City Details (ID 1649) explicitly gives NGA GNS as coordinate source: https://ungegn.un.org/dashboard/cities/details?id=1649 . Exact reproduction of PCGN; same NGA provenance. |
| Lipetsk | 52.603056, 39.570833 | 52.587600, 39.551510 | 52.618611, 39.568889 | 1,734.6 m | UNGEGN City Details (ID 1614) gives NGA GNS as coordinate source: https://ungegn.un.org/dashboard/cities/details?id=1614 . This reference is closer to PCGN than GeoNames, but differs from PCGN by about 1.7 km. |
| Novosibirsk | 55.041389, 82.934722 | 55.022590, 82.931750 | 55.041111, 82.934444 | 35.6 m | UNGEGN City Details (ID 1644) gives NGA GNS as coordinate source: https://ungegn.un.org/dashboard/cities/details?id=1644 . Very close to PCGN (35.6 m), versus 2,098.9 m for GeoNames; same NGA provenance. |

### Provisional findings

- For Krasnoyarsk, Gorno-Altaysk, Khabarovsk, and Novosibirsk, the retrieved OSM/UNGEGN reference point is materially closer to PCGN than to the GeoNames point.
- For Kemerovo, Barnaul, and Omsk, UNGEGN reproduces PCGN exactly and explicitly attributes its coordinates to NGA GNS. This is corroboration of the PCGN transcription, but not an independent source family.
- For Petropavlovsk-Kamchatsky, the OSM city node is only slightly closer to PCGN than the GeoNames point; retain as unresolved.
- For Lipetsk, the UNGEGN/NGA point is closer to PCGN, but both sources differ by more than 1 km; retain as unresolved.
- GeoNames itself warns that GNS coordinates are approximate and intended for finding places. GeoNames coordinate distance alone must not be treated as a quality verdict.

No canonical coordinates, PCGN input, or main register were changed. The NGA Russia ZIP acquisition workflow remains blocked by the previously documented authoritative DNS issue; UNGEGN references that attribute their points to NGA GNS do not replace a reproducible archived NGA ZIP run.


## Consolidated independent-coordinate review register

A separate 83-row register is now maintained at
`data/catalog/review/pcgn-geonames/independent-coordinate-review-83.csv`.

It preserves the PCGN input coordinates and records, where already reviewed:
- the GeoNames ID and point from the user's successful comparison output;
- the independent/reference source and its URL;
- the reference coordinate and its provenance;
- the recalculated distance from that reference point to PCGN;
- a preliminary status and reviewer note.

Snapshot of this register at commit 7f34a06:
- 83 PCGN centre rows total;
- 14 rows have preliminary independent-source references recorded (the Saint Petersburg point appears twice because it is associated with two administrative subjects);
- 69 rows remain pending independent-source review;
- the eight ambiguous GeoNames matches remain unresolved and are not treated as accepted matches.

The 14 populated rows are a triage record, not a final verification. In particular, UNGEGN records that cite NGA GNS are a traceable corroboration of NGA-derived points, not an independent source family. OSM/Mapcarta and Yandex references are reference points with their own feature semantics, not official administrative coordinates.

No PCGN source coordinate or canonical administrative-centres register has been changed. The independent review CSV is a separate working artifact.


## Next batch: seven UNGEGN reference records (same NGA source family)

The following records were located in the UNGEGN city dashboard. Each page explicitly identifies NGA GEOnet Names Server (GNS) as the coordinate source. They are therefore traceable NGA-derived references, not independent source-family validation. Distances below are recalculated from the PCGN point.

| Centre | UNGEGN coordinate (lat, lon) | Distance to PCGN | Assessment |
|---|---|---:|---|
| Tula | 54.20544005, 37.60931935 | 2,294.5 m | The UNGEGN/GNS reference is about 2.3 km from PCGN. Requires checking the underlying GNS feature and intended city reference point. |
| Saratov | 53.116667, 54.866667 | 626,470.0 m | Severe anomaly: this point is hundreds of kilometres from Saratov. Treat the UNGEGN record as internally suspect; do not use it as a coordinate candidate until corrected against the source record. |
| Tver | 56.8596764, 35.8770159 | 112.2 m | Close to PCGN; same NGA GNS source family. |
| Yaroslavl | 57.616667, 39.866667 | 758.5 m | Under 1 km from PCGN; same NGA GNS source family. |
| Chita | 52.03171211, 113.5008667 | 5.5 m | Near-exact match to PCGN; same NGA GNS source family. |
| Samara | 53.200065, 50.150002 | 7.2 m | Near-exact match to PCGN; same NGA GNS source family. |
| Rostov-on-Don | 47.236389, 39.713889 | 904.2 m | Under 1 km from PCGN; same NGA GNS source family. |

UNGEGN record pages:
- Tula: https://ungegn.un.org/dashboard/cities/details?id=1690
- Saratov: https://ungegn.un.org/dashboard/cities/details?id=1671
- Tver: https://ungegn.un.org/dashboard/cities/details?id=1691
- Yaroslavl: https://ungegn.un.org/dashboard/cities/details?id=1713
- Chita: https://ungegn.un.org/dashboard/cities/details?id=1580
- Samara: https://ungegn.un.org/dashboard/cities/details?id=1668
- Rostov-on-Don: https://ungegn.un.org/dashboard/cities/details?id=1663

The review register marks these seven rows `reference_only_same_NGA_family`. Saratov is explicitly marked anomalous. No coordinates were changed in PCGN input or the canonical register.


## Register status after the next UNGEGN batch

At commit 5a6c483 the 83-row register contains:
- 14 rows with preliminary reference coordinates from the first review batches;
- 7 additional rows with UNGEGN coordinates explicitly sourced from NGA GNS (reference-only, same source family);
- 62 rows still pending a coordinate reference review.

The 62 pending rows comprise the remaining unique GeoNames matches plus the eight ambiguous rows. The register has one row per PCGN input row, including both administrative associations for Saint Petersburg and Moscow where applicable. A source reference being present does not mean the row is verified or that the reference coordinate should replace PCGN.


## Additional verified UNGEGN records: five centres

The following UNGEGN detail pages were opened and the displayed city names, coordinates, and provenance fields checked directly.

| Centre | UNGEGN point (lat, lon) | Distance to PCGN | Provenance / assessment |
|---|---|---:|---|
| Maykop | 44.607778, 40.105833 | 0.0 m | Page identifies Maykop and NGA GNS; exact coordinate match to PCGN. |
| Krasnodar | 45.032778, 38.976944 | 1,329.7 m | Page identifies Krasnodar and NGA GNS; same source family, not independent validation. |
| Saransk | 54.183333, 45.183333 | 545.7 m | Page identifies Saransk and NGA GNS; same source family. |
| Kazan | 55.750000, 49.133333 | 4,349.2 m | Page identifies Kazan and NGA GNS; same source family; different city reference point remains possible. |
| Yakutsk | 62.033889, 129.730000 | 159.4 m | Page identifies Yakutsk, but its coordinate-source field says a named UNGEGN expert while its DMS-source field says NGA GNS. Marked mixed provenance; do not count as clean NGA corroboration. |

Direct UNGEGN records:
- Maykop: https://ungegn.un.org/dashboard/cities/details?id=1616
- Krasnodar: https://ungegn.un.org/dashboard/cities/details?id=1609
- Saransk: https://ungegn.un.org/dashboard/cities/details?id=1669
- Kazan: https://ungegn.un.org/dashboard/cities/details?id=1597
- Yakutsk: https://ungegn.un.org/dashboard/cities/details?id=1712

### Saratov anomaly rechecked

The UNGEGN detail page `https://ungegn.un.org/dashboard/cities/details?id=1671` was opened directly. It explicitly labels the record Saratov while displaying 53.116667, 54.866667 and naming NGA GNS as coordinate source. This is therefore a source-record anomaly, not a mistaken page lookup. The point is about 626 km from the PCGN Saratov point. It remains quarantined and must not be used as an independent coordinate candidate.

### Corrected review progress

At commit cf51799 the 83-row review register has:
- 14 rows with first-batch preliminary references;
- 7 additional rows from the previous UNGEGN batch;
- 5 additional rows from this batch;
- 57 rows still pending independent-source review.

The UNGEGN references that identify NGA GNS are traceable reproductions of the same source family. They are useful for source cross-checking and transcription control, but they do not satisfy the requirement for a fully independent coordinate source. No canonical coordinates were changed.
