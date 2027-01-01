# 16. ER-диаграмма RUSTURISTO (draft)

**Статус:** логическая модель для согласования. Не является применённой миграцией. PostgreSQL — проектное предложение, требует ADR.

## Диаграмма

```mermaid
erDiagram
  REGIONS ||--o{ REGIONS : parent
  CATEGORIES ||--o{ CATEGORIES : parent
  REGIONS ||--o{ PLACES : contains
  CATEGORIES ||--o{ PLACES : classifies
  REGIONS ||--o{ ROUTES : contains
  ROUTES ||--|{ ROUTE_POINTS : has
  PLACES o|--o{ ROUTE_POINTS : referenced_by
  MEDIA_ASSETS o|--o{ ROUTE_POINTS : audio_for
  USERS ||--o{ PLACES : creates
  USERS ||--o{ ROUTES : creates
  USERS ||--o{ MEDIA_ASSETS : uploads
  USERS ||--o{ FEEDBACK_SUBMISSIONS : handles
  USERS ||--o{ AUDIT_LOGS : acts
  USERS ||--o{ USER_ROLES : assigned
  ROLES ||--o{ USER_ROLES : grants
  ROLES ||--o{ ROLE_PERMISSIONS : includes
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : defines
  REGIONS {
    uuid id PK
    uuid parent_id FK
    varchar slug UK
    varchar name
    char country_code
    varchar status
  }
  CATEGORIES {
    uuid id PK
    uuid parent_id FK
    varchar slug UK
    varchar name
    int sort_order
    varchar status
  }
  PLACES {
    uuid id PK
    uuid region_id FK
    uuid category_id FK
    varchar slug UK
    varchar name
    text description
    numeric latitude
    numeric longitude
    varchar status
    uuid created_by FK
    uuid updated_by FK
    uuid published_by FK
  }
  ROUTES {
    uuid id PK
    uuid region_id FK
    varchar slug UK
    varchar title
    text description
    int distance_m
    int estimated_duration_min
    varchar status
  }
  ROUTE_POINTS {
    uuid id PK
    uuid route_id FK
    uuid place_id FK
    int order_index
    varchar title
    text description
    numeric latitude
    numeric longitude
    uuid audio_asset_id FK
  }
  MEDIA_ASSETS {
    uuid id PK
    text object_key UK
    varchar media_type
    varchar mime_type
    bigint size_bytes
    text rights_holder
    text permission_reference
    uuid uploaded_by FK
  }
  FEEDBACK_SUBMISSIONS {
    uuid id PK
    varchar subject_type
    uuid subject_id
    varchar type
    text message
    text contact
    varchar status
    uuid handled_by FK
    timestamptz retention_until
  }
  USERS {
    uuid id PK
    varchar email UK
    varchar display_name
    text password_hash
    varchar status
  }
  ROLES {
    uuid id PK
    varchar key UK
    varchar name
  }
  PERMISSIONS {
    uuid id PK
    varchar key UK
    text description
  }
  USER_ROLES {
    uuid user_id PK,FK
    uuid role_id PK,FK
    uuid assigned_by FK
  }
  ROLE_PERMISSIONS {
    uuid role_id PK,FK
    uuid permission_id PK,FK
  }
  AUDIT_LOGS {
    uuid id PK
    uuid actor_user_id FK
    varchar action
    varchar entity_type
    uuid entity_id
    jsonb before_summary
    jsonb after_summary
    timestamptz created_at
  }
```

## Важные уточнения

1. FEEDBACK_SUBMISSIONS.subject_id — полиморфная ссылка. FK напрямую не обеспечивает целостность; выбрать subject_type + subject_id с проверкой сервисом либо nullable place_id/route_id с CHECK.
2. ROUTE_POINTS.audio_asset_id поддерживает одну дорожку. Для нескольких языков/версий добавить AUDIO_TRACKS(locale, asset_id, transcript).
3. PLACES сейчас имеет одну категорию. Для множественной классификации добавить PLACE_CATEGORIES.
4. Ревизии контента и мультиязычность не включены до отдельного решения.
5. Удаление media запрещено при действующих ссылках; orphan cleanup — отдельный job.
6. Slug redirects должны исключать циклы и цепочки перенаправлений.
7. USERS.password_hash допустим только для собственной auth; при внешнем IdP хранить provider subject, не пароль.
8. Статусы обращений и permission keys требуют утверждённого словаря.
9. created_by/updated_by/published_by nullable policy определить для импортов.
10. Координаты nullable парой, диапазоны latitude/longitude enforce на уровне БД.

## Индексы

- places(status, region_id, category_id); routes(status, region_id).
- route_points(route_id, order_index) UNIQUE.
- feedback_submissions(status, created_at DESC); audit_logs(entity_type, entity_id, created_at DESC).
- normalized unique index для users.email; unique slug в каждой контентной таблице.
- GIN full-text только после подтверждения PostgreSQL FTS и языка токенизации.

Связанные документы: [14 — Схема БД](14-database-schema-draft.md), [13 — Контракты API](13-api-contracts-v1.md).
