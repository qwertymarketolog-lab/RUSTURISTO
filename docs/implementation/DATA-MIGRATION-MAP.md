# Карта переноса данных: Express SQL 001–006 → handoff Prisma

- Статус: Draft mapping; не разрешение на ETL
- Дата: 2027-01-02
- Основание: независимый аудит; handoff документ 31 «Сравнение схем»; Prisma schema и migration ветки implementation/handoff-prisma-backend
- ADR: [ADR-007 — согласование runtime, frontend и схемы](../adr/ADR-007-architecture-reconciliation.md)

## 1. Ограничение

Это логическая карта по исходникам и аудиторским документам. Она не доказывает, что соответствующие базы существуют или содержат указанные объёмы. Никакое подключение к БД, чтение секретов, DDL или ETL не выполнялось.

Аудиторские документы описывают разные срезы: независимый аудит упоминает 17 мест и 24 региона в одной линии; schema comparison отдельно описывает 89 регионов, 89 административных центров и 23 UNESCO записи в data/import линиях. Эти числа нельзя складывать или считать текущими counts без повторной инвентаризации конкретных branch SHA и баз.

## 2. Целевой baseline

Текущая handoff Prisma schema содержит 14 моделей: Region, Category, User, Role, Permission, UserRole, RolePermission, MediaAsset, Place, PlaceMedia, Route, RoutePoint, FeedbackSubmission, AuditLog.

Это предлагаемый baseline, а не завершённая схема маркетплейса. В нём отсутствуют Organization, booking, payment, chat, supplier и provider identity. Эти домены не считаются реализованными.

## 3. Матрица таблиц

| Legacy Express SQL | Целевая сущность / действие | Преобразование и контроль |
|---|---|---|
| regions | Region | Сопоставить по стабильному slug и source ID; country_code обязателен в target, отсутствует в source — требуется правило; сохранить parent hierarchy, source metadata, region_type, international_status, administrative_basis/status_note через schema extension или отдельные сущности. |
| categories | Category | Сопоставить по нормализованному slug; is_active перевести в draft/published/archived по утверждённой таблице; иконки сохранить отдельным полем/metadata. Дубли museum/museums разрешать вручную. |
| places | Place | region_id/category_id обязательны в target: определить primary relation; short_description NULL → ''; description для target NOT NULL нельзя выдумывать — карантин/ручная редакция; координаты округлять до 6 знаков после проверки; phone/email/attributes/external_id и старые verification timestamps требуют schema extension или явного исключения. |
| place_categories | PlaceCategory (новая join table) + Place.categoryId как primary | Сохранить все связи и is_primary. Не схлопывать до одной категории без решения владельца; обеспечить одну primary category для опубликованного объекта. |
| place_regions | PlaceRegion (новая join table) + Place.regionId как primary | Сохранить все связи и is_primary; не терять мульти-региональность. |
| place_media | MediaAsset + PlaceMedia | media_url — внешний URL, не object_key: скачать только при наличии прав/доступа, проверить MIME/size/hash и поместить в object storage. Сохранить thumbnail URL, source_page_url, license_name, license_url, author, credit_line. Не считать rights_holder эквивалентом author/credit. |
| place_sources | PlaceSource (новая таблица) | Сохранить source_name, source_url, source_type, checked_at, notes. Place.sourceUrl/sourceNotes недостаточны для множественных источников. |
| region_sources | RegionSource (новая таблица) | Сохранить source_name, source_url, checked_at, notes; аналога в baseline нет. |
| settlements | Settlement (новая таблица; scope decision) | Сохранить slug, name, settlement_type, verification/publication/territorial status, role, coordinates, wikidata_id, data_checked_at. Если не входит в MVP — отдельный архивный export, а не удаление. |
| settlement_regions | SettlementRegion (новая join table) | Сохранить все связи и первичность/назначение, если поле есть в source. |
| settlement_sources | SettlementSource (новая таблица) | Сохранить источники и даты проверки. |
| schema_migrations | Не переносить как бизнес-данные | Не переносить runtime bookkeeping legacy мигратора. Зафиксировать source migration version в ETL manifest. |

## 4. Правила преобразования

### Идентификаторы и повторный запуск
- До загрузки создать immutable crosswalk: source table + source primary key → target table + target ID.
- Сохранить UUID исходных записей, если это не создаёт коллизий; иначе создать target UUID и сохранить source ID в crosswalk.
- Не использовать только slug как единственный ключ ETL.
- ETL должен быть идемпотентным, повторный запуск не создаёт дублей.

### Публикация и проверка
- Импортируемые Place/Region/Route создавать в draft/review, не публиковать автоматически.
- verified не переводить автоматически в checked; pending, rejected, needs_review маппить только по согласованной таблице.
- Сохранить оригинальное значение статуса и timestamp в provenance/audit record.
- Неполные записи и записи с неразрешёнными FK отправлять в quarantine report.

### Категории и регионы
- Сохранять M:N связи через новые join tables; categoryId и regionId остаются primary/default для совместимости API.
- Проверять, что все исходные связи присутствуют в target и primary relation однозначна.
- Если владелец решит ограничить MVP одной категорией/регионом, потери фиксировать отдельным signed-off exception report.

### Медиа и лицензии
- Не переносить remote media URL напрямую в object_key.
- До скачивания проверить лицензию, право на воспроизведение, attribution requirements и доступность исходника.
- Сохранить исходный URL, страницу источника, license name/URL, author, credit line, checksum, fetch timestamp и transform metadata.
- Файл, который нельзя легально/технически перенести, сохранить как metadata-only record или quarantine; не публиковать.
- Не подменять license URL полем permissionReference без явной схемной семантики.

### Регионы и спорные территории
- country_code обязателен в target, но отсутствует в Express source; спорные территории нельзя автоматически кодировать.
- Сохранить исходные region_type, international_status, administrative_basis, status_note и data_checked_at.

## 5. Проверки до и после ETL

До:
1. Зафиксировать точные SHA веток и версии migration chains.
2. Установить наличие/отсутствие каждой базы через владельцев инфраструктуры; не извлекать секреты в документы.
3. Снять counts, PK/FK, unique constraints, null distributions и checksums из защищённых копий.
4. Создать backup и доказать restore в изолированной среде.
5. Сверить media inventory, licenses, source attribution и доступность файлов.
6. Утвердить mapping exceptions, disputed-region country_code и settlements scope.

После:
1. Source vs target counts по каждой сущности и связям.
2. Crosswalk uniqueness и отсутствие orphan FK.
3. Сверка всех категорий/регионов и primary links.
4. Сверка media counts, checksums, attribution/licence fields.
5. Сверка статусов: ни одна draft/review запись не стала published без утверждения.
6. Сверка provenance и source timestamps.
7. Повторный запуск ETL не меняет counts и не создаёт дублей.
8. Quarantine report полностью разобран; все потери утверждены владельцем.
9. API contract/E2E tests на мигрированных данных в isolated test environment.

## 6. Рекомендуемая последовательность ETL (после отдельного разрешения)

1. Schema extension migrations: PlaceCategory, PlaceRegion, PlaceSource, RegionSource, Settlement, SettlementRegion, SettlementSource; media provenance columns.
2. Reference load: regions/categories и crosswalk.
3. Media acquisition/validation to object storage; metadata and rights audit.
4. Place load with primary links, all M:N relations, source provenance and draft status.
5. Settlement load if approved.
6. Route load only if present in an identified source dataset; target routes already exist in handoff baseline.
7. Post-load reconciliation and repeatability test.
8. Cutover only after owner approval, backup restore evidence and rollback plan.

## 7. Definition of Ready для реального переноса

- ADR-007 принят владельцем.
- Handoff Prisma baseline и schema extensions утверждены.
- Проверены все возможные источники данных/БД и выполнены backup/restore.
- Установлены точные counts для выбранных source snapshots.
- Legal/media rights reviewed.
- Mapping exceptions и quarantine policy approved.
- ETL dry-run на копии БД прошёл все проверки.
- Rollback/cutover plan approved.

До выполнения этих пунктов миграция не запускается.
