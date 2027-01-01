const dotenv = require("dotenv");
dotenv.config();

function parseBoolean(value, name, fallback = false) {
  if (value === undefined || value === "") return fallback;
  if (value === "true") return true;
  if (value === "false") return false;
  throw new Error(name + " must be true or false");
}

function loadConfig(env = process.env) {
  const port = Number(env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is required");

  let databaseUrl;
  try {
    databaseUrl = new URL(env.DATABASE_URL);
  } catch {
    throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL");
  }
  if (!["postgres:", "postgresql:"].includes(databaseUrl.protocol) || !databaseUrl.hostname) {
    throw new Error("DATABASE_URL must use the postgres or postgresql protocol and include a hostname");
  }

  const databaseSsl = parseBoolean(env.DATABASE_SSL, "DATABASE_SSL");
  const appEnv = env.APP_ENV || "development";
  if (appEnv === "production" && !databaseSsl) {
    throw new Error("DATABASE_SSL=true is required when APP_ENV=production");
  }
  const databasePoolMax = Number(env.DATABASE_POOL_MAX || 10);
  if (!Number.isInteger(databasePoolMax) || databasePoolMax < 1 || databasePoolMax > 50) {
    throw new Error("DATABASE_POOL_MAX must be an integer between 1 and 50");
  }

  return Object.freeze({
    nodeEnv: env.NODE_ENV || "development",
    appEnv,
    host: env.HOST || "0.0.0.0",
    port,
    databaseUrl: env.DATABASE_URL,
    databaseSsl,
    databaseSslCaFile: env.DATABASE_SSL_CA_FILE || null,
    databasePoolMax,
    corsOrigin: env.CORS_ORIGIN || "http://localhost:5173"
  });
}

module.exports = { loadConfig };
