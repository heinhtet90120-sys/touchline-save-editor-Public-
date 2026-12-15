import test from "node:test";
import assert from "node:assert/strict";
import "../save-integrity.js";
const validate=globalThis.TouchlineIntegrity.validate;
const player=(overrides={})=>({_overall:82,_skills:["doubleTouch","throughPassing"],parameters:Array(147).fill(60),...overrides});
const makeSave=()=>({format:"73ml-save",v:1,schema:6,meta:{},tables:{
 gameplayers:{cols:["id","serial","json"],rows:[[9007199254740993n,7n,JSON.stringify(player())]]},
 coaches:{cols:["id","serial","json"],rows:[[10,1,JSON.stringify({age:45,possession:70})]]},
 squads:{cols:["id","json"],rows:[[1,JSON.stringify({squad_data:{}})]]},
 careerplan:{cols:["id","json"],rows:[]}
}});
const parse=value=>JSON.parse(value);
test("accepts observed schema-6 layout and signed 64-bit identities",()=>{
 const r=validate(makeSave(),parse);assert.deepEqual(r.errors,[]);assert.deepEqual(r.warnings,[]);
 assert.equal(r.tableCounts.gameplayers,1);assert.equal(r.tableCounts.careerplan,0);
});
test("rejects unsupported version, schema and row-column layouts",()=>{
 const s=makeSave();s.v=2;s.schema=7;s.tables.gameplayers.cols=["serial","id","json"];
 const r=validate(s,parse);assert.ok(r.errors.some(x=>x.includes("v=1")));
 assert.ok(r.errors.some(x=>x.includes("schema 6")));assert.ok(r.errors.some(x=>x.includes("gameplayers.cols")));
});
test("rejects malformed JSON and incorrect parameter slot count",()=>{
 const s=makeSave();s.tables.gameplayers.rows[0][2]=JSON.stringify(player({parameters:Array(146).fill(1)}));
 s.tables.coaches.rows[0][2]="{bad json";
 const r=validate(s,parse);assert.ok(r.errors.some(x=>x.includes("147 slots")));
 assert.ok(r.errors.some(x=>x.includes("Coach row 1 JSON")));
});
test("rejects parameter values outside the observed integer byte range",()=>{
 const s=makeSave(),p=player();p.parameters[40]=256;s.tables.gameplayers.rows[0][2]=JSON.stringify(p);
 assert.ok(validate(s,parse).errors.some(x=>x.includes("0–255")));
});
test("warns about duplicate skill IDs and extra squad rows without rewriting player JSON",()=>{
 const s=makeSave(),p=player({_skills:["oldNativeSkill","oldNativeSkill"]});
 s.tables.gameplayers.rows[0][2]=JSON.stringify(p);s.tables.squads.rows.push([2,JSON.stringify({squad_data:{legacy:true}})]);
 const before=s.tables.gameplayers.rows[0][2],r=validate(s,parse);
 assert.deepEqual(r.errors,[]);assert.ok(r.warnings.some(x=>x.includes("duplicate ID")));
 assert.ok(r.warnings.some(x=>x.includes("Squad row")));assert.equal(s.tables.gameplayers.rows[0][2],before);
});
