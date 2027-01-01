# 23. Отчёт готовности технического handoff

**Срез:** 2027-01-01.  
**Ветка:** `handoff/site-development-spec-v1`.  
**Назначение:** фиксирует проверяемые результаты и открытые блокеры; не является подтверждением готовности production-системы.

## Статус этапов

| Этап | Результат | Статус |
|---|---|---|
| 1. OpenAPI | OpenAPI 3.1 lint прошёл в GitHub Actions на run 53180009729; CMS endpoints расширены | Частично: повторно проверить после последних правок |
| 2. Prisma schema | Создана полная базовая модель основных таблиц и связей | Частично: первый CI validate завершился ошибкой; исправления внесены, повторный зелёный прогон не подтверждён |
| 3. SQL + seed | SQL 0001 применился на чистом PostgreSQL 16; добавлен идемпотентный локальный seed | Частично: seed не запускался против Prisma Client; schema/SQL drift и special indexes требуют проверки |
| 4. CMS API | Добавлены контракты маршрутов, точек, медиа, модерации, ролей, аудита | Частично: payload/response schemas ряда CMS endpoints ещё требуют детализации |
| 5. Сквозная сверка | Есть API/data/UI matrix и 18 acceptance scenarios | Частично: нет исполняемых contract/e2e тестов и staging |
| 6. Финальная передача | Документы, ADR, SQL, Prisma, seed, OpenAPI, CI и backlog | Не готово к production handoff до закрытия блокеров ниже |

## Подтверждённые проверки

- Redocly CLI lint для OpenAPI 3.1 — success в run 53180009729.
- SQL migration 0001 — success на PostgreSQL 16 в том же run.
- Prisma validate в этом run — failure из-за оставшихся ссылок на ContentStatus; после этого внесено исправление. Повторный результат отсутствует.

## Открытые блокеры

1. Получить свежий зелёный CI для OpenAPI, SQL migration и Prisma validate.
2. Проверить seed с реальным Prisma Client на чистой локальной/test БД и повторный идемпотентный запуск.
3. Сравнить introspected PostgreSQL schema с Prisma schema; сохранить expression/partial indexes, которые Prisma не описывает.
4. Разрешить referential integrity для feedback subject: сервисная проверка либо отдельные FK nullable columns + CHECK.
5. Довести CMS response/request schemas, RBAC permission matrix, pagination, CSRF, upload completion и media association contracts.
6. Добавить исполняемые OpenAPI contract tests и e2e tests для AT-01…AT-18.
7. Завершить mobile и CMS макеты в Figma; текущий дизайн handoff не покрывает эти области.
8. Утвердить хостинг/регион, backup/RPO/RTO, карту и email providers, retention и правовые тексты, пилотный регион/языки.
9. Обновить оценки подрядчика после подтверждения перечисленных решений.

## Что подрядчик может делать сейчас

- Оценивать и планировать реализацию модульного монолита Next.js/TypeScript + PostgreSQL/Prisma.
- Подготовить окружение и доменные модули на основе ADR 17.
- Использовать OpenAPI и Prisma как рабочие проектные контракты с учётом пометок и ограничений этого отчёта.

## Что нельзя считать утверждённым

- Production hosting, провайдеры, SLA, бюджет и сроки.
- Полноту UX/UI и доступность CMS/mobile макетов.
- Рабочую аутентификацию/RBAC, upload pipeline и модерацию: это контракт, не реализация.
- Юридическое разрешение на коммерческий запуск, платежи, бронирование или торговлю.


## Повторная проверка Prisma и seed — обновление 2027-01-01

В ветке выполнены дополнительные изменения:

- Исправлены дублирующиеся Prisma native type attributes у Category.status, Place.status и FeedbackSubmission.status.
- Для Route.status и RoutePoint.status явно задано соответствие varchar(20) из SQL.
- CI расширен: установка фиксированной версии Prisma 6.19.0 и tsx, prisma validate, prisma generate, двойной запуск seed на чистой PostgreSQL 16, проверка количества seed-записей и disabled-состояния тестовых пользователей.
- Добавлены проверки наличия SQL-native индексов users_email_lower_uq, place_media_one_cover_uq и CHECK constraints.

**Текущий статус:** новые GitHub Actions runs запущены, но на момент этого обновления ещё выполняют инициализацию PostgreSQL service. Успешный результат Prisma validate, seed и constraint checks пока не подтверждён. До завершения run считать этап 2 и 3 закрытыми нельзя.

Запуски:
- [Run 53181761994](https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/53181761994)
- [Run 53181755842](https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/53181755842)

**Примечание по сверке схем:** Prisma не описывает expression index users_email_lower_uq, partial unique index place_media_one_cover_uq и все PostgreSQL CHECK constraints. Эти объекты остаются частью SQL baseline и защищаются отдельными CI assertions; при последующем создании миграций их нельзя терять.


## CI diagnosis and correction — 2027-01-01

По завершённым GitHub Actions run 53181814198 установлена конкретная причина падения: Prisma P1012 в `prisma/schema.prisma:231` — у `FeedbackSubmission.status` атрибут `@db.VarChar(20)` был указан дважды. Предшествующие шаги этого run прошли: установка toolchain, OpenAPI lint (с 4 предупреждениями) и применение SQL migration к PostgreSQL 16. Seed был пропущен из-за ошибки Prisma validate.

Исправление внесено в commit `a2819279c0129789df686d0ef10ff35fda3c7c4e`: удалён повторный native type attribute. После этого workflow повторно запущен на commit `1edbcb06b99be37b5aae777080a7bf515e706243`. Run `53184854622` и параллельный run `53184859459` на момент обновления находятся в `in_progress`, на шаге инициализации PostgreSQL service. Успешный Prisma validate, seed и constraint checks ещё не подтверждены.

OpenAPI lint завершился с exit code 0, но выдал 4 warnings: отсутствует license identifier/url и не описаны 4XX ответы у трёх GET операций. Это не блокировало pipeline, но замечания следует устранить до финального утверждения контракта.

## Обновление контрольной проверки — 2027-01-02

GitHub Actions run [53185193960](https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/53185193960) завершился с conclusion success. Подтверждены OpenAPI lint, применение SQL migration 0001 на PostgreSQL 16, prisma validate, prisma generate, два последовательных seed-run с проверкой идемпотентности и проверки критических SQL indexes/constraints.

Сверка модели и SQL baseline:

- В Prisma schema присутствуют модели для всех 14 таблиц baseline.
- Два SQL-native индекса (users_email_lower_uq и place_media_one_cover_uq) и SQL CHECK constraints намеренно не представлены как Prisma attributes; их источником истины остаётся SQL migration.
- CI дополнен проверкой drift для Prisma-managed subset через prisma migrate diff --exit-code. Результат этой новой проверки будет считаться подтверждённым только после завершения нового run.
- Добавлена документация docs/handoff/24-prisma-sql-parity.md с перечнем SQL-native invariants и правилами сохранения.

**Статус после run 53185193960:** этапы OpenAPI lint, migration, Prisma validate/generate, seed idempotency и исходные critical SQL assertions — подтверждены. Новая Prisma/PostgreSQL parity assertion ещё ожидает отдельного CI run. Это не следует смешивать с уже пройденными проверками.

## Prisma/PostgreSQL parity: first diff and correction — 2027-01-02

В первом run с новой проверкой (53186794494) шаг prisma migrate diff завершился exit code 2. Diff показал пары Removed/Added FK для 24 связей. Причина — Prisma default onUpdate Cascade против PostgreSQL default NO ACTION в SQL migration. SQL baseline обновлён: для всех 24 FK явно добавлено ON UPDATE CASCADE (commit 482a293f3c053eb024d3332149e1749d3c7a2e66).

Новый CI run должен подтвердить, что Prisma-managed schema diff пустой. До этого parity считается незакрытой. SQL-native indexes и CHECK constraints остаются отдельным слоем контроля.

## Контрольный прогон: OpenAPI, Prisma, SQL и seed — 2027-01-02

**Подтверждающий run:** [53187260933](https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/53187260933) — completed / success. Head SHA: e88788ad49ff235ba6c36ee8dcecbb33dc632ffb.

Все шаги run завершились успешно:

1. OpenAPI 3.1 lint — valid, 0 warnings.
2. SQL migration 0001 — применена на чистой PostgreSQL 16.
3. Prisma validate и Prisma Client generate — success.
4. Prisma-managed schema diff — пустой после исключения только служебного public schema bootstrap.
5. Seed выполнен дважды; проверки стабильного количества записей и disabled seed users — success.
6. database/tests/constraints.sql — success: БД отклоняет duplicate email без учёта регистра, второй cover для place, media size = 0, координату вне диапазона, отрицательную длину маршрута, order_index = 0 и слишком короткое feedback message.
7. Проверки наличия users_email_lower_uq, place_media_one_cover_uq и CHECK constraints на восьми таблицах — success.

## Текущий статус этапов handoff

| Этап | Статус | Подтверждение / ограничение |
|---|---|---|
| 1. OpenAPI | Закрыт для baseline | OpenAPI 3.1 lint без warnings в run 53187260933; CMS request/response schemas, workflow, media lifecycle, pagination/filtering добавлены |
| 2. Prisma schema | Закрыт для baseline | Все 14 SQL tables имеют Prisma models; validate/generate и Prisma-managed parity прошли |
| 3. SQL + seed | Закрыт для baseline | PostgreSQL 16 migration, 2× seed, SQL-native negative tests и critical indexes/checks прошли |
| 4. CMS API contract | Контракт дополнен | Typed response schemas, create/patch payloads, workflow, media associations/upload completion, moderation, roles, audit. Это спецификация, не реализованный backend |
| 5. Сквозная проверка требований и тестов | Не закрыт | Нет реализованного приложения/API; AT-01…AT-18 ещё нельзя выполнить как e2e на staging. Нужны contract tests и runtime/e2e suite |
| 6. Финальный пакет подрядчику | Частично готов | Документы и проверенный технический baseline есть; mobile/CMS Figma, инфраструктура, legal/retention и staging/backup runbook не закрыты |

## Решения и ограничения

- В SQL baseline для всех 24 FK явно указано ON UPDATE CASCADE, чтобы соответствовать Prisma defaults.
- Expression/partial indexes и CHECK constraints остаются SQL-owned; не удалять их при последующей генерации миграций только из Prisma.
- Feedback subject остаётся полиморфным: CHECK обеспечивает правило general/non-general, но существование place/route subject_id требует сервисной проверки.
- CI run 53187260933 подтверждает baseline на чистой PostgreSQL 16, но не подтверждает rollback, staging upgrade, backup/restore, нагрузку или безопасность реализованного приложения.
- PR #10 остаётся Draft/open; не сливать его автоматически. Merge и production readiness требуют отдельного решения владельца.

**Итог:** технический baseline OpenAPI + Prisma + SQL migration + seed для передачи в реализацию подтверждён CI. Полный production handoff пока не заявляется: этап 5 и часть этапа 6 требуют готового приложения, тестового окружения и продуктово-инфраструктурных решений.

## Дополнение к CMS contract и AT readiness — 2027-01-02

После подтверждённого baseline run 53187260933 расширен CMS OpenAPI contract:

- GET /admin/users — безопасный пагинированный список без password hashes и session data;
- PATCH /admin/media/{id} — редактирование alt text, caption и rights metadata;
- дополнены CMS media/user schemas и API-data-UI matrix.

Для проверки приёмки добавлен документ docs/handoff/25-test-execution-readiness.md: AT-01…AT-18 сопоставлены с целевыми API/browser/resilience tests и текущими блокерами. Он явно отделяет уже работающие OpenAPI/DB checks от ещё не исполняемых application-level tests.

**Проверка последнего расширения OpenAPI:** run 53187442121 (commit fdaef55a3ab000e5b35e3a06d2240ff3facb169c) выполняется. До его завершения новые user/media metadata endpoints не считать подтверждёнными lint.
## Подтверждение расширенного CMS OpenAPI — 2027-01-02

Run [53187442121](https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/53187442121) завершился completed/success на commit fdaef55a3ab000e5b35e3a06d2240ff3facb169c. Проверка прошла для актуальной версии OpenAPI с добавленными:

- GET /admin/users с пагинацией и безопасной схемой пользователя;
- PATCH /admin/media/{id} для редактирования медиа-метаданных и атрибуции;
- workflow submit-review/publish/archive, media association и upload completion;
- CMS request/response schemas, filters и pagination.

Все CI steps в run 53187442121 успешны: OpenAPI lint (0 warnings), PostgreSQL migration, Prisma validate/generate, Prisma-managed parity, double seed, negative SQL constraint tests и critical index/CHECK assertions.

Документ docs/handoff/25-test-execution-readiness.md подготовлен как traceability matrix AT-01…AT-18. Он фиксирует, какие проверки уже автоматизированы на уровне OpenAPI/DB и какие остаются unverified до реализации API/UI и staging.

**Обновлённый вывод:** этапы 1–3 закрыты для технического baseline; этап 4 CMS API contract дополнен и прошёл lint. Этап 5 остаётся открытым до реализации приложения и исполнения AT-01…AT-18. Этап 6 остаётся частично готовым из-за mobile/CMS Figma, staging/backup runbook и инфраструктурно-юридических решений.
## Консолидированный пакет передачи подрядчику — 2027-01-02

Создан документ [26 — Пакет передачи подрядчику](26-contractor-handoff-package.md). Он объединяет состав передаваемых артефактов, границы MVP, объём работ, контрольные этапы, критерии приёмки, открытые решения, deliverables подрядчика и рекомендуемый первый спринт. Документ отдельно подчёркивает, что успешный baseline CI не является подтверждением готовности приложения к production.

Документ добавлен в индекс docs/handoff/README.md и связан с корневым README репозитория. PR #10 остаётся open/Draft; merge не выполнялся.