# 18. Матрица согласованности API — данные — экраны

**Статус:** baseline-сверка; перед production каждый пункт должен быть подтверждён реализацией и contract tests.

| Сценарий/экран | API | Основные таблицы | Обязательные правила / пробелы |
|---|---|---|---|
| Главная | GET /regions, /categories, /places, /routes | regions, categories, places, routes | Только published; пустые состояния; SEO |
| Каталог объектов | GET /places | places, regions, categories, media_assets | q/region/category/page/pageSize/sort; стабильная сортировка |
| Карточка объекта | GET /places/{slug} | places, media_assets | Источники и дата проверки; координаты nullable парой |
| Каталог маршрутов | GET /routes | routes, regions, route_points | В API добавить theme filter, если тематические фильтры остаются в UX |
| Страница маршрута | GET /routes/{slug} | routes, route_points, places, media_assets | Точки по order_index; карта не обязательна; аудио без autoplay; текстовый fallback |
| Форма обращения | POST /feedback | feedback_submissions | Контакт необязателен; rate limit; retention и consent определить юридически |
| CMS: объекты | GET/POST/PATCH /admin/places, publish | places, users, audit_logs | Контракт пока неполон: archive, review transition, media assignment |
| CMS: маршруты | POST /admin/routes, reorder points | routes, route_points | Не хватает list/update/publish и CRUD points |
| CMS: медиа | Требуется добавить endpoints | media_assets | Upload lifecycle, rights, delete guard, metadata |
| CMS: модерация | GET /admin/feedback | feedback_submissions, users | Не хватает resolve/reject/update endpoint |
| CMS: роли и аудит | Требуется добавить endpoints | users, roles, permissions, user_roles, role_permissions, audit_logs | Не хватает admin API контрактов |

## Несоответствия, которые необходимо закрыть до реализации
1. Добавить в OpenAPI фильтр маршрутов `theme` либо убрать тематический фильтр из UX.
2. Определить единый error envelope и requestId для всех endpoints.
3. Расширить OpenAPI на CMS CRUD, workflow, media, feedback moderation, roles и audit.
4. Согласовать схему Place: одна категория в MVP; если UX требует несколько — добавить join table до первой миграции.
5. Определить модель audio track locale/version до наполнения аудиоконтентом.
6. Согласовать поля источников/проверки/SEO из требований с Prisma schema и публичным serializer.
7. Подготовить mobile и CMS макеты; desktop-only дизайн не является достаточным UI handoff.

