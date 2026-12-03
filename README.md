# RusTuristo

RusTuristo — туристическая цифровая платформа. Репозиторий содержит мобильный прототип и развиваемый backend.

## Backend

- Node.js 22, Express 5, PostgreSQL 17.
- Запуск: `docker compose up --build`.
- API: `http://localhost:4000/api/v1`.
- Readiness: `GET /api/v1/ready`.
- Каталог: `GET /api/v1/places`, `GET /api/v1/places/:slugOrId`.
- Справочники: `GET /api/v1/regions`, `GET /api/v1/categories`.

## Начальное наполнение каталога

Подготовлен seed из 23 объектов Всемирного наследия ЮНЕСКО и 24 связанных регионов. Для координат используются Wikidata, для статуса объектов — официальные страницы UNESCO, фотографии подбираются через Wikimedia Commons с сохранением автора и лицензии. Байкал связан с Иркутской областью и Бурятией; для объектов на нескольких территориях предусмотрена отдельная связь с регионами.

После запуска БД и применения миграций выполнить:

```bash
docker compose exec -T api npm run data:import
```

Импорт требует доступа к Wikidata Query Service, официальным страницам UNESCO и Wikimedia Commons API. CI проверил импорт: 17 объектов, 17 лицензированных фотографий, 24 региона; 6 записей пропущены из-за неполных координат/источников или неподходящих лицензий. Проверка выполнялась во временной БД GitHub Actions; постоянная production-БД ещё не развёрнута. Начальный набор не является полным каталогом России.

Запустить прототип локально: `python3 -m http.server 5173 --directory prototype`, затем открыть `http://localhost:5173`.

## Мобильный интерфейс

`prototype/index.html` подключается к API через `window.RUSTURISTO_API_BASE`. При локальном запуске фронтенд автоматически использует `http://localhost:4000/api/v1`; для публичного сайта требуется размещённый HTTPS backend и соответствующий CORS origin. Если API недоступен, прототип показывает явно обозначенные демонстрационные данные.

Публичное подключение PostgreSQL → API → GitHub Pages: [PUBLIC_DEPLOYMENT.md](docs/PUBLIC_DEPLOYMENT.md). Для текущего deployment подготовлены Render Blueprint и ручной workflow импорта; постоянная БД и внешний API URL требуют подключения аккаунтов Neon/Render.\n\nДокументация: [Этап 1 — фундамент](docs/STAGE_1_FOUNDATION.md), [Этап 2 — туристический каталог](docs/STAGE_2_TOURISM_CATALOG.md), [дорожная карта](docs/PRODUCT_DEVELOPMENT_ROADMAP_v1.0.md).


## Справочник регионов

Полный перечень субъектов РФ, его источники, ограничения и импорт: `docs/REGION_DIRECTORY.md`.
