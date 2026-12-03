const fs = require("node:fs");
const path = require("node:path");
const DEFAULT_DATASET = path.join(__dirname, "../../data/catalog/regions-russia.json");

function loadRegionDataset(file = DEFAULT_DATASET) {
  const dataset = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(dataset.regions) || dataset.record_count !== dataset.regions.length) throw new Error("Region dataset record_count does not match regions array");
  if (dataset.regions.length !== 89) throw new Error("Expected 89 constitutional region records");
  const slugs = new Set(), names = new Set();
  for (const region of dataset.regions) {
    if (!region.slug || !region.name || !region.region_type || !region.administrative_basis) throw new Error("Region record is missing required fields");
    if (slugs.has(region.slug) || names.has(region.name)) throw new Error("Duplicate region slug or name: " + region.name);
    slugs.add(region.slug); names.add(region.name);
    if (!["republic","krai","oblast","federal_city","autonomous_oblast","autonomous_okrug"].includes(region.region_type)) throw new Error("Unsupported region type: " + region.region_type);
    if (region.international_status === "disputed" && !region.status_note) throw new Error("Disputed-status region must include an explanatory note: " + region.name);
  }
  return dataset;
}

async function importRegions(pool, dataset = loadRegionDataset()) {
  const ids = new Map();
  for (const region of dataset.regions) {
    const result = await pool.query(
      `INSERT INTO regions (slug,name,region_type,administrative_basis,international_status,status_note,data_checked_at)
       VALUES ($1,$2,$3,$4,$5,$6,now())
       ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name,region_type=EXCLUDED.region_type,
        administrative_basis=EXCLUDED.administrative_basis,international_status=EXCLUDED.international_status,
        status_note=EXCLUDED.status_note,data_checked_at=now(),updated_at=now()
       RETURNING id`,
      [region.slug,region.name,region.region_type,region.administrative_basis,region.international_status,region.status_note]
    );
    ids.set(region.name,result.rows[0].id);
    for (const source of dataset.sources.filter(item => !item.applies_to || item.applies_to === "all" || (item.applies_to === "disputed" && region.international_status === "disputed"))) {
      await pool.query(
        `INSERT INTO region_sources (region_id,source_name,source_url,checked_at,notes)
         VALUES ($1,$2,$3,now(),$4)
         ON CONFLICT (region_id,source_url) DO UPDATE SET source_name=EXCLUDED.source_name,checked_at=now(),notes=EXCLUDED.notes`,
        [result.rows[0].id,source.name,source.url,source.role]
      );
    }
  }
  return {ids,imported:dataset.regions.length};
}
module.exports={loadRegionDataset,importRegions};
