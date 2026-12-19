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

test("skill UI does not claim an unverified parameter-index mapping", () => {
  assert.match(html, /ဒီ Player ရဲ့ native _skills array ကိုသာ ON \/ OFF ပြောင်းသည်[\s\S]*?parameters\[0–146\] ကိုလည်း မထိပါ/);
  assert.match(html, /Game ထဲ Skill ပေါ်\/မပေါ်ကို Export ပြီး In-game စမ်းသပ်မှသာ အတည်ပြုနိုင်သည်/);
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

test("raw editor remains byte-safe and separate from 0–99 named rating controls", () => {
  assert.match(html, /data-param="\$\{j\}" value="\$\{esc\(v\)\}" min="0" max="255" step="1"/);
  assert.match(html, /valid=raw\?Number\.isSafeInteger\(v\)&&v>=0&&v<=255:Number\.isInteger\(v\)&&v>=0&&v<=99/);
});

test("external native skill mappings remain research-only until IML proof exists", () => {
  assert.match(html, /const skillParameterIndex=Object\.freeze\(\{\}\)/);
  assert.match(html, /No parameter index is currently safe to write/);
  assert.match(html, /o\._skills=next/);
  assert.match(html, /Skill checkbox ပြောင်းရာမှာ parameters\[0–146\] နဲ့ additional_skill_id ကို မထိပါ/);
});
