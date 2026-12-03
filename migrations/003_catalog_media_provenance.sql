CREATE TABLE IF NOT EXISTS region_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id uuid NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  source_name text NOT NULL,
  source_url text NOT NULL,
  checked_at timestamptz NOT NULL DEFAULT now(),
  notes text,
  UNIQUE (region_id, source_url)
);

CREATE TABLE IF NOT EXISTS place_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  media_url text NOT NULL,
  thumbnail_url text,
  source_page_url text NOT NULL,
  author text,
  credit_line text,
  license_name text NOT NULL,
  license_url text,
  is_cover boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (place_id, source_page_url)
);

CREATE INDEX IF NOT EXISTS place_media_place_idx ON place_media(place_id);
CREATE INDEX IF NOT EXISTS region_sources_region_idx ON region_sources(region_id);

ALTER TABLE places
  ADD COLUMN IF NOT EXISTS external_id text,
  ADD COLUMN IF NOT EXISTS data_checked_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS places_external_id_idx ON places(external_id) WHERE external_id IS NOT NULL;
