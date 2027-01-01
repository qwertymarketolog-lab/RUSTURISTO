const fs = require("node:fs");
const { Pool } = require("pg");

function createPool(config) {
  let ssl = false;
  if (config.databaseSsl) {
    ssl = { rejectUnauthorized: true };
    if (config.databaseSslCaFile) {
      ssl.ca = fs.readFileSync(config.databaseSslCaFile, "utf8");
    }
  }

  return new Pool({
    connectionString: config.databaseUrl,
    ssl,
    max: config.databasePoolMax || 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    application_name: "rusturisto-api"
  });
}

module.exports = { createPool };
