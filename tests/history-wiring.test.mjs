import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
function section(start, end) {
  const a = html.indexOf(start);
  assert.notEqual(a, -1, "missing source anchor: " + start);
  const b = html.indexOf(end, a + start.length);
  assert.notEqual(b, -1, "missing source end: " + end);
  return html.slice(a, b);
}
function before(source, first, later, label) {
  const a = source.indexOf(first), b = source.indexOf(later);
  assert.ok(a >= 0, label + ": missing " + first);
  assert.ok(b > a, label + ": history snapshot must happen before mutation");
}

test("player field, skill and parameter edits snapshot before mutating detached player objects", () => {
  const s = section("function wireNumberFieldsPlayer(i)", "function naturalSlots(o)");
  before(s, "beginHistoryMutation();if(p==='overall')", "if(p==='overall')", "player fields");
  before(s, "beginHistoryMutation();o._skills=", "o._skills=", "player skills");
  before(s, "beginHistoryMutation();o.parameters[j]=v", "o.parameters[j]=v", "rating/raw parameters");
});

test("raw parameter editor accepts the full observed byte range while named ratings stay 0–99", () => {
  assert.match(html, /max=raw\?255:99/);
  assert.match(html, /Raw Parameter တန်ဖိုးသည် 0–255/);
});

test("natural position and contract tools snapshot before writing player metadata", () => {
  const natural = section("function applyNaturalPositions(i)", "function renderNaturalPositions()");
  before(natural, "beginHistoryMutation();let changed=[]", "p[slot]=2", "natural positions");
  const contract = section("function applyContractEdit(i,wage,until)", "function applyBulkContractEdits()");
  before(contract, "beginHistoryMutation();const o=playerMeta[i]", "o._iml_contract.wage=w", "contracts");
});

test("coach editor and bulk tools snapshot before direct object mutations", () => {
  const coach = section("function renderCoachEditor()", "function renderBulkPlayers()");
  before(coach, "beginHistoryMutation();o[k]=v", "o[k]=v", "coach fields");
  assert.match(coach, /r\\[2\\]=stringifyLosslessJSON\\(o\\);queueHistoryCommit\\(\\);dirty=true/);
  before(coach, "beginHistoryMutation();o.ability_id=a", "o.ability_id=a", "coach ability IDs");
  assert.match(coach, /o\\.ability_id=a;r\\[2\\]=stringifyLosslessJSON\\(o\\);queueHistoryCommit\\(\\)/);
  const bulkSkills = section("function applyBulkSkills(mode)", "function applyBulkPreset()");
  before(bulkSkills, "beginHistoryMutation();for(const {i,next}", "playerMeta[i]._skills=next", "bulk skills");
  const bulkFields = section("function applyBulkFields()", "const SLOT_DB=");
  before(bulkFields, "beginHistoryMutation();for(const i of ids)", "const o=playerMeta[i]", "bulk fields");
});

test("save validation uses the shared schema, identity and parameter validator", () => {
  const v = section("function validateStructure()", "function showValidation");
  assert.match(v, /TouchlineIntegrity\.validate\(root,parseLosslessJSON\)/);
});
