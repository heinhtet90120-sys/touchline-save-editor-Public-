import test from "node:test";
import assert from "node:assert/strict";
import "../save-integrity.js";
const validate=globalThis.TouchlineIntegrity.validate;
const player=(overrides={})=>({_overall:82,_skills:["doubleTouch","throughPassing"],parameters:Array.from({length:147},(_,i)=>i>=1&&i<=13?2:60),_iml_ca:{ca:165,pa:155},_iml_contract:{wage:45,until:8},level_info:{level:36,level_limit:36},uniform_number:9,...overrides});
const makeSave=(wallet=9000000)=>({format:"73ml-save",v:1,schema:6,meta:{
 iml_coach_v1:JSON.stringify({attributes:{coaching:90,negotiation:90,youth:90,management:90},wallet}),
 iml_finance_v1:JSON.stringify({budget:2000,start:147.8})
},tables:{
 gameplayers:{cols:["id","serial","json","source","acquired_at"],rows:[[9007199254740993n,7n,JSON.stringify(player()),"owned",0]]},
 coaches:{cols:["coach_id","serial","json"],rows:[[10,2032804921000000001n,JSON.stringify({coach_id:{id:10,serial:1},age:45,possession:70,ability_id:[1,2,3,4]})]]},
 squads:{cols:["squad_id","json"],rows:[[1,JSON.stringify({squad_data:{}})]]},
 careerplan:{cols:["id","serial","category","points","at"],rows:[]}
}});
const parse=value=>JSON.parse(value);
test("accepts the actual schema-6 table names, including coaches.coach_id",()=>{
 const r=validate(makeSave(),parse);assert.deepEqual(r.errors,[]);assert.deepEqual(r.warnings,["Squad တွင် player_list array မတွေ့ပါ။ Match-plan diagnostic မလုပ်နိုင်ပါ။","squad_gameplan.match_plan_settings.order မတွေ့ပါ။ Substitute editor ကို မသုံးနိုင်ပါ။"]);
 assert.equal(r.tableCounts.gameplayers,1);assert.equal(r.tableCounts.careerplan,0);
});
test("accepts both observed Manager wallet encodings: numeric and object",()=>{
 const numeric=validate(makeSave(9000000),parse);assert.deepEqual(numeric.errors,[]);
 const object=validate(makeSave({balance_eur:8157500,salary_total_eur:7978000,ledger:[]}),parse);assert.deepEqual(object.errors,[]);
});
test("accepts real observed CA above PA; CA and PA are independent save values",()=>{
 const s=makeSave();const p=player({_iml_ca:{ca:165,pa:155}});
 s.tables.gameplayers.rows[0][2]=JSON.stringify(p);assert.deepEqual(validate(s,parse).errors,[]);
});
test("rejects unsupported version, schema and table column layouts",()=>{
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
test("preserves unusual integer parameter values without blocking import",()=>{
 const s=makeSave(),p=player();p.parameters[40]=256;p.parameters[41]=-1;s.tables.gameplayers.rows[0][2]=JSON.stringify(p);
 const before=s.tables.gameplayers.rows[0][2],r=validate(s,parse);
 assert.deepEqual(r.errors,[]);assert.ok(r.warnings.some(x=>x.includes("byte range")));
 assert.equal(s.tables.gameplayers.rows[0][2],before);
});
test("rejects non-integer parameter values without coercing them",()=>{
 const s=makeSave(),p=player();p.parameters[40]=12.5;s.tables.gameplayers.rows[0][2]=JSON.stringify(p);
 assert.ok(validate(s,parse).errors.some(x=>x.includes("safe integer")));
});
test("validates manager attributes, wallet and finance without rewriting metadata",()=>{
 const s=makeSave(),before=s.meta.iml_coach_v1;
 s.meta.iml_coach_v1=JSON.stringify({attributes:{coaching:101},wallet:-1});
 s.meta.iml_finance_v1=JSON.stringify({budget:-1,start:10});
 const r=validate(s,parse);assert.ok(r.errors.some(x=>x.includes("coaching")));
 assert.ok(r.errors.some(x=>x.includes("wallet")));assert.ok(r.errors.some(x=>x.includes("budget")));
 assert.equal(before!==s.meta.iml_coach_v1,true);
});
test("warns about duplicate skill IDs and extra squad rows without rewriting player JSON",()=>{
 const s=makeSave(),p=player({_skills:["oldNativeSkill","oldNativeSkill"]});
 s.tables.gameplayers.rows[0][2]=JSON.stringify(p);s.tables.squads.rows.push([2,JSON.stringify({squad_data:{legacy:true}})]);
 const before=s.tables.gameplayers.rows[0][2],r=validate(s,parse);
 assert.deepEqual(r.errors,[]);assert.ok(r.warnings.some(x=>x.includes("duplicate ID")));
 assert.ok(r.warnings.some(x=>x.includes("Squad row")));assert.equal(s.tables.gameplayers.rows[0][2],before);
});

test("warns when existing position proficiency slots are outside the observed 0/1/2 enum",()=>{
 const s=makeSave(),p=player();p.parameters[7]=9;s.tables.gameplayers.rows[0][2]=JSON.stringify(p);
 const r=validate(s,parse);assert.deepEqual(r.errors,[]);assert.ok(r.warnings.some(x=>x.includes("position slots 1–13")&&x.includes("7")));
});


test("validates learned native skill slots and accepts empty sentinel padding",()=>{
 const s=makeSave(),p=player({additional_skill_id:[3,28,74,74,74]});
 s.tables.gameplayers.rows[0][2]=JSON.stringify(p);
 const r=validate(s,parse);
 assert.deepEqual(r.errors,[]);
 assert.equal(r.warnings.some(x=>x.includes("additional_skill_id")),false);
 assert.deepEqual(JSON.parse(s.tables.gameplayers.rows[0][2]).additional_skill_id,[3,28,74,74,74]);
});
test("warns about malformed learned skill slots without rewriting unknown player data",()=>{
 const s=makeSave(),p=player({additional_skill_id:[3,3,999,"bad",28,1]});
 p.custom_unknown_field={keep:true,token:"untouched"};
 s.tables.gameplayers.rows[0][2]=JSON.stringify(p);
 const before=s.tables.gameplayers.rows[0][2],r=validate(s,parse);
 assert.deepEqual(r.errors,[]);
 assert.ok(r.warnings.some(x=>x.includes("duplicate Native Skill ID")));
 assert.ok(r.warnings.some(x=>x.includes("0–74")));
 assert.ok(r.warnings.some(x=>x.includes("slot ၅ ခုထက်ပို")));
 assert.equal(s.tables.gameplayers.rows[0][2],before);
});
test("warns when additional_skill_id is not an array and leaves it untouched",()=>{
 const s=makeSave(),p=player({additional_skill_id:{legacy:true}});
 s.tables.gameplayers.rows[0][2]=JSON.stringify(p);
 const before=s.tables.gameplayers.rows[0][2],r=validate(s,parse);
 assert.deepEqual(r.errors,[]);
 assert.ok(r.warnings.some(x=>x.includes("additional_skill_id သည် array မဟုတ်ပါ")));
 assert.equal(s.tables.gameplayers.rows[0][2],before);
});
