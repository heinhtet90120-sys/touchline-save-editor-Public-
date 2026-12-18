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
  assert.match(html, /data-param="\$\{j\}" value="\$\{esc\(v\)\}" min="0" max="255"/);
  assert.match(html, /beginHistoryMutation\(\);o\.parameters\[j\]=v/);
  assert.doesNotMatch(html, /position=raw&&j>=1&&j<=13/);
});
test("raw parameter and skill edits schedule local draft autosave", () => {
  const start = html.indexOf("document.querySelectorAll('#playerEditor [data-param],#playerEditor [data-rating-param]')");
  const end = html.indexOf("function naturalSlots", start);
  assert.ok(start >= 0 && end > start);
  const source = html.slice(start, end);
  assert.match(source, /setPositionSlot\(o,j,v\)/);
  assert.match(source, /putRow\(r,o,2\);dirty=true;scheduleDraftSave\(\);setStatus/);
});

test("rating controls retain the documented 0–99 validation boundary", () => {
  assert.match(html, /Number\.isInteger\(v\)&&v>=0&&v<=99/);
});

test("skill UI does not claim an unverified parameter-index mapping", () => {
  assert.match(html, /အရင်ယူဆထားသော Parameter Mapping များကို အခြား Save နှိုင်းယှဉ်ရာတွင် မကိုက်ညီမှုတွေ့ရသောကြောင့် Parameter များကို မထိပါ/);
  assert.match(html, /Game ထဲ Skill ပေါ်\/မပေါ်ကို Export ပြီး In-game စမ်းသပ်မှသာ အတည်ပြုနိုင်သည်/);
});
