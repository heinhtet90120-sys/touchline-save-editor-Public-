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

test("skill checkbox writes only the IML _skills field, autosaves, and refreshes selection counts", () => {
  const start = html.indexOf("document.querySelectorAll('#playerEditor [data-skill]')");
  const end = html.indexOf("document.querySelectorAll('#playerEditor [data-param]", start);
  assert.ok(start >= 0 && end > start);
  const handler = html.slice(start, end);
  assert.match(handler, /o\._skills=next;putRow\(r,o,2\);dirty=true;scheduleDraftSave\(\);renderPlayers\(\)/);
  assert.doesNotMatch(handler, /o\.parameters\s*=|o\.additional_skill_id\s*=|setSkillParameterFlags/);
});

test("skill badges show 0 off and 1 on as UI states", () => {
  assert.match(html, /\?'1 · ON':'0 · OFF'/);
  assert.ok(html.includes("1 · ON"));
  assert.ok(html.includes("0 · OFF"));
  assert.doesNotMatch(html, /const skillParameterIndex|function setSkillParameterFlags|function validateSkillParameterSync/);
});

test("bulk skill add/remove writes only _skills and preserves other player fields", () => {
  const start = html.indexOf("function applyBulkSkills(mode)");
  const end = html.indexOf("function applyBulkPreset()", start);
  assert.ok(start >= 0 && end > start);
  const source = html.slice(start, end);
  assert.match(source, /o\._skills=next;putRow\(playerRows\[i\],o,2\)/);
  assert.doesNotMatch(source, /o\.parameters\s*=|o\.additional_skill_id\s*=|setSkillParameterFlags/);
});

test("unused additional-skills UI is removed while unrelated save data remains untouched", () => {
  assert.doesNotMatch(html, /Additional Skills \/ Raw IDs|additional_skill_id:/);
  assert.match(html, /Player Skills သာ ပြင်ဆင်နိုင်သည်/);
  assert.match(html, /if\(\$\('bulkRemoveSuperSub'\)\.checked\)o\._skills=\(o\._skills\|\|\[\]\)\.filter\(x=>x!=='superSub'\);putRow/);
  assert.doesNotMatch(html, /o\.additional_skill_id\s*=|delete o\.additional_skill_id/);
});
