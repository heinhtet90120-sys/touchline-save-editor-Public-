# Touchline Save Editor

Mobile-first, offline-capable browser editor for the verified 73eFootball save format.

## Supported format
- GZIP-compressed JSON with `format: 73ml-save` and `schema: 6`.
- Player, coach, squad, manager/finance metadata, known skills, natural-position slots, lineup and formation fields exposed by the interface.
- Unsupported formats/schema versions are rejected for editing rather than guessed.

## Editor features
- Player search and individual player editing.
- Bulk player selection and batch editing of Overall, CA, PA, Wage and Contract Until.
- Batch add/remove of known skill IDs, plus suggested Striker / Midfielder / Defender skill bundles.
- Optional batch removal of `superSub`.
- Manager attributes, wallet and club budget fields.
- Coach editor, squad shirt numbers, formation coordinates and natural-position tools.
- Original save backup and separate edited-save export.
- Structural validation and full GZIP/JSON round-trip equality check before download.

## Data safety
- Processing is local in the browser; save contents are not uploaded.
- 64-bit integer IDs/serials are parsed and serialized losslessly.
- Unknown tables and fields remain in the in-memory object and are retained during export.
- CA must not exceed PA; batch validation checks all selected players before applying changes.
- Export creates a separate `.imlsave` file and never overwrites the imported original.
- Structural validation cannot guarantee game acceptance. Always test on a copy and keep the original.

## Android / offline
1. Open the GitHub Pages link in current Chrome.
2. Import a copied `.imlsave` file.
3. Edit, validate, and export a separate save.
4. Use Chrome menu → **Add to Home screen** / **Install app**.
5. Open once online so the app shell is cached for offline use.

## GitHub Pages deployment
Settings → Pages → Deploy from a branch → `main` → `/(root)`.


## Local save management
- Five manual save slots are stored in the browser's IndexedDB.
- A debounced draft auto-save runs after editor changes and after import.
- Slots can be loaded, updated, and deleted from the Save Slots panel.
- Restored local slots can be validated and exported as a separate GZIP save.
- Local slots are device/browser-specific and may be lost if browser site data is cleared. Export important backups to a separate file.
- Undo/redo is not yet implemented; do not assume auto-save is a reversible history.


## Player attribute editing

- Named progression fields: `level_info.level` and `level_info.level_limit` are editable with validation.
- The 147 raw player parameter slots are editable by index only and constrained to the observed 0–255 range. Attribute names are not mapped yet, so the UI does not guess labels.


## Player editor UI update (2026-12-14)

The player skill picker is grouped into Dribbling, Shooting, Passing, Defending, Goalkeeper, and Other / Mental categories using the known string skill IDs. The save's numeric `additional_skill_id` list is displayed read-only and preserved because its ID-to-name mapping is not verified. The 147 `parameters` and `_careerplan_base_parameters` arrays remain index-only; no screenshot-derived values are written into them. Fitness, injury, morale, and six-attribute radar values are not exposed as editable controls until their save-field mapping is confirmed.


## Grouped Rating Attributes Editor

Added a Player Details rating editor based on the supplied 73ML Nico Paz screenshot/save comparison. It exposes Technical rating slots `14,15,17–28` and Physical rating slots `34–40` as index-labelled numeric controls (0–99). Slot `16` is omitted from this editor because the comparison showed a constant `40` sentinel-like value. Individual stat-name mapping is not claimed; the raw 147-slot editor remains available for advanced inspection. Changes write only to `parameters` and preserve `_careerplan_base_parameters`.


## Named player rating editor (2026-12-15)

The player screen now exposes named fields in four groups, using the Nico Paz in-game rating screenshot and the supplied schema-6 sample value sets as the reference. These mappings are applied to every player record, not only Nico Paz:

| Group | Display name | Parameter index |
|---|---|---:|
| Attack | Attacking Awareness | 14 |
| Attack | Ball Carrying | 17 |
| Attack | Ball Control | 18 |
| Attack | Close Control | 19 |
| Attack | Shooting | 20 |
| Attack | Heading | 23 |
| Attack | Set Piece Taking | 24 |
| Attack | Curve | 28 |
| Passing | Low Pass | 21 |
| Passing | Lofted Pass | 22 |
| Defending | Defensive Awareness | 15 |
| Defending | Ball Winning | 27 |
| Defending | Aggression | 25 |
| Defending | Defensive Engagement | 26 |
| Physical | Pace | 34 |
| Physical | Acceleration | 38 |
| Physical | Physical Contact | 35 |
| Physical | Body Control | 36 |
| Physical | Kicking Power | 37 |
| Physical | Jumping | 39 |
| Physical | Stamina | 40 |

Each named input writes directly to its mapped `parameters[index]` using the existing change handler, validation (integer 0–99), row serialization and dirty-state tracking. The advanced raw 147-slot editor remains available. The mapping is inferred from the screenshot's displayed values and the sample player's raw parameter value sets; a controlled one-stat before/after save pair or game acceptance test is still recommended before treating this as independently verified for every game build.


## Engineering hardening (2026-12-15)

- Lossless integer parsing now uses a collision-resistant temporary marker, so ordinary save strings that resemble the old BigInt sentinel are not converted into integers.
- Natural-position bulk edits preflight every player before writing, and update only the live `parameters[1..13]` position slots. The career-plan baseline array is preserved because its relationship to live position proficiency has not been verified.
- Regression tests for signed 64-bit values, marker-like strings, nested values, decimals and exponent notation can be run with `node --test tests/lossless-json.test.mjs`.
- Skill edits remain explicitly unverified in-game. The separate `editor.zip` reference shows a distinct innate/additional skill presentation and a game-side player-detail API, but it does not establish that its numeric skill-card IDs map to the save editor's `_skills` strings or `additional_skill_id` values.


## 73football reference audit (2026-12-15)

The supplied 73football reference files were inspected. Its `editor-core.js` limits that app's separate 10-slot skill picker to 10 unique choices; this is not evidence that the `.imlsave` player `_skills` array itself has a 10-item cap. Across 28 archived user saves (774 player records), 73 distinct `_skills` string IDs were observed and some arrays contain up to 29 entries. Touchline no longer truncates or rejects those arrays based on the reference UI limit. It preserves existing order, prevents duplicates, and includes all 73 observed IDs in the selectable catalog.

The reference `editor-util.js` resolves labels through a runtime `schema.skills` catalog, while `editor-pos.js` edits a separate `player.aptitudes` structure. The `editor.zip` `R2_SKILL` values are explicitly skill-card IDs from `idl_rogue_draw.SKILL_POOL`, not `.imlsave` string IDs, so they were not copied as a numeric mapping. The APK's protected Python bytecode did not expose a verified `additional_skill_id` mapping. The save editor therefore edits the existing `_skills` string array and keeps numeric `additional_skill_id` read-only. This is a best-supported save-field path from the archived save structure, but in-game effect still needs a controlled game test. See [the full reference audit](docs/73football-reference-audit.md).


## Player tools update (2026-12-15)

- Read-only comparison for 2–3 selected players across Overall, CA, PA, wage, contract expiry, level, natural-slot count and additional-skill count.
- Browser-local favourites and recently viewed players, keyed by team label and player row ID/serial. These do not modify the save file and are device/browser-specific.
- Player Tools filters support text search, minimum/maximum Overall and All/Favourites/Recent views.
- Comparison, favourites and filters do not write to `.imlsave`. Training progression, booster, condition, stadium and numeric position/skill mapping remain withheld from save-writing controls until the relevant schema is verified.


## Squad management tools (2026-12-15)

- Squad Dashboard derives player count, average Overall, total/average/highest recorded wage, and contract coverage from the imported save. It is read-only.
- Tactical XI Builder supports 4-3-3, 4-2-3-1, 4-4-2 and 3-5-2. Starting XI selections are stored as a browser-local draft keyed by team label; they do not modify the saved squad or formation. The XI list can be exported as plain text.
- Wage & Contract Center edits only the existing player._iml_contract.wage and player._iml_contract.until fields. It supports per-player and selected-player batch edits with integer range checks (0–65535).
- The editor uses the same existing wage/contract paths already exposed by Player Editor and Bulk Edit. Values retain the game's native units; the UI does not infer currency or date semantics. Export remains a separate action and the imported original is not overwritten.


## Premium UI refresh (2026-12-15)

- Updated the visual system with a dark glass dashboard, teal/cyan accents, ambient background glow, sticky translucent navigation, animated page transitions, hover lift/glow states, polished form controls, and a pitch-inspired Tactical XI surface.
- Added responsive layouts for small Android screens and `prefers-reduced-motion` support. The refresh is CSS-only and does not change save parsing or editing logic.


## Player-to-formation recommendation map (2026-12-15)

- Select a player and one of four formations (4-3-3, 4-2-3-1, 4-4-2, 3-5-2) to display all 11 role slots on a pitch diagram.
- The three strongest non-goalkeeper roles glow; the next tier is shown separately. Scores are heuristic estimates based on the current attribute-weight model, not the game's official position rating.
- GK uses Overall as a clearly labelled proxy because a verified goalkeeper-attribute model is not available. LM/RM/LWB/RWB are approximated with nearby supported models and labelled as such.
- The existing position-ranking list remains available below the formation map. This tool is read-only and does not alter the save.


## Transactional Undo / Redo (2026-12-15)

- Save edits keep up to 8 lossless in-memory snapshots per imported/local save session.
- Undo and Redo buttons are available in the header; Ctrl/Cmd+Z, Ctrl/Cmd+Y and Ctrl/Cmd+Shift+Z are supported outside text-entry fields.
- Bulk actions are grouped into one history entry instead of one entry per player.
- A new edit after Undo clears the redo branch. Importing a different save or loading a local slot starts a fresh history session.
- Undo/Redo restores the full schema-6 save root, reparses player/coach rows, refreshes editor views, and schedules the local draft auto-save. The imported original remains untouched.
- History is session-local and bounded for Android memory use; the five manual save slots remain the durable backups.

## Integrity validation and Android memory budget (2026-12-15)

- Import preflight checks the supported root markers (`73ml-save`, v1, schema 6), the table column order used by the editor, signed 64-bit player IDs/serials, JSON object rows, and 147 integer parameter slots (0–255). Malformed required structures are rejected before row editing begins. Suspicious skill arrays and unexpected squad counts are reported as warnings.
- Unknown tables and player fields are not rewritten by the validator. They remain in the save root and are preserved by the lossless export path.
- Undo/Redo is bounded by both 8 actions and an estimated 32 MiB of UTF-16 snapshot payload, whichever limit is reached first. This is a conservative payload estimate, not an exact browser heap measurement. Older history is evicted first; an oversized snapshot clears history instead of allowing unbounded memory growth.
- The Skill picker contains 73 string IDs observed across archived saves. The separate 73football app's 10-slot picker is not applied as a limit to the `.imlsave` `_skills` array. Numeric `additional_skill_id` remains read-only because its mapping is not verified.
- Rating labels for parameter slots 14–28 and 34–40 are provisional. Screenshot/value-set comparison supports the ranges, but duplicate values prevent every displayed label from being uniquely tied to an index. The bracketed numeric slot is the actual write target. A controlled one-stat in-game before/after save pair is required to verify individual labels.
- Tactical XI clears drag state on `pointercancel`, preventing an interrupted Android gesture from leaving stale drag state.
- Automated checks validate the observed schema shape; they do not replace loading an edited duplicate in the target game. Game-level acceptance is not claimed.
