import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("147-parameter editor preserves expanded details after a player editor rerender", () => {
  assert.match(html, /const openDetailStates=\[\.\.\.document\.querySelectorAll\('#playerEditor details'\)\]\.map\(d=>d\.open\)/);
  assert.match(html, /document\.querySelectorAll\('#playerEditor details'\)\.forEach\(\(d,j\)=>\{if\(openDetailStates\[j\]!==undefined\)d\.open=openDetailStates\[j\];\}\)/);
});

test("raw parameter editor does not impose an unverified 0–255 editing cap", () => {
  assert.match(html, /Number\.isSafeInteger\(v\)/);
  assert.doesNotMatch(html, /data-param="\$\{j\}" value="\$\{esc\(v\)\}" min="0" max="255"/);
  assert.match(html, /Parameter \[\$\{j\}\].*Height \(cm\).*sample-confirmed/);
});

test("raw parameter and skill edits schedule local draft autosave", () => {
  const start = html.indexOf("document.querySelectorAll('#playerEditor [data-param],#playerEditor [data-rating-param]')");
  const end = html.indexOf("function naturalSlots", start);
  assert.ok(start >= 0 && end > start);
  const source = html.slice(start, end);
  assert.match(source, /o\.parameters\[j\]=v;putRow\(r,o,2\);dirty=true;scheduleDraftSave\(\)/);
  assert.match(source, /putRow\(r,o,2\);dirty=true;scheduleDraftSave\(\);renderPlayers\(\)/);
});

test("rating controls retain the documented 0–99 validation boundary", () => {
  assert.match(html, /Number\.isInteger\(v\)&&v>=0&&v<=99/);
});
