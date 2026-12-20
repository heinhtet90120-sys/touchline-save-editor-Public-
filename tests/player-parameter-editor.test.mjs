import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("147-parameter editor preserves expanded details after a player editor rerender", () => {
  assert.match(html, /const openDetailStates=\[\.\.\.document\.querySelectorAll\('#playerEditor details'\)\]\.map\(d=>d\.open\)/);
  assert.match(html, /document\.querySelectorAll\('#playerEditor details'\)\.forEach\(\(d,j\)=>\{if\(openDetailStates\[j\]!==undefined\)d\.open=openDetailStates\[j\];\}\)/);
});

test("raw parameter editor accepts observed byte values in every index, including position slots", () => {
  assert.match(html, /valid=raw\?Number\.isSafeInteger\(v\)&&v>=0&&v<=255:Number\.isInteger\(v\)&&v>=0&&v<=99/);
  assert.match(html, /data-param="\$\{j\}" value="\$\{esc\(v\)\}" min="0" max="255" step="1"/);
  assert.match(html, /beginHistoryMutation\(\);o\.parameters\[j\]=v/);
  assert.doesNotMatch(html, /position=raw&&j>=1&&j<=13/);
});
test("raw parameter and skill edits schedule local draft autosave", () => {
  const start = html.indexOf("document.querySelectorAll('#playerEditor [data-param],#playerEditor [data-rating-param]')");
  const end = html.indexOf("function naturalSlots", start);
  assert.ok(start >= 0 && end > start);
  const source = html.slice(start, end);
  assert.match(source, /o\.parameters\[j\]=v/);
  assert.match(source, /putRow\(r,o,2\);dirty=true;scheduleDraftSave\(\);setStatus/);
});

test("rating controls retain the documented 0–99 validation boundary", () => {
  assert.match(html, /Number\.isInteger\(v\)&&v>=0&&v<=99/);
});

test("skill UI retains candidate parameter mappings with binary-only protection", () => {
  assert.match(html, /unmodified 23-player and 30-player Backup/);
  assert.match(html, /skillParameterIndex\[id\]/);
  assert.match(html, /parameters\[0–146\]/);
  assert.match(html, /Game ထဲမှာ အကျိုးသက်ရောက်မှုကို စမ်းသပ်ရန် လိုသေးသည်/);
});

test("named attribute controls use 21 unique, non-position parameter slots", () => {
  const indices = [...html.matchAll(/data-rating-param="(\d+)"/g)].map(match => Number(match[1]));
  assert.equal(indices.length, 21);
  assert.equal(new Set(indices).size, indices.length);
  assert.deepEqual([...indices].sort((a, b) => a - b), [
    14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28,
    34, 35, 36, 37, 38, 39, 40
  ]);
  assert.ok(indices.every(index => index >= 14 && index <= 40));
  assert.match(html, /data-rating-param="14" value="\$\{esc\(\(o\.parameters\|\|\[\]\)\[14\]\)\}" min="0" max="99" step="1"/);
});

test("goalkeeper rating editor maps five GK fields to save parameter slots and native reference bits", () => {
  for (const [name, index, bit] of [
    ["GK Awareness", 16, 472],
    ["GK Catching", 29, 416],
    ["GK Parrying", 30, 466],
    ["GK Reflexes", 31, 460],
    ["GK Reach", 32, 422]
  ]) {
    assert.match(html, new RegExp("\\[\\s*'"+name+"',\\s*"+index+",\\s*"+bit+"\\s*\\]"));
  }
  assert.ok(html.includes("w?.pos==='GK'||Number((o.parameters||[])[13])>0"));
  assert.ok(html.includes(`data-rating-param="'+index+'"`));
});

test("raw editor remains byte-safe and separate from 0–99 named rating controls", () => {
  assert.match(html, /data-param="\$\{j\}" value="\$\{esc\(v\)\}" min="0" max="255" step="1"/);
  assert.match(html, /valid=raw\?Number\.isSafeInteger\(v\)&&v>=0&&v<=255:Number\.isInteger\(v\)&&v>=0&&v<=99/);
});

test("verified IML skill mappings sync native flags while ambiguous IDs remain ID-only", () => {
  assert.match(html, /crossOverTurn:108/);
  assert.match(html, /doubleTouch:107/);
  assert.match(html, /const skillParameterIndex=Object\.freeze\(\{/);
  assert.match(html, /function setSkillParameterFlags/);
  assert.match(html, /SAVE ID/);
  assert.match(html, /o\._skills=next/);
});

test("candidate skill sync never overwrites multi-valued IML parameter slots", () => {
  const start = html.indexOf("function setSkillParameterFlags(o,ids,enabled)");
  const end = html.indexOf("// The reference app's 10-slot picker", start);
  assert.ok(start >= 0 && end > start);
  const sync = html.slice(start, end);
  assert.match(sync, /if\(current!==0&&current!==1\)continue;/);
  assert.ok(sync.indexOf("if(current!==0&&current!==1)continue;") < sync.indexOf("o.parameters[index]=enabled?1:0"));
});

test("OVR advisor uses goalkeeper-specific attributes and does not fabricate CA/PA", () => {
  const start = html.indexOf("function wireAbilityAdvisor(playerIndex)");
  const end = html.indexOf("\nfunction renderPlayerEditor", start);
  assert.ok(start >= 0 && end > start);
  const advisor = html.slice(start, end);
  assert.ok(advisor.includes("GK:[[16,1],[29,1],[30,1],[31,1],[32,1]]"));
  assert.ok(advisor.includes("pendingAbilityRecommendation={ovr,chosen}"));
  assert.ok(advisor.includes("o._overall=ovr"));
  assert.ok(!advisor.includes("o._iml_ca.ca="));
  assert.ok(!advisor.includes("o._iml_ca.pa="));
  assert.ok(advisor.includes("weights.map(([idx,weight])=>({value:p[idx],weight}))"));
  assert.ok(html.includes("Apply OVR only"));
  assert.ok(html.includes("မူရင်း CA / PA နှင့် 147 parameters အားလုံးကို ထိန်းသိမ်းသည်"));
});

test("binary-only skill flag guard preserves a non-binary IML parameter value", () => {
  const start = html.indexOf("const skillParameterIndex=Object.freeze({");
  const end = html.indexOf("// The reference app's 10-slot picker", start);
  assert.ok(start >= 0 && end > start);
  const context = {};
  vm.runInNewContext(html.slice(start, end) + ";globalThis.api={setSkillParameterFlags};", context);
  const player = { parameters: Array(147).fill(0) };
  player.parameters[108] = 42;
  const count = context.api.setSkillParameterFlags(player, ["crossOverTurn", "doubleTouch"], true);
  assert.equal(count, 1);
  assert.equal(player.parameters[108], 42);
  assert.equal(player.parameters[107], 1);
});

test("estimated OVR uses nearest-integer rounding without an extra upward bias", () => {
  const start = html.indexOf("function wireAbilityAdvisor(playerIndex)");
  const end = html.indexOf("\nfunction renderPlayerEditor", start);
  const advisor = html.slice(start, end);
  assert.ok(advisor.includes("Math.round(weightedMean*.72+eliteMean*.28)"));
  assert.ok(!advisor.includes("eliteMean*.28+.5"));
});

test("schema-6 players may omit the optional _skills field when no skills are stored", () => {
  const start = html.indexOf("function validateStructure()");
  const end = html.indexOf("function showValidation", start);
  assert.ok(start >= 0 && end > start);
  const validator = html.slice(start, end);
  assert.ok(validator.includes("if(o._skills!==undefined&&!Array.isArray(o._skills))"));
  assert.ok(validator.includes("if(!Array.isArray(o.parameters))"));
  assert.ok(html.includes("Array.isArray(current)?current:[]"));
});
