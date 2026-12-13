import test from "node:test";
import assert from "node:assert/strict";
import { applyBall, INITIAL, isFinished } from "../src/score.js";

test("runs add to team, striker and bowler; odd runs swap strike", () => {
  const m = applyBall(INITIAL, "1");
  assert.equal(m.runs, 1);
  assert.equal(m.batters[0].runs, 1);
  assert.equal(m.bowler.runs, 1);
  assert.equal(m.batters[1].onStrike, true);
  assert.equal(m.overs, "0.1");
});
test("four keeps strike", () => {
  const m = applyBall(INITIAL, "4");
  assert.equal(m.batters[0].onStrike, true);
  assert.equal(m.runs, 4);
});
test("wide adds a run but not a legal ball", () => {
  const m = applyBall(INITIAL, "Wd");
  assert.equal(m.runs, 1);
  assert.equal(m.overs, "0.0");
});
test("wicket replaces striker and credits bowler", () => {
  const m = applyBall(INITIAL, "W");
  assert.equal(m.wickets, 1);
  assert.equal(m.bowler.wickets, 1);
  assert.notEqual(m.batters[0].name, "Virat Kohli");
  assert.equal(m.batters[0].balls, 0);
});
test("over rolls: this-over clears, bowler changes on next ball", () => {
  let m = INITIAL;
  for (let i = 0; i < 6; i++) m = applyBall(m, "•");
  assert.equal(m.overs, "1.0");
  assert.equal(m.thisOver.length, 6);
  m = applyBall(m, "2");
  assert.deepEqual(m.thisOver, ["2"]);
  assert.notEqual(m.bowler.name, "Khaleel Ahmed");
  assert.equal(m.bowler.overs, "0.1");
});
test("invalid outcome and finished innings throw; input not mutated", () => {
  assert.throws(() => applyBall(INITIAL, "5"));
  assert.equal(INITIAL.runs, 0);
  assert.throws(() => applyBall({ ...INITIAL, wickets: 10 }, "1"));
  assert.equal(isFinished({ ...INITIAL, overs: "20.0" }), true);
});
