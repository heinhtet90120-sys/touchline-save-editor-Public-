import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
const here=dirname(fileURLToPath(import.meta.url));
const html=await readFile(resolve(here,"../index.html"),"utf8");
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const appScript=scripts.find(s=>s.includes("'use strict'"));
assert.ok(appScript,"main app script must exist");
test("main app JavaScript parses",()=>assert.doesNotThrow(()=>new Function(appScript)));
test("Contract center remains available",()=>{
 for(const id of ["id=\"contracts\"","id=\"contractList\"","id=\"contractBulkApply\""])assert.ok(html.includes(id),"missing "+id);
 for(const fn of ["function renderContracts()","function applyContractEdit(","function applyBulkContractEdits()"])assert.ok(appScript.includes(fn),"missing "+fn);
});
test("wage and contract edits use existing verified contract fields",()=>{
 assert.match(appScript,/o\._iml_contract\.wage=w/);
 assert.match(appScript,/o\._iml_contract\.until=u/);
});
test("AI Transfer Hub remains removed and Position Recommender is hidden from navigation",()=>{
 for(const token of ['AI Transfer Hub','id="transfer"','id="recommend"','id="recommendPosition"'])assert.ok(!html.includes(token),"unexpected removed feature token: "+token);
 assert.ok(!html.match(/<nav class="tabs">([\\s\\S]*?)<\\/nav>/)?.[1]?.includes('data-tab="recommender"'));
 for(const token of ['id="recommender"','id="positionRecommendPlayer"','id="positionRecommendPitch"'])assert.ok(html.includes(token),"missing hidden recommender section: "+token);
 assert.match(html,/id="recommender" class="tabpage hide"/);
 assert.ok(appScript.includes("function renderPositionRecommender()"));
});


test("Additional Positions editor is removed while raw player field remains read-only",()=>{
 for(const token of ['Additional Positions','id="positions"','id="mappingInput"','id="loadMapping"','renderMappedPositions','renderPositions'])assert.ok(!html.includes(token),"unexpected additional-position editor token: "+token);
 assert.ok(html.includes("Raw fields / Position (read-only)"));
 assert.ok(html.includes("additional_position:"));
});



test("Squad Dashboard stays hidden while unverified Formation / Lineup editing stays absent",()=>{
 for(const token of ['data-tab="lineup"','id="lineup"','id="formationEditor"','function renderDashboard()','function renderLineup()'])assert.ok(!html.includes(token),"unexpected unverified UI token: "+token);
 assert.ok(!html.match(/<nav class="tabs">([\\s\\S]*?)<\\/nav>/)?.[1]?.includes('data-tab="dashboard"'));
 for(const token of ['id="dashboard"','id="squadInsights"'])assert.ok(html.includes(token),"missing hidden dashboard section: "+token);
 assert.match(html,/id="dashboard" class="tabpage hide"/);
 assert.ok(appScript.includes("function renderSquadInsights()"));
});


test("Tactical XI Builder and Player Tools are fully removed",()=>{
 for(const token of ["data-tab=\"tactical\"","id=\"tactical\"","id=\"tacticBoard\"","data-tab=\"tools\"","id=\"tools\"","function renderTactical()","function renderPlayerTools()","tacticPointerDrag","tacticShapes","playerToolKey"])assert.ok(!html.includes(token),"unexpected removed feature token: "+token);
});

test("Bulk CA and PA are independent fields, matching supplied schema-6 saves",()=>{
 const a=appScript.slice(appScript.indexOf("function applyBulkFields()"),appScript.indexOf("const SLOT_DB="));
 assert.doesNotMatch(a,/nextCA>nextPA|CA သည် PA ထက် မကျော်/);
 assert.match(a,/c\.CA!==undefined/);assert.match(a,/c\.PA!==undefined/);
});

test("Position Recommender reads the 13 proficiency slots without mutating save data",()=>{
 const start=appScript.indexOf("function renderPositionRecommender()");
 const end=appScript.indexOf("function naturalSlots(o)",start);
 assert.ok(start>=0&&end>start,"recommender function boundaries must exist");
 const fn=appScript.slice(start,end);
 assert.match(fn,/p\[x\.slot\]/);
 assert.match(fn,/is-natural/);assert.match(fn,/is-available/);assert.match(fn,/is-locked/);
 assert.doesNotMatch(fn,/beginHistoryMutation|putRow|setPositionSlot|dirty\s*=/);
});
