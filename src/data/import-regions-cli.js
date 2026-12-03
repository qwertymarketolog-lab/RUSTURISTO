const { loadConfig } = require("../config");
const { createPool } = require("../db/pool");
const { importRegions } = require("./import-regions");

let pool;
(async () => {
  pool = createPool(loadConfig());
  const result = await importRegions(pool);
  console.log(JSON.stringify({ imported: result.imported }, null, 2));
})().catch(error => {
  console.error("Region import failed:", error);
  process.exitCode = 1;
}).finally(async () => {
  if (pool) await pool.end();
});
