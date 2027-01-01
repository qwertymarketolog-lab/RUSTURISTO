-- Negative tests for SQL-native PostgreSQL invariants.
-- Run only after the synthetic Prisma seed has completed on a disposable test database.
DO $$
DECLARE
  rejected boolean;
BEGIN
  rejected := false;
  BEGIN
    INSERT INTO users (id, email, display_name, password_hash, status)
    VALUES ('10000000-0000-4000-8000-000000000099',
            'SEED-ADMIN@RUSTURISTO.INVALID', 'Constraint test', 'NO_LOGIN', 'disabled');
  EXCEPTION WHEN unique_violation THEN
    rejected := true;
  END;
  IF NOT rejected THEN RAISE EXCEPTION 'users_email_lower_uq did not reject case-insensitive duplicate'; END IF;

  rejected := false;
  BEGIN
    INSERT INTO place_media (place_id, media_asset_id, sort_order, is_cover)
    VALUES ('40000000-0000-4000-8000-000000000001',
            '70000000-0000-4000-8000-000000000002', 99, true);
  EXCEPTION WHEN unique_violation THEN
    rejected := true;
  END;
  IF NOT rejected THEN RAISE EXCEPTION 'place_media_one_cover_uq did not reject second cover'; END IF;

  rejected := false;
  BEGIN
    INSERT INTO media_assets (id, object_key, media_type, mime_type, size_bytes, status)
    VALUES ('70000000-0000-4000-8000-000000000099',
            'constraint-test/zero-size', 'image', 'image/webp', 0, 'processing');
  EXCEPTION WHEN check_violation THEN
    rejected := true;
  END;
  IF NOT rejected THEN RAISE EXCEPTION 'media_assets size CHECK did not reject zero bytes'; END IF;

  rejected := false;
  BEGIN
    INSERT INTO places (id, region_id, category_id, slug, name, description, latitude, longitude)
    VALUES ('40000000-0000-4000-8000-000000000099',
            '20000000-0000-4000-8000-000000000001',
            '30000000-0000-4000-8000-000000000001',
            'constraint-test-invalid-latitude', 'Constraint test', 'Synthetic negative test', 91, 37);
  EXCEPTION WHEN check_violation THEN
    rejected := true;
  END;
  IF NOT rejected THEN RAISE EXCEPTION 'places latitude CHECK did not reject out-of-range value'; END IF;

  rejected := false;
  BEGIN
    INSERT INTO routes (id, region_id, slug, title, description, distance_m)
    VALUES ('50000000-0000-4000-8000-000000000099',
            '20000000-0000-4000-8000-000000000001',
            'constraint-test-negative-distance', 'Constraint test', 'Synthetic negative test', -1);
  EXCEPTION WHEN check_violation THEN
    rejected := true;
  END;
  IF NOT rejected THEN RAISE EXCEPTION 'routes distance CHECK did not reject negative distance'; END IF;

  rejected := false;
  BEGIN
    INSERT INTO route_points (id, route_id, order_index, title, description)
    VALUES ('60000000-0000-4000-8000-000000000099',
            '50000000-0000-4000-8000-000000000001', 0, 'Constraint test', 'Synthetic negative test');
  EXCEPTION WHEN check_violation THEN
    rejected := true;
  END;
  IF NOT rejected THEN RAISE EXCEPTION 'route_points order CHECK did not reject zero'; END IF;

  rejected := false;
  BEGIN
    INSERT INTO feedback_submissions (id, subject_type, type, message, status)
    VALUES ('80000000-0000-4000-8000-000000000099', 'general', 'other', 'short', 'new');
  EXCEPTION WHEN check_violation THEN
    rejected := true;
  END;
  IF NOT rejected THEN RAISE EXCEPTION 'feedback message CHECK did not reject short message'; END IF;
END $$;
