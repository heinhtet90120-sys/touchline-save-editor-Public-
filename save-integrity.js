(function(root){"use strict";
function isInt64(v){if(typeof v==="bigint")return v>=-9223372036854775808n&&v<=9223372036854775807n;return Number.isSafeInteger(v);}
function isIntegerBetween(v,min,max){if(typeof v==="bigint")return v>=BigInt(min)&&v<=BigInt(max);return Number.isInteger(v)&&v>=min&&v<=max;}
function isNonNegativeInteger(v){return typeof v==="bigint"?v>=0n:Number.isSafeInteger(v)&&v>=0;}
function isNonNegativeNumber(v){return typeof v==="bigint"?v>=0n:typeof v==="number"&&Number.isFinite(v)&&v>=0;}
function validate(doc,parseJSON){
 const errors=[],warnings=[],tableCounts={},fail=s=>errors.push(s),warn=s=>warnings.push(s);
 if(!doc||typeof doc!=="object"||Array.isArray(doc))return{errors:["Save root သည် JSON object မဟုတ်ပါ။"],warnings,tableCounts};
 if(doc.format!=="73ml-save")fail("format သည် 73ml-save မဟုတ်ပါ။");
 if(doc.v!==1)fail("Save version v=1 မဟုတ်ပါ။");
 if(doc.schema!==6)fail("ဒီ Editor သည် schema 6 ကိုသာ ပြင်နိုင်သည်။");
 if(!doc.meta||typeof doc.meta!=="object"||Array.isArray(doc.meta))fail("Save root meta object မရှိပါ။");
 const tables=doc.tables;if(!tables||typeof tables!=="object"||Array.isArray(tables)){fail("Save root tables object မရှိပါ။");return{errors,warnings,tableCounts};}
 for(const [name,t] of Object.entries(tables)){if(!t||!Array.isArray(t.cols)||!Array.isArray(t.rows))warn("Table "+name+" တွင် cols/rows ဖွဲ့စည်းပုံ မပြည့်စုံပါ။ မူရင်းအတိုင်း ထိန်းသိမ်းပါမည်။");else tableCounts[name]=t.rows.length;}
 function getTable(name){const t=tables[name];if(!t||!Array.isArray(t.cols)||!Array.isArray(t.rows)){fail("tables."+name+" တွင် cols/rows မရှိပါ။");return null;}return t;}
 function checkColumns(t,name,expected){if(t)for(let i=0;i<expected.length;i++)if(t.cols[i]!==expected[i])fail("tables."+name+".cols["+i+"] သည် "+expected[i]+" ဖြစ်ရမည်။");}
 function parseRow(raw,label){if(typeof raw!=="string"){fail(label+" JSON field သည် string မဟုတ်ပါ။");return null;}try{const v=parseJSON(raw);if(!v||typeof v!=="object"||Array.isArray(v)){fail(label+" သည် JSON object မဟုတ်ပါ။");return null;}return v;}catch(e){fail(label+" JSON မမှန်ပါ: "+(e&&e.message?e.message:"parse error"));return null;}}
 function checkUniquePairs(t,name){if(!t)return;const seen=new Set();t.rows.forEach((row,i)=>{if(!Array.isArray(row)||row.length<2)return;const key=String(row[0])+"\u0000"+String(row[1]);if(seen.has(key))fail("tables."+name+" တွင် ID + serial ထပ်နေသည် (row "+(i+1)+")။");else seen.add(key);});}
 function checkPlayer(p,label){
  if(p._overall!==undefined&&!isIntegerBetween(p._overall,40,99))fail(label+" _overall သည် 40–99 integer ဖြစ်ရမည်။");
  if(p._iml_ca!==undefined){if(!p._iml_ca||typeof p._iml_ca!=="object"||Array.isArray(p._iml_ca))fail(label+" _iml_ca object မမှန်ပါ။");else for(const k of ["ca","pa"])if(p._iml_ca[k]!==undefined&&!isIntegerBetween(p._iml_ca[k],0,255))fail(label+" _iml_ca."+k+" သည် 0–255 integer ဖြစ်ရမည်။");}
  if(p._iml_contract!==undefined){if(!p._iml_contract||typeof p._iml_contract!=="object"||Array.isArray(p._iml_contract))fail(label+" _iml_contract object မမှန်ပါ။");else for(const k of ["wage","until"])if(p._iml_contract[k]!==undefined&&!isIntegerBetween(p._iml_contract[k],0,65535))fail(label+" _iml_contract."+k+" သည် 0–65535 integer ဖြစ်ရမည်။");}
  if(p.level_info!==undefined){const l=p.level_info?.level,m=p.level_info?.level_limit;if(!isIntegerBetween(l,1,255)||!isIntegerBetween(m,1,255)||l>m)fail(label+" level_info သည် integer 1–255 နှင့် level ≤ limit ဖြစ်ရမည်။");}
  if(p.uniform_number!==undefined&&!isIntegerBetween(p.uniform_number,0,99))fail(label+" uniform_number သည် 0–99 integer ဖြစ်ရမည်။");
  if(p._iml_years!==undefined&&!isNonNegativeNumber(p._iml_years))fail(label+" _iml_years သည် အနုတ်မဟုတ်သော number ဖြစ်ရမည်။");
  if(!Array.isArray(p.parameters)||p.parameters.length!==147)fail(label+" parameters သည် integer 147 slots မဟုတ်ပါ။");
  else{const invalid=p.parameters.map((v,i)=>({v,i})).filter(x=>!Number.isSafeInteger(x.v));if(invalid.length)fail(label+" parameters တွင် safe integer မဟုတ်သော value ပါဝင်နေသည် (slot "+invalid.slice(0,8).map(x=>x.i).join(", ")+")။");const unusual=p.parameters.map((v,i)=>({v,i})).filter(x=>Number.isSafeInteger(x.v)&&(x.v<0||x.v>255));if(unusual.length)warn(label+" parameters တွင် ပုံမှန် 0–255 byte range ပြင်ပ integer ရှိသည် (slot "+unusual.slice(0,8).map(x=>x.i).join(", ")+")။ မူရင်းတန်ဖိုးများကို မပြောင်းဘဲ ထိန်းသိမ်းထားသည်။");const badPositions=p.parameters.slice(1,14).map((v,i)=>({v,i:i+1})).filter(x=>![0,1,2].includes(x.v));if(badPositions.length)warn(label+" position slots 1–13 တွင် 0/1/2 မဟုတ်သော value ရှိသည် (slot "+badPositions.map(x=>x.i).join(", ")+")။ Natural Position editor က အဲဒီ player ကို မပြောင်းဘဲ ထားမည်။");}
  if(!Array.isArray(p._skills))warn(label+" _skills array မရှိပါ။ မူရင်း field ကို မပြောင်းပါနှင့်။");
  else{if(p._skills.some(v=>typeof v!=="string"||!v))warn(label+" _skills တွင် string မဟုတ်သော / empty ID ရှိသည်။");if(new Set(p._skills).size!==p._skills.length)warn(label+" _skills တွင် duplicate ID ရှိသည်။");}
  if(p.additional_skill_id!==undefined){
   if(!Array.isArray(p.additional_skill_id))warn(label+" additional_skill_id သည် array မဟုတ်ပါ။ Native Skill editor က မပြင်ဘဲ ထားမည်။");
   else{
    const ids=p.additional_skill_id,invalid=ids.some(v=>!Number.isInteger(v)||v<0||v>74);
    if(invalid)warn(label+" additional_skill_id တွင် 0–74 ပြင်ပ / integer မဟုတ်သော Native Skill ID ရှိသည်။ မူရင်းအတိုင်း ထိန်းသိမ်းထားသည်။");
    if(ids.length>5&&!ids.slice(5).every(v=>v===74))warn(label+" additional_skill_id သည် Native slot ၅ ခုထက်ပိုပြီး trailing empty sentinel မဟုတ်ပါ။ မူရင်း data ကို မဖြတ်တောက်ပါ။");
    const real=ids.filter(v=>Number.isInteger(v)&&v>=0&&v<74);
    if(new Set(real).size!==real.length)warn(label+" additional_skill_id တွင် duplicate Native Skill ID ရှိသည်။ မူရင်းအတိုင်း ထိန်းသိမ်းထားသည်။");
   }
  }
 }
 const players=getTable("gameplayers"),coaches=getTable("coaches"),squads=getTable("squads");
 checkColumns(players,"gameplayers",["id","serial","json"]);checkColumns(coaches,"coaches",["coach_id","serial","json"]);checkColumns(squads,"squads",["squad_id","json"]);
 checkUniquePairs(players,"gameplayers");checkUniquePairs(coaches,"coaches");
 if(players)players.rows.forEach((row,i)=>{const label="Player row "+(i+1);if(!Array.isArray(row)||row.length<3){fail(label+" row array ပျက်နေသည်။");return;}if(!isInt64(row[0]))fail(label+" ID သည် signed 64-bit integer မဟုတ်ပါ။");if(!isInt64(row[1]))fail(label+" serial သည် signed 64-bit integer မဟုတ်ပါ။");const p=parseRow(row[2],label);if(p)checkPlayer(p,label);});
 if(coaches)coaches.rows.forEach((row,i)=>{const label="Coach row "+(i+1);if(!Array.isArray(row)||row.length<3){fail(label+" row array ပျက်နေသည်။");return;}if(!isInt64(row[0]))fail(label+" coach_id သည် signed 64-bit integer မဟုတ်ပါ။");if(!isInt64(row[1]))fail(label+" serial သည် signed 64-bit integer မဟုတ်ပါ။");const c=parseRow(row[2],label);if(!c)return;for(const k of ["possession","short_counter","long_ball","long_counter","side_attack","overload"])if(c[k]!==undefined&&!isIntegerBetween(c[k],0,100))fail(label+" "+k+" သည် 0–100 integer ဖြစ်ရမည်။");if(c.age!==undefined&&!isIntegerBetween(c.age,0,120))fail(label+" age သည် 0–120 integer ဖြစ်ရမည်။");if(c.ability_id!==undefined&&(!Array.isArray(c.ability_id)||c.ability_id.some(v=>!isIntegerBetween(v,0,255))))fail(label+" ability_id သည် 0–255 integer array ဖြစ်ရမည်။");});
 if(squads){if(squads.rows.length!==1)warn("Squad row အရေအတွက် 1 မဟုတ်ပါ ("+squads.rows.length+")။ လက်ရှိ editor သည် ပထမ row ကိုသာ အသုံးပြုသည်။");if(!squads.rows.length)fail("Squad table တွင် row မရှိပါ။");else{const row=squads.rows[0];if(!Array.isArray(row)||row.length<2)fail("Squad row structure မမှန်ပါ။");else{if(!isInt64(row[0]))fail("Squad ID သည် signed 64-bit integer မဟုတ်ပါ။");const s=parseRow(row[1],"Squad row 1");if(s&&!s.squad_data)fail("Squad JSON တွင် squad_data မရှိပါ။");}}}
 // Read-only diagnostics for the Master League -> match-plan bridge.
 // These are warnings, not schema failures: the game may regenerate the plan at match start.
 if(squads?.rows?.length){
  const row=squads.rows[0];
  if(Array.isArray(row)&&typeof row[1]==="string"){
   const squad=parseRow(row[1],"Squad row 1");
   const sd=squad?.squad_data,refs=sd?.player_list,order=sd?.squad_gameplan?.match_plan_settings?.order;
   if(Array.isArray(refs)){
    if(refs.length<11||refs.length>40)warn("Squad player_list အရေအတွက် "+refs.length+" သည် လက်ရှိလေ့လာထားသော 11–40 range ပြင်ပဖြစ်သည်။ မူရင်းအတိုင်း ထိန်းသိမ်းထားသည်။");
    const seenRefs=new Set(),knownRefs=new Set((players?.rows||[]).filter(r=>Array.isArray(r)&&r.length>=2).map(r=>String(r[0])+"\\u0000"+String(r[1])));
    refs.forEach((slot,i)=>{
     const ref=slot?.gameplayer_id;
     if(!ref||ref.id===undefined||ref.serial===undefined){warn("Squad player_list["+i+"] တွင် gameplayer_id id/serial မပြည့်စုံပါ။");return;}
     const key=String(ref.id)+"\\u0000"+String(ref.serial);
     if(seenRefs.has(key))warn("Squad player_list တွင် ID + serial ထပ်နေသည် (slot "+i+")။");
     seenRefs.add(key);
     if(knownRefs.size&&!knownRefs.has(key))warn("Squad player_list["+i+"] ၏ ID + serial ကို gameplayers table တွင် မတွေ့ပါ။");
    });
   }else warn("Squad တွင် player_list array မတွေ့ပါ။ Match-plan diagnostic မလုပ်နိုင်ပါ။");
   if(Array.isArray(order)){
    if(order.length<11||order.length>40)warn("match_plan_settings.order length "+order.length+" သည် လေ့လာထားသော 11–40 range ပြင်ပဖြစ်သည်။");
    const used=new Set();
    order.forEach((v,i)=>{
     if(v===255)return;
     if(!Number.isInteger(v)||v<0||v>=(Array.isArray(refs)?refs.length:0))warn("Gameplan order["+i+"] သည် valid player_list index သို့မဟုတ် 255 မဟုတ်ပါ။");
     else if(used.has(v))warn("Gameplan order တွင် player_list index "+v+" ထပ်နေသည်။");
     else used.add(v);
    });
    const starting=order.slice(0,11);
    if(starting.length!==11||starting.some(v=>!Number.isInteger(v)||v===255||v<0||v>=(Array.isArray(refs)?refs.length:0))||new Set(starting).size!==11)warn("Gameplan Starting XI 11 slots ကို မပြည့်စုံ/မထပ်မနေကြောင်း အတည်မပြုနိုင်ပါ။");
   }else warn("squad_gameplan.match_plan_settings.order မတွေ့ပါ။ Substitute editor ကို မသုံးနိုင်ပါ။");
  }
 }
 function checkMeta(key,fn){const raw=doc.meta?.[key];if(raw===undefined)return;const value=parseRow(raw,"meta."+key);if(value)fn(value);}
 checkMeta("iml_coach_v1",c=>{
  if(c.attributes!==undefined){if(!c.attributes||typeof c.attributes!=="object"||Array.isArray(c.attributes))fail("Manager attributes object မမှန်ပါ။");else for(const k of ["coaching","negotiation","youth","management"])if(c.attributes[k]!==undefined&&!isIntegerBetween(c.attributes[k],0,100))fail("Manager "+k+" သည် 0–100 integer ဖြစ်ရမည်။");}
  const w=c.wallet;if(w!==undefined){if(!isNonNegativeInteger(w)&&(!w||typeof w!=="object"||Array.isArray(w)))fail("Manager wallet သည် integer သို့မဟုတ် object ပုံစံ ဖြစ်ရမည်။");else if(w&&typeof w==="object"&&!Array.isArray(w)){for(const k of ["balance_eur","salary_total_eur"])if(w[k]!==undefined&&!isNonNegativeInteger(w[k]))fail("Manager wallet."+k+" သည် အနုတ်မဟုတ်သော integer ဖြစ်ရမည်။");}}
 });
 checkMeta("iml_finance_v1",f=>{for(const k of ["budget","start"])if(f[k]!==undefined&&!isNonNegativeNumber(f[k]))fail("Finance "+k+" သည် အနုတ်မဟုတ်သော number ဖြစ်ရမည်။");});
 return{errors:[...new Set(errors)],warnings:[...new Set(warnings)],tableCounts};
}
root.TouchlineIntegrity=Object.freeze({validate});
})(globalThis);
