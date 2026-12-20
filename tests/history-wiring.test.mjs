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
  const a = source.indexOf(first);
  const b = source.indexOf(later, a + first.length);
  assert.ok(a >= 0, label + ": missing " + first);
  assert.ok(b > a, label + ": history snapshot must happen before mutation");
}

test("player field, skill and parameter edits snapshot before mutating detached player objects", () => {
  const s = section("function wireNumberFieldsPlayer(i)", "function naturalSlots(o)");
  before(s, "beginHistoryMutation();", "if(p==='overall')", "player fields");
  const skills = s.slice(s.indexOf("[data-skill]"), s.indexOf("[data-param]"));
  before(skills, "beginHistoryMutation();", "commitSkillDraft(o,draft)", "player skills");
  const params = s.slice(s.indexOf("[data-param]"));
  before(params, "beginHistoryMutation();", "o.parameters[j]=v", "rating/raw parameters");
});

test("raw parameter editor accepts the full observed byte range while named ratings stay 0–99", () => {
  assert.match(html, /Number\.isSafeInteger\(v\)&&v>=0&&v<=255/);
  assert.match(html, /Raw Parameter သည် 0–255 Safe Integer/);
});

test("natural position and contract tools snapshot before writing player metadata", () => {
  const natural = section("function applyNaturalPositions(i)", "function renderNaturalPositions()");
  before(natural, "beginHistoryMutation();", "setPositionSlot(o,slot,2)", "natural positions");
  const contract = section("function applyContractEdit(i,wage,until)", "function applyBulkContractEdits()");
  before(contract, "beginHistoryMutation();", "o._iml_contract.wage=w", "contracts");
});

test("coach editor and bulk tools snapshot and commit before direct object mutations", () => {
  const coach = section("function renderCoachEditor()", "function renderBulkPlayers()");
  const fields = coach.slice(coach.indexOf("document.querySelectorAll('#coachEditor"), coach.indexOf("$('coachAbility')"));
  before(fields, "beginHistoryMutation();", "o[k]=v", "coach fields");
  assert.ok(fields.includes("r[2]=stringifyLosslessJSON(o);queueHistoryCommit();dirty=true"));
  const ability = coach.slice(coach.indexOf("$('coachAbility').onchange"));
  before(ability, "beginHistoryMutation();", "o.ability_id=a", "coach ability IDs");
  assert.ok(ability.includes("r[2]=stringifyLosslessJSON(o);queueHistoryCommit();"));
  const bulkSkills = section("function applyBulkSkills(mode)", "function applyBulkPreset()");
  before(bulkSkills, "beginHistoryMutation();", "commitSkillDraft(playerMeta[i],draft)", "bulk skills");
  assert.ok(bulkSkills.includes("putRow(playerRows[i],playerMeta[i],2)"), "bulk skills must serialize the committed player row");
  const bulkFields = section("function applyBulkFields()", "const SLOT_DB=");
  before(bulkFields, "beginHistoryMutation();", "const o=playerMeta[i]", "bulk fields");
});

test("save validation uses the shared schema, identity and parameter validator", () => {
  const v = section("function validateStructure()", "function showValidation");
  assert.match(v, /TouchlineIntegrity\.validate\(root,parseLosslessJSON\)/);
});

// Regression test: direct mutations must be undoable before the row serializer runs.

test("import, manual slots and auto-draft validate a candidate before parsing rows", () => {
  const importFn = section("async function doImport(file)", "async function doExport()");
  assert.ok(importFn.indexOf("assertSavePreflight(candidate,'Imported Save')") < importFn.indexOf("root=candidate"));
  assert.ok(importFn.indexOf("root=candidate") < importFn.indexOf("parseRows()"));
  const slot = section("async function loadSlot(n)", "async function deleteSlot(n)");
  assert.ok(slot.indexOf("assertSavePreflight(candidate,'Local Slot')") < slot.indexOf("root=candidate"));
  const draft = section("async function restoreDraft()", "function validateStructure()");
  assert.ok(draft.indexOf("assertSavePreflight(candidate,'Auto-save Draft')") < draft.indexOf("root=candidate"));
});

test("manager editor preserves both observed wallet shapes and validates values", () => {
  const manager = section("function renderManager()", "function skillCategory");
  assert.match(manager, /typeof wallet==='number'\|\|typeof wallet==='bigint'/);
  assert.match(manager, /typeof c\.wallet==='number'\)c\.wallet=v/);
  assert.match(manager, /c\.wallet\.balance_eur=v/);
  assert.match(manager, /Number\.isInteger\(v\)\|\|v<0\|\|v>100/);
});

test("individual player edits validate before mutation and do not force CA <= PA", () => {
  const editor = section("function playerFieldError", "function naturalSlots(o)");
  assert.ok(editor.indexOf("playerFieldError(o,p,v)") < editor.indexOf("beginHistoryMutation()"));
  assert.match(editor, /CA \/ PA သည် 0–255 Integer ဖြစ်ရမည်/);
  assert.doesNotMatch(editor, /nextCA>nextPA|CA သည် PA ထက် မကျော်/);
});

test("coach edits enforce observed style and age ranges before writing", () => {
  const coach = section("function renderCoachEditor()", "function renderBulkPlayers()");
  assert.match(coach, /Number\.isInteger\(v\)&&v>=0&&v<=100/);
  assert.match(coach, /Number\.isInteger\(v\)&&v>=0&&v<=120/);
});

test("a rejected import keeps the previously loaded save and undo state", () => {
  const importFn = section("async function doImport(file)", "async function doExport()");
  assert.match(importFn, /const previous=\{root,originalBytes,playerRows,coachRows/);
  assert.ok(importFn.indexOf("assertSavePreflight(candidate,'Imported Save')") < importFn.indexOf("root=candidate"));
  assert.match(importFn, /root=previous\.root;originalBytes=previous\.originalBytes/);
  assert.match(importFn, /previous\.root\?' · လက်ရှိဖွင့်ထားသော Save ကို မပြောင်းထားပါ။':''/);
  assert.ok(importFn.indexOf("renderPanel('Contracts',renderContracts)") < importFn.indexOf("renderPanel('Undo / Redo History'"));
  assert.ok(importFn.indexOf("touchlineHistory.reset()") > importFn.indexOf("renderPanel('Contracts',renderContracts)"));
  assert.match(importFn, /const renderPanel=\(name,fn\)=>\{try\{fn\(\)\}catch\(e\)/);
});
