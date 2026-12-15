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

test("skill helper adds unique known IDs and enforces the 10-skill cap", () => {
  const current = ["doubleTouch", "oneTouchPass"];
  assert.deepEqual(
    mergeSkillIds(current, ["doubleTouch", "throughPassing"], "add"),
    ["doubleTouch", "oneTouchPass", "throughPassing"]
  );
  assert.throws(
    () => mergeSkillIds(knownSkills.slice(0, 10), ["superSub"], "add"),
    /10/
  );
});

test("skill helper removes skills without truncating preserved unknown IDs", () => {
  assert.deepEqual(
    mergeSkillIds(["legacySkill", "doubleTouch"], ["doubleTouch"], "remove"),
    ["legacySkill"]
  );
});
