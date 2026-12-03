const fs = require("node:fs");
const path = require("node:path");
const { loadConfig } = require("../config");
const { createPool } = require("../db/pool");
const { importRegions } = require("./import-regions");

const DEFAULT_MANIFEST = path.join(__dirname, "../../data/catalog/regional-attractions-batch-2026-12-04.json");
const ALLOWED_SOURCE_HOSTS = new Set(["en.kulpole.ru", "www.valdaypark.ru", "www.kazan-kremlin.ru", "kazan-kremlin.ru", "www.peterhofmuseum.com", "peterhofmuseum.com", "peterhofmuseum.ru", "www.peterhofmuseum.ru", "www.zapkivach.ru", "zapkivach.ru", "geopark-toratau.ru", "www.geopark-toratau.ru", "whc.unesco.org", "www.shulgan-tash.ru", "shulgan-tash.ru", "www.korely.ru", "korely.ru", "park-kosa.ru", "www.park-kosa.ru", "www.ambermuseum.ru", "ambermuseum.ru", "museumperm.ru", "npsochi.ru", "derbenttourism.ru", "yarkremlin.ru"]);
const ALLOWED_CATEGORIES = new Set(["attractions", "museums"]);

function loadManifest(file = DEFAULT_MANIFEST) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function validateManifest(manifest) {
  if (manifest.schema_version !== 1 || manifest.status !== "draft_only_pending_review") {
    throw new Error("Unsupported regional attraction manifest version or status");
  }
  if (!Array.isArray(manifest.objects) || manifest.objects.length === 0 || manifest.record_count !== manifest.objects.length) {
    throw new Error("Regional attraction manifest must contain a non-empty object list with a matching record_count");
  }
  if (!Array.isArray(manifest.sources) || manifest.sources.length < 2) {
    throw new Error("Regional attraction manifest must include official source records");
  }
  const sourceUrls = new Set();
  for (const source of manifest.sources) {
    const url = new URL(source.url);
    if (url.protocol !== "https:" || !ALLOWED_SOURCE_HOSTS.has(url.hostname) || source.source_type !== "official") {
      throw new Error("Unexpected or non-official source URL: " + source.url);
    }
    sourceUrls.add(source.url);
  }
  const slugs = new Set();
  const externalIds = new Set();
  for (const item of manifest.objects) {
    if (!item.slug || !item.external_id || !item.name || !item.region_slug || !item.region_name) {
      throw new Error("Attraction record is missing required identity or region fields");
    }
    if (slugs.has(item.slug) || externalIds.has(item.external_id)) {
      throw new Error("Duplicate attraction slug or external_id: " + item.slug);
    }
    slugs.add(item.slug);
    externalIds.add(item.external_id);
    if (!ALLOWED_CATEGORIES.has(item.category)) throw new Error("Unsupported category for " + item.slug);
    if (!sourceUrls.has(item.source_url) || item.source_type !== "official") {
      throw new Error("Attraction source is not in the official source register: " + item.slug);
    }
    const hasLat = item.latitude !== null && item.latitude !== undefined;
    const hasLon = item.longitude !== null && item.longitude !== undefined;
    if (hasLat !== hasLon) throw new Error("Latitude/longitude must be both set or both null: " + item.slug);
    if (hasLat && (!Number.isFinite(item.latitude) || !Number.isFinite(item.longitude) ||
        item.latitude < -90 || item.latitude > 90 || item.longitude < -180 || item.longitude > 180)) {
      throw new Error("Coordinates out of range: " + item.slug);
    }
    if (!Array.isArray(item.coordinate_candidates)) throw new Error("coordinate_candidates must be an array: " + item.slug);
    for (const candidate of item.coordinate_candidates) {
      if (!Number.isFinite(candidate.latitude) || !Number.isFinite(candidate.longitude) ||
          candidate.latitude < -90 || candidate.latitude > 90 ||
          candidate.longitude < -180 || candidate.longitude > 180) {
        throw new Error("Invalid coordinate candidate: " + item.slug);
      }
    }
    
    const media = item.media || [];
    if (!Array.isArray(media)) throw new Error("media must be an array when present: " + item.slug);
    if (media.length === 0) {
      if (item.media_status !== "not_added" || item.license_status !== "no_media_added") {
        throw new Error("Media status claims an image without a media record: " + item.slug);
      }
    } else {
      if (item.media_status !== "licensed_media_attached" || !item.license_status.startsWith("verified_cc_")) {
        throw new Error("Media records require an explicitly verified Creative Commons status: " + item.slug);
      }
      for (const image of media) {
        const mediaUrl = new URL(image.media_url);
        const pageUrl = new URL(image.source_page_url);
        const licenseUrl = new URL(image.license_url);
        if (mediaUrl.protocol !== "https:" || mediaUrl.hostname !== "upload.wikimedia.org" ||
            pageUrl.protocol !== "https:" || pageUrl.hostname !== "commons.wikimedia.org" ||
            licenseUrl.protocol !== "https:" || licenseUrl.hostname !== "creativecommons.org" ||
            !image.author || !image.credit_line || !["CC BY 3.0", "CC BY-SA 4.0"].includes(image.license_name)) {
          throw new Error("Unverified media provenance or unsupported license: " + item.slug);
        }
      }
    }
  }
  return manifest;
}

async function importRegionalAttractions(pool, manifest = validateManifest(loadManifest())) {
  validateManifest(manifest);
  const regionImport = await importRegions(pool);
  const categoryResult = await pool.query(
    "SELECT id, slug FROM categories WHERE is_active = true AND slug = ANY($1::text[])",
    [["attractions", "museums"]]
  );
  const categoryIds = new Map(categoryResult.rows.map(row => [row.slug, row.id]));
  if (categoryIds.size !== 2) throw new Error("Required attraction/museum category seed is missing");
  const importedRegionIds = regionImport.ids;
  const checkedAt = manifest.checked_at;
  let inserted = 0;
  let updated = 0;

  for (const item of manifest.objects) {
    const regionId = importedRegionIds.get(item.region_name);
    const categoryId = categoryIds.get(item.category);
    if (!regionId) throw new Error("Region not imported: " + item.region_name);
    if (!categoryId) throw new Error("Category not seeded: " + item.category);
    const attributes = {
      batch_id: manifest.batch_id,
      source_locator: item.source_locator,
      source_type: item.source_type,
      coordinate_status: item.coordinate_status,
      coordinate_candidates: item.coordinate_candidates,
      media_status: item.media_status,
      license_status: item.license_status,
      review_status: "pending",
      publication_status: "draft"
    };
    const source = manifest.sources.find(value => value.url === item.source_url);
    const notes = [
      "Regional draft import; not approved for public display.",
      "Official source locator: " + item.source_locator,
      "Coordinate status: " + item.coordinate_status,
      "Coordinate candidates are preserved in places.attributes.coordinate_candidates.",
      "No image or media record was added; license review remains open."
    ].join(" ");

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const existing = await client.query(
        "SELECT id, verification_status, publication_status FROM places WHERE slug=$1 OR external_id=$2 FOR UPDATE",
        [item.slug, item.external_id]
      );
      if (existing.rowCount > 1) throw new Error("Slug and external_id resolve to different places: " + item.slug);
      let placeId;
      if (existing.rowCount === 1) {
        const current = existing.rows[0];
        if (current.verification_status === "verified" || current.publication_status === "published") {
          throw new Error("Refusing to overwrite verified/published place: " + item.slug);
        }
        const result = await client.query(
          `UPDATE places SET
             name=$2, short_description=$3, description=$4, category=$5, region=$6, region_id=$7,
             address=$8, latitude=$9, longitude=$10, source_url=$11, website_url=$11,
             attributes=$12::jsonb, cover_image_url=NULL, verification_status='pending',
             publication_status='draft', verified_at=NULL, last_checked_at=$13, data_checked_at=$13,
             updated_at=now()
           WHERE id=$1 RETURNING id`,
          [current.id, item.name, item.short_description, item.description, item.category,
            item.region_name, regionId, item.address, item.latitude, item.longitude,
            item.source_url, JSON.stringify(attributes), checkedAt]
        );
        placeId = result.rows[0].id;
        updated++;
      } else {
        const result = await client.query(
          `INSERT INTO places
            (slug, external_id, name, short_description, description, category, region, region_id,
             address, latitude, longitude, source_url, website_url, attributes, cover_image_url,
             verification_status, publication_status, verified_at, last_checked_at, data_checked_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$12,$13::jsonb,NULL,
             'pending','draft',NULL,$14,$14)
           RETURNING id`,
          [item.slug, item.external_id, item.name, item.short_description, item.description,
            item.category, item.region_name, regionId, item.address, item.latitude, item.longitude,
            item.source_url, JSON.stringify(attributes), checkedAt]
        );
        placeId = result.rows[0].id;
        inserted++;
      }
      await client.query(
        "INSERT INTO place_regions (place_id, region_id, is_primary) VALUES ($1,$2,true) ON CONFLICT (place_id,region_id) DO UPDATE SET is_primary=true",
        [placeId, regionId]
      );
      await client.query(
        "INSERT INTO place_categories (place_id, category_id, is_primary) VALUES ($1,$2,true) ON CONFLICT (place_id,category_id) DO UPDATE SET is_primary=true",
        [placeId, categoryId]
      );
      await client.query(
        `INSERT INTO place_sources (place_id, source_name, source_url, source_type, checked_at, notes)
         VALUES ($1,$2,$3,'official',$4,$5)
         ON CONFLICT (place_id,source_url) DO UPDATE SET
           source_name=EXCLUDED.source_name, source_type='official',
           checked_at=EXCLUDED.checked_at, notes=EXCLUDED.notes`,
        [placeId, source.name, item.source_url, checkedAt, notes]
      );
      for (const image of (item.media || [])) {
        await client.query(
          `INSERT INTO place_media
             (place_id, media_url, thumbnail_url, source_page_url, author, credit_line, license_name, license_url, is_cover)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true)
           ON CONFLICT (place_id,source_page_url) DO UPDATE SET
             media_url=EXCLUDED.media_url, thumbnail_url=EXCLUDED.thumbnail_url,
             author=EXCLUDED.author, credit_line=EXCLUDED.credit_line,
             license_name=EXCLUDED.license_name, license_url=EXCLUDED.license_url`,
          [placeId, image.media_url, image.thumbnail_url || null, image.source_page_url,
            image.author, image.credit_line, image.license_name, image.license_url]
        );
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  const externalIds = manifest.objects.map(item => item.external_id);
  const verification = await pool.query(
    `SELECT
       COUNT(*)::int AS total,
       COUNT(*) FILTER (WHERE verification_status='pending' AND publication_status='draft')::int AS pending_drafts,
       COUNT(*) FILTER (WHERE verification_status='verified' OR publication_status='published')::int AS public_or_verified,
       COUNT(*) FILTER (WHERE latitude IS NULL AND longitude IS NULL)::int AS without_coordinates
     FROM places WHERE external_id = ANY($1::text[])`,
    [externalIds]
  );
  const counts = verification.rows[0];
  if (counts.total !== manifest.objects.length || counts.pending_drafts !== manifest.objects.length || counts.public_or_verified !== 0) {
    throw new Error("Draft safety check failed: " + JSON.stringify(counts));
  }
  return {
    requested: manifest.objects.length, inserted, updated,
    pending_drafts: counts.pending_drafts, public_or_verified: counts.public_or_verified,
    without_coordinates: counts.without_coordinates, regions: regionImport.imported
  };
}

if (require.main === module) {
  let pool;
  (async () => {
    pool = createPool(loadConfig());
    const manifestPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_MANIFEST;
    const summary = await importRegionalAttractions(pool, validateManifest(loadManifest(manifestPath)));
    console.log(JSON.stringify(summary, null, 2));
  })().catch(error => {
    console.error("Regional attraction import failed:", error);
    process.exitCode = 1;
  }).finally(async () => {
    if (pool) await pool.end();
  });
}

module.exports = { loadManifest, validateManifest, importRegionalAttractions };
