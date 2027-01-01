const express = require("express");

const SORTS = {
  name: "p.name ASC",
  name_desc: "p.name DESC",
  newest: "p.created_at DESC",
  updated: "p.updated_at DESC"
};

function parsePositiveInteger(value, fallback, maximum) {
  if (value === undefined) return fallback;
  if (!/^\\d+$/.test(String(value))) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 && number <= maximum ? number : null;
}

function createCatalogRouter(pool) {
  const router = express.Router();

  router.get("/regions", async (_req, res, next) => {
    try {
      const result = await pool.query(
        "SELECT id, slug, name, parent_id, description FROM regions WHERE status = 'published' ORDER BY name ASC"
      );
      res.json({ data: result.rows });
    } catch (error) { next(error); }
  });

  router.get("/categories", async (_req, res, next) => {
    try {
      const result = await pool.query(
        "SELECT id, slug, name, description, sort_order FROM categories WHERE status = 'published' ORDER BY sort_order ASC, name ASC"
      );
      res.json({ data: result.rows });
    } catch (error) { next(error); }
  });

  router.get("/places", async (req, res, next) => {
    try {
      const page = parsePositiveInteger(req.query.page, 1, 1000000);
      const limit = parsePositiveInteger(req.query.limit, 20, 100);
      if (!page || !limit) return res.status(400).json({ error: { code: "INVALID_PAGINATION", message: "page and limit must be positive integers; limit cannot exceed 100" } });

      const sort = SORTS[req.query.sort || "name"];
      if (!sort) return res.status(400).json({ error: { code: "INVALID_SORT", message: "Unsupported sort order" } });

      const conditions = ["p.status = 'published'", "r.status = 'published'", "c.status = 'published'"];
      const values = [];
      if (req.query.q !== undefined) {
        const q = String(req.query.q).trim();
        if (!q || q.length > 120) return res.status(400).json({ error: { code: "INVALID_QUERY", message: "q must contain 1 to 120 characters" } });
        const pattern = "%" + q + "%";
        values.push(pattern, pattern, pattern, pattern, pattern);
        const n = values.length;
        conditions.push("(p.name ILIKE $" + (n - 4) + " OR p.short_description ILIKE $" + (n - 3) + " OR p.description ILIKE $" + (n - 2) + " OR COALESCE(p.address_text, '') ILIKE $" + (n - 1) + " OR r.name ILIKE $" + n + ")");
      }
      if (req.query.region) {
        values.push(String(req.query.region));
        conditions.push("r.slug = $" + values.length);
      }
      if (req.query.category) {
        values.push(String(req.query.category));
        conditions.push("c.slug = $" + values.length);
      }
      if (req.query.verified !== undefined) {
        if (!["true", "false"].includes(String(req.query.verified))) return res.status(400).json({ error: { code: "INVALID_VERIFIED", message: "verified must be true or false" } });
        conditions.push(req.query.verified === "true" ? "p.verification_status = 'checked'" : "p.verification_status <> 'checked'");
      }
      const boundKeys = ["min_lat", "max_lat", "min_lon", "max_lon"];
      if (boundKeys.some(key => req.query[key] !== undefined)) {
        const bounds = boundKeys.map(key => Number(req.query[key]));
        if (bounds.some((n, i) => req.query[boundKeys[i]] === undefined || !Number.isFinite(n)) || bounds[0] < -90 || bounds[1] > 90 || bounds[2] < -180 || bounds[3] > 180 || bounds[0] > bounds[1] || bounds[2] > bounds[3]) {
          return res.status(400).json({ error: { code: "INVALID_BOUNDS", message: "A valid min_lat, max_lat, min_lon and max_lon bounding box is required" } });
        }
        values.push(...bounds);
        const n = values.length;
        conditions.push("p.latitude BETWEEN $" + (n - 3) + " AND $" + (n - 2) + " AND p.longitude BETWEEN $" + (n - 1) + " AND $" + n);
      }

      const joins = " FROM places p JOIN regions r ON r.id = p.region_id JOIN categories c ON c.id = p.category_id ";
      const where = conditions.join(" AND ");
      const count = await pool.query("SELECT count(*)::int AS total" + joins + "WHERE " + where, values);
      const dataValues = [...values, limit, (page - 1) * limit];
      const result = await pool.query(
        "SELECT p.id, p.slug, p.name, p.short_description, p.description, p.address_text AS address, p.latitude, p.longitude, p.website_url, p.verification_status, p.last_verified_at, r.slug AS region_slug, r.name AS region_name, json_build_array(json_build_object('slug', c.slug, 'name', c.name)) AS categories" + joins + "WHERE " + where + " ORDER BY " + sort + " LIMIT $" + (values.length + 1) + " OFFSET $" + (values.length + 2),
        dataValues
      );
      const total = Number(count.rows[0].total);
      res.json({ data: result.rows, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (error) { next(error); }
  });

  router.get("/places/:slugOrId", async (req, res, next) => {
    try {
      const result = await pool.query(
        "SELECT p.id, p.slug, p.name, p.short_description, p.description, p.address_text AS address, p.latitude, p.longitude, p.website_url, p.source_url, p.source_notes, p.verification_status, p.last_verified_at, r.slug AS region_slug, r.name AS region_name, json_build_array(json_build_object('slug', c.slug, 'name', c.name)) AS categories, CASE WHEN p.source_url IS NULL THEN '[]'::json ELSE json_build_array(json_build_object('url', p.source_url, 'notes', p.source_notes, 'checked_at', p.last_verified_at)) END AS sources FROM places p JOIN regions r ON r.id = p.region_id JOIN categories c ON c.id = p.category_id WHERE p.status = 'published' AND r.status = 'published' AND c.status = 'published' AND (p.slug = $1 OR p.id::text = $1) LIMIT 1",
        [req.params.slugOrId]
      );
      if (!result.rowCount) return res.status(404).json({ error: { code: "PLACE_NOT_FOUND", message: "Tourism place not found" } });
      res.json({ data: result.rows[0] });
    } catch (error) { next(error); }
  });

  return router;
}

module.exports = { createCatalogRouter };
