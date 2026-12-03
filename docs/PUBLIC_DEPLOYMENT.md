# Публичный deployment: PostgreSQL → API → GitHub Pages

**Рабочая ветка:** `product/public-deployment`  
**Статус:** deployment-ready configuration; внешний аккаунт и production credentials ещё не подключены.

## Целевая схема

- **PostgreSQL:** Neon, отдельная постоянная managed PostgreSQL база.
- **API:** Render Web Service из `render.yaml`, Node.js 22, HTTPS, health check `/api/v1/ready`.
- **Мобильный сайт:** GitHub Pages, `https://qwertymarketolog-lab.github.io/RUSTURISTO/`.
- **CORS:** разрешён только origin GitHub Pages.
- **Миграции:** выполняются при старте API.
- **Импорт:** отдельный ручной GitHub Actions workflow, не при каждом запуске API.

## Почему БД и API разделены

Render blueprint создаёт API service, а PostgreSQL создаётся отдельно в Neon. Это позволяет хранить данные независимо от жизненного цикла бесплатного web instance. Для приложения используется стандартный PostgreSQL connection string с TLS. Neon рекомендует pooled connection string для приложения с большим количеством одновременных подключений; для миграций предпочтительна прямая строка подключения. В текущем API миграции запускаются тем же процессом, поэтому на первом запуске задайте прямую строку Neon (без `-pooler`) в Render и GitHub Actions.

## Порядок подключения внешних сервисов

### 1. Создать постоянную PostgreSQL в Neon

1. Создать проект в Neon, регион выбрать ближе к целевой аудитории/серверу.
2. Создать production branch и database.
3. В Connect скопировать **direct** connection string (не pooled), содержащую `sslmode=require`.
4. Не отправлять пароль в чат, issue, commit или обычные сообщения. Строка подключения — секрет.

### 2. Развернуть API на Render

1. Создать Render Blueprint из репозитория `qwertymarketolog-lab/RUSTURISTO`.
2. Выбрать branch `product/public-deployment` и файл `render.yaml`.
3. Для переменной `DATABASE_URL` вставить direct Neon connection string в защищённое поле Render.
4. Подтвердить создание сервиса. В blueprint используется бесплатный Render web instance; он может засыпать при простое и просыпаться с задержкой. Это режим первичного публичного запуска, не SLA production.
5. После успешного deploy проверить:
   - `https://<имя-сервиса>.onrender.com/api/v1/health`
   - `https://<имя-сервиса>.onrender.com/api/v1/ready`
   - `https://<имя-сервиса>.onrender.com/api/v1/places`

Ожидаемый readiness JSON: `{"status":"ready","database":"connected"}`.

### 3. Наполнить постоянную базу

1. В GitHub Repository → Settings → Secrets and variables → Actions создать secret `PRODUCTION_DATABASE_URL`.
2. Вставить туда ту же **direct** Neon connection string. Не публиковать значение.
3. Открыть Actions → **Import production tourism catalog** → Run workflow → branch `product/public-deployment`.
4. Дождаться успешных миграций, импорта и SQL-проверки. Workflow проверяет опубликованные verified places, лицензированные фотографии и 24 региона.
5. В workflow log должны отображаться только агрегированные счётчики, не credentials.

Импорт идемпотентный и его можно запускать повторно. Пропускаемые защитными проверками объекты не публикуются автоматически.

### 4. Подключить публичный мобильный сайт

После успешного deploy API скопировать его HTTPS origin, например `https://rusturisto-api.onrender.com`.

В `prototype/runtime-config.js` установить:

```js
window.RUSTURISTO_API_BASE = "https://<имя-сервиса>.onrender.com/api/v1";
```

Затем опубликовать актуальную папку `prototype/` в GitHub Pages. В текущем workflow Pages публикация запускается push в `prototype/mobile-2026-12-03`; переносить туда готовые файлы следует после того, как API URL подтверждён. После публикации открыть сайт в приватном окне/на телефоне и проверить:
- статус «Подключено к API RusTuristo»;
- каталог, категории и регионы загружаются из API;
- карточка объекта содержит источники и attribution фото;
- DevTools Network не показывает CORS/HTTPS ошибки.

## Переменные окружения API

| Переменная | Значение |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | задаётся Render |
| `DATABASE_URL` | direct Neon PostgreSQL URL, секрет |
| `DATABASE_SSL` | `true` |
| `CORS_ORIGIN` | `https://qwertymarketolog-lab.github.io` |

## Важные эксплуатационные ограничения

- Не использовать demo fallback как признак работающего backend: UI теперь показывает явный статус, если публичный API endpoint ещё не настроен.
- Бесплатный Render instance засыпает после 15 минут без входящего трафика и обычно просыпается примерно за минуту; Render отдельно предупреждает, что бесплатные instances не предназначены для production. Для постоянной быстрой доступности потребуется платный instance.\n- Бесплатный Neon plan по текущим условиям включает 1 GB хранилища и 100 CU-hours вычислений на проект в месяц; следить за фактическим использованием и лимитами нужно в Neon Console.
- Neon compute/storage/limits зависят от выбранного тарифа. Проверить актуальные лимиты и условия в панели Neon перед созданием production проекта.
- До публикации API URL нельзя считать связку публично подключённой.
- GitHub Pages не хранит секреты; в `runtime-config.js` допускается только публичный URL API.
- Не включать в CORS wildcard для production.
- Бэкапы и restore drill, мониторинг, rate limiting и домен — отдельные эксплуатационные задачи перед полноценным коммерческим запуском.
