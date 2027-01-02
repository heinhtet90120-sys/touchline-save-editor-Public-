import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("147-parameter editor preserves expanded details after a player editor rerender", () => {
  assert.match(html, /const openDetailStates=\[\.\.\.document\.querySelectorAll\('#playerEditor details'\)\]\.map\(d=>d\.open\)/);
  assert.match(html, /document\.querySelectorAll\('#playerEditor details'\)\.forEach\(\(d,j\)=>\{if\(openDetailStates\[j\]!==undefined\)d\.open=openDetailStates\[j\];\}\)/);
});

test("raw parameter editor accepts observed byte values in every index, including position slots", () => {
  assert.match(html, /valid=raw\?Number\.isSafeInteger\(v\)&&v>=0&&v<=255:Number\.isInteger\(v\)&&v>=0&&v<=99/);
  assert.match(html, /data-param="\$\{j\}" value="\$\{esc\(v\)\}" min="0" max="255" step="1"/);
  assert.match(html, /beginHistoryMutation\(\);o\.parameters\[j\]=v/);
  assert.doesNotMatch(html, /position=raw&&j>=1&&j<=13/);
});
test("raw parameter and skill edits schedule local draft autosave", () => {
  const start = html.indexOf("document.querySelectorAll('#playerEditor [data-param],#playerEditor [data-rating-param]')");
  const end = html.indexOf("function naturalSlots", start);
  assert.ok(start >= 0 && end > start);
  const source = html.slice(start, end);
  assert.match(source, /o\.parameters\[j\]=v/);
  assert.match(source, /putRow\(r,o,2\);dirty=true;scheduleDraftSave\(\);setStatus/);
});

test("rating controls retain the documented 0–99 validation boundary", () => {
  assert.match(html, /Number\.isInteger\(v\)&&v>=0&&v<=99/);
});

test("skill UI shows 0/1 requested state and actual innate/learned native state", () => {
  assert.match(html, /\?'1 · ON':'0 · OFF'/);
  assert.match(html, /const skillNativeMap=Object\.freeze\(/);
  assert.match(html, /function addNativeSkill\(player,skillId\)/);
  assert.match(html, /function removeNativeSkill\(player,skillId,nextSkills\)/);
  assert.match(html, /player\.additional_skill_id=next/);
  assert.match(html, /player\.is_skill_added='YES'/);
});

test("named attribute controls use 21 unique, non-position parameter slots", () => {
  const indices = [...html.matchAll(/data-rating-param="(\d+)"/g)].map(match => Number(match[1]));
  assert.equal(indices.length, 21);
  assert.equal(new Set(indices).size, indices.length);
  assert.deepEqual([...indices].sort((a, b) => a - b), [
    14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28,
    34, 35, 36, 37, 38, 39, 40
  ]);
  assert.ok(indices.every(index => index >= 14 && index <= 40));
  assert.match(html, /data-rating-param="14" value="\$\{esc\(\(o\.parameters\|\|\[\]\)\[14\]\)\}" min="0" max="99" step="1"/);
});

test("goalkeeper rating editor maps five GK fields to save parameter slots and native reference bits", () => {
  for (const [name, index, bit] of [
    ["GK Awareness", 16, 472],
    ["GK Catching", 29, 416],
    ["GK Parrying", 30, 466],
    ["GK Reflexes", 31, 460],
    ["GK Reach", 32, 422]
  ]) {
    assert.match(html, new RegExp("\\[\\s*'"+name+"',\\s*"+index+",\\s*"+bit+"\\s*\\]"));
  }
  assert.ok(html.includes("w?.pos==='GK'||Number((o.parameters||[])[13])>0"));
  assert.ok(html.includes(`data-rating-param="'+index+'"`));
});

test("raw editor remains byte-safe and separate from 0–99 named rating controls", () => {
  assert.match(html, /data-param="\$\{j\}" value="\$\{esc\(v\)\}" min="0" max="255" step="1"/);
  assert.match(html, /valid=raw\?Number\.isSafeInteger\(v\)&&v>=0&&v<=255:Number\.isInteger\(v\)&&v>=0&&v<=99/);
});

test("skill checkbox handler commits _skills and native skill fields atomically", () => {
  const start = html.indexOf("document.querySelectorAll('#playerEditor [data-skill]')");
  const end = html.indexOf("document.querySelectorAll('#playerEditor [data-param]", start);
  assert.ok(start >= 0 && end > start);
  const handler = html.slice(start, end);
  assert.match(handler, /if\(el\.checked\)addNativeSkill\(draft,id\);else removeNativeSkill\(draft,id,next\)/);
  assert.match(handler, /commitSkillDraft\(o,draft\)/);
});

test("bulk skills use the same native 10+5 placement contract", () => {
  const start = html.indexOf("function applyBulkSkills(mode)");
  const end = html.indexOf("function applyBulkPreset()", start);
  assert.ok(start >= 0 && end > start);
  const source = html.slice(start, end);
  assert.match(source, /if\(mode==='add'\)addNativeSkill\(draft,id\);else removeNativeSkill\(draft,id,next\)/);
  assert.match(source, /commitSkillDraft\(playerMeta\[i\],draft\)/);
});

test("OVR advisor uses goalkeeper-specific attributes and does not fabricate CA/PA", () => {
  const start = html.indexOf("function wireAbilityAdvisor(playerIndex)");
  const end = html.indexOf("\nfunction renderPlayerEditor", start);
  assert.ok(start >= 0 && end > start);
  const advisor = html.slice(start, end);
  assert.ok(advisor.includes("GK:[[16,1],[29,1],[30,1],[31,1],[32,1]]"));
  assert.ok(advisor.includes("pendingAbilityRecommendation={ovr,chosen}"));
  assert.ok(advisor.includes("o._overall=ovr"));
  assert.ok(!advisor.includes("o._iml_ca.ca="));
  assert.ok(!advisor.includes("o._iml_ca.pa="));
  assert.ok(advisor.includes("weights.map(([idx,weight])=>({value:p[idx],weight}))"));
  assert.ok(html.includes("Apply OVR only"));
  assert.ok(html.includes("မူရင်း CA / PA နှင့် 147 parameters အားလုံးကို ထိန်းသိမ်းသည်"));
});

test("Player Skills apply action respects native slot limits and leaves unknown fields intact", () => {
  assert.match(html, /MAX_INNATE_SKILLS=10,MAX_LEARNED_SKILLS=5/);
  assert.match(html, /function applySelectedSkillsToNative\(player\)/);
  assert.match(html, /id="applySelectedNativeSkills"/);
  assert.match(html, /additional_skill_id/);
  assert.doesNotMatch(html, /delete o\.additional_skill_id/);
});

test("estimated OVR uses nearest-integer rounding without an extra upward bias", () => {
  const start = html.indexOf("function wireAbilityAdvisor(playerIndex)");
  const end = html.indexOf("\nfunction renderPlayerEditor", start);
  const advisor = html.slice(start, end);
  assert.ok(advisor.includes("Math.round(weightedMean*.72+eliteMean*.28)"));
  assert.ok(!advisor.includes("eliteMean*.28+.5"));
});

test("schema-6 players may omit the optional _skills field when no skills are stored", () => {
  const start = html.indexOf("function validateStructure()");
  const end = html.indexOf("function showValidation", start);
  assert.ok(start >= 0 && end > start);
  const validator = html.slice(start, end);
  assert.ok(validator.includes("if(o._skills!==undefined&&!Array.isArray(o._skills))"));
  assert.ok(validator.includes("if(!Array.isArray(o.parameters))"));
  assert.ok(html.includes("Array.isArray(current)?current:[]"));
});


test("position proficiency slots follow the efootxi native 13-position enum order", () => {
  const expected = ["CF","SS","LW","RW","AMF","DMF","CMF","LM","RM","CB","LB","RB","GK"];
  assert.ok(html.includes("positionNames=['CF','SS','LW','RW','AMF','DMF','CMF','LM','RM','CB','LB','RB','GK']"));
  for (const [i, name] of expected.entries()) {
    const slot = i + 1;
    assert.ok(html.includes("Position Slot " + slot + " · " + name + " · parameters[" + slot + "]"), "slot " + slot + " must map to " + name);
    assert.ok(html.includes("{slot:" + slot + ",label:'" + name + "'"), "position recommender slot " + slot + " must map to " + name);
  }
});


test("rating attribute labels and parameter indexes match efootxi STATS", () => {
  const expected = [
    ["Offensive Awareness",14],["Dribbling",17],["Ball Control",18],["Tight Possession",19],
    ["Finishing",20],["Low Pass",21],["Lofted Pass",22],["Heading",23],["Ball Winning",24],
    ["Aggression",25],["Defensive Engagement",26],["Place Kicking",27],["Curl",28],
    ["Speed",34],["Physical Contact",35],["Balance",36],["Kicking Power",37],
    ["Acceleration",38],["Jump",39],["Stamina",40],["Defensive Awareness",15]
  ];
  for (const [name, index] of expected) {
    const field = '<label>' + name + ' <small style="color:var(--muted)">[' + index + ']</small></label><input type="number" data-rating-param="' + index + '"';
    assert.ok(html.includes(field), name + ' must use efootxi parameter ' + index);
  }
  for (const [name, index, bit] of [["GK Awareness",16,472],["GK Catching",29,416],["GK Parrying",30,466],["GK Reflexes",31,460],["GK Reach",32,422]]) {
    assert.ok(html.includes("'" + name + "'," + index + "," + bit), name + ' GK mapping');
  }
  assert.ok(html.includes("efootxi ၏ native 147-parameter STATS mapping"));
});


test("native skill name-to-ID-to-parameter mappings stay internally consistent",()=>{
  const start=html.indexOf("const nativeSkillParameterById=Object.freeze({");
  const mapStart=html.indexOf("const skillNativeMap=Object.freeze({",start);
  const mapEnd=html.indexOf("\n});",mapStart);
  assert.ok(start>=0&&mapStart>start&&mapEnd>mapStart);
  const idSource=html.slice(start,mapStart);
  const mapSource=html.slice(mapStart,mapEnd);
  const idPairs=new Map([...idSource.matchAll(/(\\d+):(\\d+)/g)].map(m=>[Number(m[1]),Number(m[2])]));
  const entries=[...mapSource.matchAll(/([A-Za-z][A-Za-z0-9]*):\\{id:(null|\\d+),param:(\\d+)\\}/g)]
    .filter(m=>!/^GK[A-Z]/.test(m[1]));
  assert.ok(entries.length>=50,"expected the canonical native skill catalogue");
  const seenIds=new Set(),seenParams=new Set();
  for(const [,name,idText,paramText] of entries){
    const id=idText==="null"?null:Number(idText),param=Number(paramText);
    assert.ok(param>=70&&param<=136,name+" parameter is in native skill range");
    assert.equal(seenParams.has(param),false,name+" parameter is not shared by another canonical skill");
    seenParams.add(param);
    if(id!==null){
      assert.equal(seenIds.has(id),false,name+" native ID is not shared by another canonical skill");
      seenIds.add(id);
      assert.equal(idPairs.get(id),param,name+" ID-to-parameter lookup must agree");
    }
  }
  for(const id of ["earlyCross","incisiveRun","longBallExpert","mazingRun","trickster"]){
    assert.ok(html.includes("'"+id+"'"),id+" remains explicitly classified as a COM style");
    assert.equal(entries.some(m=>m[1]===id),false,id+" must not be assigned a fabricated native skill ID");
  }
});
