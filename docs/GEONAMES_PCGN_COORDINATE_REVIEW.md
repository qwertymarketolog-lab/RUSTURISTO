# GeoNames ↔ PCGN: сверка координат 83 административных центров

## Назначение

Процесс загружает официальные файлы GeoNames Russia (RU.zip) и admin1CodesASCII.txt, фиксирует URL, HTTP Last-Modified, время получения, размер и SHA-256. Сопоставление выполняется по нормализованным вариантам названия населённого пункта внутри явно заданного GeoNames ADM1 региона.

GeoNames ADM1-коды отличаются от GENC ADM1 кодов NGA. Поэтому используется отдельный файл data/catalog/review/geonames-admin1-crosswalk-83.csv. Каждый код и английское имя сверяются с официальным admin1CodesASCII.txt; присутствие кода дополнительно проверяется в RU.zip.

## Официальные источники

- GeoNames Data & Web Services: https://www.geonames.org/export/
- Каталог выгрузок: https://download.geonames.org/export/dump/
- Russia extract: https://download.geonames.org/export/dump/RU.zip
- ADM1 reference: https://download.geonames.org/export/dump/admin1CodesASCII.txt
- Формат данных: https://download.geonames.org/export/dump/readme.txt
- GeoNames Feature Codes: https://www.geonames.org/export/codes.html

GeoNames публикует ежедневные выгрузки и отдельные архивы стран. Russia extract содержит geonameid, name, asciiname, alternatenames, координаты, feature class/code и административные коды. Учитываются только населённые пункты класса P и коды PPL/PPLC/PPLA*.

Для интерпретации неоднозначностей важны определения GeoNames: PPLA — seat of a first-order administrative division; PPL — обычный населённый пункт; PPLX — часть/район населённого пункта. PPLA является сильным признаком того, что запись представляет административный центр первого уровня, но не заменяет проверку регионального закона или иного первичного правового источника.

## Входы

- pcgn-administrative-centers-83.csv: существующие координаты PCGN и алиасы; файл не изменяется.
- geonames-admin1-crosswalk-83.csv: отдельное соответствие 83 region_slug → GeoNames ADM1 code/name.

Crosswalk содержит коды RU.xx из справочника GeoNames. Они не являются кодами NGA GENC RU-xx. Для каждой строки отдельно фиксируются ADM1 фактического административного центра (geonames_admin1_code) и ADM1 субъекта (region_admin1_code). При каждом запуске оба кода и их названия проверяются по скачанному справочнику, а присутствие кодов — по архиву страны.

Два особых случая намеренно отмечены как административный центр в отдельном федеральном городе: Москва для Московской области (субъект RU.47, город-центр RU.48) и Санкт-Петербург для Ленинградской области (субъект RU.42, город-центр RU.66). Это не ошибка crosswalk: GeoNames относит сами города к собственным федеральным единицам. Результаты по этим двум строкам должны сохранять эту оговорку и проходить ручную проверку.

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
- ambiguous-matches.csv — несколько совпадений в одном ADM1; содержит geonameid, названия, координаты, расстояния до PCGN, feature code и ADM1-код каждого кандидата. Кандидаты отсортированы по расстоянию только для удобства проверки: ближайший автоматически не выбирается;
- ambiguous-candidate-review.csv — отдельная экспертная предварительная оценка восьми неоднозначных строк. В ней выбран кандидат с кодом PPLA как наиболее релевантный по типу объекта; это рекомендация для ручной проверки, не юридическое подтверждение и не автоматическое снятие статуса ambiguous;
- missing-matches.csv — совпадений нет.

Уникальное совпадение по имени и ADM1 не означает юридическую верификацию. Расстояние — разница между опубликованными точками, а не оценка геодезической точности.

## Инварианты

- Ровно 83 уникальных region_slug и 83 уникальных GeoNames ADM1 code.
- PCGN-файл и канонический administrative-centers-verification.csv не изменяются.
- Координаты не заменяются автоматически.
- NGA workflow и его исходники остаются без изменений; NGA-процесс отложен.
- Результаты остаются review-only до ручной проверки и правового подтверждения административной роли.

## Текущий статус на 2026-12-03

- Повторный локальный полный прогон выполнен 2026-12-03 в 17:49:31 UTC на официальных GeoNames файлах.
- RU.zip: Last-Modified `Thu, 03 Dec 2026 02:54:09 GMT`; SHA-256 `4f3210311386517b308e55fc31834ead9507d056bdea8989a4b5530f5d09571d`; размер 15 264 618 байт.
- admin1CodesASCII.txt: Last-Modified `Thu, 03 Dec 2026 02:56:04 GMT`; SHA-256 `2e4867f5397acb056ea26377601b57af37cb4c81399770225018e9e439e91ad3`; размер 151 571 байт.
- Обработано 413 139 записей RU.zip; проверено 83 региональных и 83 seat ADM1-кода; два административных центра находятся в отдельных федеральных городах.
- Результат: 83 строки сравнения, 75 уникальных совпадений, 8 неоднозначных, 0 отсутствующих.
- Локальный прогон unit-тестов: 7 тестов, все успешно (подтверждение пользователя от 2026-12-03).
- Во всех восьми неоднозначных группах найден ровно один кандидат PPLA. Предварительно выделены: Улан-Удэ (2014407), Нальчик (523523), Элиста (563514), Чебоксары (569696), Пермь (511196), Брянск (571476), Иваново (555312), Мурманск (524305). Для Улан-Удэ ближайшая запись — PPL, но PPLA находится в 460,9 м; выбор сделан по семантике feature code, а не по минимальному расстоянию.
- Эти восемь кандидатов внесены в ambiguous-candidate-review.csv со статусом candidate_selected_for_manual_review. Исходные ambiguous-matches.csv и общий результат не переклассифицированы: все восемь остаются ambiguous до независимой проверки.
- Результаты review-only. PCGN input и канонический реестр не изменялись; NGA workflow и исходники не изменялись.
- Workflow: `.github/workflows/geonames-pcgn-review.yml`; его можно запустить вручную на рабочей ветке.
