import test from "node:test";
import assert from "node:assert/strict";
import { changesFromUpdate, filterForSub } from "../src/diff.js";

test("multi-field update becomes one list with every field and new value", () => {
  const c = changesFromUpdate({ wins: 10, losses: 5, points: 20 });
  assert.deepEqual(c, [
    { field: "wins", value: 10 },
    { field: "losses", value: 5 },
    { field: "points", value: 20 },
  ]);
});
test("untracked / dotted fields are ignored", () => {
  assert.deepEqual(changesFromUpdate({ __v: 2, "x.y": 1 }), []);
});
test("empty fields subscription gets everything", () => {
  const c = changesFromUpdate({ captain: "MS Dhoni", wins: 3 });
  assert.equal(filterForSub(c, { fields: [] }).length, 2);
});
test("field-level subscription only gets followed fields", () => {
  const c = changesFromUpdate({ captain: "MS Dhoni", wins: 3 });
  assert.deepEqual(filterForSub(c, { fields: ["captain"] }), [
    { field: "captain", value: "MS Dhoni" },
  ]);
  assert.deepEqual(
    filterForSub(changesFromUpdate({ wins: 3 }), { fields: ["captain"] }),
    [],
  );
});
