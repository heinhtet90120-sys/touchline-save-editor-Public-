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

test("skill checkbox writes the player row, autosaves, and refreshes selection counts", () => {
  assert.ok(html.includes("document.querySelectorAll('#playerEditor [data-skill]')"));
  assert.ok(html.includes("o._skills=next;putRow(r,o,2);dirty=true;scheduleDraftSave();renderPlayers()"));
  assert.ok(/function renderPlayers\(\)[\s\S]*?renderPlayerEditor\(\);/.test(html));
  assert.ok(html.includes('data-skill="${esc(s)}"'));
});

test("skill edits only write the IML _skills ID array; unverified native parameter maps stay out", () => {
  assert.match(html, /o\._skills=next;putRow\(playerRows\[i\],o,2\)/);
  assert.match(html, /parameters နှင့် additional_skill_id ကို မထိထားပါ/);
  assert.doesNotMatch(html, /skillParameterIndex|setSkillParameterFlags|validateSkillParameterSync/);
  assert.match(html, /additional_skill_id/);
  assert.match(html, /SAVE ID/);
});
