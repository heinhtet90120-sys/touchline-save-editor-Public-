import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const html = await readFile(resolve(here, "../index.html"), "utf8");
const start = html.indexOf("function containsText");
const end = html.indexOf("function setStatus", start);
assert.notEqual(start, -1, "lossless JSON helpers must exist in index.html");
assert.notEqual(end, -1, "lossless JSON helper block must terminate before setStatus");
const helpers = html.slice(start, end);
const { parseLosslessJSON, stringifyLosslessJSON } =
  new Function(helpers + "; return { parseLosslessJSON, stringifyLosslessJSON };")();

test("preserves signed 64-bit integers exactly", () => {
  const value = parseLosslessJSON(
    '{"positive":9223372036854775807,"negative":-9223372036854775808}'
  );
  assert.equal(value.positive, 9223372036854775807n);
  assert.equal(value.negative, -9223372036854775808n);
});

test("does not convert marker-like user strings into BigInt", () => {
  const value = parseLosslessJSON(
    '{"a":"__TL_BIGINT__123__","b":"__TL_BIGINT_____456__"}'
  );
  assert.equal(value.a, "__TL_BIGINT__123__");
  assert.equal(value.b, "__TL_BIGINT_____456__");
});

test("round-trips nested BigInts alongside marker-like strings", () => {
  const original = {
    id: 12345678901234567890n,
    nested: [
      "__TL_BIGINT__123__",
      { key: "__TL_BIGINT___999__", id: -12345678901234567890n }
    ],
    safe: 9007199254740991
  };
  const actual = parseLosslessJSON(stringifyLosslessJSON(original));
  assert.equal(actual.id, original.id);
  assert.equal(actual.nested[0], original.nested[0]);
  assert.equal(actual.nested[1].key, original.nested[1].key);
  assert.equal(actual.nested[1].id, original.nested[1].id);
  assert.equal(actual.safe, original.safe);
});

test("preserves decimals and exponent-form numbers", () => {
  const value = parseLosslessJSON('{"a":1.25,"b":1e3,"c":-0.0001}');
  assert.equal(value.a, 1.25);
  assert.equal(value.b, 1000);
  assert.equal(value.c, -0.0001);
});


const skillStart = html.indexOf("const knownSkills=");
const skillEnd = html.indexOf("const esc=", skillStart);
assert.notEqual(skillStart, -1, "known skill catalog must exist");
assert.notEqual(skillEnd, -1, "skill helper block must end before esc");
const skillHelpers = html.slice(skillStart, skillEnd);
const { knownSkills, mergeSkillIds } = new Function(
  skillHelpers + "; return { knownSkills, mergeSkillIds };"
)();

test("skill helper preserves existing order and supports native arrays over 10 IDs", () => {
  const current = knownSkills.slice(0, 12);
  assert.deepEqual(
    mergeSkillIds(current, [current[0], "accelerationBurst"], "add"),
    [...current, "accelerationBurst"]
  );
});
test("skill catalog includes observed save IDs absent from the original picker", () => {
  assert.equal(knownSkills.length, 70);
  for (const id of ["GKHighPunt", "GKLongThrow", "GKLowPunt", "GKPknuckleShot", "GKSaver", "aerialForte", "attackTrigger", "attackingSurge", "blitzCurler", "crossOverTurn", "fortress", "gameChangingPass", "gkLowPunt", "knuckleShot", "longReachTackle", "lowScreamer", "magneticFeet", "noLookPass", "rabona", "scotchMove", "shadowHunt", "tapTrick", "visionaryPass", "willPower"]) {
    assert.ok(knownSkills.includes(id), id);
  }
});

test("skill helper removes skills without truncating preserved unknown IDs", () => {
  assert.deepEqual(
    mergeSkillIds(["legacySkill", "doubleTouch"], ["doubleTouch"], "remove"),
    ["legacySkill"]
  );
});


test("Position Recommender and formation recommendation code are absent",()=>{
 for(const token of ["recommendationFormations","recommendationRolePositions","positionRecommendationWeights","positionRecommendationScore","renderPositionRecommendations","renderPlayerPositionMap"])assert.ok(!html.includes(token),"stale position recommendation token: "+token);
});

test("all inline application scripts parse", () => {
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).filter(s => s.trim());
  assert.ok(scripts.length > 0);
  for (const source of scripts) assert.doesNotThrow(() => new Function(source));
});


test("skill editor separates native 10+5 game slots from COM Playing Styles",()=>{
 assert.match(html,/Native skill data has two separate layers/);
 assert.match(html,/MAX_INNATE_SKILLS=10,MAX_LEARNED_SKILLS=5/);
 assert.match(html,/Preserve existing unknown IDs and stored order; never truncate player skill data/);
 assert.match(html,/const COM_SKILL_IDS=new Set/);
 assert.doesNotMatch(html,/Additional Skills ကို unique ID 10 ခုအထိသာ ရွေးနိုင်သည်/);
});

test("OVR estimates are explicitly identified as non-official estimates",()=>{
 assert.match(html,/ဒီတွက်ချက်မှုသည် Game official formula မဟုတ်ပါ/);
 assert.match(html,/OVR Position Advisor/);
});


test("save import reports the exact failing stage and keeps a parsed save when a UI panel fails",()=>{
 const start=html.indexOf("async function doImport(file){");
 const end=html.indexOf("async function doExport()",start);
 const source=html.slice(start,end);
 assert.match(source,/let stage='ဖိုင်ဖတ်ခြင်း',committed=false/);
 assert.match(source,/stage='GZIP ဖြည်ခြင်း'/);
 assert.match(source,/stage='UTF-8 \/ JSON ဖတ်ခြင်း'/);
 assert.match(source,/stage='Save Integrity စစ်ခြင်း'/);
 assert.match(source,/committed=true/);
 assert.match(source,/const renderPanel=\(name,fn\)=>\{try\{fn\(\)\}catch\(e\)/);
 assert.match(source,/if\(!committed\)\{/);
 assert.match(source,/Save data ကို မပယ်ဖျက်ထားပါ/);
});
