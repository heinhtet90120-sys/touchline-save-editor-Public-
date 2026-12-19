import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('Squad Dashboard is reachable and renders only observed save metrics', () => {
  assert.match(html, /data-tab="dashboard"/);
  assert.match(html, /id="dashboard" class="tabpage hide"/);
  assert.match(html, /id="squadInsights"/);
  assert.match(html, /function renderSquadInsights\(\)/);
  assert.match(html, /renderPanel\('Squad Dashboard',renderSquadInsights\)/);
  assert.match(html, /dashAverageOverall/);
  assert.match(html, /dashWageTotal/);
});

test('Player Card Studio is reachable and opens the existing player editor', () => {
  assert.match(html, /data-tab="studio"/);
  assert.match(html, /id="studio" class="tabpage hide"/);
  assert.match(html, /id="studioCards"/);
  assert.match(html, /function renderCardStudio\(\)/);
  assert.match(html, /studioOpenPlayer\(Number\(el\.dataset\.cardOpen\)\)/);
});

test('new navigation tabs are wired to their renderers', () => {
  assert.match(html, /b\.dataset\.tab==='dashboard'&&root\)renderSquadInsights\(\)/);
  assert.match(html, /b\.dataset\.tab==='studio'&&root\)renderCardStudio\(\)/);
});

test('HTML has unique IDs and valid inline JavaScript syntax', () => {
  const ids = [...html.matchAll(/\\bid=["']([^"']+)["']/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML IDs must be unique');
  const scripts = [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/g)]
    .map(match => match[1]).filter(source => source.trim());
  assert.ok(scripts.length > 0, 'inline scripts should exist');
  for (const source of scripts) assert.doesNotThrow(() => new Function(source));
});
