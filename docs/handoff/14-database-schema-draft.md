# 14. Логическая и физическая схема БД — draft

**Статус:** проектная схема PostgreSQL для оценки. Не выполнять миграции в production до ADR по стеку, review архитектора и утверждения владельцем продукта.

## 1. Принципы

- PostgreSQL как рекомендуемый, но не утверждённый вариант.
- UUID PK; timestamps в UTC; `created_at`, `updated_at` в сущностях, где это применимо.
- Slug уникален в пределах соответствующего публичного типа контента.
- Справочники и контент имеют явные статусы; публичная выдача только `published`.
- Медиафайлы хранятся в object storage, БД содержит метаданные и object key.
- Не хранить лишние персональные данные; срок хранения обращений определить юридически.
- Soft archive для контента; физическое удаление — отдельная административная процедура с проверкой ссылок.
- Все изменения схемы — versioned migrations; production rollback описан до запуска.

## 2. Таблицы и поля

### regions
- id UUID PK
- parent_id UUID NULL FK regions.id
- slug VARCHAR(120) NOT NULL UNIQUE
- name VARCHAR(200) NOT NULL
- country_code CHAR(2) NULL
- description TEXT NULL
- status content_status NOT NULL DEFAULT 'draft'
- created_at, updated_at TIMESTAMPTZ NOT NULL

### categories
- id UUID PK
- parent_id UUID NULL FK categories.id
- slug VARCHAR(120) NOT NULL UNIQUE
- name VARCHAR(200) NOT NULL
- description TEXT NULL
- sort_order INTEGER NOT NULL DEFAULT 0
- status content_status NOT NULL DEFAULT 'draft'
- created_at, updated_at TIMESTAMPTZ NOT NULL

### places
- id UUID PK
- region_id UUID NOT NULL FK regions.id
- category_id UUID NOT NULL FK categories.id
- slug VARCHAR(160) NOT NULL UNIQUE
- name VARCHAR(240) NOT NULL
- short_description VARCHAR(500) NOT NULL
- description TEXT NOT NULL
- address_text TEXT NULL
- latitude NUMERIC(9,6) NULL
- longitude NUMERIC(9,6) NULL
- website_url TEXT NULL
- contacts JSONB NULL
- status content_status NOT NULL DEFAULT 'draft'
- verification_status verification_status NOT NULL DEFAULT 'unverified'
- last_verified_at TIMESTAMPTZ NULL
- source_url TEXT NULL
- source_notes TEXT NULL
- seo_title VARCHAR(70) NULL
- seo_description VARCHAR(180) NULL
- created_by UUID FK users.id
- updated_by UUID FK users.id
- published_by UUID FK users.id NULL
- published_at TIMESTAMPTZ NULL
- created_at, updated_at TIMESTAMPTZ NOT NULL

### routes
- id UUID PK
- region_id UUID NOT NULL FK regions.id
- slug VARCHAR(160) NOT NULL UNIQUE
- title VARCHAR(240) NOT NULL
- summary VARCHAR(500) NOT NULL
- description TEXT NOT NULL
- distance_m INTEGER NULL CHECK distance_m >= 0
- estimated_duration_min INTEGER NULL CHECK estimated_duration_min >= 0
- difficulty VARCHAR(32) NULL (controlled vocabulary TBD)
- season_notes TEXT NULL
- safety_notes TEXT NULL
- status content_status NOT NULL DEFAULT 'draft'
- last_verified_at TIMESTAMPTZ NULL
- seo_title VARCHAR(70) NULL
- seo_description VARCHAR(180) NULL
- created_by/updated_by/published_by UUID references users
- published_at TIMESTAMPTZ NULL
- created_at, updated_at TIMESTAMPTZ NOT NULL

### route_points
- id UUID PK
- route_id UUID NOT NULL FK routes.id ON DELETE CASCADE
- place_id UUID NULL FK places.id
- order_index INTEGER NOT NULL CHECK order_index >= 1
- title VARCHAR(240) NOT NULL
- description TEXT NOT NULL
- latitude NUMERIC(9,6) NULL
- longitude NUMERIC(9,6) NULL
- estimated_stop_min INTEGER NULL CHECK estimated_stop_min >= 0
- audio_asset_id UUID NULL FK media_assets.id
- transcript TEXT NULL
- status content_status NOT NULL DEFAULT 'draft'
- UNIQUE(route_id, order_index)
- coordinates either both null or both present; enforce CHECK.

### media_assets
- id UUID PK
- object_key TEXT NOT NULL UNIQUE
- media_type VARCHAR(32) NOT NULL (image/audio/document allowlist TBD)
- mime_type VARCHAR(120) NOT NULL
- size_bytes BIGINT NOT NULL CHECK size_bytes > 0
- duration_seconds INTEGER NULL CHECK duration_seconds >= 0
- original_filename TEXT NOT NULL
- alt_text TEXT NULL
- caption TEXT NULL
- rights_holder TEXT NULL
- license_type VARCHAR(80) NULL
- permission_reference TEXT NULL
- uploaded_by UUID NOT NULL FK users.id
- status VARCHAR(32) NOT NULL
- created_at, updated_at TIMESTAMPTZ NOT NULL

### feedback_submissions
- id UUID PK
- subject_type VARCHAR(32) NOT NULL
- subject_id UUID NULL
- type VARCHAR(32) NOT NULL
- message TEXT NOT NULL
- contact TEXT NULL
- status VARCHAR(32) NOT NULL DEFAULT 'new'
- moderation_note TEXT NULL
- handled_by UUID NULL FK users.id
- created_at, updated_at TIMESTAMPTZ NOT NULL
- retention_until TIMESTAMPTZ NULL (policy TBD)

### users, roles, permissions
- users: id, email (unique normalized), display_name, password_hash or external identity id, status, created_at, updated_at, last_login_at.
- roles: id, key UNIQUE, name.
- permissions: id, key UNIQUE, description.
- user_roles: user_id FK, role_id FK, assigned_by FK, created_at; composite PK.
- role_permissions: role_id FK, permission_id FK; composite PK.
- MFA requirement and identity provider are ADR decisions; no plaintext passwords.

### audit_logs
- id UUID PK
- actor_user_id UUID NULL FK users.id
- action VARCHAR(100) NOT NULL
- entity_type VARCHAR(80) NOT NULL
- entity_id UUID NULL
- before_summary JSONB NULL
- after_summary JSONB NULL
- request_id VARCHAR(100) NULL
- created_at TIMESTAMPTZ NOT NULL
- Do not store passwords, tokens, full feedback contacts, or other secrets in snapshots.

### slug_redirects
- id UUID PK
- entity_type VARCHAR(32) NOT NULL
- old_slug VARCHAR(160) NOT NULL
- new_slug VARCHAR(160) NOT NULL
- created_at TIMESTAMPTZ NOT NULL
- UNIQUE(entity_type, old_slug)

## 3. Индексы

- places(status, region_id, category_id)
- routes(status, region_id)
- route_points(route_id, order_index) UNIQUE
- feedback_submissions(status, created_at DESC)
- audit_logs(entity_type, entity_id, created_at DESC)
- GIN full-text index on normalized searchable text for places/routes if PostgreSQL FTS is selected.
- unique indexes on normalized users.email and slugs.
- Do not add speculative geo indexes until map/nearby query scope is approved.

## 4. Constraints and invariants

1. Latitude [-90, 90], longitude [-180, 180]; both null or both set.
2. Distance/duration/size cannot be negative.
3. route_points order_index unique per route and starts at 1 in application validation.
4. A published place must have required title/description/region/category and valid rights for public media.
5. A published route must have at least one active point unless product owner approves another route type.
6. A public query never returns internal notes or draft relation data.
7. Deleting a media asset referenced by a route point is prohibited until references are removed/replaced.
8. Publishing and reordering route points must be transactional.
9. Status transitions validated by domain service, not arbitrary PATCH.
10. Referential integrity enforced in DB as well as application layer where possible.

## 5. Draft PostgreSQL DDL fragment

This is illustrative and incomplete; it is not a ready-to-run migration. Enum names and defaults require final review.

```sql
CREATE TYPE content_status AS ENUM ('draft', 'review', 'published', 'archived');
CREATE TYPE verification_status AS ENUM ('unverified', 'checked', 'needs_review');

CREATE TABLE regions (
  id uuid PRIMARY KEY,
  parent_id uuid REFERENCES regions(id),
  slug varchar(120) NOT NULL UNIQUE,
  name varchar(200) NOT NULL,
  country_code char(2),
  description text,
  status content_status NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE categories (
  id uuid PRIMARY KEY,
  parent_id uuid REFERENCES categories(id),
  slug varchar(120) NOT NULL UNIQUE,
  name varchar(200) NOT NULL,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  status content_status NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE places (
  id uuid PRIMARY KEY,
  region_id uuid NOT NULL REFERENCES regions(id),
  category_id uuid NOT NULL REFERENCES categories(id),
  slug varchar(160) NOT NULL UNIQUE,
  name varchar(240) NOT NULL,
  short_description varchar(500) NOT NULL,
  description text NOT NULL,
  address_text text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  website_url text,
  contacts jsonb,
  status content_status NOT NULL DEFAULT 'draft',
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  last_verified_at timestamptz,
  source_url text,
  source_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((latitude IS NULL) = (longitude IS NULL)),
  CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);
```

## 6. Seed data и миграции

- Seed содержит только явно помеченные demonstration fixtures; не создавать вымышленные реальные достопримечательности/контакты.
- Все тестовые аккаунты имеют фиктивные адреса и секреты, генерируемые локально.
- Migration sequence должен поддерживать staging и production; destructive migrations требуют отдельного плана и backup.
- После restore тестировать связи, количество записей, доступность медиа и корректность миграционной версии.

## 7. Открытые решения

- Нужны ли revisions для контента в MVP или достаточно draft + published snapshot.
- Как реализовать локализацию (отдельные translation tables или JSON/relations).
- Как хранить contacts (typed columns vs JSONB).
- Требования к retention и удалению feedback.
- Выбор auth provider, MFA и session store.
- Выбор media storage, virus scanning и lifecycle policy.
- Утверждение PostgreSQL и ORM.

## 8. Definition of Done для схемы

- ERD согласована с API и CMS.
- Constraints и indexes обоснованы запросами.
- Миграции воспроизводимы с нуля.
- Rollback/forward strategy проверена.
- RBAC и privacy review завершены.
- Контрактные тесты подтверждают публичную изоляцию опубликованного контента.
