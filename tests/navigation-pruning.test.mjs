import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const nav = html.match(/<nav class="tabs">([\\s\\S]*?)<\\/nav>/)?.[1] ?? "";

test("redundant read-only analysis tabs stay out of the main navigation", () => {
  assert.doesNotMatch(nav, /data-tab="dashboard"|data-tab="recommender"/);
  assert.match(html, /<section id="dashboard" class="tabpage hide"/);
  assert.match(html, /<section id="recommender" class="tabpage hide"/);
});

test("core editing and validation tabs remain available", () => {
  for (const tab of ["contracts", "manager", "players", "bulk", "natural", "studio", "coaches", "gameplanBench", "export"]) {
    assert.ok(nav.includes(`data-tab="${tab}"`), `missing main tab: ${tab}`);
  }
});
