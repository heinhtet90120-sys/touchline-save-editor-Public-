import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("skill selection edits the IML _skills string-ID list", () => {
  const match = html.match(/function mergeSkillIds\([^\n]+\}/);
  assert.ok(match, "mergeSkillIds helper must exist");
  const known = html.match(/const knownSkills=\[[^\n]+\];/);
  assert.ok(known, "known skill catalogue must exist");
  const sandbox = {};
  vm.runInNewContext(known[0] + "\nglobalThis.mergeSkillIds=(" + match[0] + ")", sandbox);
  const mergeSkillIds = sandbox.mergeSkillIds;
  const added = mergeSkillIds(["legacyUnknown", "doubleTouch"], ["crossOverTurn"], "add");
  assert.equal(JSON.stringify(added), JSON.stringify(["legacyUnknown", "doubleTouch", "crossOverTurn"]));
  const removed = mergeSkillIds(added, ["doubleTouch"], "remove");
  assert.equal(JSON.stringify(removed), JSON.stringify(["legacyUnknown", "crossOverTurn"]));
  assert.throws(() => mergeSkillIds([], ["notARealSkill"], "add"), /မသိသော Skill ID/);
});

test("skill checkbox writes the row, autosaves a draft, and refreshes the selection counts", () => {
  assert.ok(html.includes("document.querySelectorAll('#playerEditor [data-skill]')"));
  assert.ok(html.includes("o._skills=next;putRow(r,o,2);dirty=true;scheduleDraftSave();renderPlayers()"));
  assert.ok(/function renderPlayers\(\)[\s\S]*?renderPlayerEditor\(\);/.test(html));
  assert.ok(html.includes('data-skill="${esc(s)}"'));
});

test("numeric learned-skill IDs and parameter flags are not guessed from the fork mapping", () => {
  assert.match(html, /const skillParameterIndex=Object\.freeze\(\{\}\)/);
  assert.match(html, /additional_skill_id.*?read-only/);
  assert.match(html, /parameters\[0–146\].*?မထိပါ/);
});
