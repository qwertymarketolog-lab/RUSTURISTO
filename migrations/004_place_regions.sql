CREATE TABLE IF NOT EXISTS place_regions (
  place_id uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  region_id uuid NOT NULL REFERENCES regions(id) ON DELETE RESTRICT,
  is_primary boolean NOT NULL DEFAULT false,
  PRIMARY KEY (place_id, region_id)
);

CREATE INDEX IF NOT EXISTS place_regions_region_idx ON place_regions(region_id);

INSERT INTO place_regions (place_id, region_id, is_primary)
SELECT id, region_id, true FROM places WHERE region_id IS NOT NULL
ON CONFLICT (place_id, region_id) DO UPDATE SET is_primary = true;
