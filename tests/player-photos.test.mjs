import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [html, helper, mapText, sw] = await Promise.all([
  readFile(new URL("../index.html", import.meta.url), "utf8"),
  readFile(new URL("../player-photos.js", import.meta.url), "utf8"),
  readFile(new URL("../player-photo-map.json", import.meta.url), "utf8"),
  readFile(new URL("../sw.js", import.meta.url), "utf8")
]);
const map = JSON.parse(mapText);

test("player portraits use a verified local name-to-ID map and a safe image host", () => {
  assert.ok(Object.keys(map.players || {}).length >= 2500);
  for (const [name, id] of Object.entries(map.players)) {
    assert.ok(name.length > 1);
    assert.match(String(id), /^\d+$/);
  }
  assert.match(helper, /images\.fotmob\.com\/image_resources\/playerimages/);
  assert.match(helper, /TouchlinePlayerPhotos/);
});

test("player portraits render in the player list and selected-player editor", () => {
  assert.match(html, /playerPhotoMarkup\(x\.n\)/);
  assert.match(html, /playerPhotoMarkup\(playerLabel\(i\),'large'\)/);
  assert.match(html, /loading="lazy"/);
  assert.match(html, /onerror="this\.remove\(\)"/);
  assert.match(html, /playerPhotoLoadStarted/);
});

test("portrait lookup assets are included in the versioned offline shell", () => {
  assert.match(sw, /touchline-save-editor-v57/);
  assert.match(sw, /player-photos\.js\?v=1/);
  assert.match(sw, /player-photo-map\.json\?v=1/);
});
