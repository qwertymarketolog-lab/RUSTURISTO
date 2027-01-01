-- RUSTURISTO MVP initial PostgreSQL schema
-- Draft migration for Prisma-backed modular monolith. Review before production use.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE regions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES regions(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  slug varchar(160) NOT NULL UNIQUE,
  name varchar(240) NOT NULL,
  country_code char(2) NOT NULL,
  description text,
  status varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','review','published','archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  slug varchar(160) NOT NULL UNIQUE,
  name varchar(160) NOT NULL,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  status varchar(20) NOT NULL DEFAULT 'published' CHECK (status IN ('draft','review','published','archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(254) NOT NULL,
  display_name varchar(160) NOT NULL,
  password_hash text NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','disabled','locked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_lower_uq ON users (lower(email));
CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key varchar(80) NOT NULL UNIQUE,
  name varchar(120) NOT NULL
);
CREATE TABLE permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key varchar(120) NOT NULL UNIQUE,
  description text
);
CREATE TABLE user_roles (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE ON UPDATE CASCADE,
  assigned_by uuid REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role_id)
);
CREATE TABLE role_permissions (
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE ON UPDATE CASCADE,
  permission_id uuid NOT NULL REFERENCES permissions(id) ON DELETE CASCADE ON UPDATE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);
CREATE TABLE media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  object_key text NOT NULL UNIQUE,
  media_type varchar(20) NOT NULL CHECK (media_type IN ('image','audio')),
  mime_type varchar(120) NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  duration_seconds integer CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  original_filename text,
  alt_text text,
  caption text,
  rights_holder text,
  license_type varchar(80),
  permission_reference text,
  status varchar(20) NOT NULL DEFAULT 'processing' CHECK (status IN ('processing','ready','failed','archived')),
  uploaded_by uuid REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id uuid NOT NULL REFERENCES regions(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  slug varchar(160) NOT NULL UNIQUE,
  name varchar(240) NOT NULL,
  short_description varchar(500) NOT NULL DEFAULT '',
  description text NOT NULL,
  address_text text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  website_url text,
  source_url text,
  source_notes text,
  verification_status varchar(20) NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified','checked','needs_review')),
  last_verified_at timestamptz,
  seo_title varchar(240),
  seo_description varchar(500),
  status varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','review','published','archived')),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  updated_by uuid REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  published_by uuid REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((latitude IS NULL) = (longitude IS NULL)),
  CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);
CREATE TABLE place_media (
  place_id uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE ON UPDATE CASCADE,
  media_asset_id uuid NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  is_cover boolean NOT NULL DEFAULT false,
  PRIMARY KEY (place_id, media_asset_id)
);
CREATE UNIQUE INDEX place_media_one_cover_uq ON place_media(place_id) WHERE is_cover;
CREATE TABLE routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id uuid NOT NULL REFERENCES regions(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  slug varchar(160) NOT NULL UNIQUE,
  title varchar(240) NOT NULL,
  summary varchar(500) NOT NULL DEFAULT '',
  description text NOT NULL,
  distance_m integer CHECK (distance_m IS NULL OR distance_m >= 0),
  estimated_duration_min integer CHECK (estimated_duration_min IS NULL OR estimated_duration_min >= 0),
  difficulty varchar(40),
  season_notes text,
  safety_notes text,
  last_verified_at timestamptz,
  seo_title varchar(240),
  seo_description varchar(500),
  status varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','review','published','archived')),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  updated_by uuid REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  published_by uuid REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE route_points (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id uuid NOT NULL REFERENCES routes(id) ON DELETE CASCADE ON UPDATE CASCADE,
  place_id uuid REFERENCES places(id) ON DELETE SET NULL ON UPDATE CASCADE,
  order_index integer NOT NULL CHECK (order_index > 0),
  title varchar(240) NOT NULL,
  description text NOT NULL,
  latitude numeric(9,6),
  longitude numeric(9,6),
  estimated_stop_min integer CHECK (estimated_stop_min IS NULL OR estimated_stop_min >= 0),
  audio_asset_id uuid REFERENCES media_assets(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  transcript text,
  status varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  CHECK ((latitude IS NULL) = (longitude IS NULL)),
  CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
  UNIQUE (route_id, order_index)
);
CREATE TABLE feedback_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_type varchar(20) NOT NULL CHECK (subject_type IN ('place','route','general')),
  subject_id uuid,
  type varchar(30) NOT NULL CHECK (type IN ('factual_error','correction','contact','other')),
  message varchar(2000) NOT NULL CHECK (length(message) BETWEEN 10 AND 2000),
  contact varchar(254),
  status varchar(20) NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_review','resolved','rejected')),
  moderation_note text,
  handled_by uuid REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  retention_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((subject_type = 'general' AND subject_id IS NULL) OR (subject_type <> 'general' AND subject_id IS NOT NULL))
);
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  action varchar(120) NOT NULL,
  entity_type varchar(80) NOT NULL,
  entity_id uuid,
  before_summary jsonb,
  after_summary jsonb,
  request_id varchar(120),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX places_public_filter_idx ON places(status, region_id, category_id);
CREATE INDEX routes_public_filter_idx ON routes(status, region_id);
CREATE INDEX route_points_route_order_idx ON route_points(route_id, order_index);
CREATE INDEX feedback_status_created_idx ON feedback_submissions(status, created_at DESC);
CREATE INDEX audit_entity_created_idx ON audit_logs(entity_type, entity_id, created_at DESC);
