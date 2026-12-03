CREATE TABLE IF NOT EXISTS settlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  settlement_type text NOT NULL CHECK (settlement_type IN ('city','urban_settlement','village','town','other')),
  latitude double precision,
  longitude double precision,
  wikidata_id text UNIQUE,
  verification_status text NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','verified','rejected')),
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft','published','archived')),
  territorial_status text NOT NULL DEFAULT 'not_disputed' CHECK (territorial_status IN ('not_disputed','disputed')),
  role text NOT NULL DEFAULT 'locality',
  data_checked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((latitude IS NULL AND longitude IS NULL) OR (latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180))
);
CREATE TABLE IF NOT EXISTS settlement_regions (
  settlement_id uuid NOT NULL REFERENCES settlements(id) ON DELETE CASCADE,
  region_id uuid NOT NULL REFERENCES regions(id) ON DELETE RESTRICT,
  is_primary boolean NOT NULL DEFAULT false,
  PRIMARY KEY (settlement_id,region_id)
);
CREATE TABLE IF NOT EXISTS settlement_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  settlement_id uuid NOT NULL REFERENCES settlements(id) ON DELETE CASCADE,
  source_name text NOT NULL,
  source_url text NOT NULL,
  source_type text NOT NULL DEFAULT 'reference',
  checked_at timestamptz NOT NULL DEFAULT now(),
  notes text,
  UNIQUE (settlement_id,source_url)
);
CREATE INDEX IF NOT EXISTS settlements_public_idx ON settlements(publication_status,verification_status);
CREATE INDEX IF NOT EXISTS settlements_name_idx ON settlements(name);
CREATE INDEX IF NOT EXISTS settlement_regions_region_idx ON settlement_regions(region_id);
