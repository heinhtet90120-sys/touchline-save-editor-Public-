import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("Manager & Finance tab has a real tab page and both render targets", () => {
  assert.match(html, /<button class="tab" data-tab="manager">Manager & Finance<\/button>/);
  assert.equal((html.match(/<section id="manager" class="tabpage hide">/g) || []).length, 1);
  assert.equal((html.match(/id="managerFields"/g) || []).length, 1);
  assert.equal((html.match(/id="financeFields"/g) || []).length, 1);
});

test("Manager renderer writes into existing HTML targets", () => {
  const start = html.indexOf("function renderManager()");
  const end = html.indexOf("function wireNumberFields()", start);
  assert.ok(start >= 0 && end > start, "renderManager must exist");
  const source = html.slice(start, end);
  assert.match(source, /\$\('managerFields'\)\.innerHTML=/);
  assert.match(source, /\$\('financeFields'\)\.innerHTML=/);
});

test("Manager & Finance is rendered after import and when its tab is opened", () => {
  assert.match(html, /renderPanel\('Manager & Finance',renderManager\)/);
  assert.match(html, /if\(b\.dataset\.tab==='manager'&&root\)renderManager\(\)/);
});

test("Manager and Finance inputs remain inside their own panel containers", () => {
  const manager = html.indexOf('<section id="manager"');
  const bulk = html.indexOf('<section id="bulk"', manager);
  assert.ok(manager >= 0 && bulk > manager);
  const page = html.slice(manager, bulk);
  assert.ok(page.indexOf('id="managerFields"') < page.indexOf('id="financeFields"'));
  assert.ok(page.includes("Manager Attributes"));
  assert.ok(page.includes("Club Finance"));
});


test("Wage cap reference is resolved from the current team's world club data and stays read-only", () => {
  assert.match(html, /function currentWorldClubReference\(\)/);
  assert.match(html, /root\.summary\?\.team/);
  assert.match(html, /world\?\.clubs\?\.\[String\(team\)\]/);
  assert.match(html, /Wage Cap · Club Reference/);
  assert.match(html, /readonly disabled/);
});

test("Finance renderer exposes native wage allocation only when the save contains it", () => {
  const start = html.indexOf("function renderManager()");
  const end = html.indexOf("function wireNumberFields()", start);
  const source = html.slice(start, end);
  assert.match(source, /typeof f\.wage_alloc==='number'/);
  assert.match(source, /finance\.wage_alloc/);
  assert.match(source, /Wage Allocation/);
  assert.match(source, /K\/week/);
  assert.match(html, /else if\(key==='wage_alloc'\)/);
  assert.match(html, /Wage Cap နဲ့ မတူသော optional field/);
});

test("Finance renderer discovers existing TV and sponsorship revenue from monthly ledger records", () => {
  const start = html.indexOf("function renderManager()");
  const end = html.indexOf("function wireNumberFields()", start);
  const source = html.slice(start, end);
  assert.match(source, /tv|television|broadcast|shirt|jersey|kit|merch/i);
  assert.match(source, /TV Revenue/);
  assert.match(source, /Sponsorship Revenue/);
  assert.match(source, /tvLedgerCount/);
  assert.match(source, /sponsorLedgerCount/);
  assert.match(source, /Array\.isArray\(f\.ledger\)/);
  assert.match(source, /x\.kind===\'tv\'/);
  assert.match(source, /x\.kind===\'sponsor\'/);
  assert.match(source, /finance\.extra\./);
  assert.match(source, /Object\.keys\(f\)/);
  assert.match(html, /if\(key==='extra'\)/);
});

test("Finance ledger editor exposes only existing numeric records and writes back to the original ledger amount", () => {
  assert.match(html, /function renderFinanceLedgerPanel\(finance\)/);
  assert.match(html, /Array\.isArray\(finance\.ledger\)/);
  assert.match(html, /typeof x\.entry\.amount==='number'/);
  assert.match(html, /function wireFinanceLedgerEditor\(\)/);
  assert.match(html, /finance\.ledger\?\.\[i\]/);
  assert.match(html, /renderFinanceLedgerPanel\(f\);\$\('managerFields'\)\.insertAdjacentHTML\('beforeend',renderCoachWalletLedgerPanel\(c\)\);wireNumberFields\(\);wireFinanceLedgerEditor\(\);wireCoachWalletLedgerEditor\(\)/);
  assert.match(html, /Record အသစ်မဖန်တီးပါ/);
});


test("Finance ledger editor updates only existing date and note fields", () => {
  assert.match(html, /id="financeLedgerDate"/);
  assert.match(html, /id="financeLedgerNote"/);
  assert.match(html, /typeof entry\.date==='string'/);
  assert.match(html, /typeof entry\.note==='string'/);
  assert.match(html, /entry\.date=date\.value/);
  assert.match(html, /entry\.note=note\.value/);
  assert.match(html, /date\.disabled=typeof entry\.date!=='string'/);
  assert.match(html, /note\.disabled=typeof entry\.note!=='string'/);
});

test("Finance ledger shows category totals from existing entries without inventing records", () => {
  assert.match(html, /const kindLabels=/);
  assert.match(html, /new Set\(entries\.map\(x=>typeof x\.entry\.kind/);
  assert.match(html, /const kindOrder=/);
  assert.match(html, /kindLabels\[kind\]/);
  assert.match(html, /rows\.reduce\(\(sum,x\)=>sum\+x\.entry\.amount,0\)/);
  assert.match(html, /Coach Wages/);
  assert.match(html, /Amount၊ Date၊ Note တို့ကို မူရင်း Save ထဲမှာ ရှိပြီးသား field များကိုသာ ပြင်မည်/);
  assert.match(html, /Monthly Cashflow · Latest 6 months/);
  assert.match(html, /current\.income\+=entry\.amount/);
  assert.match(html, /current\.expense\+=Math\.abs\(entry\.amount\)/);
  assert.match(html, /Record အသစ်မဖန်တီးပါ/);
});
