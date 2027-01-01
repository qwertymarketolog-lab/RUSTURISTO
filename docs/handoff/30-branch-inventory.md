# Реестр веток RUSTURISTO — расширенная инвентаризация

**Дата снимка:** 2027-01-02  
**Репозиторий:** `qwertymarketolog-lab/RUSTURISTO`  
**Назначение:** закрыть пробел в учёте веток для H-01 и подготовить доказательную базу для Gate G0.  
**Метод:** read-only; получен полный список GitHub branches API (25 веток), HEAD SHA каждой ветки, recursive Git tree. Для ключевых веток выборочно прочитаны README/package manifests и миграция `006_settlements.sql`. Это инвентаризация состава и структуры, не полный code/security review.

## 1. Полный список веток на дату снимка

Все 25 веток, возвращённые GitHub branches API. SHA в таблице — снимок на момент инвентаризации; для `docs/audit-remediation-plan-v1` указан SHA до последующих документальных правок, поскольку включение текущего SHA самого документа создало бы самоссылку. Актуальный HEAD этой ветки указан в PR #25.

| Ветка | HEAD SHA | Что установлено по дереву/выборочным файлам | Статус оценки / следующий шаг |
|---|---|---|---|
| `main` | `bab9c887a5c6cfcd1d3a86094bf889a928a7ab6e` | 3 файла; базовая ветка репозитория | baseline; не считать приложением |
| `handoff/site-development-spec-v1` | `9a9e3dbc51e39980eb53aae9f08f8aca68c36b0e` | 37 файлов; OpenAPI, Prisma schema/seed, SQL baseline/tests, CI, handoff docs; PR #10 Draft | контрактный/документальный baseline; runtime в этой ветке не обнаружен |
| `docs/audit-remediation-plan-v1` | `b0a205038ff456a725574d69fa1e9671a85d43ea` (HEAD до документальных правок этого обновления) | 6 файлов в PR #25 на момент первоначальной инвентаризации; архив аудита, план, реестр и handoff updates | SHA приведён как исторический снимок до исправлений; текущий HEAD смотреть в PR #25 |
| `product/backend-foundation` | `16a464395ecaab59e4553abc7f861879ee210b4c` | 32 файла; `src/server.js`, Node/Express backend, `migrations/001_initial_schema.sql`, package manifest | отдельная backend-линия; сравнить с product/public-deployment |
| `product/catalog-data-mobile` | `c558b80b5be845950b7c7e0b73cf70479eaf87e5` | 40 файлов; Express backend, каталог данных, migrations 001–004, prototype/design docs | backend + data line; проверить diff и происхождение данных |
| `product/public-deployment` | `d7e96e4530ecfd7459402e859a60c0ea0f534f89` | Express 5 / Node 22, PostgreSQL, API, tests, data import, migrations; Render Blueprint | backend/deployment candidate; Blueprint не доказывает production deployment |
| `product/tourism-catalog` | `ae5f25ed6a41db836c58e234ae5c28c2bc3d218b` | 35 файлов; Express backend, migrations 001–002, prototype/design docs | сравнить с остальными product backend ветками |
| `product/roadmap-v1` | `d75da2eea5f7d3bad7ce065cbc066d41c88d9446` | 17 файлов; README и prototype/design documentation | продуктовые документы; проверить актуальность требований |
| `data/administrative-centers-verification-2026-12-03` | `0c57f912da1dd6607d8f6eb09f83658ed0b0d9ca` | 131 файл; Express backend, data/catalog verification assets, migrations 001–006, CI workflows | существенная data/backend линия; отдельный аудит качества данных и миграций |
| `data/full-region-directory-2026-12-03` | `c3b66235910be5ea58a162dcee0eecf789a57230` | 49 файлов; Express backend, region directory/import, migrations 001–005 | сравнить с settlement/admin-centers линиями |
| `data/settlement-directory-2026-12-03` | `3cbf0bb6b86c19272f26a430dc241dd6f71c5f8c` | 53 файла; Express backend, settlements/import, migrations 001–006 | критично для G0: присутствует `migrations/006_settlements.sql` |
| `work/c1-improved-2026-12-12` | `ca35466e267f8b0107c1258f287f347d15cf6206` | 99 файлов; Next.js/React frontend, account/C1 UI, visual QA script, demo data | UI candidate; read-only сравнение выполнено только на уровне diffstat/дерева |
| `work/fe-0-foundation` | `493b2555aa5309cff1936b2f1824141185bff1da` | 98 файлов; Next.js/React frontend foundation | не идентична work/c1; см. §3 |
| `prototype/frontend-scaffold` | `7ad1aae5fc5cea8bb81b1b4f129c1dc134471408` | 58 файлов; Next.js pages для home/catalog/map/place, demo-content schema | самостоятельный frontend scaffold; проверить происхождение и отличие от work/* |
| `audit/c1-frontend-readonly-2026-12-06` | `2de8d5340fd991a65e6f5a6895c3f7538f6212fe` | 77 файлов; frontend C1 и документ readonly-аудита | evidence/audit line; прочитать отчёт и связать с актуальным frontend |
| `docs/architecture-v2.1` | `df3e737b419562ab445ebfb7aab41d0a4149964d` | 76 файлов; Next.js app + набор architecture v2.1 документов, owner decisions и implementation plan | важная архитектурная линия; проверить решения и конфликты с handoff ADR |
| `docs/social-infrastructure-catalog-audit-2026-12-19` | `52d0e4cbf80cc7a737d82de78cef090723f581ea` | 100 файлов; frontend/account pages, docs и C1 workflow | содержательная продуктовая/фронтенд-линия; проверить аудит и историю изменений |
| `docs/product-architecture-v1.0` | `b1bc912862ec5f9f8c6520de427885824aca6097` | 63 файла; Next.js app и product architecture documents | проверить применимость и согласованность с v2.1 |
| `docs/c1-interactive-prototype-plan` | `8e17dae87645bbcc4c99b87e3cd0a2abe6ad141d` | 4 файла; компактная документальная ветка | прочитать план и сопоставить с C1 |
| `docs/mobility-social-travel-v0.3` | `f0da735b8d7cf88412e3f9eb510af55eabd07038` | 6 файлов; документальная линия | проверить доменные требования и пересечения |
| `docs/portals-domain-model-v0.7` | `9395e32727c3f7d9de063c46222dd8e1b1c1a89b` | 4 файла; документальная линия | проверить доменную модель и актуальность |
| `foundation/legal-financial-mvp` | `32936713af809a6b73d3ca9a383600361d692991` | 40 файлов; legal/financial MVP и platform requirements docs | проверить обязательные решения/ограничения для G0 и MVP |
| `design/ux-reference-2026-12-02` | `7388819b1c3fc038bf547a63848f8e004286f4f3` | 13 файлов; UX/design reference docs | reference only; проверить соответствие актуальным требованиям |
| `prototype/mobile-2026-12-03` | `0fe10974a64760bbf978e1ddf77824331589c8ae` | 16 файлов; prototype README и дизайн-спецификации, mobile prototype line | сохранить; установить, есть ли переносимый UI/code beyond docs |
| `gh-pages` | `4ba4e1d1733f690829d6e6d7af437980f746493e` | 18 файлов; prototype/design docs и deploy workflow | ветка публикации/демо; проверить workflow и опубликованные артефакты, не удалять |

## 2. Отдельно о data/* и миграциях

Три ветки `data/*` — не только наборы данных: в их деревьях присутствуют backend source, package manifest, CI, PostgreSQL migrations и импортные скрипты.

- `data/administrative-centers-verification-2026-12-03`: миграции `001_initial_schema.sql` … `006_settlements.sql`.
- `data/full-region-directory-2026-12-03`: миграции `001_initial_schema.sql` … `005_region_directory_metadata.sql`.
- `data/settlement-directory-2026-12-03`: миграции `001_initial_schema.sql` … `006_settlements.sql`.

Файл `migrations/006_settlements.sql` в `data/settlement-directory-2026-12-03` создаёт таблицы `settlements`, `settlement_regions`, `settlement_sources` и индексы. Это подтверждено чтением самого SQL-файла. Следовательно, формулировка «выбрать один источник миграций» нельзя сводить только к сравнению handoff SQL с product/public-deployment migrations 001–004: требуется сравнить как минимум все три data-линии и их предшественников.

## 3. Различия work/c1 и work/fe-0

Сравнение GitHub compare:

- Base: `work/fe-0-foundation` @ `493b2555aa5309cff1936b2f1824141185bff1da`.
- Head: `work/c1-improved-2026-12-12` @ `ca35466e267f8b0107c1258f287f347d15cf6206`.
- `work/c1` впереди на 20 commits, позади на 0.
- Compare endpoint вернул 8 изменённых файлов:
  - `.github/workflows/c1-frontend-validation.yml`
  - `app/account/[[...section]]/page.tsx`
  - `app/account/c1.css`
  - `components/c1/C1Page.tsx`
  - `components/c1/C1Provider.tsx`
  - `docs/product/C1_VISUAL_AUDIT_v0.1.md` (added)
  - `lib/c1/types.ts`
  - `scripts/c1-visual-qa.mjs`

Значит, совпадение README/package.json не доказывает идентичность. `work/c1` содержит дополнительные C1 изменения и audit/QA артефакты; выбирать одну ветку как frontend baseline без анализа этих восьми файлов нельзя.

## 4. Что означает этот реестр

1. Список branch refs на дату снимка полный по ответу GitHub API: 25 веток. Это не гарантия, что после даты снимка не появятся новые refs.
2. Tree inventory подтверждает наличие файлов, но не качество, исполнимость, актуальность или безопасность кода.
3. Для всех 25 веток зафиксирован HEAD SHA; для ряда веток содержимое проверено только по дереву и выборочным файлам.
4. Наличие migrations 001–006 не означает, что они применяются успешно или совместимы между ветками.
5. Наличие Render/deploy workflow не доказывает существование работающего production/staging.
6. Не объявлять ветки дублями, архивными или пригодными к merge только по совпадению package.json/README.
7. Ни одна ветка не удалялась, не переименовывалась, не объединялась и не изменялась этим read-only обследованием.

## 5. Обязательные действия до Gate G0

Для каждой содержательной линии (backend, data, frontend, architecture/docs) подготовить отдельную карточку:

- HEAD SHA и merge-base с выбранным baseline;
- tree/file inventory и diffstat;
- migration chain: порядок, DDL, rollback/forward compatibility, ownership;
- API contract и соответствие handoff OpenAPI;
- package manifest/lockfile, runtime versions, dependency/security scan;
- тесты и реальные CI runs с SHA;
- происхождение и лицензии данных/медиа;
- переносимые модули, несовместимости и стоимость reuse/rewrite;
- рекомендация keep/reuse/rewrite/archive с аргументами, но без автоматического исполнения.

**Gate G0 остаётся BLOCKED / decision pending:** H-01 не закрыт. До письменного ADR владельца не объединять runtime, не выбирать миграционную цепочку и не удалять ветки.
