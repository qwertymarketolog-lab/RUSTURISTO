# 24. Prisma и PostgreSQL: матрица соответствия

**Ветка:** handoff/site-development-spec-v1  
**Baseline:** database/migrations/0001_init.sql  
**Prisma model:** prisma/schema.prisma

## 1. Покрытие таблиц

Все 14 таблиц SQL baseline имеют соответствующие Prisma models:

| PostgreSQL table | Prisma model |
|---|---|
| regions | Region |
| categories | Category |
| users | User |
| roles | Role |
| permissions | Permission |
| user_roles | UserRole |
| role_permissions | RolePermission |
| media_assets | MediaAsset |
| places | Place |
| place_media | PlaceMedia |
| routes | Route |
| route_points | RoutePoint |
| feedback_submissions | FeedbackSubmission |
| audit_logs | AuditLog |

Колонки, типы, nullability, defaults, FK relations и Prisma-managed indexes описаны в schema.prisma. Для FK SQL baseline явно использует ON UPDATE CASCADE, соответствующий Prisma default. Автоматическая проверка этой части выполняется Prisma migrate diff against the migrated PostgreSQL database в CI.

## 2. SQL-native objects

Эти ограничения намеренно остаются в SQL migration, потому что Prisma Schema Language не выражает их эквивалентно.

| Объект | Правило | Контроль |
|---|---|---|
| users_email_lower_uq | Уникальность email без учёта регистра | CI: наличие индекса + негативный insert test |
| place_media_one_cover_uq | Не более одного cover на place | CI: наличие partial unique index + негативный insert test |
| status/type CHECK | Допустимые значения статусов и типов в regions, categories, users, media_assets, places, routes, route_points, feedback_submissions | SQL migration + CI constraint assertions |
| media size/duration | size_bytes > 0; duration_seconds >= 0 или NULL | SQL CHECK |
| place coordinates | latitude/longitude задаются парой; latitude [-90,90], longitude [-180,180] | SQL CHECK |
| route metrics | distance_m и estimated_duration_min неотрицательны или NULL | SQL CHECK |
| route point order/coordinates | order_index > 0; estimated_stop_min неотрицателен или NULL; координаты парные и в диапазоне | SQL CHECK |
| feedback validation | subject_type/type ограничены; message length 10..2000; general subject не имеет subject_id, place/route subject требует subject_id | SQL CHECK |

## 3. Особая оговорка по feedback

feedback_submissions.subject_id — полиморфный идентификатор. Обычный FK одновременно на places и routes здесь отсутствует. Текущая миграция обеспечивает согласованность general vs non-general через CHECK, но существование конкретного place/route должно дополнительно проверяться сервисным слоем либо будущей нормализацией структуры.

## 4. CI contract

CI должен выполнять проверки в следующем порядке:

1. Применить SQL baseline на чистой PostgreSQL 16.
2. Выполнить Prisma validate и generate.
3. Сверить Prisma-managed subset с БД через prisma migrate diff с выводом SQL и проверкой пустого diff.
4. Выполнить seed дважды и проверить стабильные counts/состояния.
5. Проверить наличие SQL-native indexes и CHECK constraints.
6. Выполнить database/tests/constraints.sql: отрицательные проверки case-insensitive email, partial cover uniqueness, media size, coordinates, route distance/order и feedback message.

Подтверждающий run 53187442121 (completed/success) прошёл все шесть пунктов. В ходе разработки parity check выявил несовпадение referential update action: Prisma ожидает ON UPDATE CASCADE, а SQL baseline использовал PostgreSQL default NO ACTION. Все 24 FK определения приведены к ON UPDATE CASCADE; последующий diff пустой. Negative constraint tests из database/tests/constraints.sql исполняются в CI и прошли.

## 5. Подтверждение CI

[Run 53187442121](https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/53187442121) завершился completed/success на commit fdaef55a3ab000e5b35e3a06d2240ff3facb169c. В нём успешно прошли OpenAPI lint, PostgreSQL migration, Prisma validate/generate, Prisma-managed parity, double seed, negative SQL constraint tests и critical index/CHECK assertions. Позднейшие изменения в ветке затронули handoff documentation/index; application runtime не добавлялся.

## 6. Правило сопровождения

Не считать Prisma schema единственным источником истины для SQL-native objects. При изменении моделей или генерации миграций обязательно сверять итоговый SQL с этой матрицей. Удаление или ослабление SQL CHECK/partial/expression indexes без согласованного изменения требований запрещено.
