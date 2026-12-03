ALTER TABLE regions
  ADD COLUMN IF NOT EXISTS region_type text,
  ADD COLUMN IF NOT EXISTS administrative_basis text,
  ADD COLUMN IF NOT EXISTS international_status text NOT NULL DEFAULT 'not_assessed',
  ADD COLUMN IF NOT EXISTS status_note text,
  ADD COLUMN IF NOT EXISTS data_checked_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'regions_region_type_check') THEN
    ALTER TABLE regions ADD CONSTRAINT regions_region_type_check
      CHECK (region_type IS NULL OR region_type IN ('republic','krai','oblast','federal_city','autonomous_oblast','autonomous_okrug'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'regions_international_status_check') THEN
    ALTER TABLE regions ADD CONSTRAINT regions_international_status_check
      CHECK (international_status IN ('not_assessed','disputed'));
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS regions_type_idx ON regions(region_type);
