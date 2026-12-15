import test from 'node:test';
import assert from 'node:assert/strict';
import intel from '../transfer-intelligence.js';
test('normalizes and validates market candidates',()=>{
 const p=intel.normalizeCandidate({name:'Example Forward',position:'ST',ovr:82,ca:150,pa:170});
 assert.equal(p.overall,82);assert.equal(p.position,'ST');
 assert.throws(()=>intel.normalizeCandidate({name:'Bad',position:'XYZ',overall:80}),/Position/);
});
test('ranks candidates higher when squad depth is weak',()=>{
 const squad=[{overall:75},{overall:70},{overall:65}];
 const score=(_p,pos)=>pos==='ST'?_p.overall:50;
 const out=intel.analyze({squad,candidates:[
  {name:'Strong ST',position:'ST',overall:88,ca:150,pa:170},
  {name:'Strong GK',position:'GK',overall:88,ca:150,pa:170}
 ],scorePosition:(p,pos)=>pos==='ST'?score(p,pos):90,budget:100});
 assert.equal(out[0].name,'Strong ST');assert.ok(out[0].need>out[1].need);
});
test('accepts wrapped JSON market list',()=>assert.equal(intel.parseList('{"players":[{"name":"A","position":"CB","overall":80}]}').length,1));

test('prefers affordable wages relative to squad wage baseline',()=>{
 const out=intel.analyze({squad:[{overall:70}],candidates:[
  {name:'Affordable',position:'ST',overall:80,ca:150,pa:170,wage:20},
  {name:'Expensive',position:'ST',overall:80,ca:150,pa:170,wage:100}
 ],scorePosition:()=>70,budget:100,wageCap:40});
 assert.equal(out[0].name,'Affordable');
 assert.ok(out[0].score>out[1].score);
});
