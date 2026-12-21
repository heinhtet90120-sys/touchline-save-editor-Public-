import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [sw, html, manifest] = await Promise.all([
  readFile(new URL("../sw.js", import.meta.url), "utf8"),
  readFile(new URL("../index.html", import.meta.url), "utf8"),
  readFile(new URL("../manifest.webmanifest", import.meta.url), "utf8")
]);

test("PWA shell cache is versioned with the current app icon references", () => {
  assert.match(sw, /touchline-save-editor-v57/);
  assert.match(sw, /73-save-editor-by-hein-icon\.jpg\?v=47/);
  assert.match(html, /73-save-editor-by-hein-icon\.jpg\?v=47/);
  assert.match(manifest, /73-save-editor-by-hein-icon\.jpg\?v=47/);
  assert.doesNotMatch(sw + html + manifest, /touchline-save-editor-v44|icon\.jpg\?v=44/);
});

test("PWA shell precaches the editor modules and manifest", () => {
  for (const asset of ["./index.html", "./history-core.js", "./save-integrity.js", "./stadium-ui.css", "./player-card-studio.css", "./player-photos.js?v=1", "./player-photo-map.json?v=1", "./manifest.webmanifest"]) {
    assert.ok(sw.includes(asset), "missing PWA shell asset: " + asset);
  }
});
