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
