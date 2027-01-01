# ADR-007: Согласование runtime, frontend и миграционной схемы

- Статус: Accepted — архитектурные решения утверждены владельцем 2027-01-02; технические условия внедрения остаются открытыми
- Дата: 2027-01-02
- Основание: handoff ADR baseline (документ 17), независимый технический аудит, schema comparison (документ 31), ветка implementation/handoff-prisma-backend
- Не заменяет автоматически ADR-001 или ADR-002 из документа 17.
- Связанный PR: #34

## Решение владельца (2027-01-02)

Владелец проекта письменно утвердил оба решения ADR-007:

1. **Архитектура:** Next.js C1 — единственный frontend; существующий Express 5 — отдельный backend API. Express сохраняет владение доменной логикой, доступом к БД, RBAC, интеграциями и секретами; Next.js route handlers не дублируют доменную логику.
2. **Схема PostgreSQL:** `prisma/schema.prisma` + `prisma/migrations` — единственная целевая цепочка миграций. SQL-native CHECK, partial/expression indexes и другие необходимые ограничения сохраняются в SQL-файлах Prisma migrations и проверяются CI.

Это решение заменяет конфликтующие положения handoff ADR-001/ADR-002 в части runtime boundary и migration authority. Исторические документы сохраняются как история; ADR-007 является текущим решением владельца. Утверждение архитектуры **не означает** разрешения на DDL, ETL, изменение staging/production или закрытие Gate G0.

## 1. Обнаруженный конфликт

В handoff-документе 17 зафиксированы решения владельца от 2027-01-01:
- ADR-001: модульный монолит Next.js + TypeScript; backend API реализуется server-side в приложении.
- ADR-002: PostgreSQL + Prisma ORM; SQL в database/migrations/ назван источником истины миграций, Prisma schema должна ему соответствовать.

Текущая backend-линия implementation/handoff-prisma-backend фактически содержит Node.js 22 + Express 5, PostgreSQL 17, Prisma schema и Prisma Migrate. README называет prisma/migrations единственной активной migration chain. Технический аудит рекомендует сохранить проверенный Express runtime, выбрать Next.js C1 как единственный frontend и handoff Prisma schema как целевую модель данных.

Конфликт касается не выбора Next.js для frontend — это согласуется с ADR-001, — а того, должен ли Next.js также быть backend runtime, и какая миграционная цепочка авторитетна.

## 2. Предлагаемое согласованное решение

### 2.1 Runtime и frontend

1. Next.js + TypeScript C1 — единственная целевая frontend линия для публичного сайта, SEO-каталога, туристического и партнёрского кабинетов.
2. Express 5 — отдельный backend API runtime на текущем этапе. Существующий API остаётся единственным владельцем доменной логики, доступа к БД, RBAC, интеграций и секретов.
3. Не дублировать доменную логику в Next.js route handlers. Next.js server components/BFF допускаются только как presentation/session boundary; операции с данными идут через единый Express API.
4. C1-прототип — не production-ready приложение: он содержит демо-данные и требует закрепления SHA, lockfile, typed API client и E2E/contract checks.
5. Vite React demo, static HTML и прочие Next.js линии не удалять в рамках Gate G0. Архивирование — отдельное решение после diff/evidence review.

Осознанное изменение ADR-001: это предложение разделяет frontend и backend runtime, тогда как исходный ADR-001 описывал Next.js modular monolith с server-side backend в том же приложении. До утверждения владельцем исходный ADR-001 остаётся действующим.

### 2.2 Единая схема данных и миграции

1. PostgreSQL — единственная operational database technology.
2. prisma/schema.prisma + prisma/migrations — целевая схема и единственная migration chain после утверждения и проверки на актуальных ветках.
3. SQL-native CHECK, partial/expression indexes и иные ограничения сохраняются в SQL-файлах внутри Prisma migrations и проверяются отдельными CI-инвариантами.
4. Prisma Client используется для CRUD и типизированных доменных операций. Parameterized raw SQL разрешён для обоснованных read-heavy/сложных запросов; он не становится независимым владельцем схемы.
5. database/migrations/ и Express migrations 001–006 не запускать параллельно с Prisma migrations. Их данные и бизнес-смысл переносить контролируемым ETL и новыми Prisma migrations.
6. prisma db push не применять к staging/production. Ручной DDL в живых базах запрещён.

Это предложение меняет исходное правило ADR-002 из документа 17, где database/migrations/ названа источником истины. Смена authority вступает в силу только после утверждения и подтверждения, что ни одна ценная база/уникальные данные не останутся вне плана миграции.

### 2.3 Целевая модель

Текущая handoff Prisma schema содержит 14 моделей/таблиц: Region, Category, User, Role, Permission, UserRole, RolePermission, MediaAsset, Place, PlaceMedia, Route, RoutePoint, FeedbackSubmission, AuditLog.

Это не полная маркетплейс-схема. В ней пока нет Organization/OrganizationMember, supplier, booking/order, payment/refund, chat/ticket, provider identity и полного source provenance. Их добавлять отдельными миграциями по доменным этапам.

До переноса legacy data необходимо расширить целевую модель, чтобы не терять:
- множественные категории и регионы объекта (Express place_categories/place_regions);
- источники объектов и регионов;
- source page URL, license URL, credit/author и обязательные сведения о правах медиа;
- населённые пункты и связи/источники, если владелец подтверждает их включение в продуктовый scope.

Предпочтительно сохранить Place.categoryId и Place.regionId как primary/default values для совместимости API, а дополнительные значения хранить в join tables. Конкретные имена и ограничения утвердить в schema design.

## 3. Решения, которые нельзя считать уже принятыми

- Статус/роль иерархии спорных территорий и country_code.
- Сохранение settlements и административных центров в MVP.
- Поведение импорта: все импортированные записи по умолчанию draft, публикация только после проверки.
- Значение verification status: verified, checked и needs_review не считать взаимозаменяемыми.
- Сроки хранения, правовые основания, оператор ПДн, consent и erasure.
- Реальная база данных/Render resources, production secret history и данные, не находящиеся в Git.

## 4. Последствия и компромиссы

Плюсы: сохраняется проверенный Express API; Next.js становится однозначной frontend линией; одна migration chain после явного переключения; ETL не теряет множественные связи и права на медиа; будущие домены добавляются в единую схему.

Риски: исходный ADR-001 меняется по границе backend/frontend; требуется подтвердить судьбу SQL migration chain и всех потенциальных БД; Express и Next.js остаются двумя deployable runtime; текущая handoff schema требует расширения до ETL; 14 таблиц baseline не покрывают полный маркетплейс.

## 5. Условия технического допуска

Архитектурный выбор утверждён владельцем. Следующие условия обязательны до миграций, ETL и закрытия Gate G0:
1. Проверить существующие БД/облачные ресурсы/секреты/локальные дампы по процедуре документа 31 §8.1. Если найдены ценные данные — остановить выбор миграционной стратегии и составить отдельный план.
2. Повторно зафиксировать HEAD SHA и migration chains всех содержательных веток.
3. Проверить schema parity актуальной Prisma schema и migration chain на чистой PostgreSQL и staging безопасным способом.
4. Утвердить расширение схемы для provenance, множественных категорий/регионов и settlements scope.
5. Зафиксировать конкретный Next.js C1 SHA и проверить lockfile/CI.
6. Зафиксировать и проверить API boundary между Next.js и Express, включая auth cookie/CSRF/CORS.
7. Подтвердить отсутствие потери данных по mapping и dry-run на изолированной копии.

## 6. Запреты

До выполнения условий не сливать PR #34; не запускать legacy SQL migrations или ETL на staging/production; не удалять ветки; не менять базы, Render, Neon, secrets или Beget; не включать публичную регистрацию, платежи или реальные бронирования.

## 7. Связанные документы

- [Технический аудит](../audits/independent-technical-audit-2027-01-02.md)
- [Сравнение схем — handoff документ 31](https://github.com/qwertymarketolog-lab/RUSTURISTO/blob/docs/audit-remediation-plan-v1/docs/handoff/31-schema-comparison.md)
- [Реестр веток — handoff документ 30](https://github.com/qwertymarketolog-lab/RUSTURISTO/blob/docs/audit-remediation-plan-v1/docs/handoff/30-branch-inventory.md)
- [Карта переноса данных](../implementation/DATA-MIGRATION-MAP.md)
- [Техническое задание Gate G0](../implementation/GATE-G0-TECHNICAL-SPEC.md)
