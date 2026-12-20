import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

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

test("skill UI keeps external native parameter research separate from IML save editing", () => {
  assert.match(html, /Native Player Database Reference · 26 Ability Fields/);
  assert.match(html, /IML save ရဲ့ parameters\[0–146\] နဲ့ မတူတဲ့ data layer/);
  assert.match(html, /IML before\/after စမ်းသပ်ချက်များက Skill ID နှင့် 147 parameter slot များအကြား တစ်ခုချင်း mapping ကို အတည်မပြုနိုင်သေးပါ/);
  assert.match(html, /parameters နှင့် additional_skill_id ကို မထိထားပါ/);
  assert.doesNotMatch(html, /skillParameterIndex|setSkillParameterFlags|validateSkillParameterSync/);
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

test("skill edits only update _skills and preserve all raw parameter values", () => {
  assert.match(html, /o\._skills=next;putRow\(r,o,2\)/);
  assert.match(html, /parameters နှင့် additional_skill_id ကို မထိထားပါ/);
  assert.match(html, /SAVE ID/);
  assert.doesNotMatch(html, /skillParameterIndex|setSkillParameterFlags|validateSkillParameterSync/);
});
