import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const html = await readFile(resolve(here, "../index.html"), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const appScript = scripts.find((s) => s.includes("'use strict'"));
assert.ok(appScript, "main app script must exist");

test("main app JavaScript parses", () => {
  assert.doesNotThrow(() => new Function(appScript));
});

test("Player Finder retains search, Overall filters and recent filter", () => {
  for (const id of [
    'id="tools"', 'id="toolsSearch"', 'id="toolsMinOverall"',
    'id="toolsMaxOverall"', 'id="toolsFilter"', 'id="toolsPlayerList"'
  ]) assert.ok(html.includes(id), "missing UI element " + id);
  for (const fn of [
    "function renderPlayerTools()", "function recordRecent(i)"
  ]) assert.ok(appScript.includes(fn), "missing function " + fn);
});

test("Player comparison and favorites are fully removed", () => {
  for (const token of [
    'compareBtn', 'comparisonResult', 'renderComparison',
    'toggleFavorite', 'isFavorite', 'data-tool-fav', 'Favorites only'
  ]) assert.ok(!html.includes(token), "unexpected removed feature token " + token);
  assert.match(appScript, /localStorage\.getItem\(playerToolKey\(\)\)/);
  assert.match(appScript, /function recordRecent\(i\)/);
});
