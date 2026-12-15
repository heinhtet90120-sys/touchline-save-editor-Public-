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
  assert.equal(knownSkills.length, 73);
  for (const id of ["GKHighPunt", "GKLongThrow", "GKLowPunt", "GKPknuckleShot", "GKSaver", "aerialForte", "attackTrigger", "attackingSurge", "blitzCurler", "fortress", "gkLowPunt", "knuckleShot", "longReachTackle", "lowScreamer", "magneticFeet", "mazingRun", "noLookPass", "rabona", "scotchMove", "shadowHunt", "tapTrick", "trickster", "visionaryPass"]) {
    assert.ok(knownSkills.includes(id), id);
  }
});

test("skill helper removes skills without truncating preserved unknown IDs", () => {
  assert.deepEqual(
    mergeSkillIds(["legacySkill", "doubleTouch"], ["doubleTouch"], "remove"),
    ["legacySkill"]
  );
});


const formationStart = html.indexOf("const recommendationFormations=");
const formationEnd = html.indexOf(";\nconst recommendationRolePositions=", formationStart) + 1;
assert.notEqual(formationStart, -1, "formation recommendation layouts must exist");
assert.ok(formationEnd > formationStart, "formation layout declaration must be complete");
const formations = new Function(html.slice(formationStart, formationEnd) + "; return recommendationFormations;")();
const roleStart = html.indexOf("const recommendationRolePositions=");
const roleEnd = html.indexOf(";\nfunction renderPlayerPositionMap", roleStart) + 1;
assert.notEqual(roleStart, -1, "formation role map must exist");
const roleMap = new Function(html.slice(roleStart, roleEnd) + "; return recommendationRolePositions;")();

test("each supported formation has exactly 11 recommendation slots", () => {
  assert.deepEqual(Object.keys(formations).sort(), ["3-5-2", "4-2-3-1", "4-3-3", "4-4-2"]);
  for (const slots of Object.values(formations)) assert.equal(slots.length, 11);
});
test("formation role aliases map to the supported rating models", () => {
  assert.equal(roleMap.LCB, "CB");
  assert.equal(roleMap["DM-L"], "DM");
  assert.equal(roleMap["CF-R"], "CF");
  assert.equal(roleMap.LWB, "LB");
  assert.equal(roleMap.RWB, "RB");
});

test("all inline application scripts parse", () => {
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).filter(s => s.trim());
  assert.ok(scripts.length > 0);
  for (const source of scripts) assert.doesNotThrow(() => new Function(source));
});


test("skill documentation separates the 73football 10-slot UI from native save arrays",()=>{
 assert.match(html,/native _skills array ကို 10 ခုမကန့်သတ်ပါ/);
 assert.doesNotMatch(html,/Additional Skills ကို unique ID 10 ခုအထိသာ ရွေးနိုင်သည်/);
});

test("screenshot-derived rating labels remain explicitly provisional",()=>{
 assert.match(html,/provisional labels များသာ ဖြစ်သည်/);
});
