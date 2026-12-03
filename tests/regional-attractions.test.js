const test = require("node:test");
const assert = require("node:assert/strict");
const { loadManifest, validateManifest } = require("../src/data/import-regional-attractions");

test("regional attraction batch contains 34 sourced draft records", () => {
  const manifest = validateManifest(loadManifest());
  assert.equal(manifest.record_count, 34);
  assert.equal(manifest.objects.length, 34);
  assert.equal(new Set(manifest.objects.map(item => item.slug)).size, 25);
  assert.equal(new Set(manifest.objects.map(item => item.external_id)).size, 25);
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
      assert.match(media.source_page_url, /^https:\\/\\/commons\\.wikimedia\\.org\\/wiki\\/File:/);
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
