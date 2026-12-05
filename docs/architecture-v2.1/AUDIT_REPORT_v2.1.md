# RusTuristo — AUDIT_REPORT v2.1

**Версия:** 2.1 · **Дата:** 05.12.2026 · **Статус:** DRAFT — для рассмотрения владельцем; не ADR и не разрешение на реализацию
**Комплект:** AUDIT_REPORT_v2.1 · ARCHITECTURE_v2.1 · ARCHITECTURE_DECISIONS_RT_v2.1 · FRONTEND_ARCHITECTURE_v2.1 · CABINETS_AND_ACCESS_MODEL_v2.1 · CATALOG_AND_DATA_ARCHITECTURE_v2.1 · FRONTEND_IMPLEMENTATION_PLAN_v2.1 · ROADMAP_v2.1

## 0. Метод и шкала доказательств

Аудит выполнен по полному клону репозитория (все refs, 674 коммита, PR-refs; существует только PR #1). Исходный код не менялся. Установка зависимостей и запуск проверок выполнялись во временных копиях.

| Метка | Значение |
|---|---|
| **VERIFIED** | Подтверждено командой или чтением кода на указанном SHA |
| **REPORTED** | Утверждается в документах или README, не проверено исполнением |
| **UNKNOWN** | Проверить не удалось или нет доступа |
| **BLOCKED** | Работа невозможна без внешнего решения или допуска |

Не проверялось (**UNKNOWN**): настройки GitHub (Pages, Actions, защита веток), статус PR #1, удалённые и перезаписанные ветки, форки, локальные клоны автора, результаты прошлых запусков CI.

## 1. Проверенные refs и SHA (на 05.12.2026)

| Ref | SHA (короткий) | Дата | Роль |
|---|---|---|---|
| `main` | `bab9c88` | 30.11 | 3 файла: README и две стратегии |
| `foundation/legal-financial-mvp` (PR #1) | `3293671` | 30.11 | Правовая, финансовая, пилотная документация, ADR |
| `prototype/frontend-scaffold` | `7ad1aae5fc5cea8bb81b1b4f129c1dc134471408` | 01.12 | Next.js каркас |
| `docs/portals-domain-model-v0.7` | `9395e32` | 01.12 | PORTALS_DOMAIN_MODEL v0.7 (PROPOSED) |
| `docs/mobility-social-travel-v0.3` | `f0da735` | 01.12 | Стратегия мобильности |
| `design/ux-reference-2026-12-02` | `7388819` | 02.12 | Дизайн-документы |
| `prototype/mobile-2026-12-03` | `0fe10974a64760bbf978e1ddf77824331589c8ae` | 03.12 | HTML-прототип, workflow Pages |
| `gh-pages` | `4ba4e1d` | 03.12 | Опубликованный статический прототип |
| `product/roadmap-v1` | `d75da2e` | 03.12 | Продуктовая дорожная карта |
| `product/backend-foundation` | `16a4643` | 03.12 | Backend (Node, Express, pg) |
| `product/tourism-catalog` | `ae5f25e` | 03.12 | Каталог, миграции 002 |
| `product/catalog-data-mobile` | `c558b80` | 03.12 | Данные каталога, миграции до 004 |
| `product/public-deployment` | `d7e96e4530ecfd7459402e859a60c0ea0f534f89` | 03.12 | `render.yaml`, деплой backend |
| `data/full-region-directory-2026-12-03` | `c3b6623` | 03.12 | Справочник регионов |
| `data/settlement-directory-2026-12-03` | `3cbf0bb` | 03.12 | Населённые пункты, миграция 006 |
| `data/administrative-centers-verification-2026-12-03` | `0c57f912da1dd6607d8f6eb09f83658ed0b0d9ca` | 04.12 | Самая новая backend/data-ветка, содержит `product/public-deployment` |
| `docs/product-architecture-v1.0` | `b1bc912862ec5f9f8c6520de427885824aca6097` | 05.12 | scaffold + документы v1.0 (PRODUCT_ARCHITECTURE и др.) |

**Линии разработки (VERIFIED, `git merge-base`):**
- Frontend-линия: `7ad1aae` → `docs/product-architecture-v1.0`.
- Backend/data/prototype-линия: ответвление от `1683d30`; `app/` и `lib/` в ней отсутствуют.
- Общий предок только `bab9c88` (`main`). Линии не интегрированы.

## 2. Результаты по областям

### 2.1. Frontend Next.js — **не готов**
- **VERIFIED** (`7ad1aae`, дерево идентично `b1bc912` для `app/`, `lib/`, `data/`, `schemas/`, `package.json`): 4 файла страниц (`/`, `/catalog`, `/map`, `/place/[slug]`) и `app/layout.tsx`; Next 14.2.15, React 18, MapLibre 4.7.
- **VERIFIED:** каталог `components/` не найден в проверенных refs и коммитах (`git log --all -- '*components/*'` пусто); определения 12 модулей (AppShell, GlobalSearch, CategoryTile, PlaceCard, NewsFeed, CatalogBrowser, MapScreen, DemoBanner, PlaceStatusPanel, SourceDisclosure, RelatedContent, categoryTone) не найдены.
- **VERIFIED:** `npm install` — 353 пакета; `tsc --noEmit` — 12 ошибок (все `@/components/*`); `next build` — падает.
- **VERIFIED:** lock-файла нет; CI для frontend нет; `lint` не запускался (**UNKNOWN** работоспособность).
- **VERIFIED:** слой `lib/types.ts`, `lib/content.ts` без ошибок TypeScript; защита рендера только `DEMO_ONLY`.
- **UNKNOWN:** есть ли исходники компонентов у автора локально.

### 2.2. HTML-прототип — **работает как демо**
- **VERIFIED** (`0fe1097`): `prototype/index.html`, 41 КБ, 9 разделов (`page-home`, `-catalog`, `-object`, `-routes`, `-community`, `-news`, `-events`, `-brand`, `-qa`), 15 функций, `viewport-fit=cover`, нижняя навигация; 3 inline-скрипта проходят проверку `npm run check`.
- **VERIFIED:** внешние ресурсы: Google Fonts и не менее 5 ссылок на фото Unsplash.
- **VERIFIED:** найденные сообщения `toast` помечены как демо; шаблонов вроде «забронировано» поиском не найдено (полный просмотр текстов — **INCONCLUSIVE**).
- **REPORTED** (README прототипа): нет авторизации, бронирования, оплаты, CMS/API, GPS, картографического API, аудиогида, уведомлений.
- **UNKNOWN:** проверка на реальных устройствах, доступность, производительность.

### 2.3. Backend и API — **частично, read-only**
- **VERIFIED** (`0c57f91`): Node ≥22, Express, `pg`, `helmet`, `cors`; маршруты `GET /api/v1`, `/health`, `/ready`, `/categories`, `/places`, `/places/:slugOrId`, `/regions`, `/settlements`, `/settlements/:slug`.
- **VERIFIED:** `npm run check` — OK; `npm test` — **26 из 26**. Тесты выполняются без БД (используются подмены), поэтому интеграция с PostgreSQL — **UNKNOWN**.
- **VERIFIED:** в `src` нет авторизации, сессий, пользователей, организаций, ролей, записи данных пользователями.
- **VERIFIED (статически):** **публикационный gate для мест неполон.** `/places` и `/places/:slugOrId` фильтруют только `publication_status = 'published'` (`src/catalog.js`, строки 62 и 120), `verification_status` лишь возвращается и опционально фильтруется параметром `verified`. Для населённых пунктов gate строже: `published` **и** `verified`. Подтверждает риск из PRODUCT_ARCHITECTURE_v1.0 §12.

### 2.4. PostgreSQL и миграции — **схема есть, эксплуатация не подтверждена**
- **VERIFIED:** миграции `001`–`006`: `places`, `regions`, `categories`, `place_categories`, `place_sources`, `region_sources`, `place_media`, `place_regions`, метаданные справочника регионов, `settlements`, `settlement_regions`, `settlement_sources`. Статусы: `publication_status` ∈ {draft, published, archived}; `verification_status` у мест ∈ {unverified, pending, verified, rejected}; проверки пары и диапазона координат.
- **UNKNOWN:** выполнялись ли миграции на реальной БД; PostGIS не используется.

### 2.5. Каталоги и импорт — **справочники есть, проверенного туристического каталога нет**
Подробно в CATALOG_AND_DATA_ARCHITECTURE_v2.1. Кратко (**VERIFIED**, `0c57f91`): 89 регионов; 89 административных центров, из них 83 `pending_source_verification` и 6 `pending_territorial_review`, `no_records_verified: true`; 23 объекта ЮНЕСКО; черновые пакеты региональных достопримечательностей; классификаторы ОКАТО и ОКТМО — только кандидаты, коды в основной реестр не записаны.

### 2.6. CI и GitHub Pages
- **VERIFIED:** в `0c57f91` восемь workflow: `backend-ci.yml` (push, PR, ручной запуск), `deploy-prototype.yml`, `import-production-catalog.yml` (только ручной), четыре review-workflow для координат, `validate-admin-centers-workflow.yml`.
- **UNKNOWN:** результаты запусков и реальное состояние Pages (запрос к `github.io` из моей среды вернул код 000).
- **Расхождение:** README прототипа: «GitHub Pages пока не включён»; workflow содержит `enablement: true`, ветка `gh-pages` существует.
- **Риск:** `deploy-prototype.yml` срабатывает на push в `prototype/mobile-2026-12-03` при изменениях в `prototype/**`.

## 3. Готовые, отсутствующие и заблокированные модули

| Модуль | Состояние | Метка |
|---|---|---|
| Слой данных frontend (`lib/*`, content pack, схема) | Работает, схема даёт 1 ошибку (`generated_for`) | VERIFIED |
| Визуальный слой Next.js (12 модулей) | Отсутствует | VERIFIED |
| HTML-прототип | Работает как демо | VERIFIED (статически) |
| Read-only API каталога | Реализован, тесты без БД проходят | VERIFIED / интеграция UNKNOWN |
| Справочники регионов, центров, ЮНЕСКО | Есть, не верифицированы | VERIFIED |
| Маршруты (Route), события и новости в БД | Отсутствуют (есть только demo-контент frontend) | VERIFIED |
| Авторизация, кабинеты, организации, роли | Только документы (PROPOSED) | VERIFIED |
| Модерация и админ-панель | Отсутствуют | VERIFIED |
| Карта с данными, погода, медиа с правами | Отсутствуют | VERIFIED |
| Frontend ↔ backend | Не соединены | VERIFIED |
| Платежи, бронирование, заявки | Не реализованы и не разрешены | BLOCKED (правовые ворота) |
| Production-запуск, персональные данные | Не допущены | BLOCKED |

## 4. Устаревшие и подтверждённые выводы прежних документов

| Прежний вывод | Статус | Основание |
|---|---|---|
| Мой AUDIT v0.1 (04.12): «backend, миграций, тестов, CI в репозитории нет» | **Устарел** | Сейчас 18 refs; backend, миграции 001–006, 26 тестов, 8 workflow (раздел 2) |
| Мой AUDIT v0.1: «Next.js не собирается, нет `components/`» | **Подтверждён** | tsc: 12 ошибок; build падает; история пуста |
| FRONTEND_IMPLEMENTATION_AUDIT_v1.0: «`next build` не запускался» | **Дополнен** | Запущен: падает |
| README прототипа: «Pages не включён» | **Расходится с workflow** | Состояние Pages — UNKNOWN |
| PRODUCT_ARCHITECTURE_v1.0 §12: риск публикационного gate | **Подтверждён статически** | `src/catalog.js:62,120` |
| Прежний тезис «Backend выбран не был» | **Устарел** | Выбран де-факто: Node/Express/pg (RT-02, **PROPOSED**) |
| PORTALS_DOMAIN_MODEL v0.7 | **Остаётся PROPOSED** | Не принят владельцем |

## 5. Технические долги

1. Нет исходников 12 UI-модулей; Next.js не собирается.
2. Две несвязанные линии git; нет единой основной ветки и политики ветвления.
3. Нет lock-файлов (frontend и backend); версия Node для frontend не зафиксирована.
4. Схема JSON и demo-данные расходятся (`generated_for`).
5. Публикационный gate мест не требует verification.
6. Нет авторизации и модели организаций в коде.
7. Внешние фото и шрифты в прототипе.
8. Тесты backend без БД; нет интеграционных и e2e-тестов; нет тестов frontend.
9. `catalog.json` и `news.json` (исторические копии) не используются кодом.
10. Дублирование UI: Next.js и HTML-прототип.

## 6. Риски и ограничения

Прохождение правовых ворот не подтверждено: статус оператора ПДн, требования к локализации и правовая модель коммерческой деятельности требуют отдельной юридической и организационной проверки. Бюджет подготовки 60 000 ₽ указан в README как ограничение подготовительного этапа; общий бюджет разработки UNKNOWN. Состояние Pages и CI-запусков неизвестно. Все выводы по кабинетам опираются на документы PROPOSED. Подробный реестр — в ROADMAP_v2.1 §6.

## 7. Журнал проверок

- `git clone` + fetch всех refs и `refs/pull/*`: 18 refs, 674 коммита.
- `git log --all -- '*components/*'`: пусто; `git log --all -S"export function <Имя>"` для 12 имён: 0.
- `git diff` scaffold ↔ `docs/product-architecture-v1.0` для `app lib data schemas package.json`: пусто.
- Next.js: `npm install` (353 пакета), `tsc --noEmit` (12 ошибок), `next build` (падает).
- Backend на `0c57f91`, Node 22.23: `npm install` (106 пакетов), `npm run check` (OK), `npm test` (26/26).
- Статический разбор `src/catalog.js`, `migrations/*.sql`, `.github/workflows/*.yml`, `data/catalog/*`.
- Разбор `prototype/index.html` (0fe1097): разделы, функции, внешние URL, toast.
- Запрос к `github.io` из среды аудита: 000.

## 8. Связанные документы

ARCHITECTURE_v2.1 · ARCHITECTURE_DECISIONS_RT_v2.1 (включая реестр D1–D14) · FRONTEND_ARCHITECTURE_v2.1 · CABINETS_AND_ACCESS_MODEL_v2.1 · CATALOG_AND_DATA_ARCHITECTURE_v2.1 · FRONTEND_IMPLEMENTATION_PLAN_v2.1 · ROADMAP_v2.1

## 9. Уточнения v2.1 — пределы аудиторских выводов

1. Все выводы VERIFIED относятся только к перечисленным refs/SHA, временным копиям, командам и дате проверки. Они не доказывают состояние неизвестных локальных клонов, удалённых refs, GitHub-настроек или внешней инфраструктуры.
2. Отсутствие `components/` формулируется как «не найдено в проверенных refs и истории Git»; наличие исходников в локальном рабочем каталоге автора — `UNKNOWN`.
3. API содержит 9 GET-endpoints всего: 6 каталоговых (`categories`, `places`, `places/:slugOrId`, `regions`, `settlements`, `settlements/:slug`) и 3 индексных/служебных (`/api/v1`, `/health`, `/ready`). Формулировка «9 маршрутов чтения каталога» неверна.
4. Ошибка `generated_for` относится к расхождению между content pack и ожидаемой схемой/валидатором. До фиксации точного validator и воспроизводимого сообщения нельзя называть это ошибкой JSON Schema как формата.
5. MFA, авторизация, сессии, роли, интеграционные тесты с реальным PostgreSQL и юридические процедуры — целевые/неподтверждённые возможности, не реализованные факты.
6. Правовые ворота не подтверждены. Этот аудит не устанавливает юридический запрет коммерческой деятельности и не заменяет заключение юриста.
7. Источники и лицензии оцениваются раздельно: ссылка на источник не доказывает достоверность каждого поля; лицензионные метаданные не доказывают точность источника или наличие прав на конкретный производный файл.
8. Количество импортированных записей и наличие файлов не равны количеству проверенных/допущенных к публикации объектов.
