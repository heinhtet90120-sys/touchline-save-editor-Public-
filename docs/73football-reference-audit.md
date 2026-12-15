# 73football reference files: findings applied to Touchline Save Editor

These notes record what was directly supported by the user-supplied files and what remains unverified. The reference APK/app is not the same thing as the offline `.imlsave` editor, so its API-side data model must not be silently treated as the save-file schema.

## Source files inspected

- `editor-core.js`
  - Its `skills(choices, ids)` helper allows at most 10 selections in that reference app's own ten-slot editor UI, ignores empty slots, resolves selections through a supplied ID list, and rejects duplicate IDs. This UI limit is not proof of a 10-item cap on the different `.imlsave` `_skills` array.
  - Its position helper maps a main-position enum to an aptitude-array index. This is for the reference editor's `player.aptitudes` model, not proof that `.imlsave` `parameters[1..13]` has the same ordering.
- `editor-util.js`
  - Resolves skill labels by looking up IDs in `schema.skills`.
  - Displays `player.skills` as IDs mapped through the schema catalog.
  - This proves the reference UI expects a runtime schema catalog; it does not reveal that catalog's actual ID values in the supplied file.
- `editor-pos.js`
  - Edits a separate `player.aptitudes` array and uses `schema.aptitudes` / `schema.positions`.
  - Not copied into the save editor's raw parameter slots because the underlying representations are not established as equivalent.
- `editor-store.js`, `editor-compare.js`
  - Favourites/recently viewed and read-only player comparison. No save skill encoding or write path.
- `stadium-editor.js`
  - Stadium-specific UI; unrelated to player skill serialization.
- `app.imy`
  - Contains protected Python bytecode modules such as `player_editor.pyc`, `iml_player.pyc`, and `iml_ability.pyc`, plus a compressed player-name catalogue.
  - The supplied package does not expose readable source for the skill write path or a verified mapping from skill names to `.imlsave` numeric IDs. It was not used to invent a mapping.
- `editor.zip` / `player-editor.zip`
  - Useful UI/API reference assets, but they do not prove how the offline save's `_skills` or `additional_skill_id` fields are consumed by the game.

## Changes applied

- Added a shared `mergeSkillIds` helper to the app.
- Individual and bulk changes prevent duplicate string IDs and preserve the existing array order.
- The reference app's ten-choice UI cap is no longer applied to the serialized `_skills` array: archived saves contain players with more than 10 entries (up to 29 in the inspected archive set).
- Scanned 28 archived `.imlsave` files covering 774 player records. The combined observed `_skills` catalog contains 73 distinct string IDs, including legacy/case-sensitive goalkeeper IDs and additional styles such as `attackTrigger`, `blitzCurler`, `magneticFeet`, `noLookPass`, `scotchMove`, `shadowHunt`, `tapTrick`, and `trickster`. All 73 observed IDs are now selectable.
- Existing unknown IDs are preserved and can still be removed; they are not silently truncated.
- Added regression tests for native arrays over 10 entries, order preservation, duplicate handling, observed IDs, and preservation of unknown IDs.

## Important limitation

The current app edits the save's existing `_skills` string-ID array. The archived 2026-12-12 Atlético save contains 49 distinct `_skills` strings across 26 players. Across all 28 archived saves, 774 player records yielded 73 distinct `_skills` strings; some arrays contain up to 29 entries. Every `additional_skill_id` array was empty across those 774 records. A previous generated Spurs edited copy changed `_skills` for 28 players while leaving `additional_skill_id` unchanged; that comparison confirms only what the editor wrote, not that the game accepted the change. The numeric `additional_skill_id` mapping remains unverified and read-only. A controlled before/after save created by changing one skill in-game is still the definitive test of game-side effect.


## Formation recommendation UI

Touchline now includes a player-selected formation map for four formations. It maps formation role aliases (for example LCB → CB and DM-L → DM) onto the existing attribute-weight model and highlights the player's three strongest non-GK roles. GK is displayed as an Overall proxy, and LM/RM/LWB/RWB are approximated with nearby models. This is a coaching aid, not a game-derived official rating. The feature is read-only.
