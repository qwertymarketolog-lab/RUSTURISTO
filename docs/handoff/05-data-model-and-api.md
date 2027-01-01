# 05. Модель данных и API-контракты

## 1. Общие правила

Предлагаемая логическая модель. Физическую схему и типы уточняет архитектор. Все записи имеют UUID/эквивалентный стабильный ID, created_at, updated_at. Публичный API отдаёт только опубликованные записи. Время хранить в UTC, отображать с учётом локали.

## 2. Основные сущности

### Place
- id
- slug (unique)
- name
- short_description
- description (sanitized rich text / structured blocks)
- category_id
- region_id
- address_text (nullable)
- latitude / longitude (nullable; координаты проверены)
- contacts (structured, nullable)
- website_url (nullable, validated)
- status: draft | review | published | archived
- verification_status: unverified | checked | needs_review
- last_verified_at (nullable)
- source_notes / source_url (internal or public, according to rights)
- seo_title / seo_description
- created_by / updated_by / published_by

### Category
- id, slug, name, description, parent_id (nullable), sort_order, status

### Region
- id, slug, name, country_code, parent_id (nullable), description, status

### Route
- id, slug, title, summary, description
- region_id
- distance_m (nullable)
- estimated_duration_min (nullable)
- difficulty (nullable, controlled vocabulary)
- season_notes (nullable)
- safety_notes
- status, last_verified_at
- seo fields

### RoutePoint
- id, route_id, place_id (nullable)
- order_index
- title, description
- latitude / longitude (nullable)
- estimated_stop_min (nullable)
- audio_asset_id (nullable)
- transcript (nullable)
- status

### MediaAsset
- id, object_key, media_type, mime_type, size_bytes, duration_seconds
- original_filename, alt_text, caption
- rights_holder, license_type, permission_reference
- uploaded_by, created_at, status

### FeedbackSubmission
- id, subject_type, subject_id (nullable)
- type: factual_error | correction | contact | other
- message
- contact (nullable, minimum necessary)
- status: new | in_review | resolved | rejected
- moderation_note (internal)
- created_at, updated_at, handled_by

### User / Role / Permission
- User: id, email, display_name, password_hash/identity_provider_id, status, created_at
- Role: id, key, name
- Permission: id, key, description
- UserRole / RolePermission join tables.
- Roles MVP: admin, editor, moderator. Least privilege.

### AuditLog
- id, actor_user_id, action, entity_type, entity_id, before/after summary, created_at, request_id.
- Не хранить секреты и лишние персональные данные в before/after.

## 3. Связи

```mermaid
erDiagram
  REGION ||--o{ PLACE : contains
  CATEGORY ||--o{ PLACE : classifies
  REGION ||--o{ ROUTE : locates
  ROUTE ||--o{ ROUTE_POINT : consists_of
  PLACE o|--o{ ROUTE_POINT : references
  MEDIA_ASSET o|--o{ ROUTE_POINT : audio
  USER ||--o{ AUDIT_LOG : performs
  USER ||--o{ FEEDBACK_SUBMISSION : handles
```

## 4. API: рекомендуемые публичные endpoints

- `GET /api/v1/places?q=&region=&category=&page=&pageSize=`
- `GET /api/v1/places/:slug`
- `GET /api/v1/categories`
- `GET /api/v1/regions`
- `GET /api/v1/routes?region=&theme=&page=&pageSize=`
- `GET /api/v1/routes/:slug`
- `POST /api/v1/feedback`

Пример успешного списка:
```json
{
  "data": [
    {
      "id": "uuid",
      "slug": "sample-place",
      "name": "Example place",
      "shortDescription": "Editorial placeholder",
      "region": {"slug": "sample-region", "name": "Sample region"},
      "category": {"slug": "museum", "name": "Museum"}
    }
  ],
  "meta": {"page": 1, "pageSize": 20, "total": 1}
}
```

Пример ошибки:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Проверьте заполненные поля",
    "fields": {"message": "Поле обязательно"}
  }
}
```

## 5. Административные endpoints

Точный набор зависит от CMS. Минимальные операции:
- create/update/archive place;
- create/update/publish route;
- reorder route points;
- upload/delete media (удаление только если не используется);
- review/resolve feedback;
- assign roles;
- read audit log.

Все mutation endpoints требуют аутентификации, RBAC, CSRF protection (если применимо), validation и audit log.

## 6. Поиск и сортировка

- Поиск по name и short_description; полнотекстовый поиск по description — по решению команды.
- Фильтры только по поддерживаемым полям.
- Пагинация ограничена максимальным pageSize.
- Стабильная сортировка с tie-breaker по ID.
- Не возвращать неопубликованные и архивные записи в публичном API.
- Не использовать платное продвижение как скрытый ranking factor.

## 7. Контент и версии

Для MVP достаточно current published version + draft. Если требуется история редакций, хранить revisions отдельно. Любая публикация фиксирует автора и timestamp. Смена slug создаёт redirect mapping.

## 8. Валидация

- URL только http/https, проверка host policy по необходимости.
- Координаты в диапазонах latitude [-90, 90], longitude [-180, 180].
- Длительность и дистанция неотрицательные.
- Текст ограничен по длине, HTML sanitization.
- Аудио — allowlist MIME types, лимит размера и длительности.
- Уникальность slug и order_index в рамках маршрута.
- Контактное поле опционально и минимизировано.
