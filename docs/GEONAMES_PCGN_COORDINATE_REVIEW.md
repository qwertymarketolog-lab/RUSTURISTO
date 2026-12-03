# GeoNames ↔ PCGN: сверка координат 83 административных центров

## Назначение

Процесс загружает официальные файлы GeoNames Russia (RU.zip) и admin1CodesASCII.txt, фиксирует URL, HTTP Last-Modified (если сервер его передал), время получения, размер и SHA-256. Сопоставление выполняется по нормализованным вариантам названия населённого пункта внутри явно заданного GeoNames ADM1 региона.

GeoNames ADM1-коды отличаются от GENC ADM1 кодов NGA. Поэтому используется отдельный файл data/catalog/review/geonames-admin1-crosswalk-83.csv. Каждый код и английское имя сверяются с официальным admin1CodesASCII.txt; присутствие кода дополнительно проверяется в RU.zip.

## Официальные источники

- GeoNames Data & Web Services: https://www.geonames.org/export/
- Каталог выгрузок: https://download.geonames.org/export/dump/
- Russia extract: https://download.geonames.org/export/dump/RU.zip
- ADM1 reference: https://download.geonames.org/export/dump/admin1CodesASCII.txt
- Формат данных: https://download.geonames.org/export/dump/readme.txt

GeoNames публикует ежедневные выгрузки и отдельные архивы стран. Russia extract содержит geonameid, name, asciiname, alternatenames, координаты, feature class/code и административные коды. Учитываются только населённые пункты класса P и коды PPL/PPLC/PPLA*.

## Входы

- pcgn-administrative-centers-83.csv: существующие координаты PCGN и алиасы; файл не изменяется.
- geonames-admin1-crosswalk-83.csv: отдельное соответствие 83 region_slug → GeoNames ADM1 code/name.

Crosswalk содержит коды RU.xx из справочника GeoNames. Они не являются кодами NGA GENC RU-xx. Для каждой строки отдельно фиксируются ADM1 фактического административного центра (geonames_admin1_code) и ADM1 субъекта (region_admin1_code). При каждом запуске оба кода и их названия проверяются по скачанному справочнику, а присутствие кодов — по архиву страны.\n\nДва особых случая намеренно отмечены как административный центр в отдельном федеральном городе: Москва для Московской области (субъект RU.47, город-центр RU.48) и Санкт-Петербург для Ленинградской области (субъект RU.42, город-центр RU.66). Это не ошибка crosswalk: GeoNames относит сами города к собственным федеральным единицам. Результаты по этим двум строкам должны сохранять эту оговорку и проходить ручную проверку.

## Запуск

```bash
python3 scripts/compare-geonames-pcgn-centers.py \
  --pcgn-csv data/catalog/review/pcgn-administrative-centers-83.csv \
  --crosswalk-csv data/catalog/review/geonames-admin1-crosswalk-83.csv \
  --out-dir data/catalog/review/geonames-pcgn
```

Для ручного переноса официальных файлов:

```bash
python3 scripts/compare-geonames-pcgn-centers.py \
  --pcgn-csv data/catalog/review/pcgn-administrative-centers-83.csv \
  --crosswalk-csv data/catalog/review/geonames-admin1-crosswalk-83.csv \
  --ru-zip /path/to/RU.zip --admin1-file /path/to/admin1CodesASCII.txt
```

## Результаты

- RU.zip и admin1CodesASCII.txt — оригинальные файлы, если их загружал скрипт;
- manifest.json — URL, Last-Modified, время получения, SHA-256 и статистика;
- pcgn-geonames-coordinate-comparison.csv — 83 строки сравнения, расстояние, GeoNames ID, ADM1 и feature code;
- ambiguous-matches.csv — несколько совпадений в одном ADM1;
- missing-matches.csv — совпадений нет.

Уникальное совпадение по имени и ADM1 не означает юридическую верификацию. Расстояние — разница между опубликованными точками, а не оценка геодезической точности.

## Инварианты

- Ровно 83 уникальных region_slug и 83 уникальных GeoNames ADM1 code.
- PCGN-файл и канонический administrative-centers-verification.csv не изменяются.
- Координаты не заменяются автоматически.
- NGA workflow и его исходники остаются без изменений; NGA-процесс отложен.
- Результаты остаются review-only до ручной проверки.

## Текущий статус на 2026-12-03

- Созданы отдельный 83-строчный GeoNames ADM1 crosswalk, скрипт, unit-тесты, документация и GitHub Actions workflow.
- В crosswalk отдельно смоделированы два административных центра за пределами субъекта: Москва для Московской области и Санкт-Петербург для Ленинградской области. Региональные ADM1-коды и ADM1-коды самих городов не смешиваются.
- Источники, crosswalk и PCGN input готовы к запуску; исходные ZIP, Last-Modified, SHA-256 и сравнительные CSV ещё не получены. Полный прогон нельзя считать выполненным до успешного запуска workflow или локального запуска на машине с доступом к download.geonames.org.
- Основной реестр и PCGN input не изменялись. NGA-процесс не изменялся.
- Для проверки локально: `python3 -m unittest discover -s tests -p 'test_geonames_pcgn_comparison.py' -v`.
- Workflow: `.github/workflows/geonames-pcgn-review.yml`; его можно запустить вручную в GitHub Actions на рабочей ветке.
