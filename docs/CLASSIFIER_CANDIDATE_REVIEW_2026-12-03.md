# Проверка кандидатов ОКАТО и ОКТМО — первичный машинный аудит 2026-12-03

**Статус:** review only. Коды не перенесены в канонический реестр.

## Результат пересчёта файлов-кандидатов

На основе текущих CSV в рабочей ветке:

| Проверка | ОКАТО | ОКТМО |
|---|---:|---:|
| Строки-кандидаты | 89 | 89 |
| Уникальное точное совпадение названия | 89 | 85 |
| Отдельные исключения | 0 | 4 |
| Схема подтверждена по официальному CSV структуры | Нет | Нет |

### ОКАТО

Все 89 строк имеют по одному exact-name candidate. В файле кандидат классифицирован как административно-территориальная запись с 11-значным кодом; код родительского субъекта найден для всех 89 строк.

Однако поле `structure_schema_status` у всех строк — `positional_layout_checked_by_column_count_only`. Это означает, что скрипт использовал позиционную интерпретацию CSV, а не проверенные имена и определения полей из официального structure-файла. Поэтому 89 уникальных совпадений — кандидаты, не 89 подтверждённых кодов.

### ОКТМО

85 строк имеют уникального кандидата уровня населённого пункта (раздел 2, 11-значный код). Четыре строки намеренно отмечены как исключения: код агрегата муниципальных образований федерального города не является кодом населённого пункта.

| Случай | Кандидат | Почему не принимаем как код населённого пункта |
|---|---|---|
| Москва как внешний центр Московской области | 45000000000 | агрегат федерального города, не код города как населённого пункта для связи Московской области |
| Москва как субъект РФ | 45000000000 | агрегат муниципальных образований Москвы |
| Санкт-Петербург | 40000000000 | агрегат муниципальных образований федерального города |
| Севастополь | 67000000000 | агрегат муниципальных образований федерального города |

У всех 89 строк схема также отмечена только как `positional_layout_checked_by_column_count_only`. Нельзя переносить коды до сверки заголовков/определений полей и иерархии по официальному файлу структуры.

## Официальные паспорта источников

- Росстат, ОКАТО: https://rosstat.gov.ru/opendata/7708234640-okato — паспорт указывает отдельные ресурсы CSV «Структура» и «Набор»; текущая запись проекта использует срез 01.11.2026.
- Росстат, ОКТМО: https://rosstat.gov.ru/opendata/7708234640-oktmo — паспорт указывает структуру `structure-20260210T1102.csv` и набор `data-20261001T1110-structure-20260210T1102.csv`.
- Росстат, таблица перекодировки ОКТМО: https://www.rosstat.gov.ru/opendata/7708234640-codingtable — отдельный источник для проверки аннулированных кодов и соответствия новым.

Паспорта подтверждают, что у набора и у его структуры отдельные CSV-ресурсы. Это не подтверждает автоматически, что позиционная интерпретация полей в существующих candidate-файлах верна.

## Следующие технические операции

1. Получить официальные CSV структуры и наборов с сохранением URL, даты и SHA-256.
2. Сопоставить заголовки и определения полей по structure CSV, не по предположению о числе колонок.
3. Повторно распарсить наборы с подтверждённой схемой и сверить все 89 строк по коду, уровню, родителю и статусу действия.
4. Применить таблицу перекодировки аннулированных ОКТМО, если встречаются прежние коды.
5. Оставить четыре федерально-городских исключения как `not_applicable`, если классификатор не содержит кода населённого пункта нужного уровня.
6. Только после этих проверок подготовить отдельный proposed patch; текущие candidate CSV и канонический реестр не изменять.

## Итог

Машинный exact-name pass выполнен; семантическая и структурная проверка кодов ещё не завершена. Никакие коды не считаются verified на основании этого документа.


## 2. Official classifier structure cross-check — 2026-12-04

The official Rosstat classifier documentation clarifies the semantic hierarchy and code lengths. This is stronger than inferring semantics from CSV column counts, but it does **not** yet prove the exact positional mapping of every field in the open-data CSV because the separate CSV structure resource has returned HTTP 500 in the automated download attempt.

### OKATO (ОК 019-95)

The official classifier describes:
- three hierarchical administrative levels;
- a first section for administrative-territorial objects other than rural settlements;
- a second section for rural settlements;
- first-section object codes of 2–8 significant digits plus a separate control number;
- second-section rural-settlement codes of 11 digits, formed from the first 8 digits of the parent first-section object plus a 3-digit settlement identifier.

The 89 candidate rows in the current output are all first-section administrative-territorial records and their normalized 11-character join keys end in `000`. They must **not** be described as 11-digit official OKATO codes: the first-section code is 2–8 significant digits, with its control number stored separately in the classifier. The current `candidate_code` field is a padded join key pending a schema-aware output correction.

There are 88 distinct padded keys for 89 rows because code `45000000000` is shared by the Moscow city record and the Moscow record used as the administrative centre of Moscow Oblast. This is a legitimate cross-region centre relationship, not a duplicate to delete.

### OKTMO (ОК 033-2013)

The official classifier specifies:
- Section 1: municipal formations, with 8-digit codes plus control numbers;
- Section 2: populated places, with 11-digit codes plus control numbers;
- for Section 2, digits 1–8 identify the parent municipal formation and digits 9–11 identify the populated place;
- cities use the 001–049 series; an administrative-centre city receives suffix `001`.

The current candidate CSV has 85 unique Section 2 settlement matches, and **all 85 codes end in `001`**, consistent with the official rule for administrative-centre settlements. Four federal-city cases are Section 1 aggregate records, not settlement-level codes, and remain `not_applicable` for a settlement-level candidate.

### Official references

- Rosstat current classifier page (OKATO archive and OKTMO introduction/eight volumes, page indexed with 02.10.2026 updates): https://rosstat.gov.ru/classification
- OKATO official classifier document, section structure and code lengths: https://61.rosstat.gov.ru/storage/2018/12-05/0P4Tx0cG/1/Общероссийский%20классификатор%20объектов%20административно-территориального%20деления%20(ОКАТО)1часть.pdf
- OKTMO official classifier document, sections 1 and 2, 8-/11-digit code rules and centre suffix 001: https://61.rosstat.gov.ru/storage/2018/12-05/0P4Tx0cG/Общероссийский%20%20классификатор%20территорий%20муниципальных%20образований%20(ОКТМО)%20(1).pdf

### Still open

1. The exact CSV field names/positions remain unverified until the Rosstat structure CSV can be retrieved or its equivalent official schema documentation is extracted. The CI workflow now records structure-download HTTP status instead of stopping the whole review.
2. The official current OKATO archive and all eight OKTMO volumes are being downloaded from the Rosstat classification page by `scripts/fetch-rosstat-classifier-docs.py`; after artifact inspection, use these primary documents to validate every code and control number.
3. The matcher output must be revised to distinguish official code, control number, and padded join key. No candidate code has been promoted to canonical/verified.


### Matcher correction before accepting the earlier counts

The first candidate pass incorrectly treated OKATO field 5 (`row[4]`) as a section/status flag. The official classifier table shows this field is **КЧ (control number)**. The OKATO section must instead be tracked from the explicit section-heading records. Consequently, the earlier 89/89 OKATO exact-match count is a historical, invalidated result and must not be used as a verification statistic.

The matcher has now been corrected to:
- identify OKATO sections from the official code length: section 1 has a zero-padded fourth block (2–8 significant code digits), while section 2 uses an 11-digit code with a populated final three-digit settlement block;
- retain КЧ separately in `control_number_candidate`;
- emit both the padded 11-character join key (`candidate_code`) and the actual section-dependent `official_code_candidate`;
- treat OKTMO field 5 as КЧ and field 6 as the section number;
- emit actual 8-digit OKTMO section-1 codes and 11-digit section-2 populated-place codes.

Unit tests explicitly check an OKATO city whose КЧ is 5, proving that it is still recognized as a section-1 city, and separately verify 8-/11-digit OKTMO codes. The corrected 89-row output is pending the next CI run. The earlier OKTMO count of 85/89 remains a candidate baseline; the new output will carry КЧ and code-section fields and must be re-reviewed.


A subsequent CI run exposed that the two introductory zero-code labels in the CSV are not a row-by-row section delimiter. The matcher now derives the OKATO section from the documented code structure instead: the fourth code block is `000` for section 1 and non-zero for section 2. The two all-zero heading rows are skipped. This correction supersedes the earlier wording above about tracking sections from heading rows. The next candidate artifact is required before any count is accepted.


## Autonomous okrug parent-row correction — 2026-12-04

The current candidate manifest (generated before the latest matcher fix) reports 86 unique OKATO candidates and 3 not-found rows. Inspection of the official OKATO snapshot shows that the remaining rows are exactly the Nenets, Khanty-Mansi, and Yamalo-Nenets autonomous okrugs. Their subject-level records use non-zero second code blocks (`11 100`, `71 100`, `71 140`), while the matcher incorrectly required all blocks 2–4 to be zero when identifying a parent subject row. This caused the parent row to be missed and prevented the centre record from being constrained to its correct region.

The matcher now identifies subject-level parent rows by zero third and fourth blocks, allowing the legitimate second-block values used by autonomous okrugs. A regression test covers all three official hierarchy patterns and checks the resulting centre code and parent-row match. This source/test change is committed on the verification branch; the full CI regeneration is still required before the candidate CSV and manifest can be considered updated.

### Current pre-fix snapshot counts (do not treat as final)

- OKATO: 86 unique, 3 not found (all three are the autonomous okrug cases described above), 0 ambiguous.
- OKTMO: 85 unique populated-place candidates, 0 ambiguous, 4 not applicable at settlement level (Moscow Oblast's external Moscow centre relationship, and the three federal-city subjects). All 85 unique candidates have parent rows; the four aggregate rows are explicitly not settlement-level codes.

The earlier log summary of 82/3/1/3 for OKTMO is superseded by the committed candidate CSV and manifest currently on this branch. The latest candidate files show 85 unique and four not-applicable rows; no unresolved ambiguous OKTMO rows remain in those files. All codes remain review-only until the regenerated evidence and remaining source-schema/administrative-role checks are complete.


## Official Rosstat DOCX cross-check — 2026-12-03

The current Rosstat classification page was fetched with verified TLS:
https://rosstat.gov.ru/classification?print=1

The page exposed and the CI workflow downloaded:
- `OKATO.rar` — 51,962 bytes; SHA-256 `6f27d6dcb78dec57a88f401eb675bbfcff270a8ac44b270148ae5dece63a891b`; Last-Modified 2026-12-03 14:32:35 GMT. The archive listing contains `OKATO razdel 1.docx` and `OKATO razdel 2.docx`.
- `ОКТМО_Vvedenie.docx` — 23,538 bytes; SHA-256 `b76dbee5dad1dbbfce5ed1e32abadeb6c492eef57d5ab6d687a7dadbe3fb5e16`; Last-Modified 2026-11-30 14:50:23 GMT.
- Eight official OKTMO volumes, all downloaded; Last-Modified 2026-12-03 between 14:09 and 14:13 GMT.

The official OKTMO introduction explicitly defines:
- Section 1: 8-digit municipal-formation code plus a separate control number (КЧ).
- Section 2: 11-digit populated-place code plus a separate КЧ; the first 8 digits identify the parent municipal formation and the last 3 identify the settlement.
- Administrative-center suffixes: `001` for cities, `051` for urban-type settlements, `101` for rural settlements.

### Result: OKTMO code/control-number validation

The eight DOCX volumes were parsed by table row and compared against the current 89-row candidate CSV. **All 89 candidate code + КЧ pairs matched an official DOCX row: 89/89, zero missing codes, zero КЧ mismatches.**

Breakdown:
- 85 unique section-2 populated-place candidates; all 11-digit codes end in `001`.
- 4 section-1 aggregate records retained as explicit non-settlement exceptions: Moscow Oblast's external capital relationship, Moscow, Saint Petersburg and Sevastopol.
- The four exception records also match their official 8-digit aggregate code and КЧ in the DOCX volumes.

This cross-check validates the actual code and control-number values, not only exact-name matching. It does not make the four section-1 aggregates into settlement-level codes, and it does not authorize public promotion of the draft administrative-center records.

### OKATO current candidate result

The corrected matcher now recognizes autonomous-okруг subject rows whose second code block is non-zero while the third and fourth blocks are zero. The latest candidate output (CI run 225) contains **89 unique exact matches, 0 ambiguous, 0 not found**, with all 89 parent subject rows found. This resolves the previous three-row gap for Nenets, Khanty-Mansi and Yamalo-Nenets autonomous okrugs.

The OKATO section is derived from the official code representation: section 1 has 2–8 significant digits and a zero-padded fourth block; section 2 uses an 11-digit code. Field 5 is the separate control number (КЧ), not a section identifier. The raw OKATO archive has been downloaded and its two section DOCX files are now extracted in CI; row-by-row code/КЧ validation against those DOCX tables is being added to the classifier workflow. Until that check passes, OKATO candidates remain review-only.

### Reproducibility

The official DOCX and raw Rosstat CSV snapshots are preserved in GitHub Actions run 223:
https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/47187360200

Artifact names:
- `official-rosstat-classifier-documents`
- `rosstat-classifier-source-snapshots`
- `administrative-centers-classifier-review`

The separate Rosstat CSV structure endpoints still returned HTTP 500. Core code/КЧ/section semantics are now independently cross-checked against the official classifier tables and OKTMO introduction; non-core metadata column positions remain pending the structure CSV.

### Latest candidate counts

- OKATO: 89 unique exact candidates; 0 ambiguous; 0 not found; 89 parent rows found.
- OKTMO: 85 unique settlement-level candidates; 4 explicit federal-city aggregate exceptions; 0 ambiguous; 0 not found; 85 parent rows found and 4 aggregate roots found.
- OKTMO: all 89 candidate code + КЧ pairs match the official eight DOCX volumes (manual cross-check; the CI validator is being wired in).

These are classifier candidates with traceable source evidence, not yet approval to modify the canonical administrative-center register.

### DOCX validator result

The classifier workflow now runs `scripts/validate_classifier_docx.py` against the official documents. The eight OKTMO volumes produce 89/89 code+КЧ matches. The extracted OKATO DOCX pair produces zero extractable code rows, so the validator records `unusable_documents` for OKATO and `partial` overall rather than misreporting a mismatch. This is an evidence limitation in the supplied archive, not a failed name match.
