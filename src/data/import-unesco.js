const fs = require("node:fs");
const path = require("node:path");
const { loadConfig } = require("../config");
const { createPool } = require("../db/pool");
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "../../data/catalog/unesco-russia.json"), "utf8"));
const { importRegions } = require("./import-regions");
const { importAdministrativeCenters } = require("./import-administrative-centers");

const WDQS = "https://query.wikidata.org/sparql";
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const USER_AGENT = "RusTuristoCatalogImporter/1.0 (https://github.com/qwertymarketolog-lab/RUSTURISTO)";
const ALLOWED_LICENSE = /^(CC0|CC BY(?:-SA)?(?: |$)|Public domain|PD\b)/i;

function stripHtml(value) {
  return String(value || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

function parsePoint(value) {
  const match = /^Point\((-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)\)$/.exec(value || "");
  if (!match) return null;
  const longitude = Number(match[1]);
  const latitude = Number(match[2]);
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;
  return { latitude, longitude };
}

async function getJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "user-agent": USER_AGENT, accept: "application/sparql-results+json, application/json", ...(options.headers || {}) },
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error("Upstream request failed (" + response.status + "): " + url);
  return response.json();
}

function buildWikidataQuery(properties) {
  const values = properties.map(item => '"' + item.unesco_id + '"').join(" ");
  const explicitItems = properties.filter(item => /^Q\\d+$/.test(item.wikidata_item || ""));
  const explicitValues = explicitItems.map(item => '("' + item.unesco_id + '" wd:' + item.wikidata_item + ')').join(" ");
  const itemPattern = explicitValues
    ? `{ ?item wdt:P757 ?unescoId. } UNION { VALUES (?unescoId ?item) { ${explicitValues} } }`
    : "?item wdt:P757 ?unescoId.";
  return `SELECT ?unescoId ?item ?itemLabel ?itemDescription ?coord ?image ?website WHERE {
    VALUES ?unescoId { ${values} }
    ${itemPattern}
    OPTIONAL { ?item wdt:P625 ?coord. }
    OPTIONAL { ?item wdt:P18 ?image. }
    OPTIONAL { ?item wdt:P856 ?website. }
    SERVICE wikibase:label { bd:serviceParam wikibase:language "ru,en". }
  }`;
}

function selectBestWikidataRows(rows, properties = []) {
  const byId = new Map();
  const preferred = new Map(properties.filter(item => item.wikidata_item).map(item => [item.unesco_id, "http://www.wikidata.org/entity/" + item.wikidata_item]));
  const score = row => (preferred.get(row.unescoId?.value) === row.item?.value ? 100 : 0) +
    (row.coord?.value ? 4 : 0) + (row.image?.value ? 2 : 0) +
    (row.itemLabel?.value ? 1 : 0) + (row.website?.value ? 1 : 0);
  for (const row of rows) {
    const id = row.unescoId?.value;
    if (!id) continue;
    const current = byId.get(id);
    if (!current || score(row) > score(current)) byId.set(id, row);
  }
  return byId;
}

async function fetchWikidataRows(properties) {
  const url = WDQS + "?query=" + encodeURIComponent(buildWikidataQuery(properties));
  const payload = await getJson(url);
  return payload.results.bindings;
}

async function resolveOfficialUnescoPage(unescoId) {
  const base = "https://whc.unesco.org/en/list/" + encodeURIComponent(unescoId);
  const candidates = [base + "/", base + "/maps/"];
  for (const url of candidates) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(url, {
          headers: {"user-agent": USER_AGENT, accept: "text/html"},
          signal: AbortSignal.timeout(30000)
        });
        if (response.ok) {
          const page = await response.text();
          if (/UNESCO|World Heritage|Russian Federation/i.test(page)) return url;
        }
      } catch (error) {
        if (attempt === 2) console.warn("UNESCO page retry exhausted for " + url + ": " + error.message);
      }
      if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
  return null;
}

async function fetchCommonsCategoryImage(category) {
  if (!category) return null;
  const params = new URLSearchParams({
    action: "query",
    list: "categorymembers",
    cmtitle: "Category:" + category,
    cmtype: "file",
    cmlimit: "50",
    format: "json",
    formatversion: "2"
  });
  const payload = await getJson(COMMONS_API + "?" + params.toString(), {headers: {accept: "application/json"}});
  const files = payload.query?.categorymembers || [];
  for (const file of files) {
    if (!file.title || !/^File:/i.test(file.title)) continue;
    const image = await fetchCommonsImage(file.title.replace(/^File:/i, ""));
    if (image) return image;
  }
  return null;
}

async function fetchPropertyImage(property, row) {
  const candidates = [];
  const filename = row?.image?.value?.split("/").pop();
  if (filename) candidates.push(decodeURIComponent(filename));
  for (const hint of property.commons_file_hints || []) candidates.push(hint);
  for (const candidate of [...new Set(candidates)]) {
    try {
      const image = await fetchCommonsImage(candidate);
      if (image) return image;
    } catch (error) {
      console.warn("Commons candidate unavailable for " + property.slug + ": " + error.message);
    }
  }
  if (property.commons_category) {
    try { return await fetchCommonsCategoryImage(property.commons_category); }
    catch (error) { console.warn("Commons category unavailable for " + property.slug + ": " + error.message); }
  }
  return null;
}

async function fetchCommonsImage(filename) {
  const params = new URLSearchParams({
    action: "query",
    titles: "File:" + filename,
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "1280",
    format: "json",
    formatversion: "2"
  });
  const payload = await getJson(COMMONS_API + "?" + params.toString(), { headers: { accept: "application/json" } });
  const page = payload.query?.pages?.[0];
  const info = page?.imageinfo?.[0];
  if (!info) return null;
  const metadata = info.extmetadata || {};
  const license = stripHtml(metadata.LicenseShortName?.value);
  if (!license || !ALLOWED_LICENSE.test(license)) return null;
  const title = page.title || "File:" + filename;
  const author = stripHtml(metadata.Artist?.value);
  const creditLine = stripHtml(metadata.Credit?.value) || author;
  const licenseUrl = metadata.LicenseUrl?.value || null;
  if (/^CC BY/i.test(license) && (!creditLine || !licenseUrl)) return null;
  return {
    mediaUrl: info.url,
    thumbnailUrl: info.thumburl || info.url,
    sourcePageUrl: "https://commons.wikimedia.org/wiki/" + encodeURIComponent(title.replace(/ /g, "_")).replace(/%3A/g, ":"),
    author,
    creditLine,
    licenseName: license,
    licenseUrl
  };
}

async function importCatalog(pool) {
  const rows = await fetchWikidataRows(manifest.properties);
  const byId = selectBestWikidataRows(rows, manifest.properties);
  const regionIds = new Map();
  await pool.query("DELETE FROM places WHERE slug = 'landscapes-of-dauria' AND external_id = 'unesco:769'");
  let imported = 0;
  let skipped = 0;

  const regionImport = await importRegions(pool);
  const settlementImport = await importAdministrativeCenters(pool);
  for (const [name, id] of regionImport.ids) regionIds.set(name, id);

  for (const property of manifest.properties) {
    const row = byId.get(property.unesco_id);
    const point = parsePoint(row?.coord?.value) || property.coordinate_override || null;
    if (!point || !Number.isFinite(Number(point.latitude)) || !Number.isFinite(Number(point.longitude)) ||
        Number(point.latitude) < -90 || Number(point.latitude) > 90 ||
        Number(point.longitude) < -180 || Number(point.longitude) > 180) {
      console.warn("SKIP " + property.slug + ": no valid Wikidata or official coordinate");
      skipped++;
      continue;
    }
    const image = await fetchPropertyImage(property, row);
    if (!image) { console.warn("SKIP " + property.slug + ": no reusable image license metadata in Wikidata or curated Commons category"); skipped++; continue; }

    const regionId = regionIds.get(property.region);
    if (!regionId) { console.warn("SKIP " + property.slug + ": region not mapped"); skipped++; continue; }
    const name = property.name || row?.itemLabel?.value || row?.itemDescription?.value || property.slug;
    const description = property.description || row?.itemDescription?.value || ("Объект Всемирного наследия ЮНЕСКО № " + property.unesco_id + ".");
    const officialSite = await resolveOfficialUnescoPage(property.unesco_id);
    if (!officialSite) { console.warn("SKIP " + property.slug + ": UNESCO source page could not be verified after retries"); skipped++; continue; }
    const wikidataUrl = row?.item?.value || property.wikidata_url || null;
    const category = await pool.query("SELECT id FROM categories WHERE slug = $1 AND is_active = true", [property.category]);
    if (!category.rowCount) throw new Error("Missing category seed: " + property.category);

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const place = await client.query(
        `INSERT INTO places
          (slug, name, short_description, description, category, region, region_id, latitude, longitude, source_url, external_id, website_url, attributes, cover_image_url, verification_status, publication_status, verified_at, last_checked_at, data_checked_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,'verified','published',now(),now(),now())
         ON CONFLICT (slug) DO UPDATE SET
          name=EXCLUDED.name, short_description=EXCLUDED.short_description, description=EXCLUDED.description,
          category=EXCLUDED.category, region=EXCLUDED.region, region_id=EXCLUDED.region_id,
          latitude=EXCLUDED.latitude, longitude=EXCLUDED.longitude, source_url=EXCLUDED.source_url,
          external_id=EXCLUDED.external_id, website_url=EXCLUDED.website_url, attributes=EXCLUDED.attributes, cover_image_url=EXCLUDED.cover_image_url,
          verification_status='verified', publication_status='published', verified_at=now(),
          last_checked_at=now(), data_checked_at=now(), updated_at=now()
         RETURNING id`,
        [property.slug, name, description, description, property.category, property.region, regionId, Number(point.latitude), Number(point.longitude), officialSite, "unesco:" + property.unesco_id, row?.website?.value || null, JSON.stringify({unesco_id: property.unesco_id, wikidata_url: wikidataUrl, coordinate_source_url: property.coordinate_override?.source_url || null}), image.thumbnailUrl]
      );
      const placeId = place.rows[0].id;
      await client.query("DELETE FROM place_regions WHERE place_id = $1", [placeId]);
      for (const [index, regionName] of [property.region, ...(property.related_regions || [])].entries()) {
        const mappedRegionId = regionIds.get(regionName);
        if (!mappedRegionId) throw new Error("Missing region mapping for " + regionName + " on " + property.slug);
        await client.query(
          "INSERT INTO place_regions (place_id, region_id, is_primary) VALUES ($1,$2,$3) ON CONFLICT (place_id,region_id) DO UPDATE SET is_primary=EXCLUDED.is_primary",
          [placeId, mappedRegionId, index === 0]
        );
      }
      await client.query(
        "INSERT INTO place_categories (place_id, category_id, is_primary) VALUES ($1,$2,true) ON CONFLICT (place_id,category_id) DO UPDATE SET is_primary=true",
        [placeId, category.rows[0].id]
      );
      await client.query(
        "INSERT INTO place_sources (place_id, source_name, source_url, source_type, checked_at, notes) VALUES ($1,'UNESCO World Heritage Centre',$2,'official',now(),$3) ON CONFLICT (place_id,source_url) DO UPDATE SET checked_at=now(),notes=EXCLUDED.notes",
        [placeId, officialSite, "Подтверждает включение объекта в Список всемирного наследия; координаты сверены с сущностью Wikidata."]
      );
      if (wikidataUrl) {
        await client.query(
          "INSERT INTO place_sources (place_id, source_name, source_url, source_type, checked_at, notes) VALUES ($1,'Wikidata',$2,'other',now(),$3) ON CONFLICT (place_id,source_url) DO UPDATE SET checked_at=now(),notes=EXCLUDED.notes",
          [placeId, wikidataUrl, "Открытые структурированные сведения об объекте; данные доступны по CC0."]
        );
      }
      if (property.coordinate_override?.source_url) {
        await client.query(
          "INSERT INTO place_sources (place_id, source_name, source_url, source_type, checked_at, notes) VALUES ($1,'UNESCO geographical data',$2,'official',now(),$3) ON CONFLICT (place_id,source_url) DO UPDATE SET checked_at=now(),notes=EXCLUDED.notes",
          [placeId, property.coordinate_override.source_url, "Официальная географическая точка объекта по карте/географическим данным UNESCO; используется как fallback при отсутствии координаты Wikidata."]
        );
      }
      await client.query(
        `INSERT INTO place_media (place_id, media_url, thumbnail_url, source_page_url, author, credit_line, license_name, license_url, is_cover)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true)
         ON CONFLICT (place_id,source_page_url) DO UPDATE SET media_url=EXCLUDED.media_url,
          thumbnail_url=EXCLUDED.thumbnail_url, author=EXCLUDED.author, credit_line=EXCLUDED.credit_line,
          license_name=EXCLUDED.license_name, license_url=EXCLUDED.license_url, is_cover=true`,
        [placeId, image.mediaUrl, image.thumbnailUrl, image.sourcePageUrl, image.author, image.creditLine, image.licenseName, image.licenseUrl]
      );
      await client.query("UPDATE place_media SET is_cover=false WHERE place_id=$1 AND source_page_url<>$2", [placeId, image.sourcePageUrl]);
      await client.query("COMMIT");
      imported++;
      console.log("IMPORTED " + name + " [" + property.unesco_id + "] — " + image.licenseName);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally { client.release(); }
  }
  return { requested: manifest.properties.length, imported, skipped, regions: regionImport.imported, administrative_centers: settlementImport.upserted };
}

if (require.main === module) {
  let pool;
  (async () => {
    pool = createPool(loadConfig());
    const summary = await importCatalog(pool);
    console.log(JSON.stringify(summary, null, 2));
    if (summary.imported === 0) throw new Error("No catalog places were imported");
  })().catch(error => { console.error("Catalog import failed:", error); process.exitCode = 1; })
    .finally(async () => { if (pool) await pool.end(); });
}

module.exports = { importCatalog, parsePoint, stripHtml, buildWikidataQuery, selectBestWikidataRows, resolveOfficialUnescoPage, fetchCommonsCategoryImage };
