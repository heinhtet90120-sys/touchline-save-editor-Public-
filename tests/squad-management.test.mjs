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
test("dashboard, tactical XI and contract center are present",()=>{
 for(const id of ['id="dashboard"','id="dashboardStats"','id="tactical"','id="tacticBoard"','id="contracts"','id="contractList"','id="contractBulkApply"'])assert.ok(html.includes(id),"missing "+id);
 for(const fn of ["function renderDashboard()","function renderTactical()","function renderContracts()","function applyContractEdit(","function applyBulkContractEdits()"])assert.ok(appScript.includes(fn),"missing "+fn);
});
test("wage and contract edits use existing verified contract fields",()=>{
 assert.match(appScript,/o\._iml_contract\.wage=w/);
 assert.match(appScript,/o\._iml_contract\.until=u/);
 assert.match(appScript,/function writeTacticDraft\(d\)/);
 assert.match(appScript,/touchline-xi-v1:/);
});
test("tactical draft is browser-local and separate from save squad",()=>{
 assert.match(appScript,/localStorage\.setItem\('touchline-xi-v1:/);
 assert.match(html,/မူရင်း Squad \/ Save ကို မပြောင်းပါ/);
});

test("Tactical XI has touch-first draggable player cards and position slots",()=>{ 
 for(const id of ['id="tacticPlayerSearch"','id="tacticPlayerPool"','id="tacticBoard"'])assert.ok(html.includes(id),"missing "+id);
 for(const token of ['data-tactic-player','data-tactic-slot','pointerdown','pointerup','tacticAssign','tacticMove','tacticRoleIcons'])assert.ok(html.includes(token),"missing "+token);
 assert.match(html,/touch-action:none/);
 assert.match(html,/touchline-xi-v1:/);
});

test("AI Transfer Hub and Position Recommender are removed",()=>{
 for(const token of ['AI Transfer Hub','Position Recommender','id="transfer"','id="recommend"','id="recommendPosition"'])assert.ok(!html.includes(token),"unexpected removed feature token: "+token);
});


test("Additional Positions editor is removed while raw player field remains read-only",()=>{
 for(const token of ['Additional Positions','id="positions"','id="mappingInput"','id="loadMapping"','renderMappedPositions','renderPositions'])assert.ok(!html.includes(token),"unexpected additional-position editor token: "+token);
 assert.ok(html.includes("Raw fields / Position (read-only)"));
 assert.ok(html.includes("additional_position:"));
});

test("Tactical XI drag state is cleared when Android cancels a pointer",()=>{
 assert.match(appScript,/addEventListener\('pointercancel',\(\)=>\{tacticPointerDrag=null/);
});

test("Squad Dashboard and Formation / Lineup are removed",()=>{
 for(const token of ['data-tab="dashboard"','id="dashboard"','id="dashboardStats"','data-tab="lineup"','id="lineup"','id="formationEditor"','function renderDashboard()','function renderLineup()'])assert.ok(!html.includes(token),"unexpected removed UI token: "+token);
});
test("Player Tools keeps finder but removes comparison and favorites",()=>{
 for(const token of ['Player Comparison','compareBtn','comparisonResult','data-compare','data-tool-fav','Favorites only','toggleFavorite','isFavorite','renderComparison','☆ Add Favorite','☆ Favorite'])assert.ok(!html.includes(token),"unexpected removed tool token: "+token);
 for(const token of ['id="toolsSearch"','id="toolsMinOverall"','id="toolsMaxOverall"','id="toolsPlayerList"','data-tool-open'])assert.ok(html.includes(token),"missing retained finder token: "+token);
});
