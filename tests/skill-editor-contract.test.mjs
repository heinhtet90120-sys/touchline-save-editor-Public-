import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

const skillStart = html.indexOf("const knownSkills=");
const skillEnd = html.indexOf("const esc=", skillStart);
const nativeHelpers = new Function(
  "const esc = value => String(value);" +
  html.slice(skillStart, skillEnd) +
  "; return {knownSkills,COM_SKILL_IDS,skillNativeMap,addNativeSkill,removeNativeSkill,applySelectedSkillsToNative,nativeSkillState,nativeSkillCounts,cloneSkillDraft,readNativeSkillSlots,readNativeSkillSlotArray};"
)();

test("skill selection merges validated string IDs without dropping unknown existing IDs", () => {
  assert.match(html, /function mergeSkillIds\(current,requested,mode\)/);
  assert.match(html, /const base=\[\.\.\.new Set\(Array\.isArray\(current\)\?current:\[\]\)\]/);
  assert.match(html, /if\(!knownSkills\.includes\(id\)\)throw Error/);
  assert.match(html, /draft\._skills=next/);
});

test("native IML cross-reference uses native IDs and corrected 147-parameter indexes", () => {
  assert.match(html, /const nativeSkillParameterById=Object\.freeze\(/);
  assert.match(html, /const skillNativeMap=Object\.freeze\(/);
  for (const [skill, nativeId, index] of [
    ["cutBehindTurn", 6, 74], ["doubleTouch", 1, 107], ["firstTimeShot", 29, 81],
    ["longRangeDrive", 17, 77], ["oneTouchPass", 32, 82], ["outsideCurler", 37, 85],
    ["penaltySpecialist", 49, 99], ["throughPassing", 33, 110], ["trackBack", 57, 93],
    ["crossOverTurn", 5, 108], ["stepOnSkillControl", 10, 102],
    ["attackTrigger", 31, 131], ["gameChangingPass", 40, 117], ["gkSpiritRoar", 54, 129]
  ]) {
    assert.match(html, new RegExp(skill + ":\\{id:" + nativeId + ",param:" + index + "\\}"));
  }
  assert.match(html, /willPower:\{id:null,param:128\}/);
});


test("native Player Skills catalogue covers every efootxi selectable ID except Dummy-only Snap Strike", () => {
  const ids = new Set(Object.values(nativeHelpers.skillNativeMap).map(entry => entry.id).filter(Number.isInteger));
  assert.equal(ids.size, 64);
  assert.ok(!ids.has(9), "Snap Strike ID 9 remains intentionally unselectable");
  assert.equal(nativeHelpers.skillNativeMap.willPower.id, null, "Will Power is innate-only");
  for (const id of ["GKPknuckleShot", "GKSaver"]) assert.equal(nativeHelpers.skillNativeMap[id], undefined);
});

test("native placement enforces ten innate parameter flags and five learned slots", () => {
  assert.match(html, /MAX_INNATE_SKILLS=10,MAX_LEARNED_SKILLS=5,EMPTY_NATIVE_SKILL_ID=74/);
  assert.match(html, /function readNativeSkillSlots\(player\)/);
  assert.match(html, /function nativeInnateIndexSet\(player\)/);
  assert.match(html, /if\(occupied\.size<MAX_INNATE_SKILLS\)/);
  assert.match(html, /slots\.length<MAX_LEARNED_SKILLS/);
  assert.match(html, /Native Skill limit ပြည့်နေသည် \(Innate ၁၀ \+ Learned ၅\)/);
});

test("learned skills are written as native IDs and update the game flag", () => {
  assert.match(html, /player\.additional_skill_id=next/);
  assert.match(html, /player\.is_skill_added='YES'/);
  assert.match(html, /player\.is_skill_added=next\.length\?'YES':'NO'/);
  assert.match(html, /function removeNativeSkill\(player,skillId,nextSkills\)/);
});

test("Player Skills apply action syncs selected IDs without truncating over-capacity lists", () => {
  assert.match(html, /function applySelectedSkillsToNative\(player\)/);
  assert.match(html, /id="applySelectedNativeSkills"/);
  assert.match(html, /function applyNativeSkillSelection\(player\)/);
  assert.match(html, /Apply selected to Game/);
});

test("COM Playing Styles are kept separate from Player Skills", () => {
  assert.match(html, /const COM_SKILL_IDS=new Set\(\['earlyCross','incisiveRun','longBallExpert','mazingRun','trickster'\]\)/);
  assert.match(html, /o\._skills\|\|\[\]\)\.filter\(x=>!COM_SKILL_IDS\.has\(x\)\)/);
  const catalog = html.match(/const knownSkills=(\[[^\]]+\]);/)[1];
  assert.doesNotMatch(catalog, /earlyCross|incisiveRun|longBallExpert|mazingRun|trickster/);
});

test("unresolved skill names remain preserved but are not offered as native edits", () => {
  assert.match(html, /GKPknuckleShot/);
  assert.match(html, /GKSaver/);
  assert.match(html, /skillNativeMap\[s\]\?'':'disabled'/);
  assert.match(html, /NATIVE MAP · pending/);
});

test("skill badges show requested 0/1 state and actual native layer", () => {
  assert.match(html, /\?'1 · ON':'0 · OFF'/);
  assert.match(html, /function skillNativeBadge\(player,skillId\)/);
  assert.match(html, /LEARNED · slot/);
  assert.match(html, /INNATE · P\[/);
  assert.match(html, /RAW .* · repair/);
  assert.match(html, /function nativeSkillSummary\(player\)/);
  assert.match(html, /\$\{nativeSkillSummary\(o\)\}/);
  assert.match(html, /\$\{skillNativeBadge\(o,s\)\}/);
  assert.match(html, /1 · ON/);
  assert.match(html, /0 · OFF/);
});

test("single skill checkbox writes both the string catalogue and native layer", () => {
  const start = html.indexOf("document.querySelectorAll('#playerEditor [data-skill]')");
  const end = html.indexOf("document.querySelectorAll('#playerEditor [data-param]", start);
  assert.ok(start >= 0 && end > start);
  const handler = html.slice(start, end);
  assert.match(handler, /if\(el\.checked\)addNativeSkill\(draft,id\);else removeNativeSkill\(draft,id,next\)/);
  assert.match(handler, /commitSkillDraft\(o,draft\)/);
  assert.match(handler, /draft\._skills=next/);
});

test("bulk skill add/remove uses the same native placement and removal helpers", () => {
  const start = html.indexOf("function applyBulkSkills(mode)");
  const end = html.indexOf("function applyBulkPreset()", start);
  assert.ok(start >= 0 && end > start);
  const source = html.slice(start, end);
  assert.match(source, /if\(mode==='add'\)addNativeSkill\(draft,id\);else removeNativeSkill\(draft,id,next\)/);
  assert.match(source, /commitSkillDraft\(playerMeta\[i\],draft\)/);
});

test("bulk Super Sub removal also clears its native parameter flag or learned slot", () => {
  assert.match(html, /removeNativeSkill\(o,'superSub',next\)/);
});

test("unknown IDs and COM styles are preserved, and no separate Additional Skills editor is exposed", () => {
  assert.match(html, /Preserve existing unknown IDs and stored order; never truncate player skill data/);
  assert.doesNotMatch(html, /Additional Skills \/ Raw IDs/);
  assert.doesNotMatch(html, /delete o\.additional_skill_id/);
});

test("native placement fills 10 innate flags, then five learned slots", () => {
  const player = { parameters: Array(147).fill(0), _skills: [], additional_skill_id: [] };
  const base = [
    ["cutBehindTurn",74],["doubleTouch",107],["firstTimeShot",81],["longRangeDrive",77],
    ["oneTouchPass",82],["outsideCurler",85],["penaltySpecialist",99],["throughPassing",110],
    ["trackBack",93]
  ];
  for (const [id,index] of base) { player.parameters[index]=1; player._skills.push(id); }

  nativeHelpers.addNativeSkill(player,"momentumDribbling");
  player._skills.push("momentumDribbling");
  assert.equal(player.parameters[116],1);
  assert.equal(player.additional_skill_id.length,0);

  nativeHelpers.addNativeSkill(player,"stepOnSkillControl");
  player._skills.push("stepOnSkillControl");
  assert.deepEqual(player.additional_skill_id,[10]);
  assert.equal(player.parameters[102],0);
  assert.equal(player.is_skill_added,"YES");

  for (const id of ["scissorsFeint","marseilleTurn","risingShots","phenomenalFinishing"]) {
    nativeHelpers.addNativeSkill(player,id);
    player._skills.push(id);
  }
  assert.equal(player.additional_skill_id.length,5);
  assert.throws(() => nativeHelpers.addNativeSkill(player,"chipShotControl"), /Native Skill limit/);
  assert.equal(player.parameters[101],0);
});

test("learned-slot removal preserves remaining slots and resets is_skill_added when empty", () => {
  const player = { parameters: Array(147).fill(0), _skills: [], additional_skill_id: [10,1] , is_skill_added:"YES" };
  const next = [];
  nativeHelpers.removeNativeSkill(player,"stepOnSkillControl",next);
  assert.deepEqual(player.additional_skill_id,[74,1]);
  assert.equal(player.is_skill_added,"YES");
  nativeHelpers.removeNativeSkill(player,"scissorsFeint",next);
  assert.deepEqual(player.additional_skill_id,[74,1]);
  nativeHelpers.removeNativeSkill(player,"doubleTouch",next);
  assert.deepEqual(player.additional_skill_id,[74,74]);
  assert.equal(player.is_skill_added,"NO");
});

test("selected-skill apply refuses a 16th native skill without partially mutating the source player", () => {
  const selected = [
    "cutBehindTurn","doubleTouch","firstTimeShot","longRangeDrive","oneTouchPass",
    "outsideCurler","penaltySpecialist","throughPassing","trackBack","momentumDribbling",
    "stepOnSkillControl","scissorsFeint","marseilleTurn","risingShots","phenomenalFinishing",
    "longRangeShooting","dippingShot","bulletHeader","chipShotControl","acrobaticFinishing",
    "sombrero","hellTrick","crossOverTurn","pinpointCrossing","weightedPass","phenomenalPassing",
    "longBallExpert","lowLoftedPass","edgedCrossing","earlyCross","attackingSurge","captaincy",
    "magneticFeet","mazingRun","tapTrick","shadowHunt","visionaryPass","attackTrigger"
  ];
  assert.equal(selected.filter(id=>nativeHelpers.skillNativeMap[id]).length,35);
  assert.equal(selected.filter(id=>nativeHelpers.COM_SKILL_IDS.has(id)).length,3);
  const player = { parameters: Array(147).fill(0), _skills: selected, additional_skill_id: [] };
  const oldFlags = [1,6,13,6,11,14,7,2,19];
  const indexes = [74,107,81,77,82,85,99,110,93];
  indexes.forEach((index,i)=>{player.parameters[index]=oldFlags[i];});
  const originalParameters = player.parameters.slice();
  const draft = nativeHelpers.cloneSkillDraft(player);
  assert.throws(() => nativeHelpers.applySelectedSkillsToNative(draft), /Native Skill limit/);
  assert.deepEqual(player.parameters,originalParameters);
  assert.deepEqual(player.additional_skill_id,[]);
});


test("learned native slot positions preserve empty-slot sentinels when adding and removing skills", () => {
  const player = { parameters: Array(147).fill(0), _skills: ["gkSpiritRoar"], additional_skill_id: [10,74,74,74,74], is_skill_added: "YES" };
  for (const index of [70,107,71,72,73,108,74,75,135,136]) player.parameters[index]=1;
  assert.deepEqual(nativeHelpers.readNativeSkillSlotArray(player),[10,74,74,74,74]);
  const result=nativeHelpers.addNativeSkill(player,"gkSpiritRoar");
  assert.deepEqual(result,{layer:"learned",added:true});
  assert.deepEqual(player.additional_skill_id,[10,54,74,74,74]);
  assert.equal(nativeHelpers.nativeSkillState(player,"gkSpiritRoar").slot,2);
  nativeHelpers.removeNativeSkill(player,"gkSpiritRoar",[]);
  assert.deepEqual(player.additional_skill_id,[10,74,74,74,74]);
  assert.equal(player.is_skill_added,"YES");
});
test("COM Playing Styles are not treated as native Player Skills", () => {
  for (const id of ["earlyCross","incisiveRun","longBallExpert","mazingRun","trickster"]) {
    assert.ok(nativeHelpers.COM_SKILL_IDS.has(id));
    assert.ok(!nativeHelpers.knownSkills.includes(id));
    assert.ok(!nativeHelpers.skillNativeMap[id]);
  }
  assert.equal(nativeHelpers.skillNativeMap.crossOverTurn.id,5);
  assert.equal(nativeHelpers.skillNativeMap.attackTrigger.param,131);
  assert.equal(nativeHelpers.skillNativeMap.gkSpiritRoar.id,54);
  assert.equal(nativeHelpers.skillNativeMap.gkSpiritRoar.param,129);
  assert.equal(nativeHelpers.skillNativeMap.willPower.id,null);
});
