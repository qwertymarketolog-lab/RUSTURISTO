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

## GeoNames comparison outputs

The successful local GeoNames run previously reported 83 input rows, 75 unique matches, 8 ambiguous matches, and 0 missing matches. Its downloaded source archive and manifest were generated in the user's local working tree. The comparison CSV, ambiguity CSV, missing CSV and manifest were not present in the GitHub branch when this register was assembled. Accordingly, the `geonames_*` columns are preserved but blank here; do not infer that GeoNames was not run.

Before declaring the full PCGN/GeoNames comparison reproducible from the repository, commit the exact local run outputs and manifest, including the source archive hashes already recorded by the run. Do not regenerate or overwrite them merely to make this register look complete.

## Next review gates

1. Import and preserve the exact GeoNames run outputs and manifest in the review directory.
2. Review all eight ambiguous GeoNames matches using candidate feature code, administrative affiliation, legal role evidence and source provenance; do not accept a candidate solely by distance or PPLA designation.
3. Review the largest PCGN/reference offsets and all special administrative-seat relationships.
4. Keep legal role verification separate from coordinate verification.
5. Only after these gates are complete, prepare proposed values for the canonical register. No canonical coordinate changes are authorized by this consolidation.

## Protected inputs

- `data/catalog/review/pcgn-administrative-centers-83.csv` — unchanged.
- `data/catalog/administrative-centers-verification.csv` — unchanged.
- `data/catalog/review/pcgn-geonames/independent-coordinate-review-83.csv` — unchanged.
- Batch files 02, 03 and 04 — retained as append-only evidence inputs.
