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

test("unknown existing position-slot values are protected from accidental normalization", () => {
  const p = player();
  p.parameters[4] = 9;
  const before = p.parameters[4];
  assert.throws(() => setPositionSlot(p, 4, 2), /Advanced 147 Parameters/);
  assert.equal(p.parameters[4], before);
  assert.match(html, /Existing \\u0024\\{esc\\(\\(o\\.parameters\\|\\|\\[\\]\\)\\[4\\]\\)\\} · Unmapped/);
  assert.match(html, /data-position-slot="4" \\$\\{!\\[0,1,2\\]\\.includes/);
});

test("position slot labels use the supplied discovered mapping", () => {
  for (const [slot, name] of [[1,"CF"],[2,"SS"],[3,"LW"],[4,"RW"],[5,"AMF"],[6,"CMF"],[7,"DMF"],[8,"LM"],[9,"RM"],[10,"CB"],[11,"LB"],[12,"RB"],[13,"GK"]]) {
    assert.ok(html.includes("Position Slot " + slot + " · " + name + " · parameters[" + slot + "]"));
  }
  assert.match(html, /1=CF · 2=SS · 3=LW · 4=RW · 5=AMF · 6=CMF · 7=DMF · 8=LM · 9=RM · 10=CB · 11=LB · 12=RB · 13=GK/);
  assert.match(html, /const positionNames=\['CF','SS','LW','RW','AMF','CMF','DMF','LM','RM','CB','LB','RB','GK'\]/);
  assert.match(html, /grid-template-rows:repeat\(7,minmax\(62px,auto\)\)/);
});
