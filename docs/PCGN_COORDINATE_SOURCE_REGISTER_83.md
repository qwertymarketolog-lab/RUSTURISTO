# PCGN coordinate source register — 83 administrative centres

**Review date:** 2026-12-03  
**Branch:** `data/administrative-centers-verification-2026-12-03`  
**Status:** source-coverage consolidation; coordinates remain provisional

## Purpose

This file consolidates the unchanged PCGN coordinate input and the 26 reference records already held in the independent-review sheet with the 57 append-only reference records from batches 02, 03 and 04.

Machine-readable output:
- `data/catalog/review/pcgn-geonames/pcgn-coordinate-source-register-83.csv`

This is a review register only. It does not replace PCGN coordinates, does not modify `administrative-centers-verification.csv`, and does not publish or verify administrative-centre coordinates.

## Reproducibility and coverage checks performed

| Check | Result |
|---|---:|
| PCGN input rows | 83 |
| Consolidated rows | 83 |
| Unique region slugs | 83 |
| Existing review-sheet rows with a source reference | 26 |
| Batch 02 rows | 22 |
| Batch 03 rows | 11 |
| Batch 04 rows | 24 |
| Append-only batch rows | 57 |
| Duplicate slugs across batches | 0 |
| Overlap between the 26 existing references and the 57 batch rows | 0 |
| PCGN rows without any source reference after consolidation | 0 |
| Stored-vs-recalculated distance differences over 15 m | 0 |

All reference distances in the consolidated register were recalculated from the source coordinates and the unchanged PCGN coordinates using the Haversine formula with a mean Earth radius of 6,371,000 m. The recalculated distances agree with the stored distances to within 15 m for every row.

## Evidence-status breakdown

| Status | Rows | Interpretation |
|---|---:|---|
| `preliminary_source_checked` | 14 | Preliminary source check; not automatically an authoritative or final coordinate |
| `reference_only_same_NGA_family` | 11 | UNGEGN reference explicitly attributes coordinates to NGA GNS; not independent source-family confirmation |
| `reference_provenance_mixed` | 1 | Mixed provenance; must not be described as independent confirmation |
| `osm_reference_not_official` | 56 | Mapcarta/OSM place reference; useful for comparison, not an official administrative coordinate |
| `administrative_association_requires_review` | 1 | Moscow point is the federal-city entity while PCGN associates it with Moscow Oblast; special administrative relationship review required |
| **Total** | **83** | |

The 57 records in batches 02–04 provide coverage of the previous pending queue, not 57 official coordinate confirmations.

## Important distinction: source coverage vs coordinate verification

The project now has a reference source recorded for every one of the 83 PCGN centre rows. This closes the source-collection gap only.

It does **not** establish that:
- every source point represents the same point concept as PCGN (city centre, settlement label point, administrative building, or another feature);
- every Mapcarta/OSM point is independent of GeoNames or other gazetteers;
- the closest point is necessarily the correct point;
- a source point establishes the legal administrative role of the settlement;
- all 83 coordinate pairs are approved for the canonical register.

Large offsets must be reviewed semantically and against official municipal/regional sources. Distance is a triage measure, not an acceptance criterion.

## GeoNames comparison outputs — preserved in GitHub

The exact successful GeoNames run outputs were committed to this branch in commit `3241557` under `data/catalog/review/geonames-pcgn/`. The repository now contains the original `RU.zip`, `admin1CodesASCII.txt`, `manifest.json`, `pcgn-geonames-coordinate-comparison.csv`, `ambiguous-matches.csv`, and `missing-matches.csv`. The separate candidate and legal review files are also preserved.

Run totals: 83 input centres, 75 unique matches, 8 ambiguous groups, 0 missing groups. The GeoNames Russia archive SHA-256 is `4f3210311386517b308e55fc31834ead9507d056bdea8989a4b5530f5d09571d`; the admin1 reference SHA-256 is `2e4867f5397acb056ea26377601b57af37cb4c81399770225018e9e439e91ad3`. These are source provenance facts from the committed manifest, not claims of coordinate approval.

The eight ambiguous groups now have a separate manual review document at `docs/GEONAMES_EIGHT_AMBIGUOUS_CENTERS_MANUAL_REVIEW_2026-12-03.md`. Preferred GeoNames candidates are recorded there, but coordinate acceptance remains review-only and legal evidence maturity varies by region.

## Next review gates

1. **Coordinate validation is now the active priority and is independent of the unfinished legal-publication queue.** Current coverage comprises 14 preliminary checks, 11 same-NGA-family references, 1 mixed-provenance reference, 56 non-official OSM/Mapcarta references, and 1 special administrative-association case. Coverage is not verification.
2. Replace weak OSM/Mapcarta-only evidence with independently traceable source records where possible; capture exact object IDs, geometry type, tags, access date and source lineage.
3. Review the largest PCGN/reference offsets and special administrative-seat relationships (Moscow and Saint Petersburg/Leningrad Oblast).
4. Verify OKATO/OKTMO candidates separately by official schema, classifier level, region parent and effective date; do not promote candidates solely because the exact-name match is unique.
5. Keep legal role verification separate from coordinate verification. Four missing original publications (Nalchik, Elista, Perm, Ulan-Ude) remain open and do not block this work. Only after coordinate/classifier evidence is reviewed, prepare a proposed canonical update; no canonical changes are authorized by this review.


## Initial outlier triage — 2026-12-03

A first seven-city triage batch is recorded in:
- `docs/COORDINATE_OUTLIER_TRIAGE_2026-12-03.md`
- `data/catalog/review/pcgn-geonames/coordinate-outlier-triage-2026-12-03.csv`

The batch prioritizes Ufa, Magas, Saint Petersburg, Krasnoyarsk, Vladivostok, Kemerovo and Petropavlovsk-Kamchatsky. Mapcarta pages expose OSM node IDs for candidate follow-up; raw OSM object metadata (tags, version, timestamp and history) has not yet been independently retrieved. All seven remain triage-only. No coordinate was promoted or copied to the canonical register.

## Protected inputs

- `data/catalog/review/pcgn-administrative-centers-83.csv` — unchanged.
- `data/catalog/administrative-centers-verification.csv` — unchanged.
- `data/catalog/review/pcgn-geonames/independent-coordinate-review-83.csv` — unchanged.
- Batch files 02, 03 and 04 — retained as append-only evidence inputs.

## Raw OSM API evidence snapshot — 2026-12-03

The new fetcher `scripts/fetch-osm-node-evidence.py` retrieved 63/63 unique OSM node objects referenced by the current register and supplemental outlier triage. The run preserved raw XML, object versions, timestamps, tags and SHA-256 hashes in the GitHub Actions artifact:
https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/47182785507

The OSM nodes are useful independent reference evidence but are not official administrative-centre coordinates. Five register rows lacked explicit node IDs; three were recovered from the supplemental triage file, leaving Gorno-Altaisk and Khabarovsk unresolved in the source register. See `docs/COORDINATE_OUTLIER_TRIAGE_2026-12-03.md` for the seven priority outliers and the first official GKGN coordinate found for Vladivostok.

The official Roskadastr GKGN regional PDF fetcher is `scripts/fetch-gkgn-registers.py`; it supports all 89 regions. The current CI run probes two known current PDFs first; both returned HTTP 403 even with verified TLS and browser headers, so no regional PDF was downloaded. The national GKGN CSV endpoint was attempted on both rosreestr.gov.ru host variants; both requests timed out from the GitHub runner, so no national dataset bytes were acquired.


## Official GKGN regional PDF references — 2026-12-04

Ten official regional GKGN PDFs have been found and their settlement-coordinate records transcribed into:
`data/catalog/review/pcgn-geonames/official-gkgn-coordinate-references-2026-12-04.csv`.

The centers are Tula, Veliky Novgorod, Khanty-Mansiysk, Vladivostok, Yekaterinburg, Perm, Samara, Irkutsk, Krasnodar and Kursk. Their GKGN-to-PCGN differences are approximately 3,472 m, 4,328 m, 1,605 m, 1,586 m and 1,349 m respectively. These are settlement-name coordinates, not necessarily administrative-building or city-centroid points. All remain `reference_candidate_only`; no source coordinate was promoted to the canonical register.

Details, original DMS values, GKGN record numbers, source dates and official PDF links:
`docs/OFFICIAL_GKGN_COORDINATE_REFERENCES_2026-12-04.md`.


## Raw OSM API object audit — 2026-12-03

The OSM API 0.6 audit fetched **63/63 explicitly referenced node IDs**, with 0 fetch failures. Two centers in the source register have no explicit OSM node ID: Gorno-Altaysk and Khabarovsk. The raw XML for every fetched node, per-node SHA-256 values, four batch XML files and a structured CSV were preserved in GitHub Actions run 223, artifact `osm-node-evidence-83-centres` (ID 15766531559).

Tag distribution in the 63 fetched nodes:
- `place=city`: 61; `place=town`: 2.
- `capital=4`: 57; `capital=3`: 4; `capital=yes`: 1; blank: 1.
- `admin_level=4`: 51; `admin_level=3`: 3; `admin_level=6`: 2; `admin_level=2`: 1; blank: 6.

Recomputed OSM↔PCGN distances: median ~1,096 m; 35/63 exceed 1 km; 5/63 exceed 3 km. Largest offsets: Ufa ~9,101 m; Saint Petersburg ~5,716 m; Ryazan ~3,285 m; Perm ~3,248 m; Vladivostok ~3,071 m.

These OSM nodes are reference objects, not official administrative-center coordinates. `place=city`, `capital` and `admin_level` tags do not establish that a node is the same point concept as the PCGN coordinate. No OSM coordinate was promoted to the canonical register. OSM attribution and ODbL licensing apply.


## GKGN ↔ OSM cross-check

Ten official GKGN settlement-coordinate records were compared with the seven matching OSM nodes already present in the 63-node API evidence batch. The detailed table is:
- `data/catalog/review/pcgn-geonames/gkgn-osm-crosscheck-2026-12-04.csv`
- `docs/GKGN_OSM_CROSSCHECK_2026-12-04.md`

The comparison reinforces that the records may represent different point concepts. No source is selected automatically and no canonical coordinate was changed.
