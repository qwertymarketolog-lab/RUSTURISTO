# Этап 2 — туристический каталог на handoff-модели

**Статус:** реализация согласования схемы и API в отдельной ветке  
**Ветка:** `implementation/handoff-prisma-backend`

## Целевая модель

- Источник истины: `prisma/schema.prisma`.
- Миграции: только Prisma Migrate в `prisma/migrations/`.
- Устаревшая Express SQL migration chain удалена из этой ветки и не должна запускаться.
- Публичная выдача фильтруется по `places.status = 'published'`, а также по опубликованным региону и категории.
- Проверенность трактуется по handoff enum: `verification_status = 'checked'`.
- Модель handoff связывает место с одним регионом и одной категорией; API больше не использует legacy `place_categories`, `place_sources`, `publication_status` или JSON attributes.

## API v1

| Метод | Endpoint | Назначение |
|---|---|---|
| GET | `/api/v1/places` | Каталог, поиск, фильтры, пагинация |
| GET | `/api/v1/places/:slugOrId` | Карточка и provenance из source_url/source_notes |
| GET | `/api/v1/regions` | Только опубликованные регионы |
| GET | `/api/v1/categories` | Только опубликованные категории |

Поддерживаемые параметры списка: `q`, `region`, `category`, `verified`, `page`, `limit`, `sort`; для геопоиска — полный набор `min_lat`, `max_lat`, `min_lon`, `max_lon`.

Фильтр `attributes` и множественные категории не поддерживаются текущей handoff-моделью. Возвращать их как будто они хранятся в БД запрещено.

## Seed

Seed создаёт только 8 категорий, 3 роли и 6 permissions. Он идемпотентен, не создаёт пользователей или реальные туристические объекты и требует явного `APP_ENV` и hostname allowlist.

## Проверки

CI выполняет Prisma validation, миграцию на чистой PostgreSQL 17, повторный seed, проверки таблиц/индексов/ограничений, API unit tests и live readiness/catalog smoke tests. Зелёный CI ещё не является production readiness.
