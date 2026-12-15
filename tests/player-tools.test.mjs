import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const html = await readFile(resolve(here, "../index.html"), "utf8");
const scripts = [...html.matchAll(/<script>([\\s\\S]*?)<\\/script>/g)].map((m) => m[1]);
const appScript = scripts.find((s) => s.includes("'use strict'"));
assert.ok(appScript, "main app script must exist");

test("main app JavaScript parses", () => {
  assert.doesNotThrow(() => new Function(appScript));
});

test("Player Tools UI exposes comparison, favorites and filters", () => {
  for (const id of [
    'id="tools"', 'id="toolsSearch"', 'id="toolsMinOverall"',
    'id="toolsMaxOverall"', 'id="toolsFilter"', 'id="compareBtn"',
    'id="comparisonResult"'
  ]) assert.ok(html.includes(id), "missing UI element " + id);
  for (const fn of [
    "function renderPlayerTools()", "function renderComparison()",
    "function toggleFavorite()", "function recordRecent()"
  ]) assert.ok(appScript.includes(fn), "missing function " + fn);
});

test("comparison and favorites are local/read-only tools", () => {
  assert.match(appScript, /localStorage\\.getItem\\(playerToolKey\\(\\)\\)/);
  assert.match(appScript, /localStorage\\.setItem\\(playerToolKey\\(\\),JSON\\.stringify\\(data\\)\\)/);
  assert.match(appScript, /function renderComparison\\(\\)/);
  assert.match(html, /Favorites \\/ Recent ကို Browser ထဲတွင်သာ သိမ်းသည်/);
});
