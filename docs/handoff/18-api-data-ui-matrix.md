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
| CMS: объекты | GET/POST/PATCH /admin/places, submit-review, publish, archive, media association | places, place_media, media_assets, users, audit_logs | Server-side validation, RBAC, atomic media association; one cover maximum |
| CMS: маршруты | GET/POST/PATCH /admin/routes, submit-review, publish, archive, CRUD points, reorder | routes, route_points | Order is unique and positive; reordering is atomic; point media via audioAssetId |
| CMS: медиа | GET/POST/PATCH /admin/media, complete upload, DELETE /admin/media/{id} | media_assets | Signed upload lifecycle, post-upload MIME/size verification, editable rights metadata, delete guard |
| CMS: модерация | GET/PATCH /admin/feedback | feedback_submissions, users | Status transitions and moderation note; filtered paginated queue |
| CMS: роли и аудит | GET /admin/users, GET /admin/roles, PUT /admin/users/{id}/roles, GET /admin/audit | users, roles, permissions, user_roles, role_permissions, audit_logs | Server-side permission checks; user list excludes password hashes/session data; audit payload excludes secrets/contact data |

## Несоответствия, которые необходимо закрыть до реализации
1. Добавить в OpenAPI фильтр маршрутов `theme` либо убрать тематический фильтр из UX.
2. Проверить единообразие error envelope/requestId на уровне будущих implementation contract tests.
3. Согласовать схему Place: одна категория в MVP; если UX требует несколько — добавить join table до первой миграции.
4. Определить модель audio track locale/version до наполнения аудиоконтентом.
5. Сверить поля источников/проверки/SEO из требований с публичным serializer на этапе реализации.
6. Подготовить mobile и CMS макеты; desktop-only дизайн не является достаточным UI handoff.

## Дополнение по CMS OpenAPI — 2027-01-02

В `docs/handoff/openapi-v1.yaml` добавлены типизированные response schemas для списков и mutation endpoints CMS, create/patch request schemas, фильтры и pagination для CMS lists, workflow submit-review/publish/archive для объектов и маршрутов, атомарная замена media associations объекта, завершение upload lifecycle, редактирование медиа-метаданных и безопасный список CMS users для назначения ролей. Права на медиа задаются при создании upload session; backend обязан повторно проверить фактический объект в storage до status=ready.

Это contract baseline, а не реализованный backend. Перед production нужны executable contract tests, проверка CSRF/RBAC и e2e acceptance scenarios.

