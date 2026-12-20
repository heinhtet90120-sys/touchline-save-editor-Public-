import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("skill selection merges validated string IDs without dropping unknown existing IDs", () => {
  assert.match(html, /function mergeSkillIds\(current,requested,mode\)/);
  assert.match(html, /const base=\[\.\.\.new Set\(Array\.isArray\(current\)\?current:\[\]\)\]/);
  assert.match(html, /if\(!knownSkills\.includes\(id\)\)throw Error/);
  assert.match(html, /o\._skills=next/);
});

test("verified IML skill mappings target the observed 147-parameter native flag slots", () => {
  assert.match(html, /const skillParameterIndex=Object\.freeze\(/);
  for (const [skill, index] of [
    ["cutBehindTurn", 74], ["longRangeDrive", 77], ["firstTimeShot", 81],
    ["oneTouchPass", 82], ["outsideCurler", 85], ["trackBack", 93],
    ["penaltySpecialist", 99], ["doubleTouch", 107], ["throughPassing", 110],
    ["stepOnSkillControl", 102], ["attackingSurge", 133], ["magneticFeet", 130]
  ]) {
    assert.match(html, new RegExp(skill + ":" + index + "(?:[,}])"));
  }
  assert.match(html, /function setMappedSkillFlag\(player,skillId,enabled\)/);
  assert.match(html, /player\.parameters\[index\]=enabled\?1:0/);
});

test("skill checkbox updates _skills and its mapped native flag, while leaving additional_skill_id untouched", () => {
  const start = html.indexOf("document.querySelectorAll('#playerEditor [data-skill]')");
  const end = html.indexOf("document.querySelectorAll('#playerEditor [data-param]", start);
  assert.ok(start >= 0 && end > start);
  const handler = html.slice(start, end);
  assert.match(handler, /o\._skills=next;if\(mapped\)setMappedSkillFlag\(o,id,el\.checked\)/);
  assert.match(handler, /parameters\['\+skillParameterIndex\[id\]\+'\]/);
  assert.doesNotMatch(handler, /o\.additional_skill_id\s*=|delete o\.additional_skill_id/);
});

test("mapped-flag repair only enables currently selected mapped skills and never clears unrelated flags", () => {
  assert.match(html, /function mappedSkillFlagPlan\(player\)/);
  assert.match(html, /if\(current!==1\)updates\.push\(\{id,index,from:current,to:1\}\)/);
  assert.match(html, /for\(const item of plan\.updates\)o\.parameters\[item\.index\]=1/);
  assert.match(html, /id="syncMappedSkillFlags"/);
});

test("skill badges show 0 off and 1 on, plus the native parameter slot or pending status", () => {
  assert.match(html, /\?'1 · ON':'0 · OFF'/);
  assert.match(html, /function skillNativeBadge\(player,skillId\)/);
  assert.match(html, /PARAMETER MAP · pending/);
  assert.match(html, /P\['\+index\+']/);
});

test("bulk skill add/remove updates mapped flags in the same operation", () => {
  const start = html.indexOf("function applyBulkSkills(mode)");
  const end = html.indexOf("function applyBulkPreset()", start);
  assert.ok(start >= 0 && end > start);
  const source = html.slice(start, end);
  assert.match(source, /o\._skills=next;for\(const id of skills\)if\(skillParameterIndex\[id\]!==undefined\)setMappedSkillFlag\(o,id,mode==='add'\)/);
  assert.doesNotMatch(source, /o\.additional_skill_id\s*=|delete o\.additional_skill_id/);
});

test("bulk Super Sub removal also clears the verified parameter flag", () => {
  assert.match(html, /setMappedSkillFlag\(o,'superSub',false\)/);
});

test("ambiguous skills remain unmapped instead of guessing a native parameter slot", () => {
  assert.doesNotMatch(html, /crossOverTurn:\d+/);
  assert.doesNotMatch(html, /attackTrigger:\d+/);
  assert.doesNotMatch(html, /earlyCross:\d+|longBallExpert:\d+|mazingRun:\d+/);
});

test("unused additional-skills UI is removed while unrelated save data remains untouched", () => {
  assert.doesNotMatch(html, /Additional Skills \/ Raw IDs|additional_skill_id:/);
  assert.match(html, /Player Skills နှင့် verified native flags ကိုသာ ပြင်ဆင်သည်/);
  assert.doesNotMatch(html, /delete o\.additional_skill_id|o\.additional_skill_id\s*=/);
});
