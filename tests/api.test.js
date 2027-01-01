const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { createApp } = require("../src/app");
const { loadConfig } = require("../src/config");
const config = { corsOrigin: "http://localhost:5173" };

function makePool(handler = async () => ({ rows: [], rowCount: 0 })) {
  const pool = { calls: [], query: async (sql, values = []) => {
    pool.calls.push({ sql, values });
    return handler(sql, values);
  }};
  return pool;
}

test("health is live without database", async () => {
  const app = createApp({ config, pool: { query: async () => { throw Error("must not query DB"); } } });
  const response = await request(app).get("/api/v1/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
});

test("readiness returns 503 when database is unavailable", async () => {
  const app = createApp({ config, pool: { query: async () => { throw Error("connection refused"); } } });
  const response = await request(app).get("/api/v1/ready");
  assert.equal(response.status, 503);
});

test("regions and categories expose only published taxonomy", async () => {
  const pool = makePool(async sql => ({
    rows: sql.includes("FROM regions") ? [{ slug: "volga", name: "Поволжье" }] : [{ slug: "museums", name: "Музеи" }],
    rowCount: 1
  }));
  const app = createApp({ config, pool });
  const regions = await request(app).get("/api/v1/regions");
  const categories = await request(app).get("/api/v1/categories");
  assert.equal(regions.body.data[0].slug, "volga");
  assert.equal(categories.body.data[0].slug, "museums");
  assert.match(pool.calls[0].sql, /status = 'published'/);
  assert.match(pool.calls[1].sql, /status = 'published'/);
});

test("places listing uses the handoff schema and supports search and filters", async () => {
  const pool = makePool(async sql => sql.startsWith("SELECT count")
    ? { rows: [{ total: 1 }], rowCount: 1 }
    : { rows: [{ slug: "museum", name: "Музей", categories: [{ slug: "museums", name: "Музеи" }] }], rowCount: 1 });
  const app = createApp({ config, pool });
  const response = await request(app).get("/api/v1/places?q=музей&region=volga&category=museums&verified=true&min_lat=50&max_lat=60&min_lon=30&max_lon=40");
  assert.equal(response.status, 200);
  assert.equal(response.body.data[0].slug, "museum");
  assert.deepEqual(response.body.pagination, { page: 1, limit: 20, total: 1, pages: 1 });
  assert.deepEqual(pool.calls[0].values, ["%музей%", "%музей%", "%музей%", "%музей%", "%музей%", "volga", "museums", 50, 60, 30, 40]);
  assert.match(pool.calls[0].sql, /p\.status = 'published'/);
  assert.match(pool.calls[0].sql, /p\.category_id/);
  assert.doesNotMatch(pool.calls[0].sql, /place_categories|publication_status|p\.attributes/);
});

test("places listing rejects unsupported filters and invalid bounds", async () => {
  const app = createApp({ config, pool: makePool() });
  assert.equal((await request(app).get("/api/v1/places?page=0")).status, 400);
  assert.equal((await request(app).get("/api/v1/places?sort=arbitrary")).status, 400);
  assert.equal((await request(app).get("/api/v1/places?verified=yes")).body.error.code, "INVALID_VERIFIED");
  assert.equal((await request(app).get("/api/v1/places?min_lat=0")).body.error.code, "INVALID_BOUNDS");
});

test("place detail maps handoff source provenance and returns 404 when absent", async () => {
  const pool = makePool(async () => ({ rows: [{ slug: "museum", sources: [{ url: "https://example.org" }] }], rowCount: 1 }));
  const app = createApp({ config, pool });
  const found = await request(app).get("/api/v1/places/museum");
  assert.equal(found.body.data.sources[0].url, "https://example.org");
  const missing = await request(createApp({ config, pool: makePool(async () => ({ rows: [], rowCount: 0 })) })).get("/api/v1/places/nope");
  assert.equal(missing.status, 404);
});

test("configuration validates required URL and port", () => {
  assert.throws(() => loadConfig({ PORT: "4000" }), /DATABASE_URL is required/);
  assert.throws(() => loadConfig({ PORT: "70000", DATABASE_URL: "postgres://localhost/test" }), /PORT must be an integer/);
});

test("configuration accepts provider-neutral PostgreSQL URLs and explicit runtime settings", () => {
  const loaded = loadConfig({
    NODE_ENV: "production",
    APP_ENV: "production",
    HOST: "0.0.0.0",
    PORT: "8080",
    DATABASE_URL: "postgresql://app:secret@db.example.net:5432/rusturisto",
    DATABASE_SSL: "true",
    DATABASE_SSL_CA_FILE: "/run/secrets/postgres-ca.crt",
    DATABASE_POOL_MAX: "12",
    CORS_ORIGIN: "https://rusturisto.example"
  });
  assert.equal(loaded.host, "0.0.0.0");
  assert.equal(loaded.port, 8080);
  assert.equal(loaded.databaseSsl, true);
  assert.equal(loaded.databaseSslCaFile, "/run/secrets/postgres-ca.crt");
  assert.equal(loaded.databasePoolMax, 12);
  assert.equal(loaded.appEnv, "production");
});

test("configuration rejects unsupported database protocols and invalid SSL/pool settings", () => {
  assert.throws(() => loadConfig({ DATABASE_URL: "mysql://localhost/test" }), /must use the postgres/);
  assert.throws(() => loadConfig({ DATABASE_URL: "postgres://localhost/test", DATABASE_SSL: "yes" }), /DATABASE_SSL must be true or false/);
  assert.throws(() => loadConfig({ DATABASE_URL: "postgres://localhost/test", DATABASE_POOL_MAX: "0" }), /DATABASE_POOL_MAX must be an integer/);
});

test("production configuration refuses plaintext PostgreSQL connections", () => {
  assert.throws(() => loadConfig({
    APP_ENV: "production",
    DATABASE_URL: "postgresql://app@db.example.net:5432/rusturisto",
    DATABASE_SSL: "false"
  }), /DATABASE_SSL=true is required when APP_ENV=production/);
});
