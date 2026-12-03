const test = require("node:test");
const assert = require("node:assert/strict");
const { loadManifest, validateManifest } = require("../src/data/import-regional-attractions");

test("regional attraction batch contains 25 official draft records", () => {
  const manifest = validateManifest(loadManifest());
  assert.equal(manifest.record_count, 25);
  assert.equal(manifest.objects.length, 25);
  assert.equal(new Set(manifest.objects.map(item => item.slug)).size, 25);
  assert.equal(new Set(manifest.objects.map(item => item.external_id)).size, 25);
  assert.deepEqual(new Set(manifest.objects.map(item => item.region_slug)), new Set(["tulskaya-oblast", "novgorodskaya-oblast", "republic-of-tatarstan", "saint-petersburg"]));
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

test("batch does not add media or claim an image license", () => {
  const manifest = validateManifest(loadManifest());
  for (const item of manifest.objects) {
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
