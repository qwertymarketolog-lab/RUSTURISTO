const test = require("node:test");
const assert = require("node:assert/strict");
const {
  parsePoint,
  buildWikidataQuery,
  selectBestWikidataRows
} = require("../src/data/import-unesco");

test("parsePoint reads valid Wikidata WKT coordinates in longitude-latitude order", () => {
  assert.deepEqual(parsePoint("Point(30.315556 59.938889)"), {
    latitude: 59.938889,
    longitude: 30.315556
  });
});

test("parsePoint rejects malformed and out-of-range coordinates", () => {
  assert.equal(parsePoint("Point(190 95)"), null);
  assert.equal(parsePoint("59.9, 30.3"), null);
  assert.equal(parsePoint(null), null);
});

test("Wikidata query includes explicit entities for known P757 exceptions", () => {
  const query = buildWikidataQuery([
    {unesco_id: "540", wikidata_item: "Q616578"},
    {unesco_id: "1070", wikidata_item: "Q64763166"},
    {unesco_id: "544"}
  ]);
  assert.match(query, /VALUES \(\?unescoId \?item\)/);
  assert.match(query, /\("540" wd:Q616578\)/);
  assert.match(query, /\("1070" wd:Q64763166\)/);
});

test("explicit UNESCO entity wins over a different item with a more complete P757 row", () => {
  const rows = [
    {
      unescoId: {value: "1070"},
      item: {value: "http://www.wikidata.org/entity/Q999999"},
      coord: {value: "Point(48.30 42.05)"},
      image: {value: "https://commons.wikimedia.org/wiki/Special:FilePath/wrong.jpg"},
      itemLabel: {value: "Derbent Lighthouse"}
    },
    {
      unescoId: {value: "1070"},
      item: {value: "http://www.wikidata.org/entity/Q64763166"},
      coord: {value: "Point(48.297 42.052)"},
      image: {value: "https://commons.wikimedia.org/wiki/Special:FilePath/citadel.jpg"},
      itemLabel: {value: "Citadel, Ancient City and Fortress Buildings of Derbent"}
    }
  ];
  const selected = selectBestWikidataRows(rows, [{unesco_id: "1070", wikidata_item: "Q64763166"}]);
  assert.equal(selected.get("1070").item.value, "http://www.wikidata.org/entity/Q64763166");
});
