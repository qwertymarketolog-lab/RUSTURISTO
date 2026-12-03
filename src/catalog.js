const express = require("express");

const SORTS = {
  name: "p.name ASC",
  name_desc: "p.name DESC",
  newest: "p.created_at DESC",
  updated: "p.updated_at DESC"
};

function parsePositiveInteger(value, fallback, maximum) {
  if (value === undefined) return fallback;
  if (!/^\d+$/.test(String(value))) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 && number <= maximum ? number : null;
}

function createCatalogRouter(pool) {
  const router = express.Router();

  router.get("/regions", async (_req, res, next) => {
    try {
      const result = await pool.query("SELECT r.id, r.slug, r.name, r.parent_id, r.description, r.region_type, r.administrative_basis, r.international_status, r.status_note, r.data_checked_at, COALESCE((SELECT json_agg(json_build_object('name', rs.source_name, 'url', rs.source_url, 'checked_at', rs.checked_at, 'notes', rs.notes) ORDER BY rs.checked_at DESC) FROM region_sources rs WHERE rs.region_id = r.id), '[]'::json) AS sources FROM regions r ORDER BY r.name ASC");
      res.json({ data: result.rows });
    } catch (error) { next(error); }
  });

  router.get("/settlements", async (req, res, next) => {
    try {
      const values = [];
      const conditions = ["s.publication_status = 'published'", "s.verification_status = 'verified'"];
      if (req.query.region) { values.push(String(req.query.region)); conditions.push("EXISTS (SELECT 1 FROM settlement_regions sr JOIN regions r ON r.id=sr.region_id WHERE sr.settlement_id=s.id AND r.slug=$" + values.length + ")"); }
      if (req.query.role) { values.push(String(req.query.role)); conditions.push("s.role=$" + values.length); }
      const result = await pool.query("SELECT s.id,s.slug,s.name,s.settlement_type,s.role,s.latitude,s.longitude,s.territorial_status,COALESCE(json_agg(json_build_object('slug',r.slug,'name',r.name)) FILTER (WHERE r.id IS NOT NULL),'[]'::json) AS regions FROM settlements s LEFT JOIN settlement_regions sr ON sr.settlement_id=s.id LEFT JOIN regions r ON r.id=sr.region_id WHERE " + conditions.join(" AND ") + " GROUP BY s.id ORDER BY s.name", values);
      res.json({data:result.rows});
    } catch(error){next(error);}
  });

  router.get("/settlements/:slug", async (req,res,next)=>{
    try{
      const result=await pool.query("SELECT s.id,s.slug,s.name,s.settlement_type,s.role,s.latitude,s.longitude,s.territorial_status,s.data_checked_at,COALESCE((SELECT json_agg(json_build_object('slug',r.slug,'name',r.name)) FROM settlement_regions sr JOIN regions r ON r.id=sr.region_id WHERE sr.settlement_id=s.id),'[]'::json) AS regions,COALESCE((SELECT json_agg(json_build_object('name',ss.source_name,'url',ss.source_url,'checked_at',ss.checked_at,'notes',ss.notes)) FROM settlement_sources ss WHERE ss.settlement_id=s.id),'[]'::json) AS sources FROM settlements s WHERE s.slug=$1 AND s.publication_status='published' AND s.verification_status='verified' LIMIT 1",[req.params.slug]);
      if(!result.rowCount)return res.status(404).json({error:{code:"SETTLEMENT_NOT_FOUND",message:"Settlement not found"}});
      res.json({data:result.rows[0]});
    }catch(error){next(error);}
  });

  router.get("/categories", async (_req, res, next) => {
    try {
      const result = await pool.query("SELECT id, slug, name, description, icon FROM categories WHERE is_active = true ORDER BY sort_order ASC, name ASC");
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

      const conditions = ["p.publication_status = 'published'"];
      const values = [];
      if (req.query.q !== undefined) {
        const q = String(req.query.q).trim();
        if (!q || q.length > 120) return res.status(400).json({ error: { code: "INVALID_QUERY", message: "q must contain 1 to 120 characters" } });
        const pattern = "%" + q + "%";
        values.push(pattern, pattern, pattern, pattern);
        const n = values.length;
        conditions.push("(p.name ILIKE $" + (n - 3) + " OR COALESCE(p.description, '') ILIKE $" + (n - 2) + " OR COALESCE(p.address, '') ILIKE $" + (n - 1) + " OR COALESCE(r.name, p.region, '') ILIKE $" + n + ")");
      }
      if (req.query.region) {
        values.push(String(req.query.region), String(req.query.region));
        conditions.push("(r.slug = $" + (values.length - 1) + " OR p.region = $" + values.length + " OR EXISTS (SELECT 1 FROM place_regions pr JOIN regions rr ON rr.id = pr.region_id WHERE pr.place_id = p.id AND (rr.slug = $" + (values.length - 1) + " OR rr.name = $" + values.length + ")))");
      }
      if (req.query.category) {
        values.push(String(req.query.category));
        conditions.push("EXISTS (SELECT 1 FROM place_categories pc JOIN categories c ON c.id = pc.category_id WHERE pc.place_id = p.id AND c.slug = $" + values.length + ")");
      }
      if (req.query.attributes !== undefined) {
        let attributes;
        try { attributes = JSON.parse(String(req.query.attributes)); } catch { return res.status(400).json({ error: { code: "INVALID_ATTRIBUTES", message: "attributes must be a valid JSON object" } }); }
        if (!attributes || Array.isArray(attributes) || typeof attributes !== "object" || Object.keys(attributes).length === 0) {
          return res.status(400).json({ error: { code: "INVALID_ATTRIBUTES", message: "attributes must be a non-empty JSON object" } });
        }
        values.push(JSON.stringify(attributes));
        conditions.push("p.attributes @> $" + values.length + "::jsonb");
      }
      if (req.query.verified !== undefined) {
        if (!["true", "false"].includes(String(req.query.verified))) return res.status(400).json({ error: { code: "INVALID_VERIFIED", message: "verified must be true or false" } });
        conditions.push(req.query.verified === "true" ? "p.verification_status = 'verified'" : "p.verification_status <> 'verified'");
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

      const where = conditions.join(" AND ");
      const count = await pool.query("SELECT count(DISTINCT p.id)::int AS total FROM places p LEFT JOIN regions r ON r.id = p.region_id WHERE " + where, values);
      const offset = (page - 1) * limit;
      const dataValues = [...values, limit, offset];
      const result = await pool.query(
        "SELECT p.id, p.slug, p.name, p.short_description, p.description, p.address, p.latitude, p.longitude, p.cover_image_url, p.verification_status, p.verified_at, p.last_checked_at, p.external_id, p.data_checked_at, r.slug AS region_slug, COALESCE(r.name, p.region) AS region_name, COALESCE((SELECT json_agg(rr.name ORDER BY rr.name) FROM place_regions pr JOIN regions rr ON rr.id = pr.region_id WHERE pr.place_id = p.id), '[]'::json) AS regions, COALESCE((SELECT json_agg(json_build_object('slug', c.slug, 'name', c.name) ORDER BY c.sort_order) FROM place_categories pc JOIN categories c ON c.id = pc.category_id WHERE pc.place_id = p.id), '[]'::json) AS categories FROM places p LEFT JOIN regions r ON r.id = p.region_id WHERE " + where + " ORDER BY " + sort + " LIMIT $" + (values.length + 1) + " OFFSET $" + (values.length + 2),
        dataValues
      );
      const total = Number(count.rows[0].total);
      res.json({ data: result.rows, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (error) { next(error); }
  });

  router.get("/places/:slugOrId", async (req, res, next) => {
    try {
      const result = await pool.query(
        "SELECT p.id, p.slug, p.name, p.short_description, p.description, p.address, p.latitude, p.longitude, p.website_url, p.phone, p.email, p.attributes, p.cover_image_url, p.verification_status, p.verified_at, p.last_checked_at, p.external_id, p.data_checked_at, r.slug AS region_slug, COALESCE(r.name, p.region) AS region_name, COALESCE((SELECT json_agg(rr.name ORDER BY rr.name) FROM place_regions pr JOIN regions rr ON rr.id = pr.region_id WHERE pr.place_id = p.id), '[]'::json) AS regions, COALESCE((SELECT json_agg(json_build_object('slug', c.slug, 'name', c.name) ORDER BY c.sort_order) FROM place_categories pc JOIN categories c ON c.id = pc.category_id WHERE pc.place_id = p.id), '[]'::json) AS categories, COALESCE((SELECT json_agg(json_build_object('url', m.media_url, 'thumbnail_url', m.thumbnail_url, 'source_page_url', m.source_page_url, 'author', m.author, 'credit_line', m.credit_line, 'license', m.license_name, 'license_url', m.license_url, 'is_cover', m.is_cover) ORDER BY m.is_cover DESC) FROM place_media m WHERE m.place_id = p.id), '[]'::json) AS media, COALESCE((SELECT json_agg(json_build_object('name', s.source_name, 'url', s.source_url, 'type', s.source_type, 'checked_at', s.checked_at, 'notes', s.notes) ORDER BY s.checked_at DESC NULLS LAST) FROM place_sources s WHERE s.place_id = p.id), '[]'::json) AS sources FROM places p LEFT JOIN regions r ON r.id = p.region_id WHERE p.publication_status = 'published' AND (p.slug = $1 OR p.id::text = $1) LIMIT 1",
        [req.params.slugOrId]
      );
      if (!result.rowCount) return res.status(404).json({ error: { code: "PLACE_NOT_FOUND", message: "Tourism place not found" } });
      res.json({ data: result.rows[0] });
    } catch (error) { next(error); }
  });

  return router;
}

module.exports = { createCatalogRouter };
