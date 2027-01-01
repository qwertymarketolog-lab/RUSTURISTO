# 31. Сравнение схем: Express SQL 001–006 и handoff SQL + Prisma

**Дата:** 2027-01-02. **Метод:** read-only. **Назначение:** основа для ADR (Gate G0). Решение не принято.

## 1. Вывод и рекомендация

Схемы несовместимы: общие имена есть у 4 таблиц (`regions`, `categories`, `places`, `place_media`), но ни одна из них не эквивалентна.

**Рекомендация:** целевой основой взять handoff SQL + Prisma, перенести нужные понятия Express новыми миграциями и переписать импортёры. Условие: владелец подтверждает, что нигде нет базы Express с ценными данными.

## 2. Что и как проверено

- Express: миграции из `data/settlement-directory-2026-12-03` (`3cbf0bb`). Одноимённые файлы в других `product/*` и `data/*` совпадают.
- Handoff: `database/migrations/0001_init.sql` на `9a9e3db`.
- Обе цепочки применены к отдельным базам PostgreSQL 16, схемы сняты из системных каталогов. Повторное применение SQL Express прошло без ошибок.
- Соответствие Prisma и SQL проверено чтением кода; `prisma migrate diff` локально не запускался.
- Тесты Express и импортёры не запускались. Производственные базы не проверялись.

## 3. Матрица таблиц

| Таблица | Express | Handoff | Соотношение |
|---|---|---|---|
| places | да | да | конфликт |
| regions | да | да | конфликт |
| categories | да | да | частичное соответствие, конфликт статусов |
| place_media | да | да | разные модели |
| place_categories | да | нет | M:N против `places.category_id` |
| place_regions | да | нет | M:N против `places.region_id` |
| place_sources | да | нет | частично `source_url`, `source_notes` |
| region_sources | да | нет | аналога нет |
| settlements, settlement_regions, settlement_sources | да | нет | аналога нет |
| media_assets | нет | да | частичный аналог полей place_media |
| routes, route_points | нет | да | только handoff |
| users, roles, permissions, user_roles, role_permissions | нет | да | только handoff |
| feedback_submissions, audit_logs | нет | да | только handoff |

Итого: Express 11 таблиц (плюс служебная `schema_migrations`, создаётся `migrate.js`), handoff 14.

## 4. Поля общих таблиц

Обозначения: `NN` — NOT NULL, `∅` — nullable, `=` — default. Во всех общих таблицах с `id` это `uuid NN = gen_random_uuid()`; `created_at`, `updated_at` там, где есть, — `timestamptz NN = now()`. Автообновления `updated_at` нет нигде.

### places

| Поле | Express | Handoff | Замечание для переноса |
|---|---|---|---|
| slug | text NN, unique | varchar(160) NN, unique | проверить длины |
| name | text NN | varchar(240) NN | проверить длины |
| short_description | text ∅ | varchar(500) NN = '' | NULL → '', длина |
| description | text ∅ | text NN | заполнить пропуски |
| category | text ∅ (устаревшее) | нет | дублирует place_categories |
| category_id | нет | uuid NN | выбрать primary |
| region | text ∅ (устаревшее) | нет | дублирует place_regions |
| region_id | uuid ∅ | uuid NN | заполнить пропуски |
| address / address_text | text ∅ | text ∅ | переименование |
| latitude, longitude | double ∅ | numeric(9,6) ∅ | округление до 6 знаков |
| website_url, source_url | text ∅ | text ∅ | совпадают |
| source_notes | нет | text ∅ | можно не заполнять |
| verification_status | text NN = unverified: unverified, pending, verified, rejected | varchar(20) NN = unverified: unverified, checked, needs_review | `rejected` не имеет аналога |
| publication_status / status | text NN = draft: draft, published, archived | varchar(20) NN = draft: плюс review | переименование |
| verified_at, last_checked_at, data_checked_at | timestamptz ∅ | только last_verified_at ∅ | три смысла в один |
| phone, email | text ∅ | нет | нужна новая модель или отказ |
| attributes | jsonb NN = {} | нет | используется в фильтре API |
| cover_image_url | text ∅ | нет | заменяется is_cover + media_assets |
| external_id | text ∅, unique если задан | нет | нужен для повторного импорта |
| seo_title, seo_description | нет | varchar ∅ | пустые |
| created_by, updated_by, published_by, published_at | нет | ∅ | происхождение неизвестно |

### regions

| Поле | Express | Handoff | Замечание |
|---|---|---|---|
| slug | text NN, unique | varchar(160) NN, unique | длина |
| name | text NN | varchar(240) NN | длина |
| parent_id | uuid ∅, ON DELETE SET NULL | uuid ∅, RESTRICT, ON UPDATE CASCADE | разное удаление |
| description | text ∅ | text ∅ | совпадают |
| country_code | нет | char(2) NN без default | **нужно решение, см. §7** |
| status | нет | NN = draft: draft, review, published, archived | Express отдаёт все регионы |
| region_type | text ∅, CHECK из 6 значений | нет | потеря без расширения |
| administrative_basis, status_note | text ∅ | нет | то же |
| international_status | text NN = not_assessed: not_assessed, disputed | нет | то же |
| data_checked_at | timestamptz ∅ | нет | то же |

### categories

| Поле | Express | Handoff | Замечание |
|---|---|---|---|
| slug, name | text NN | varchar(160) NN | slug unique в обеих |
| description | text ∅ | text ∅ | совпадают |
| sort_order | integer NN = 0 | integer NN = 0 | совпадают |
| parent_id | нет | uuid ∅, RESTRICT | пустой |
| is_active / status | boolean NN = true | varchar NN = published | false → draft или archived: выбрать |
| icon | text ∅ | нет | потеря |

Миграция 002 создаёт 8 категорий (`attractions`, `hotels`, `museums` и др.). Seed handoff — 4 демо (`museum`, `nature`, `heritage`, `viewpoint`). `museum` и `museums` дадут дубли.

### place_media

| Express | Handoff | Замечание |
|---|---|---|
| id uuid, PK | PK (place_id, media_asset_id) | разные ключи |
| place_id NN, CASCADE | place_id NN, CASCADE | у handoff ещё ON UPDATE CASCADE |
| media_url NN | media_assets.object_key NN, unique | внешний URL не равен ключу объекта |
| thumbnail_url ∅ | нет | потеря |
| source_page_url NN, unique вместе с place_id | нет | **атрибуция** |
| author, credit_line ∅ | rights_holder ∅ | смыслы не совпадают |
| license_name NN | license_type varchar(80) ∅ | обязательность теряется |
| license_url ∅ | нет | **атрибуция** |
| is_cover NN = false | is_cover NN = false + один cover на place | Express допускает два cover (проверено) |
| created_at | в media_assets | — |
| нет | sort_order NN = 0 | заполнить |
| нет | media_type, mime_type, size_bytes > 0, status | требуется скачать и проверить файл |

## 5. FK, CHECK и индексы

| Область | Express | Handoff |
|---|---|---|
| FK | без ON UPDATE CASCADE; region у place: SET NULL | 24 FK, все ON UPDATE CASCADE; region и category: RESTRICT |
| Координаты places | пара и диапазон | пара и диапазон |
| Уникальность | external_id; (place_id, source_url) и аналоги | lower(email); один cover; (route_id, order_index) |
| Индексы places | region, category, verification_status, region_id, publication_status, lower(name), (latitude, longitude) | (status, region_id, category_id) и unique slug |
| Прочие индексы | по FK связей и источников; regions.region_type; settlements | audit, feedback, routes, route_points |

Только в Express есть CHECK для `region_type`, `international_status`, `source_type` (official, government, partner, editorial, user_submitted, other) и значений settlements.

**Дефект Express:** CHECK координат `settlements` пропускает долготу без широты. Проверено вставкой `(NULL, 10)`.

## 6. Существует только с одной стороны

**Только Express (помимо полей из §4):**

- `place_categories`, `place_regions`: составной PK, `is_primary NN = false`; FK на place — CASCADE, на справочник — RESTRICT. «Ровно один primary» не гарантируется.
- `place_sources`: source_name, source_url, source_type NN; checked_at, notes ∅.
- `region_sources`: source_name, source_url, checked_at NN; notes ∅.
- `settlements`: slug, name, settlement_type, verification_status, publication_status, territorial_status, role NN; latitude, longitude, wikidata_id, data_checked_at ∅.
- `settlement_regions`, `settlement_sources`: связи и источники населённых пунктов.

**Только handoff:** 10 таблиц из §3: CMS-доступ, маршруты, медиаактивы, обращения и аудит.

## 7. Семантические конфликты

1. **Публикация.** Импортёр UNESCO сразу ставит `verified` и `published`. Handoff предполагает draft → review → published. Импорт должен создавать черновики.
2. **Проверка.** `verified` нельзя автоматически считать `checked`. Импортёр ищет на странице UNESCO лишь слова UNESCO или World Heritage.
3. **Кардинальность.** Объект Express может входить в несколько регионов и категорий. Сведение к одному теряет данные.
4. **Атрибуция.** В handoff негде хранить ссылку на лицензию и страницу источника. Для изображений CC BY это нужно до переноса.
5. **Спорные территории.** Справочник отражает ст. 65 Конституции РФ и помечает 6 территорий как международно спорные. Какой `country_code` им присвоить и как показывать, должны решить владелец и юрист.
6. **API.** Express: `limit`, `pagination.pages`, `/places/{slugOrId}`, `/settlements`, фильтры attributes и bbox. Handoff: `pageSize`, `meta.totalPages`, `/places/{slug}`, CMS под сессией. Клиентов Express придётся менять или поддерживать совместимость.

## 8. Данные и импортёры

| Набор | Объём в репозитории | Что делает импортёр | Что переносить |
|---|---|---|---|
| `regions-russia.json` + `import-regions.js` | 89 регионов, 5 источников | upsert по slug, пишет источники | country_code, status, тип, основание, статус, источники |
| `administrative-centers-russia.json` + `import-administrative-centers.js` | 89 центров без координат | создаёт draft/pending settlements | нужны таблицы settlements, если они входят в MVP |
| `unesco-russia.json` + `import-unesco.js` | 23 записи: id, slug, регион, категория | берёт названия, координаты и фото из Wikidata и Commons во время запуска | переписать: черновики, media_assets, лицензии, связи |
| Категории из 002 | 8 | вставка в миграции | в отдельный seed |

- Результат импорта UNESCO не воспроизводим по одним файлам репозитория: внешние данные меняются.
- `import-unesco.js` запускает и два других импорта. Он также удаляет запись `landscapes-of-dauria`.
- README Express сообщает, что постоянная production-база не развёрнута. Это не проверено; локальные и staging-базы неизвестны.
- В ветке `product/public-deployment` обнаружены workflow `.github/workflows/import-production-catalog.yml` и `render.yaml`; детали и границы вывода — в §8.1.
- `migrate.js` и `schema_migrations` при выборе Prisma Migrate не переносятся.

### 8.1. Признаки возможного развёртывания Express — требуется проверка владельцем

Read-only просмотр ветки `product/public-deployment` выявил конфигурацию, рассчитанную на production-подключение. Это **признаки намерения развернуть/импортировать каталог, а не доказательство фактического развёртывания или успешного импорта**.

- `.github/workflows/import-production-catalog.yml` (blob `120940e`) запускается вручную через `workflow_dispatch`, берёт `DATABASE_URL` из GitHub Actions secret `PRODUCTION_DATABASE_URL`, проверяет, что значение задано, выполняет `npm run db:migrate`, затем `npm run data:import` и проверяет агрегированные количества опубликованных объектов, лицензированных медиа и регионов.
- `render.yaml` (blob `77dd03c`) описывает Render web service `rusturisto-api`, привязанный к ветке `product/public-deployment`, с `autoDeploy: true`; команда запуска — `npm run db:migrate && npm start`; `DATABASE_URL` задан как несинхронизируемая переменная окружения (`sync: false`).
- Эти конфигурации сами по себе не подтверждают, что Render Blueprint/service или PostgreSQL были созданы, что секрет когда-либо существовал, что workflow запускался либо что импорт завершился успешно.
- Страница запусков workflow, по сообщению проверяющего, вернула 404. Это не подтверждает отсутствие базы или запусков: возможны ограничения доступа, удалённая история, иной workflow/repository context или ручной импорт. Историю запусков, секреты и инфраструктуру необходимо проверить у владельца/администратора; значения секретов раскрывать не нужно.
- Ветка `data/settlement-directory-2026-12-03` содержит одноимённую копию workflow (blob `0f37284`) и тот же `render.yaml` (blob `77dd03c`). Workflow в копии также явно checkout-ит `product/public-deployment`.

**Обязательная проверка до ADR / закрытия H-01:**

1. **Render:** проверить все рабочие пространства/аккаунты владельца и команды на наличие Blueprint, `rusturisto-api`, связанных PostgreSQL, включая suspended/deleted-resource history, если доступна. Записать проверенные аккаунты, найденные resource IDs, владельца, статус и даты.
2. **GitHub Actions:** администратору репозитория/окружений проверить, существуют ли secrets с именем `PRODUCTION_DATABASE_URL` (не показывая и не копируя значение), какие environments доступны, а также workflow runs, включая ручные запуски и доступную историю. Зафиксировать даты, conclusion и commit SHA.
3. **Другие провайдеры:** проверить аккаунты облачных PostgreSQL/хостингов, на которые могли указывать `DATABASE_URL` или `PRODUCTION_DATABASE_URL`; не публиковать строки подключения.
4. **Компьютеры разработчиков:** проверить локальные PostgreSQL, Docker volumes/containers, дампы и резервные копии. Согласовать проверку с владельцами устройств и не собирать лишние персональные данные.
5. **Каждая обнаруженная база:** зафиксировать владельца/назначение, среду, дату последней записи, количество строк по таблицам, версии миграций, наличие ручных правок/данных вне репозитория и состояние резервных копий. До любых действий сделать защищённую резервную копию и проверить восстановление; не выполнять миграции и не менять данные в рамках этой инвентаризации.

Итог проверки оформить письменно в ADR или приложении к нему: кто, когда и какие аккаунты/ресурсы/устройства проверил; что обнаружено; какие пробелы доступа остались. Если ценная база найдена — остановить выбор стратегии и подготовить отдельный план экспорта, резервного копирования, преобразования и сверки. Если после полного охвата проверок базы и уникальных данных не найдены, зафиксировать именно охват и ограничения проверки; не формулировать абсолютное «базы никогда не существовало» без доказательств.

## 9. Варианты миграционной стратегии

Объём — экспертная оценка в человеко-днях разработчика, не измерение. Не включены замечания аудита, CMS, UI и юридическая проверка.

| Вариант | Объём | Риски |
|---|---|---|
| **A. Handoff-база + новые миграции под понятия Express** (рекомендуется) | 8–14: схема и Prisma 3–5, импортёры 3–5, сверка данных 2–4 | потеря атрибуции или связей при неполной модели; расширение scope из-за settlements |
| B. Цепочка Express 001–006 + новые миграции до контракта | 15–25 | переделка типов, статусов и связей; 10 новых таблиц; ADR-002 требует Prisma Migrate |
| C. Две базы с синхронизацией | не оценивался | два источника истины; не рекомендуется |

### Порядок для варианта A

1. ADR: входят ли settlements в MVP; один или несколько регионов и категорий; модель источников и лицензий; country_code.
2. Создать Prisma baseline из `0001_init.sql`, сохранив CHECK и частичные индексы.
3. Добавить отдельными миграциями согласованные расширения.
4. Переписать импортёры: идемпотентный импорт в draft.
5. Сверить на пустой БД: количества, связи, источники, лицензии, slug.
6. Если найдётся живая база Express — отдельный план переноса с резервной копией и пробным восстановлением.

Рекомендацию следует пересмотреть, если есть живая база с ручными правками или Express API уже используется внешними клиентами.

## 10. Вопросы владельцу

1. Есть ли где-то база Express с данными, которых нет в репозитории?
2. Нужны ли settlements в первой версии?
3. Может ли объект относиться к нескольким регионам и категориям?
4. Кто решает вопрос спорных территорий и `country_code`?
5. Кто-нибудь уже пользуется API Express?

H-01 и H-07 остаются Open до утверждения ADR.
