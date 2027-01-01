# 26. Пакет передачи подрядчику: состав, границы работ и приёмка

**Проект:** РУСТУРИСТО / RUSTURISTO  
**Версия пакета:** 1.0 — технический baseline проверен, продуктовые и эксплуатационные решения частично открыты  
**Ветка передачи:** `handoff/site-development-spec-v1`  
**PR:** [#10](https://github.com/qwertymarketolog-lab/RUSTURISTO/pull/10) — на момент подготовки открыт и Draft  
**Назначение:** единая точка входа для оценки, планирования, реализации и приёмки веб-платформы.

> Этот пакет — спецификация и проверенная техническая основа. Это не готовое приложение, не production deployment, не утверждённая смета и не разрешение на коммерческий запуск. Подрядчик обязан зафиксировать допущения и получить решения владельца до реализации блокирующих пунктов.

## 1. Краткое описание продукта

RUSTURISTO — веб-платформа промышленного и туристического контента. MVP включает:

- публичный каталог регионов, категорий и объектов;
- страницы объектов с описанием, источниками/проверкой данных и медиа;
- каталог маршрутов и упорядоченные точки маршрута;
- аудио и карту только при готовности контента, прав и утверждённых провайдеров; текстовый сценарий должен работать без них;
- встроенную CMS с ролями admin/editor/moderator;
- редакционный workflow draft → review → published → archived;
- форму обратной связи и очередь модерации;
- аудит критических административных изменений.

**Базовый стек, утверждённый для проектного baseline:** Next.js + TypeScript, PostgreSQL + Prisma, собственная CMS в приложении, S3-compatible object storage. Архитектура — модульный монолит. Конкретные hosting/storage/map/email/analytics providers и их регионы/тарифы не утверждены.

## 2. Что передаётся подрядчику

| Артефакт | Назначение | Статус |
|---|---|---|
| `docs/handoff/00…16` | Паспорт, PRD, UX/UI brief, архитектурные предложения, API/DB, roadmap, backlog, legal checklist | Проектная спецификация; требует discovery и решений владельца |
| [17 — ADR baseline](17-architecture-decisions.md) | Зафиксированные базовые архитектурные решения | Стек утверждён; эксплуатационные детали открыты |
| [18 — API/data/UI matrix](18-api-data-ui-matrix.md) | Связь экранов, API и данных | Подготовлена |
| [19 — AT-01…AT-18](19-acceptance-test-cases.md) | Приёмочные сценарии | Сценарии определены, runtime выполнение не сделано |
| [20 — fixtures](20-test-fixtures.md) | Синтетические данные и edge cases | Подготовлены |
| [OpenAPI v1](openapi-v1.yaml) | Машиночитаемый контракт public/CMS API | Lint прошёл в CI |
| [Prisma schema](../../prisma/schema.prisma) | Модели всех 14 таблиц | Validate/generate и parity прошли |
| [SQL migration 0001](../../database/migrations/0001_init.sql) | PostgreSQL baseline | Применяется на чистой PostgreSQL 16 |
| [Seed](../../prisma/seed.ts) | Синтетические данные для local/test | Два запуска подряд прошли в CI |
| [SQL constraint tests](../../database/tests/constraints.sql) | Негативные проверки SQL invariants | Прошли в CI |
| [Prisma README](../../prisma/README.md) | Локальные команды и ограничения | Подготовлен |
| [23 — readiness report](23-handoff-readiness-report.md) | Подтверждения и ограничения готовности | Обновлён |
| [24 — Prisma/SQL parity](24-prisma-sql-parity.md) | Матрица соответствия ORM и SQL | Подготовлена |
| [25 — AT execution readiness](25-test-execution-readiness.md) | Связь acceptance cases с будущими тестами | Подготовлена |

## 3. Проверенная техническая основа

Подтверждающий GitHub Actions run: [53187442121 — completed / success](https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/53187442121), commit `fdaef55a3ab000e5b35e3a06d2240ff3facb169c`.

В этом run успешно завершились:

1. OpenAPI 3.1 lint — 0 warnings.
2. SQL migration 0001 на чистой PostgreSQL 16.
3. Prisma validate и Prisma Client generate.
4. Prisma-managed schema parity — без drift после исключения только служебного bootstrap схемы public.
5. Seed два раза и проверка идемпотентности/counts.
6. Отрицательные SQL tests: case-insensitive duplicate email, второй cover, нулевой размер media, недопустимая широта, отрицательная длина маршрута, нулевой order index, короткое feedback message.
7. Наличие critical indexes и CHECK constraints.

В SQL baseline есть 14 таблиц с соответствующими Prisma models. Expression/partial indexes и CHECK constraints остаются SQL-owned и должны сохраняться при последующих изменениях схемы. Успешный CI не доказывает корректность будущих route handlers, UI, RBAC runtime, object storage, внешних провайдеров, rollback, staging upgrade, backup/restore, нагрузку или production security.

## 4. Объём реализации подрядчика

### 4.1 Discovery и продуктовые решения

До фиксации сметы и сроков подрядчик должен провести короткий discovery и оформить список допущений. Блокирующие решения перечислены в документе 09. Минимум требуется определить:

- пилотный регион, границы, категории и стартовый контент;
- язык MVP и правила локализации;
- обязательные/необязательные поля карточек и процесс проверки источников;
- владельца контента, редактора, проверяющего и publisher;
- оператора персональных данных, контакты, тексты согласий/политик и retention;
- бренд, логотип, шрифты и права на предоставляемые материалы;
- hosting/data residency, object storage, CDN, карты, email, аналитика;
- бюджет эксплуатации, backup RPO/RTO, monitoring и support;
- правила доступа, MFA и процесс восстановления административного доступа.

Не считать предложенные варианты из документов автоматически утверждёнными.

### 4.2 UX/UI и frontend

- завершить недостающие mobile и CMS макеты в Figma;
- подготовить дизайн-систему и responsive states;
- реализовать public app shell, каталог, фильтры, карточки объектов и страницы маршрутов;
- реализовать CMS screens, формы, списки, moderation и role management;
- обеспечить keyboard navigation, видимый focus, семантическую структуру и доступные ошибки;
- предусмотреть loading/empty/error states и graceful fallback без карты/аудио/медиа.

**Важно:** мобильные и CMS Figma-макеты ещё не созданы. Имеющиеся UX/UI документы — функциональная спецификация, не готовый комплект макетов.

### 4.3 Backend и интеграции

- реализовать API по OpenAPI v1 и серверную валидацию;
- реализовать сессии, безопасный login/logout, CSRF, rate limits и RBAC на сервере;
- реализовать публикационный workflow и атомарные операции над контентом/точками маршрутов;
- реализовать media upload lifecycle: signed upload, проверка типа/размера после загрузки, rights metadata, association, delete guard;
- реализовать feedback API, антиспам, moderation и audit;
- подключить внешние сервисы через заменяемые адаптеры;
- исключить секреты и персональные данные из логов и клиентского bundle.

### 4.4 Инфраструктура и эксплуатация

- создать package manifest, lockfile, local setup и безопасный `.env.example`;
- настроить local/test/staging/production с разделёнными credentials;
- расширить CI: lint, typecheck, unit, integration, contract, build, security/dependency checks;
- настроить deployment с ручным production approval и rollback plan;
- согласовать и реализовать backups БД и медиа, retention, monitoring и incident runbook;
- провести документированную репетицию restore на тестовом окружении.

## 5. Что не входит в MVP без отдельного change request

Платежи, бронирование, коммерческие заявки, личные кабинеты посетителей, пользовательские отзывы/рейтинги, GPS tracking, offline audio, AI guide, RTP, партнёрский кабинет, сложная маршрутизация и дополнительные языки. Коммерческие и регулируемые функции не начинать без отдельного юридического и продуктового решения.

## 6. План реализации и контрольные точки

| Этап | Результат | Gate / что принимается |
|---|---|---|
| 0. Discovery | Закрытые решения, scope, риски, оценка | Владелец письменно подтверждает блокирующие решения |
| 1. UX/UI | Desktop/mobile public и CMS макеты, prototype, tokens | Согласованы ключевые пользовательские сценарии и состояния |
| 2. Foundation | App skeleton, envs, CI, DB, auth/RBAC, observability | Staging поднимается; базовые security/quality gates зелёные |
| 3. Каталог | Public API/UI, filters, SEO | Создание/публикация объекта и публичный просмотр проходят |
| 4. Маршруты | Route/points API/UI, текстовый fallback, optional map/audio | Порядок точек корректен; сценарий работает без внешних providers |
| 5. CMS и feedback | CRUD, workflow, media, roles, moderation, audit | Серверные permissions и workflow подтверждены тестами |
| 6. QA/hardening | Contract/API/e2e, accessibility, responsive, security, performance | AT-01…AT-18 и согласованные release checks закрыты |
| 7. Handover | Исходники, runbooks, Figma, обучение, доступы | Владелец принимает комплект и подтверждает production gate отдельно |

Сроки, стоимость и состав команды подрядчик предлагает после discovery. Этот документ не назначает человеко-дни и не утверждает бюджет.

## 7. Приёмка и доказательства

Подрядчик ведёт traceability от требований к задачам и тестам. Минимальные gates:

- OpenAPI lint и исполняемые API contract tests;
- migration на чистой БД и на staging, Prisma parity, seed idempotency, SQL constraints;
- API integration tests для public/CMS, auth, RBAC, workflow, media, feedback и audit;
- Playwright E2E для ключевых public и CMS flows;
- responsive checks на ширинах 320, 375, 768, 1024 и 1440 px;
- keyboard/accessibility review и устранение critical issues;
- controlled provider failure tests;
- security review, dependency scan, rate-limit and upload checks;
- backup/restore rehearsal с фактическим evidence;
- staging acceptance report с результатом каждого AT-01…AT-18.

**AT-01…AT-18 сейчас определены, но не пройдены.** Тесты уровня API/UI требуют реализации приложения и staging. Не закрывать сценарий ссылкой только на SQL lint или миграционный тест.

### Минимальная форма evidence для каждого AT

- ID сценария и ссылка на требование;
- тест-код/автоматизированный test ID или протокол ручного теста;
- commit SHA и CI run;
- окружение и версия сборки;
- фактический результат и ожидаемый результат;
- ссылка на дефект, если failed;
- имя принимающего и дата sign-off.

## 8. Обязательные deliverables подрядчика

1. Исходный код в репозитории владельца, история PR и инструкции локального запуска.
2. `.env.example` без секретов, описание всех environment variables.
3. Миграции, seed и детерминированные test fixtures.
4. Актуальные OpenAPI/API docs и описание ошибок/permissions.
5. Unit, integration, contract и E2E tests с CI evidence.
6. Figma source, design tokens, component inventory и экспортируемые assets.
7. Архитектурные ADR, схема модулей и перечень технического долга.
8. Deployment, rollback, backup/restore, monitoring и incident runbooks.
9. Реестр внешних сервисов, тарифов, лицензий, data regions и account owners.
10. Security/privacy checklist и список известных ограничений.
11. Руководство CMS и обучение назначенных администраторов.
12. Перечень открытых дефектов и согласованный гарантийный/support period.

Репозитории, домен, облачные аккаунты, Figma и биллинг сторонних сервисов должны находиться под контролем владельца проекта. Подрядчику выдаются минимально необходимые роли.

## 9. Вопросы, которые подрядчик обязан включить в предложение

- Что входит/не входит в цену и какие предположения заложены?
- Как разбита цена по этапам и какие deliverables можно принимать отдельно?
- Кто отвечает за UX/UI, backend, frontend, DevOps, QA, security и legal coordination?
- Какие сроки зависят от контента, решений владельца и внешних провайдеров?
- Какие recurring costs возникают у hosting, storage, maps, email, analytics и monitoring?
- Как организованы code review, тестирование, staging demo и change requests?
- Как передаются права на код, дизайн, контент и учётные записи?
- Каковы гарантия, поддержка, SLA и порядок реагирования на инциденты?
- Как устроены rollback, backup и восстановление?
- Какие риски могут изменить бюджет или сроки?

## 10. Решения владельца и ограничения

До production нельзя считать закрытыми: оператор персональных данных и legal copy; регион/локализация хранения; провайдеры и лицензии; retention обращений; бюджет и стоимость эксплуатации; RPO/RTO; контент и права на материалы; окончательный бренд; production access model.

Проектные документы указывают пилотный потолок 60 000 рублей, но он **не является бюджетом полной разработки**. Никакие расходы, договоры, коммерческие операции или production release этим пакетом не утверждаются.

## 11. Рекомендуемый первый спринт подрядчика

1. Провести kickoff и пройти реестр решений 09 с владельцем.
2. Сверить документы 00–26, OpenAPI, Prisma и SQL baseline; завести issues с traceability.
3. Подготовить Figma plan и список недостающих экранов public/CMS/mobile.
4. Предложить application foundation: package scripts, folder/module structure, env validation, CI gates.
5. Согласовать staging/data-region/backup proposal до создания production ресурсов.
6. Реализовать первый вертикальный срез: public catalog list/detail с published-only, pagination, фильтрами и API contract tests.
7. Показать демо и CI evidence; только после этого оценить и согласовать следующий slice.

Не создавать production ресурсы и не подключать платные сервисы до отдельного одобрения владельца.

## 12. Definition of Handoff Complete

Пакет считается переданным подрядчику, когда подрядчик подтвердил получение документов и исходных файлов, провёл kickoff, назначил ответственных, оформил список допущений/вопросов, дал поэтапную оценку и согласовал критерии приёмки.

**Это не означает, что продукт готов к production.** Production readiness наступает только после реализации, тестирования, юридических/инфраструктурных решений, staging acceptance и отдельного разрешения владельца.

---
**Контрольный статус на 2027-01-02:** технический baseline OpenAPI + Prisma + SQL + seed подтверждён CI; CMS OpenAPI расширен и lint прошёл; AT-01…AT-18 не исполнены; mobile/CMS Figma и production runbooks отсутствуют; PR #10 открыт и Draft.


## 13. Обязательное приложение: независимый аудит 2027-01-02

Независимый аудит завершился статусом **NOT READY** для полноценной реализации. Для discovery и предварительной оценки подрядчику передавать этот пакет только вместе с:

- [28 — архивный отчёт независимого технического аудита](28-independent-technical-audit.md);
- [29 — проектный план устранения замечаний](29-audit-remediation-plan.md);
- [30 — первичный реестр существующих веток](30-branch-inventory.md).

До утверждения архитектурного решения G0 не следует фиксировать стоимость полной реализации, объединять runtime из разных веток или менять миграционную стратегию. AT-01…AT-18 остаются неисполненными.


## 14. Инфраструктурная переносимость и целевая площадка Beget

Добавлен [32 — план инфраструктурной стратегии РФ/СНГ и переносимости на Beget](32-beget-portability-and-deployment-plan.md). Он фиксирует Beget как целевого кандидата для будущего production и требования к переносимости приложения, PostgreSQL/Prisma, медиа, конфигурации, backup/restore, staging и cutover.

Это план подготовки, а не заказ услуг или разрешение на перенос. Текущий Render staging сохраняется до завершения проверки; production cutover, создание Beget ресурсов, изменение DNS и перенос данных требуют отдельного go/no-go владельца. Runtime, Prisma, SQL и CI этим документальным PR не изменяются.
