import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("skill selection merges validated string IDs without dropping unknown existing IDs", () => {
  assert.match(html, /function mergeSkillIds\(current,requested,mode\)/);
  assert.match(html, /const base=\[\.\.\.new Set\(Array\.isArray\(current\)\?current:\[\]\)\]/);
  assert.match(html, /if\(!knownSkills\.includes\(id\)\)throw Error/);
  assert.match(html, /o\._skills=next;putRow\(r,o,2\)/);
});

test("skill checkbox writes only _skills, autosaves, and refreshes selection counts", () => {
  const start = html.indexOf("document.querySelectorAll('#playerEditor [data-skill]')");
  const end = html.indexOf("document.querySelectorAll('#playerEditor [data-param]", start);
  assert.ok(start >= 0 && end > start);
  const handler = html.slice(start, end);
  assert.match(handler, /o\._skills=next;putRow\(r,o,2\);dirty=true;scheduleDraftSave\(\);renderPlayers\(\)/);
  assert.doesNotMatch(handler, /parameters|additional_skill_id|skillParameterIndex|setSkillParameterFlags/);
});

test("skill badges show 0 off and 1 on as UI states, not raw parameter values", () => {
  assert.match(html, /\?'1 · ON':'0 · OFF'/);
  assert.match(html, /1 · ON/);
  assert.match(html, /0 · OFF/);
  assert.doesNotMatch(html, /skillParameterIndex|validateSkillParameterSync|setSkillParameterFlags|applyBulkSkillFlagSync/);
});

test("bulk skill add/remove writes only _skills and preserves the rest of each player record", () => {
  const start = html.indexOf("function applyBulkSkills(mode)");
  const end = html.indexOf("function applyBulkPreset()", start);
  assert.ok(start >= 0 && end > start);
  const source = html.slice(start, end);
  assert.match(source, /o\._skills=next;putRow\(playerRows\[i\],o,2\)/);
  assert.doesNotMatch(source, /parameters|additional_skill_id|skillParameterIndex|setSkillParameterFlags/);
});

test("additional_skill_id remains read-only and bulk Super Sub removal edits _skills only", () => {
  assert.match(html, /Additional Skills \\/ Raw IDs \\(read-only\\)/);
  assert.match(html, /if\(\$\('bulkRemoveSuperSub'\)\.checked\)o\._skills=\(o\._skills\|\|\[\]\)\.filter\(x=>x!=='superSub'\)/);
});
