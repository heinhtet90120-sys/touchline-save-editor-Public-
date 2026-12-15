(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TouchlineTransferIntel=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const POSITIONS=['GK','LB','RB','CB','DM','CM','AM','LW','RW','CF','ST'];
function number(v){const n=Number(v);return Number.isFinite(n)?n:null}
function normalizeCandidate(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Candidate တစ်ခုချင်းစီသည် object ဖြစ်ရမည်။');
 const name=String(raw.name||raw.player||'').trim(),position=String(raw.position||raw.pos||'').toUpperCase().trim();
 if(!name)throw Error('Market player name မပါပါ။');
 if(!POSITIONS.includes(position))throw Error(name+': Position မမှန်ပါ ('+position+')။');
 const overall=number(raw.overall??raw.ovr),ca=number(raw.ca),pa=number(raw.pa),wage=number(raw.wage),fee=number(raw.fee??raw.transferFee),age=number(raw.age);
 if(overall===null||overall<1||overall>99)throw Error(name+': Overall 1–99 အတွင်း ထည့်ပါ။');
 for(const [key,val] of Object.entries({ca,pa,wage,fee,age}))if(val!==null&&val<0)throw Error(name+': '+key+' အနုတ်တန်ဖိုး မဖြစ်ရပါ။');
 return {name,position,overall,ca,pa,wage,fee,age,club:String(raw.club||''),source:String(raw.source||'Imported market list'),ratings:raw.ratings&&typeof raw.ratings==='object'?raw.ratings:{}};
}
function analyze({squad,candidates,scorePosition,budget=0,wageCap=0}){
 if(!Array.isArray(squad)||!squad.length)return [];
 const depth=POSITIONS.map(position=>{
  const ranked=squad.map(p=>({p,score:scorePosition(p,position)})).filter(x=>Number.isFinite(x.score)).sort((a,b)=>b.score-a.score);
  const top=ranked.slice(0,3),avg=top.length?top.reduce((s,x)=>s+x.score,0)/top.length:0;
  const depthPenalty=Math.max(0,3-ranked.length)*12;
  return {position,depth:ranked.length,average:avg,need:Math.max(0,Math.min(100,100-avg+depthPenalty))};
 });
 const needs=Object.fromEntries(depth.map(x=>[x.position,x]));
 return candidates.map(raw=>{
  const c=normalizeCandidate(raw),n=needs[c.position];
  const positionRating=number(c.ratings[c.position])??c.overall;
  const quality=Math.max(0,Math.min(100,positionRating));
  const potential=c.pa!==null&&c.ca!==null?Math.max(0,Math.min(100,(c.pa-c.ca)*2)):50;
  const affordability=c.fee===null||budget<=0?50:Math.max(0,Math.min(100,100-(c.fee/budget)*100));
  const wageFit=c.wage===null||wageCap<=0?50:Math.max(0,Math.min(100,100-(c.wage/Math.max(1,wageCap))*50));
  const score=n.need*.38+quality*.32+potential*.18+affordability*.08+wageFit*.04;
  const reasons=[];
  if(n.depth<3)reasons.push('ဒီ Position မှာ Squad depth '+n.depth+' ယောက်သာရှိသည်');
  else reasons.push('Squad အားနည်းချက် '+n.need.toFixed(0)+'/100');
  reasons.push('Position quality '+quality.toFixed(0)+'/100'+(c.ratings[c.position]===undefined?' (OVR proxy)':''));
  if(c.pa!==null&&c.ca!==null)reasons.push('Development headroom +'+Math.max(0,c.pa-c.ca));
  if(c.fee!==null&&budget>0)reasons.push('Fee / Budget '+(c.fee/budget*100).toFixed(0)+'%');
  return {...c,score,need:n.need,depth:n.depth,positionRating,quality,potential,affordability,reasons};
 }).sort((a,b)=>b.score-a.score||b.overall-a.overall);
}
function parseList(text){
 const value=JSON.parse(text);
 const list=Array.isArray(value)?value:value&&Array.isArray(value.players)?value.players:null;
 if(!list)throw Error('JSON ထဲမှာ players array သို့မဟုတ် root array လိုအပ်သည်။');
 return list.map(normalizeCandidate);
}
return {POSITIONS,normalizeCandidate,analyze,parseList};
});
