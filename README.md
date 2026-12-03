# RusTuristo

RusTuristo — туристическая цифровая платформа. Репозиторий содержит мобильный визуальный прототип и развиваемый backend.

## Backend

- Node.js 22, Express 5, PostgreSQL 17.
- Запуск: `docker compose up --build`.
- API: `http://localhost:4000/api/v1`.
- Readiness: `GET /api/v1/ready`.
- Каталог: `GET /api/v1/places`, `GET /api/v1/places/:slugOrId`.
- Справочники: `GET /api/v1/regions`, `GET /api/v1/categories`.

Документация: [Этап 1 — фундамент](docs/STAGE_1_FOUNDATION.md), [Этап 2 — туристический каталог](docs/STAGE_2_TOURISM_CATALOG.md), [дорожная карта](docs/PRODUCT_DEVELOPMENT_ROADMAP_v1.0.md).

## Данные

Категории — системный справочник. Регионы и реальные туристические объекты добавляются из проверяемых источников. Демонстрационные данные не выдаются за реальные. Публичный API возвращает только записи со статусом публикации `published`.

## Prototype

Мобильный визуальный прототип находится в `prototype/index.html`; он отделён от backend и не является production-каталогом.
