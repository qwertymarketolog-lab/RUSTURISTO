import test from "node:test";
import assert from "node:assert/strict";
import {
  addTripDay,
  addTripPlace,
  createDemoTrip,
  moveTripItem,
  removeTripItem,
  reorderTripItem,
} from "../features/account/trips/model.ts";

function trip() {
  return {
    id: "trip-1",
    title: "Урал",
    destination: "Урал",
    startDate: "",
    endDate: "",
    dayCount: 2,
    items: [
      { id: "a", placeId: "place-a", dayNumber: 1 },
      { id: "b", placeId: "place-b", dayNumber: 1 },
      { id: "c", placeId: "place-c", dayNumber: 2 },
    ],
  };
}

const invalidDayNumbers = [1.5, NaN, Infinity, -Infinity, 0, -1, 3];

test("creates an empty one-day demo trip", () => {
  assert.deepEqual(createDemoTrip({ title: "Поездка", destination: "", startDate: "", endDate: "" }, "new"), {
    id: "new", title: "Поездка", destination: "", startDate: "", endDate: "", dayCount: 1, items: [],
  });
});

test("adds a place once and rejects invalid day numbers", () => {
  const original = trip();
  const added = addTripPlace(original, "place-d", 2, "d");
  assert.equal(added.items.length, 4);
  assert.equal(addTripPlace(added, "place-d", 2, "duplicate"), added);
  invalidDayNumbers.forEach((dayNumber, index) => {
    assert.equal(addTripPlace(original, `invalid-place-${index}`, dayNumber, `invalid-${index}`), original);
  });
  assert.equal(original.items.length, 3);
});

test("adds a day without changing existing route items", () => {
  const result = addTripDay(trip());
  assert.equal(result.dayCount, 3);
  assert.equal(result.items.length, 3);
});

test("moves a route item between valid days only", () => {
  const original = trip();
  const moved = moveTripItem(original, "a", 2);
  assert.equal(moved.items.find((item) => item.id === "a")?.dayNumber, 2);
  invalidDayNumbers.forEach((dayNumber) => {
    assert.equal(moveTripItem(moved, "a", dayNumber), moved);
  });
  assert.equal(moveTripItem(moved, "missing", 1), moved);
  assert.equal(original.items[0].dayNumber, 1);
});

test("reorders stops within their day and respects boundaries", () => {
  const original = trip();
  const reordered = reorderTripItem(original, "b", -1);
  assert.deepEqual(reordered.items.map((item) => item.id), ["b", "a", "c"]);
  assert.equal(reorderTripItem(reordered, "b", -1), reordered);
  assert.equal(reorderTripItem(reordered, "missing", 1), reordered);
});

test("removes a stop without mutating the original trip", () => {
  const original = trip();
  const result = removeTripItem(original, "b");
  assert.deepEqual(result.items.map((item) => item.id), ["a", "c"]);
  assert.equal(removeTripItem(result, "missing"), result);
  assert.equal(original.items.length, 3);
});


test("removes the final stop and allows adding a place again", () => {
  const original = {
    ...trip(),
    items: [{ id: "last", placeId: "place-last", dayNumber: 2 }],
  };

  const empty = removeTripItem(original, "last");
  assert.deepEqual(empty.items, []);
  assert.equal(empty.dayCount, 2);

  const restored = addTripPlace(empty, "place-last", 2, "again");
  assert.deepEqual(restored.items, [
    { id: "again", placeId: "place-last", dayNumber: 2 },
  ]);
  assert.equal(restored.items.length, 1);
  assert.deepEqual(original.items, [
    { id: "last", placeId: "place-last", dayNumber: 2 },
  ]);
});
