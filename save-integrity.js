(function(root){"use strict";
function isInt64(v){if(typeof v==="bigint")return v>=-9223372036854775808n&&v<=9223372036854775807n;return Number.isSafeInteger(v);}
function validate(doc,parseJSON){
 const errors=[],warnings=[],tableCounts={},fail=s=>errors.push(s),warn=s=>warnings.push(s);
 if(!doc||typeof doc!=="object"||Array.isArray(doc))return{errors:["Save root သည် JSON object မဟုတ်ပါ။"],warnings,tableCounts};
 if(doc.format!=="73ml-save")fail("format သည် 73ml-save မဟုတ်ပါ။");
 if(doc.v!==1)fail("Save version v=1 မဟုတ်ပါ。");
 if(doc.schema!==6)fail("ဒီ Editor သည် schema 6 ကိုသာ ပြင်နိုင်သည်။");
 if(!doc.meta||typeof doc.meta!=="object"||Array.isArray(doc.meta))fail("Save root meta object မရှိပါ။");
 const tables=doc.tables;if(!tables||typeof tables!=="object"||Array.isArray(tables)){fail("Save root tables object မရှိပါ။");return{errors,warnings,tableCounts};}
 for(const [name,t] of Object.entries(tables)){if(!t||!Array.isArray(t.cols)||!Array.isArray(t.rows))warn("Table "+name+" တွင် cols/rows ဖွဲ့စည်းပုံ မပြည့်စုံပါ။ မူရင်းအတိုင်း ထိန်းသိမ်းပါမည်။");else tableCounts[name]=t.rows.length;}
 function getTable(name){const t=tables[name];if(!t||!Array.isArray(t.cols)||!Array.isArray(t.rows)){fail("tables."+name+" တွင် cols/rows မရှိပါ။");return null;}return t;}
 function checkColumns(t,name,expected){if(t)for(let i=0;i<expected.length;i++)if(expected[i]!==null&&t.cols[i]!==expected[i])fail("tables."+name+".cols["+i+"] သည် "+expected[i]+" ဖြစ်ရမည်။");}
 function parseRow(raw,label){if(typeof raw!=="string"){fail(label+" JSON field သည် string မဟုတ်ပါ။");return null;}try{const v=parseJSON(raw);if(!v||typeof v!=="object"||Array.isArray(v)){fail(label+" သည် JSON object မဟုတ်ပါ။");return null;}return v;}catch(e){fail(label+" JSON မမှန်ပါ: "+(e&&e.message?e.message:"parse error"));return null;}}
 const players=getTable("gameplayers"),coaches=getTable("coaches"),squads=getTable("squads");
 checkColumns(players,"gameplayers",["id","serial","json"]);checkColumns(coaches,"coaches",["id","serial","json"]);checkColumns(squads,"squads",[null,"json"]);
 if(players)players.rows.forEach((row,i)=>{const label="Player row "+(i+1);if(!Array.isArray(row)||row.length<3){fail(label+" row array ပျက်နေသည်။");return;}if(!isInt64(row[0]))fail(label+" ID သည် signed 64-bit integer မဟုတ်ပါ။");if(!isInt64(row[1]))fail(label+" serial သည် signed 64-bit integer မဟုတ်ပါ။");const p=parseRow(row[2],label);if(!p)return;if(!Array.isArray(p.parameters)||p.parameters.length!==147)fail(label+" parameters သည် integer 147 slots မဟုတ်ပါ။");else if(p.parameters.some(v=>!Number.isInteger(v)||v<0||v>255))fail(label+" parameters တွင် 0–255 ပြင်ပ integer ပါဝင်နေသည်။");if(!Array.isArray(p._skills))warn(label+" _skills array မရှိပါ။ မူရင်း field ကို မပြောင်းပါနှင့်။");else{if(p._skills.some(v=>typeof v!=="string"||!v))warn(label+" _skills တွင် string မဟုတ်သော / empty ID ရှိသည်။");if(new Set(p._skills).size!==p._skills.length)warn(label+" _skills တွင် duplicate ID ရှိသည်။");}});
 if(coaches)coaches.rows.forEach((row,i)=>{const label="Coach row "+(i+1);if(!Array.isArray(row)||row.length<3){fail(label+" row array ပျက်နေသည်။");return;}parseRow(row[2],label);});
 if(squads){if(squads.rows.length!==1)warn("Squad row အရေအတွက် 1 မဟုတ်ပါ ("+squads.rows.length+")။ လက်ရှိ editor သည် ပထမ row ကိုသာ အသုံးပြုသည်။");if(!squads.rows.length)fail("Squad table တွင် row မရှိပါ။");else{const row=squads.rows[0];if(!Array.isArray(row)||row.length<2)fail("Squad row structure မမှန်ပါ။");else{const s=parseRow(row[1],"Squad row 1");if(s&&!s.squad_data)fail("Squad JSON တွင် squad_data မရှိပါ။");}}}
 return{errors,warnings,tableCounts};
}
root.TouchlineIntegrity=Object.freeze({validate});
})(globalThis);
