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

Render blueprint создаёт API service, а PostgreSQL создаётся отдельно в Neon. Это позволяет хранить данные независимо от жизненного цикла бесплатного web instance. Для приложения используется стандартный PostgreSQL connection string с TLS. Для первой миграции и начального импорта используйте direct connection string Neon.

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
4. Подтвердить создание сервиса. Бесплатный Render web instance может засыпать при простое и просыпаться с задержкой; это не SLA production.
5. После успешного deploy проверить `/api/v1/health`, `/api/v1/ready` и `/api/v1/places` на выданном HTTPS origin.

### 3. Наполнить постоянную базу

1. В GitHub Repository → Settings → Secrets and variables → Actions создать secret `PRODUCTION_DATABASE_URL`.
2. Вставить туда direct Neon connection string. Не публиковать значение.
3. Открыть Actions → **Import production tourism catalog** → Run workflow → branch `product/public-deployment`.
4. Дождаться успешных миграций, импорта и SQL-проверки. Workflow проверяет опубликованные verified places, лицензированные фотографии, 89 субъектов, 89 классифицированных записей и шесть пометок о спорном международном статусе.
5. В workflow log отображаются только агрегированные счётчики, не credentials.

Импорт идемпотентный и его можно запускать повторно. Объекты, не прошедшие защитные проверки, не публикуются автоматически.

### 4. Подключить публичный мобильный сайт

После успешного deploy API скопировать его HTTPS origin, например `https://rusturisto-api.onrender.com`.

В `prototype/runtime-config.js` установить:

```js
window.RUSTURISTO_API_BASE = "https://<имя-сервиса>.onrender.com/api/v1";
```

Затем опубликовать актуальную папку `prototype/` в GitHub Pages. После публикации открыть сайт на телефоне и проверить:
- статус «Подключено к API RusTuristo»;
- каталог, категории и регионы загружаются из API;
- карточка объекта содержит источники и attribution фото;
- нет CORS/HTTPS ошибок.

## Переменные окружения API

| Переменная | Значение |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | задаётся Render |
| `DATABASE_URL` | direct Neon PostgreSQL URL, секрет |
| `DATABASE_SSL` | `true` |
| `CORS_ORIGIN` | `https://qwertymarketolog-lab.github.io` |

## Важные эксплуатационные ограничения

- Demo fallback не является признаком работающего backend: UI показывает явный статус, если публичный API endpoint ещё не настроен.
- Бесплатный Render instance засыпает после периода без трафика; для постоянной быстрой доступности потребуется платный instance.
- Лимиты Neon зависят от выбранного тарифа; проверить актуальные условия в Neon Console перед созданием production проекта.
- До публикации API URL нельзя считать связку публично подключённой.
- GitHub Pages не хранит секреты; в `runtime-config.js` допускается только публичный URL API.
- Не включать CORS wildcard для production.
- Бэкапы и restore drill, мониторинг, rate limiting и домен — отдельные эксплуатационные задачи перед коммерческим запуском.
