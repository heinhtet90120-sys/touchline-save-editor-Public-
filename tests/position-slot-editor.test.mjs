import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("player editor exposes all 13 position proficiency slots with native 0/1/2 states", () => {
  assert.match(html, /Position Slot Editor · parameters\[1–13\]/);
  assert.match(html, /data-position-slot="1"/);
  assert.match(html, /data-position-slot="13"/);
  assert.match(html, /0 · Locked/);
  assert.match(html, /1 · Available/);
  assert.match(html, /2 · Natural/);
});

test("position edits validate enum values and synchronize career-plan slots", () => {
  assert.match(html, /function validatePositionSlotEdit\(o,j,v\)/);
  assert.match(html, /function setPositionSlot\(o,j,v\)/);
  assert.match(html, /setPositionSlot\(o,j,v\);putRow\(r,o,2\);dirty=true;scheduleDraftSave\(\)/);
  assert.match(html, /o\._careerplan_base_parameters\[j\]=v/);
  assert.match(html, /j<1\|\|j>13/);
});

test("position slot labels do not invent an unverified position-name mapping", () => {
  assert.match(html, /Position အမည် ↔ Slot နံပါတ် Mapping ကို မအတည်ပြုရသေး/);
});
