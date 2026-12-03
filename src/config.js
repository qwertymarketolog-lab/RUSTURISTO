const dotenv = require("dotenv");
dotenv.config();
function loadConfig(env = process.env) {
  const port = Number(env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be an integer between 1 and 65535");
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  return Object.freeze({nodeEnv:env.NODE_ENV||"development",port,databaseUrl:env.DATABASE_URL,databaseSsl:env.DATABASE_SSL==="true",corsOrigin:env.CORS_ORIGIN||"http://localhost:5173"});
}
module.exports = {loadConfig};
