# 13. Контракты API v1

**Статус:** проектный контракт для оценки и реализации; требует подтверждения архитектором и владельцем продукта. Это не утверждённая OpenAPI-спецификация и не описание уже работающего сервера.

## 1. Общие правила

- Base path: `/api/v1`; JSON UTF-8.
- Время: ISO 8601 UTC; идентификаторы: UUID.
- Публичные методы возвращают только `published` записи. Черновики и внутренние поля не сериализуются.
- Все списки имеют ограниченную пагинацию: default 20, max 100.
- Фильтры и поиск детерминированы; сортировка всегда имеет tie-breaker по ID.
- Для ошибок использовать единый формат из раздела 7.
- Неизвестные query-параметры либо игнорировать, либо отклонять единообразно; выбранное поведение зафиксировать в реализации.
- Не передавать секреты, внутренние редакционные заметки и персональные данные в публичные ответы.

## 2. Публичные endpoints

| Метод и путь | Назначение | Успех |
|---|---|---|
| GET /places | Поиск/список объектов | 200 |
| GET /places/{slug} | Карточка опубликованного объекта | 200 / 404 |
| GET /categories | Опубликованные категории | 200 |
| GET /regions | Опубликованные регионы | 200 |
| GET /routes | Поиск/список маршрутов | 200 |
| GET /routes/{slug} | Маршрут и упорядоченные точки | 200 / 404 |
| POST /feedback | Создать обращение | 201 / 400 / 429 |

### GET /places

Query:
- `q`: строка, trim, максимум 120 символов.
- `region`, `category`: slug.
- `page`: integer >= 1, default 1.
- `pageSize`: integer 1..100, default 20.
- `sort`: `relevance` (default) или `name_asc`.

Response 200:
```json
{
  "data": [{
    "id": "uuid",
    "slug": "sample-place",
    "name": "Название объекта",
    "shortDescription": "Краткое описание",
    "coverImage": null,
    "region": {"slug": "region", "name": "Регион"},
    "category": {"slug": "category", "name": "Категория"}
  }],
  "meta": {"page": 1, "pageSize": 20, "total": 1, "totalPages": 1}
}
```
Поля `coverImage`, категория или регион могут быть null только если это допускает утверждённая модель; обязательные связи проверяются при публикации.

### GET /places/{slug}

Возвращает публичную карточку: id, slug, name, shortDescription, description, category, region, address (если разрешён к публикации), coordinates (только проверенные и разрешённые), contacts, websiteUrl, media, verification (только публичные поля), relatedRoutes, seo. Не возвращать source_notes, moderation_note, unpublished revisions, user IDs и audit data.

### GET /routes и GET /routes/{slug}

Список поддерживает `q`, `region`, `page`, `pageSize`, `sort`. Детальная карточка включает массив `points`, отсортированный по `orderIndex ASC`; каждая точка содержит title, description, optional place summary, optional coordinates и optional published audio metadata/transcript. Список точек в ответе — единственный источник порядка для UI.

### POST /feedback

Request:
```json
{
  "subjectType": "place",
  "subjectSlug": "sample-place",
  "type": "factual_error",
  "message": "Описание проблемы не менее 10 символов",
  "contact": null
}
```
Allowed `subjectType`: place, route, general. Allowed `type`: factual_error, correction, contact, other. `message`: 10..2000 символов после trim. `contact`: optional, max 254 символа; если email — форматная проверка. Не принимать HTML как исполняемую разметку. Успех 201 возвращает только `{"data":{"id":"uuid","status":"received"}}`. Не возвращать внутренние статусы/комментарии модерации.

Антиспам: rate limit, honeypot или CAPTCHA по решению команды; не раскрывать, какой именно механизм сработал. Повторный submit должен иметь deduplication/idempotency защиту.

## 3. Административный API

Все административные endpoints требуют активную сессию и серверную RBAC-проверку. UI-скрытие кнопки не является авторизацией.

Предлагаемые маршруты:
- `GET/POST /admin/places`, `GET/PATCH /admin/places/{id}`
- `POST /admin/places/{id}/submit-review`
- `POST /admin/places/{id}/publish`
- `POST /admin/places/{id}/archive`
- аналогичные операции для `routes`;
- `PUT /admin/routes/{id}/points/order` для атомарной перестановки;
- `GET/POST /admin/media`, `DELETE /admin/media/{id}` только если asset не используется;
- `GET /admin/feedback`, `PATCH /admin/feedback/{id}`;
- `GET /admin/audit-log`;
- `GET/POST/PATCH /admin/users` — только admin.

Точные HTTP-методы и payload для CMS фиксируются после выбора backend/CMS. Публикация должна быть транзакционной и проверять обязательные поля, права на медиа, уникальность slug и допустимость статуса.

## 4. Матрица прав

| Действие | Admin | Editor | Moderator |
|---|---:|---:|---:|
| Просмотр CMS | Да | Да | Да |
| Создать/изменить черновик объекта/маршрута | Да | Да | Нет |
| Отправить на review | Да | Да | Нет |
| Проверить обращение | Да | По решению | Да |
| Публиковать контент | Да | По отдельному permission | Нет |
| Архивировать | Да | По отдельному permission | Нет |
| Управлять пользователями/ролями | Да | Нет | Нет |
| Читать audit log | Да | Нет | Ограниченно/нет |

Финальные permission keys утвердить в ADR. Проверять доступ на каждом endpoint и на уровне объекта.

## 5. Стабильность и совместимость

- Не переименовывать поля/значения enum в minor-релизе без периода совместимости.
- Breaking changes — новая major версия API или согласованный migration plan.
- Публичные slug стабильны; смена slug создаёт redirect mapping.
- Ошибки внешних сервисов (карта, media CDN) не должны превращать доступный текстовый контент в 500.
- Для write operations использовать request ID в логах; не включать в логи полное тело с контактами.

## 6. Коды ответов

- 200 — чтение/изменение успешно.
- 201 — ресурс создан.
- 400 — некорректные параметры/тело.
- 401 — нет аутентификации.
- 403 — недостаточно прав.
- 404 — отсутствует или не опубликован публичный ресурс.
- 409 — конфликт состояния/уникальности.
- 413 — файл слишком большой.
- 415 — неподдерживаемый MIME.
- 422 — доменная валидация (если команда выберет 422 вместо 400, использовать последовательно).
- 429 — rate limit.
- 500 — внутренняя ошибка без stack trace в ответе.

## 7. Формат ошибок

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Проверьте заполненные поля",
    "fields": {"message": "Поле обязательно"},
    "requestId": "request-id"
  }
}
```

Не возвращать SQL, stack trace, абсолютные пути, секреты или внутренние имена инфраструктуры.

## 8. Обязательные контрактные тесты

1. Публичные списки не возвращают draft/review/archived.
2. Неопубликованный slug возвращает 404.
3. Фильтры region/category комбинируются предсказуемо.
4. Пагинация ограничена max pageSize.
5. Маршрут возвращает точки строго по orderIndex.
6. Невалидные координаты, URL и enum отклоняются.
7. POST feedback валидирует trim/длину/type и rate limit.
8. Роль без permission получает 403 независимо от UI.
9. Публикация без обязательных полей/прав медиа не проходит.
10. Ошибки не раскрывают stack trace или приватные поля.

## 9. OpenAPI

После выбора backend/CMS подрядчик обязан превратить этот контракт в OpenAPI 3.1 YAML/JSON, добавить schema validation в CI и опубликовать документацию на staging. До этого документ является нормативным описанием поведения, но не машинно-проверяемым OpenAPI-файлом.
