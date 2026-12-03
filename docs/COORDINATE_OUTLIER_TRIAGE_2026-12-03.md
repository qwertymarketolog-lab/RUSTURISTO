# Первичная проверка координатных выбросов PCGN ↔ GeoNames — 2026-12-03

**Ветка:** `data/administrative-centers-verification-2026-12-03`  
**Статус:** triage only; ни одна координата не утверждена и не перенесена в канонический реестр.

## Что сделано

Из сохранённого сравнения 83 точек PCGN с GeoNames выделены крупнейшие расстояния. Для первых семи случаев дополнительно проверены публичные карточки Mapcarta, раскрывающие координаты и OSM node ID. Расстояния OSM↔PCGN пересчитаны по Haversine с радиусом Земли 6 371 000 м.

Mapcarta указывает, что карточки построены на данных OpenStreetMap, GeoNames, Wikidata и других источников. Поэтому карточка — навигационный способ найти объект OSM, но не достаточное доказательство независимости без проверки сырого OSM объекта, его тегов, версии и истории.

## Приоритетная партия выбросов

| Город | PCGN ↔ GeoNames | PCGN ↔ OSM/Mapcarta | OSM node | Предварительная интерпретация |
|---|---:|---:|---:|---|
| Уфа | 6 850 м | 9 104 м | 27504327 | Обе контрольные точки заметно смещены относительно PCGN; нужен официальный/муниципальный ориентир и проверка смысла точки |
| Магас | 6 601 м | 389 м | 34395341 | GeoNames выглядит пространственным выбросом; OSM ближе к PCGN, но требуется проверка сырого объекта |
| Санкт-Петербург | 5 648 м | 5 712 м | 27490597 | GeoNames и OSM образуют одну близкую группу; PCGN указывает другую точку. Нужна проверка point concept и административной связи с Ленинградской областью |
| Красноярск | 4 515 м | 2 272 м | 178951928 | OSM ближе к PCGN, но разница всё ещё требует семантической проверки |
| Владивосток | 4 332 м | 3 069 м | 27503886 | OSM ближе к PCGN, но разница остаётся существенной |
| Кемерово | 2 671 м | 2 432 м | 390614421 | Две контрольные точки близки друг к другу, но обе отстоят от PCGN |
| Петропавловск-Камчатский | 2 669 м | 2 373 м | 191667890 | OSM ближе к PCGN; подтвердить, что это точка населённого пункта, а не иной объект |

Полные координаты и ссылки вынесены в машиночитаемую таблицу:
`data/catalog/review/pcgn-geonames/coordinate-outlier-triage-2026-12-03.csv`.

## Проверенные веб-карточки

- Уфа — https://mapcarta.com/Ufa — OSM node 27504327, 54.7261, 55.9475.
- Магас — https://mapcarta.com/Magas — OSM node 34395341, 43.1667, 44.8048.
- Санкт-Петербург — https://mapcarta.com/Saint_Petersburg — OSM node 27490597, 59.9387, 30.3162.
- Красноярск — https://mapcarta.com/Krasnoyarsk — OSM node 178951928, 56.0008, 92.8860.
- Владивосток — https://mapcarta.com/Vladivostok/Map — OSM node 27503886, 43.1151, 131.8856.
- Кемерово — https://mapcarta.com/Kemerovo — OSM node 390614421, 55.3551, 86.0871.
- Петропавловск-Камчатский — https://mapcarta.com/Petropavlovsk-Kamchatsky — OSM node 191667890, 53.0569, 158.6220.

Дополнительное правило источников: UNGEGN в карточках Кемерова, Уфы и ряда других городов прямо указывает NGA GNS как источник координат. Такие записи нельзя считать независимыми от NGA.

## Что не выполнено и что запрещено заключать

- Сырой OSM API для перечисленных node ID в этом проходе не открылся; теги, version, timestamp и историю объектов пока не проверили.
- Не получен официальный геодезический или муниципальный эталон для всех семи городов.
- Близость OSM к PCGN не означает автоматически, что OSM верен.
- Расстояние не является основанием выбрать одну из точек.
- Координаты PCGN, основной CSV и канонический реестр не изменялись.
- Все семь случаев остаются `triage_only`.

## Следующая партия

1. Получить сырой OSM XML/JSON для node ID, зафиксировать теги, версию, timestamp и изменения.
2. Для крупнейших выбросов найти официальный городской/региональный источник координат либо определить точку по официальному административному объекту.
3. Отдельно проверить, что PCGN, GeoNames и OSM сравнивают одинаковый тип точки (label point, городской центр, административное здание).
4. После этого расширять проверку на следующие строки по убыванию расхождения.


## 6. Raw OSM API verification and first official GKGN reference — 2026-12-03/04

### 6.1 OSM objects: raw API fetch completed

The reproducible fetcher `scripts/fetch-osm-node-evidence.py` was run in GitHub Actions. It fetched **63 of 63 unique OSM node IDs**, with 0 HTTP/parse failures. The snapshot contains raw XML for each node, SHA-256 hashes, version, timestamp, changeset, editor, coordinates and all OSM tags.

- Artifact: `osm-node-evidence-83-centres`
- Run: https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/47182785507
- Snapshot time: 2026-12-03T19:14:37Z
- OSM feature tags: 61 nodes `place=city`, 2 nodes `place=town`
- The source-register reconciliation leaves two unresolved missing node IDs (Gorno-Altaisk and Khabarovsk); three missing IDs were recovered from the supplemental triage list (Magas, Krasnoyarsk, Petropavlovsk-Kamchatsky). This is a reference-register completeness issue, not a failed OSM API fetch.

Raw OSM metadata confirms that the seven outlier objects are city/town place nodes, but this does **not** prove that their coordinates are official administrative-centre points. No PCGN coordinate was changed.

### 6.2 Corrected raw OSM distances for the seven priority cases

The CSV `data/catalog/review/pcgn-geonames/coordinate-outlier-triage-2026-12-03.csv` now uses the exact raw API coordinates rather than rounded Mapcarta page approximations.

| City | OSM node | Raw OSM coordinates | PCGN ↔ raw OSM |
|---|---:|---:|---:|
| Уфа | 27504327 | 54.7261409, 55.9474990 | 9,101 м |
| Магас | 34395341 | 43.1666497, 44.8048191 | 391 м |
| Санкт-Петербург | 27490597 | 59.9387320, 30.3162290 | 5,716 м |
| Красноярск | 178951928 | 56.0091173, 92.8725860 | 1,078 м |
| Владивосток | 27503886 | 43.1150678, 131.8855768 | 3,071 м |
| Кемерово | 390614421 | 55.3550907, 86.0871213 | 2,431 м |
| Петропавловск-Камчатский | 191667890 | 53.0199838, 158.6471356 | 2,731 м |

### 6.3 Official GKGN reference found for Vladivostok

The official Roskadastr regional register PDF for Primorsky Krai (register of populated-place geographic names, as of 23.12.2025) lists Vladivostok as a city of regional subordination at **43°07.1' N, 131°54.2' E** (converted: 43.118333, 131.903333).

- Official PDF: https://kadastr.ru/upload/export_kadastr_files/%D0%9F%D1%80%D0%B8%D0%BC%D0%BE%D1%80%D1%81%D0%BA%D0%B8%D0%B9%20%D0%BA%D1%80%D0%B0%D0%B9_202%D0%BD%D0%BF.pdf
- Location in PDF: page 1, line 13 of the extracted table.
- PCGN ↔ GKGN distance: approximately **1,586 м**.
- PCGN ↔ raw OSM distance: 3,071 м.

This is an official geographic-name register coordinate, not a surveyed location of the regional-government building. It is an independent authoritative reference for the city record; it still needs point-concept review before a canonical coordinate is selected.

### 6.4 National GKGN open-data source

The official Russian Federation report to UNGEGN documents a separate Rosreestr open-data dataset, **«Сведения из Государственного каталога географических названий»**, in CSV format. It includes geographic coordinates and administrative-territorial attribution and is listed at:
https://rosreestr.gov.ru/opendata/7706560536svedeniyaizgosudarstvennogokatalogageograficheskikhnazvaniy/

This national CSV is the preferred next source for a systematic 83-centre match. The page/resource has not yet been downloaded or parsed in this pass; do not treat it as an acquired dataset.

### 6.5 Remaining checks

The fetcher `scripts/fetch-gkgn-registers.py` supports all 89 regions, but the current CI pass is deliberately bounded to two known current PDFs (Primorsky Krai and Sverdlovsk Oblast) to diagnose direct-download access without issuing 89 speculative requests. It records URL, status, size and SHA-256. The national Rosreestr CSV is being probed as the preferred systematic source. If direct PDF access works, expand the fetch to the full set; then extract exact city records and compare with PCGN and raw OSM.

OSM data is © OpenStreetMap contributors and is available under ODbL; attribution and applicable database-license obligations must be preserved. Raw XML is retained in the Actions artifact; the script is committed for reproducible re-fetching.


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
