# Coordinate reference review — batch 04 (2026-12-03)

## Scope

This batch adds 24 map reference records for the remaining 24 rows in the initial pending queue. It does not modify the PCGN input, the canonical administrative-centres register, or production data.

Machine-readable file:
- `data/catalog/review/pcgn-geonames/coordinate-reference-batch-2026-12-03-04.csv`

## Method and limitations

- Coordinates and OSM node IDs were taken from Mapcarta city/town pages that expose the OpenStreetMap feature and geographic location.
- Distances were recalculated against the unchanged PCGN coordinate using the Haversine formula (mean Earth radius 6,371,000 m).
- Mapcarta pages state that their content can be based on OpenStreetMap, GeoNames, Wikidata, Wikimedia Commons and other sources. These are map reference points, not official administrative coordinates and not necessarily independent source-family confirmation.
- Distance is a triage metric only. No coordinate is accepted or substituted solely because it is closer.
- The Moscow Oblast row is exceptional: PCGN associates Moscow with the oblast as its administrative seat, but the OSM node is the same Moscow federal-city entity. It is not a separate point located within Moscow Oblast. This association needs legal/administrative review and must not be counted as independent geographic confirmation for the oblast.

## Results

| Centre | Reference point (lat, lon) | Distance to PCGN | OSM node |
|---|---:|---:|---|
| Grozny | 43.3197, 45.6934 | 936.5 m | 1522654732 |
| Cheboksary | 56.1400, 47.2481 | 897.1 m | 740732715 |
| Stavropol | 45.0433, 41.9691 | 337.6 m | 36714827 |
| Arkhangelsk | 64.5333, 40.5333 | 886.1 m | 276628719 |
| Irkutsk | 52.2891, 104.2798 | 1,484.6 m | 27505335 |
| Moscow (Moscow Oblast association) | 55.7505, 37.6175 | 226.9 m | 1686293227 |
| Veliky Novgorod | 58.5210, 31.2758 | 650.8 m | 27017589 |
| Oryol | 52.9709, 36.0642 | 1,167.0 m | 27096008 |
| Penza | 53.1953, 45.0190 | 1,116.3 m | 27505663 |
| Pskov | 57.8174, 28.3343 | 1,005.9 m | 27025689 |
| Ryazan | 54.6296, 39.7425 | 3,285.3 m | 27505582 |
| Yuzhno-Sakhalinsk | 46.9574, 142.7274 | 752.6 m | 191723030 |
| Yekaterinburg | 56.8382, 60.6008 | 1,678.7 m | 27503892 |
| Smolensk | 54.7814, 32.0461 | 392.3 m | 27072633 |
| Tambov | 52.7216, 41.4524 | 1,275.1 m | 191725784 |
| Tomsk | 56.4888, 84.9523 | 1,686.5 m | 163043169 |
| Tyumen | 57.1535, 65.5423 | 920.4 m | 27505666 |
| Ulyanovsk | 54.3150, 48.4034 | 1,837.3 m | 711715624 |
| Chelyabinsk | 55.1598, 61.4026 | 1,811.2 m | 27504156 |
| Birobidzhan | 48.7933, 132.9270 | 235.2 m | 191738860 |
| Naryan-Mar | 67.6380, 53.0071 | 1,574.7 m | 191733890 |
| Khanty-Mansiysk | 61.0035, 69.0190 | 922.3 m | 191736223 |
| Anadyr | 64.7317, 177.5061 | 338.5 m | 191736988 |
| Salekhard | 66.5299, 66.6146 | 560.6 m | 176957217 |

## Review notes

- The closest references in this batch are Birobidzhan (235 m), Moscow (227 m; association caveat applies), Stavropol (338 m), Anadyr (339 m), and Smolensk (392 m).
- Ryazan (3.285 km), Tomsk (1.687 km), Yekaterinburg (1.679 km), Naryan-Mar (1.575 km), and Irkutsk (1.485 km) show larger offsets and should be prioritized for point-purpose review.
- Anadyr is represented by an OSM `place=town` feature rather than `place=city`; the page identifies it as the administrative centre of Chukotka Autonomous Okrug. The feature-class difference is retained rather than normalized away.
- No row in this batch is promoted to an official or final coordinate status.

## Progress accounting

The initial review queue contained 57 rows without a reviewed coordinate reference. Batch 02 added 22, batch 03 added 11, and this batch adds 24. The 57-row queue is now covered by 57 reference records across the three append-only batches. This does not mean 57 official coordinates are verified: the references remain provisional map/gazetteer points and still require discrepancy review and, where available, independent official source checks.

The PCGN source file and canonical administrative-centres register remain unchanged. The NGA ZIP workflow remains separate and blocked by the previously documented authoritative DNS resolution failure.
