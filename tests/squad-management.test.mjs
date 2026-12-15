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
test("AI Transfer Hub and Position Recommender are removed",()=>{
 for(const token of ['AI Transfer Hub','Position Recommender','id="transfer"','id="recommend"','id="recommendPosition"'])assert.ok(!html.includes(token),"unexpected removed feature token: "+token);
});


test("Additional Positions editor is removed while raw player field remains read-only",()=>{
 for(const token of ['Additional Positions','id="positions"','id="mappingInput"','id="loadMapping"','renderMappedPositions','renderPositions'])assert.ok(!html.includes(token),"unexpected additional-position editor token: "+token);
 assert.ok(html.includes("Raw fields / Position (read-only)"));
 assert.ok(html.includes("additional_position:"));
});



test("Squad Dashboard and Formation / Lineup are removed",()=>{
 for(const token of ['data-tab="dashboard"','id="dashboard"','id="dashboardStats"','data-tab="lineup"','id="lineup"','id="formationEditor"','function renderDashboard()','function renderLineup()'])assert.ok(!html.includes(token),"unexpected removed UI token: "+token);
});


test("Tactical XI Builder and Player Tools are fully removed",()=>{
 for(const token of ["data-tab=\"tactical\"","id=\"tactical\"","id=\"tacticBoard\"","data-tab=\"tools\"","id=\"tools\"","function renderTactical()","function renderPlayerTools()","tacticPointerDrag","tacticShapes","playerToolKey"])assert.ok(!html.includes(token),"unexpected removed feature token: "+token);
});

test("Bulk CA and PA are independent fields, matching supplied schema-6 saves",()=>{
 const a=appScript.slice(appScript.indexOf("function applyBulkFields()"),appScript.indexOf("const SLOT_DB="));
 assert.doesNotMatch(a,/nextCA>nextPA|CA သည် PA ထက် မကျော်/);
 assert.match(a,/c\.CA!==undefined/);assert.match(a,/c\.PA!==undefined/);
});

test("Position Recommender code is fully removed, not merely hidden",()=>{
 for(const token of ["positionRecommendationWeights","positionRecommendationScore","renderPositionRecommendations","renderPlayerPositionMap","recommendationFormations","recommendPitchBoard","recommendPositionDetails"])assert.ok(!html.includes(token),"unexpected dead recommender code: "+token);
});
