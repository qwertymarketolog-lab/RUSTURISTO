require("dotenv").config();
const { Pool } = require("pg");

const categories = [
  ["attractions", "Достопримечательности", "Природные, исторические и культурные места", 10],
  ["hotels", "Отели и гостиницы", "Отели, гостиницы и апарт-отели", 20],
  ["recreation-centers", "Базы отдыха", "Базы отдыха и загородные комплексы", 30],
  ["sanatoriums", "Санатории", "Санатории и оздоровительные комплексы", 40],
  ["camping", "Кемпинги", "Кемпинги, глэмпинги и места для палаток", 50],
  ["museums", "Музеи", "Музеи, выставки и культурные пространства", 60],
  ["restaurants", "Кафе и рестораны", "Места питания и гастрономии", 70],
  ["activities", "Активный отдых", "Экскурсии, спорт и активные развлечения", 80]
];
const roles = [["administrator", "Администратор"], ["editor", "Редактор"], ["reviewer", "Модератор"]];
const permissions = [
  ["catalog.read", "Просмотр каталога"], ["catalog.create", "Создание объектов"],
  ["catalog.update", "Редактирование объектов"], ["catalog.publish", "Публикация объектов"],
  ["taxonomy.manage", "Управление справочниками"], ["users.manage", "Управление пользователями"]
];

function assertSeedTarget(env = process.env) {
  if (!["development", "test", "staging"].includes(env.APP_ENV)) {
    throw new Error("Seed blocked: APP_ENV must be development, test, or staging");
  }
  if (!env.DATABASE_URL) throw new Error("Seed blocked: DATABASE_URL is required");
  if (!env.SEED_ALLOWED_DATABASE_HOSTS) throw new Error("Seed blocked: SEED_ALLOWED_DATABASE_HOSTS must be explicitly set");
  const host = new URL(env.DATABASE_URL).hostname.toLowerCase();
  const allowed = env.SEED_ALLOWED_DATABASE_HOSTS.split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
  if (!allowed.includes(host)) throw new Error("Seed blocked: database host is not in SEED_ALLOWED_DATABASE_HOSTS");
  return host;
}

async function seed(pool) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const [slug, name, description, sortOrder] of categories) {
      await client.query(
        "INSERT INTO categories (slug, name, description, sort_order, status) VALUES ($1, $2, $3, $4, 'published') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, sort_order = EXCLUDED.sort_order",
        [slug, name, description, sortOrder]
      );
    }
    for (const [key, name] of roles) {
      await client.query("INSERT INTO roles (key, name) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET name = EXCLUDED.name", [key, name]);
    }
    for (const [key, description] of permissions) {
      await client.query("INSERT INTO permissions (key, description) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET description = EXCLUDED.description", [key, description]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  let pool;
  try {
    const host = assertSeedTarget();
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : false,
      max: 2,
      connectionTimeoutMillis: 5000,
      application_name: "rusturisto-seed"
    });
    seed(pool).then(async () => {
      console.log("Seed completed safely for host " + host);
      await pool.end();
    }).catch(async error => {
      console.error("Seed failed:", error.message);
      if (pool) await pool.end();
      process.exitCode = 1;
    });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { assertSeedTarget, seed };
