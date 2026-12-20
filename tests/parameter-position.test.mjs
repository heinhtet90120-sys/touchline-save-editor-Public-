import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../index.html", import.meta.url), "utf8");
const start = source.indexOf("function validatePositionSlotEdit(");
const end = source.indexOf("function wireNumberFieldsPlayer(", start);
assert.ok(start >= 0 && end > start, "position guard helpers must exist in index.html");
const context = {};
vm.runInNewContext(source.slice(start, end) + ";globalThis.api={validatePositionSlotEdit,setPositionSlot};", context);
const { setPositionSlot, validatePositionSlotEdit } = context.api;

function player() {
  return {
    parameters: Array.from({ length: 147 }, (_, i) => i >= 1 && i <= 13 ? (i === 5 ? 1 : 2) : i),
    _careerplan_base_parameters: Array.from({ length: 147 }, (_, i) => i + 1000),
    _skills: ["oneTouchPass", "trackBack"]
  };
}

test("position edits update live and career-plan slots only", () => {
  const p = player();
  const beforeSkills = [...p._skills];
  const beforeOtherLive = p.parameters[40];
  const beforeOtherBase = p._careerplan_base_parameters[40];
  setPositionSlot(p, 5, 2);
  assert.equal(p.parameters[5], 2);
  assert.equal(p._careerplan_base_parameters[5], 2);
  assert.equal(p.parameters[40], beforeOtherLive);
  assert.equal(p._careerplan_base_parameters[40], beforeOtherBase);
  assert.deepEqual(p._skills, beforeSkills);
});

test("position editor rejects non-position indexes and non-enum values", () => {
  const p = player();
  assert.throws(() => setPositionSlot(p, 0, 2));
  assert.throws(() => setPositionSlot(p, 14, 2));
  assert.throws(() => setPositionSlot(p, 3, 3));
  assert.throws(() => setPositionSlot(p, 3, 255));
  assert.equal(p.parameters[3], 2);
  assert.equal(p._careerplan_base_parameters[3], 1003);
});

test("unmapped existing position-slot values cannot be overwritten by the 0/1/2 editor", () => {
  const p = player();
  p.parameters[4] = 9;
  assert.throws(() => validatePositionSlotEdit(p, 4, 2), /Advanced 147 Parameters/);
  assert.throws(() => setPositionSlot(p, 4, 2), /Advanced 147 Parameters/);
  assert.equal(p.parameters[4], 9);
});

test("malformed career-plan arrays fail closed without partial mutation", () => {
  const p = player();
  p._careerplan_base_parameters = [1, 2, 3];
  assert.throws(() => validatePositionSlotEdit(p, 4, 2));
  assert.throws(() => setPositionSlot(p, 4, 2));
  assert.equal(p.parameters[4], 2);
});

test("players without a career-plan base array remain editable without inventing one", () => {
  const p = player();
  delete p._careerplan_base_parameters;
  setPositionSlot(p, 2, 1);
  assert.equal(p.parameters[2], 1);
  assert.equal("_careerplan_base_parameters" in p, false);
});

test("raw parameter UI accepts full byte values, while the separate proficiency editor remains 0/1/2", () => {
  assert.match(source, /data-param="\$\{j\}" value="\$\{esc\(v\)\}" min="0" max="255" step="1"/);
  assert.doesNotMatch(source, /position=raw&&j>=1&&j<=13/);
  assert.match(source, /Number\.isSafeInteger\(v\)&&v>=0&&v<=255/);
  assert.match(source, /data-position-slot/);
  assert.match(source, /\[0,1,2\]\.includes\(v\)/);
});
test("bulk natural-position edits preflight every player and skip no-op history snapshots", () => {
  assert.match(source, /validatePositionSlotEdit\(playerMeta\[i\],1,playerMeta\[i\]\.parameters\[1\]\)/);
  assert.match(source, /if\(!changed\.length\)return 0;beginHistoryMutation\(\)/);
});
