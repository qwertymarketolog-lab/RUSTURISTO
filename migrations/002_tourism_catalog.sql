CREATE TABLE IF NOT EXISTS regions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  parent_id uuid REFERENCES regions(id) ON DELETE SET NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  icon text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE places
  ADD COLUMN IF NOT EXISTS region_id uuid REFERENCES regions(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS short_description text,
  ADD COLUMN IF NOT EXISTS website_url text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS cover_image_url text,
  ADD COLUMN IF NOT EXISTS publication_status text NOT NULL DEFAULT 'published'
    CHECK (publication_status IN ('draft', 'published', 'archived')),
  ADD COLUMN IF NOT EXISTS verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_checked_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'places_coordinates_pair_check') THEN
    ALTER TABLE places ADD CONSTRAINT places_coordinates_pair_check
      CHECK ((latitude IS NULL AND longitude IS NULL) OR (latitude IS NOT NULL AND longitude IS NOT NULL));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'places_coordinates_range_check') THEN
    ALTER TABLE places ADD CONSTRAINT places_coordinates_range_check
      CHECK ((latitude IS NULL OR latitude BETWEEN -90 AND 90) AND (longitude IS NULL OR longitude BETWEEN -180 AND 180));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS place_categories (
  place_id uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  is_primary boolean NOT NULL DEFAULT false,
  PRIMARY KEY (place_id, category_id)
);

CREATE TABLE IF NOT EXISTS place_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  source_name text NOT NULL,
  source_url text NOT NULL,
  source_type text NOT NULL DEFAULT 'official'
    CHECK (source_type IN ('official', 'government', 'partner', 'editorial', 'user_submitted', 'other')),
  checked_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (place_id, source_url)
);

CREATE INDEX IF NOT EXISTS places_region_id_idx ON places(region_id);
CREATE INDEX IF NOT EXISTS places_publication_status_idx ON places(publication_status);
CREATE INDEX IF NOT EXISTS places_name_lower_idx ON places(lower(name));
CREATE INDEX IF NOT EXISTS places_coordinates_idx ON places(latitude, longitude);
CREATE INDEX IF NOT EXISTS place_categories_category_idx ON place_categories(category_id);
CREATE INDEX IF NOT EXISTS place_sources_place_idx ON place_sources(place_id);

INSERT INTO categories (slug, name, description, icon, sort_order) VALUES
  ('attractions', 'Достопримечательности', 'Природные, исторические и культурные места', 'landmark', 10),
  ('hotels', 'Отели и гостиницы', 'Отели, гостиницы и апарт-отели', 'hotel', 20),
  ('recreation-centers', 'Базы отдыха', 'Базы отдыха и загородные комплексы', 'trees', 30),
  ('sanatoriums', 'Санатории', 'Санатории и оздоровительные комплексы', 'heart-pulse', 40),
  ('camping', 'Кемпинги', 'Кемпинги, глэмпинги и места для палаток', 'tent', 50),
  ('museums', 'Музеи', 'Музеи, выставки и культурные пространства', 'museum', 60),
  ('restaurants', 'Кафе и рестораны', 'Места питания и гастрономии', 'utensils', 70),
  ('activities', 'Активный отдых', 'Экскурсии, спорт и активные развлечения', 'activity', 80)
ON CONFLICT (slug) DO NOTHING;
