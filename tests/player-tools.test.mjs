import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const html = await readFile(resolve(here, "../index.html"), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const appScript = scripts.find((s) => s.includes("'use strict'"));
assert.ok(appScript, "main app script must exist");

test("main app JavaScript parses", () => {
  assert.doesNotThrow(() => new Function(appScript));
});

test("Player Tools has been removed",()=>{
 for(const token of ["Player Tools","Player Finder","data-tab=\"tools\"","id=\"tools\"","toolsSearch","toolsPlayerList","renderPlayerTools","playerToolKey","recordRecent","compareBtn","toggleFavorite"])assert.ok(!html.includes(token),"unexpected Player Tools token "+token);
});
