const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { loadManifest, validateManifest } = require("../src/data/import-regional-attractions");

test("regional attraction batch contains 34 sourced draft records", () => {
  const manifest = validateManifest(loadManifest());
  assert.equal(manifest.record_count, 34);
  assert.equal(manifest.objects.length, 34);
  assert.equal(new Set(manifest.objects.map(item => item.slug)).size, 34);
  assert.equal(new Set(manifest.objects.map(item => item.external_id)).size, 34);
  assert.deepEqual(new Set(manifest.objects.map(item => item.region_slug)), new Set(["tulskaya-oblast", "novgorod-oblast", "republic-of-tatarstan", "saint-petersburg", "republic-of-karelia", "respublika-bashkortostan"]));
});

test("ambiguous official coordinate pairs remain candidates, not forced primary coordinates", () => {
  const manifest = loadManifest();
  const ambiguous = manifest.objects.filter(item => item.coordinate_status.includes("disagree") || item.coordinate_status.includes("multiple_official_candidates"));
  assert.ok(ambiguous.length >= 7);
  for (const item of ambiguous) {
    assert.equal(item.latitude, null);
    assert.equal(item.longitude, null);
    assert.ok(item.coordinate_candidates.length >= 2 || item.coordinate_status.includes("malformed"));
  }
});

test("media records have explicit Commons source, author and verified CC license", () => {
  const manifest = validateManifest(loadManifest());
  const withMedia = manifest.objects.filter(item => (item.media || []).length > 0);
  assert.equal(withMedia.length, 2);
  for (const item of withMedia) {
    assert.equal(item.media_status, "licensed_media_attached");
    assert.match(item.license_status, /^verified_cc_/);
    for (const media of item.media) {
      assert.ok(media.source_page_url.startsWith("https://commons.wikimedia.org/wiki/File:"));
      assert.ok(media.author);
      assert.ok(media.credit_line);
      assert.ok(media.license_url.startsWith("https://creativecommons.org/licenses/"));
    }
  }
  const withoutMedia = manifest.objects.filter(item => !(item.media || []).length);
  for (const item of withoutMedia) {
    assert.equal(item.media_status, "not_added");
    assert.equal(item.license_status, "no_media_added");
  }
});

test("rejects a coordinate pair with only one component", () => {
  const manifest = structuredClone(loadManifest());
  manifest.objects[0].latitude = 55;
  assert.throws(() => validateManifest(manifest), /both set or both null/);
});

test("rejects a source outside the official allowlist", () => {
  const manifest = structuredClone(loadManifest());
  manifest.sources[0].url = "https://example.com/fake";
  manifest.objects[0].source_url = "https://example.com/fake";
  assert.throws(() => validateManifest(manifest), /Unexpected or non-official source URL/);
});

test("regional attraction batch 03 contains nine official-source drafts in three new regions", () => {
  const previous = validateManifest(loadManifest());
  const next = validateManifest(loadManifest(path.join(__dirname, "../data/catalog/regional-attractions-batch-2026-12-04-03.json")));
  assert.equal(next.record_count, 9);
  assert.equal(next.objects.length, 9);
  assert.deepEqual(new Set(next.objects.map(item => item.region_slug)), new Set(["arkhangelsk-oblast", "kaliningrad-oblast", "permskiy-kray"]));
  assert.equal(new Set(next.objects.map(item => item.slug)).size, 9);
  assert.equal(new Set(next.objects.map(item => item.external_id)).size, 9);
  const previousSlugs = new Set(previous.objects.map(item => item.slug));
  const previousExternalIds = new Set(previous.objects.map(item => item.external_id));
  for (const item of next.objects) {
    assert.ok(!previousSlugs.has(item.slug), "slug must not duplicate prior batch: " + item.slug);
    assert.ok(!previousExternalIds.has(item.external_id), "external_id must not duplicate prior batch: " + item.external_id);
    assert.equal(item.latitude, null);
    assert.equal(item.longitude, null);
    assert.equal(item.coordinate_candidates.length, 0);
    assert.equal(item.media_status, "not_added");
    assert.equal(item.license_status, "no_media_added");
  }
});

test("regional attraction batch 04 contains nine official-source drafts in three additional regions", () => {
  const previous = validateManifest(loadManifest());
  const batch03 = validateManifest(loadManifest(path.join(__dirname, "../data/catalog/regional-attractions-batch-2026-12-04-03.json")));
  const next = validateManifest(loadManifest(path.join(__dirname, "../data/catalog/regional-attractions-batch-2026-12-04-04.json")));
  assert.equal(next.record_count, 9);
  assert.equal(next.objects.length, 9);
  assert.deepEqual(new Set(next.objects.map(item => item.region_slug)), new Set(["krasnodar-krai", "republic-of-dagestan", "yaroslavl-oblast"]));
  assert.equal(new Set(next.objects.map(item => item.slug)).size, 9);
  assert.equal(new Set(next.objects.map(item => item.external_id)).size, 9);
  const previousSlugs = new Set([...previous.objects, ...batch03.objects].map(item => item.slug));
  const previousExternalIds = new Set([...previous.objects, ...batch03.objects].map(item => item.external_id));
  for (const item of next.objects) {
    assert.ok(!previousSlugs.has(item.slug), "slug must not duplicate prior batches: " + item.slug);
    assert.ok(!previousExternalIds.has(item.external_id), "external_id must not duplicate prior batches: " + item.external_id);
    assert.equal(item.latitude, null);
    assert.equal(item.longitude, null);
    assert.equal(item.coordinate_candidates.length, 0);
    assert.equal(item.media_status, "not_added");
    assert.equal(item.license_status, "no_media_added");
  }
});

