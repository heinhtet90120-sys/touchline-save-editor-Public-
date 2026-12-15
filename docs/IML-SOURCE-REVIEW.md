# IML original-source review and engineering decisions

Date: 2026-12-15

This review separates the Independent Master League (IML) original app from Touchline Save Editor, which edits its `.imlsave` files. The supplied IML files are implementation references; they are not automatically interchangeable with the save editor's data model.

## Files reviewed

- `index.html`: IML shell titled `大师联赛`; it mounts `/ml.css` and `/ml.js`, plus `/mpeg1.js`. The companion `ml.css` and `ml.js` were not in the files supplied for this review, so the complete original app could not be reconstructed from this upload alone.
- `cards.js`: animated card layers activate only when visible/eligible, and video decoders are released when cards sleep or leave the page. This is a useful resource-lifecycle pattern for a memory-constrained mobile web app.
- `kickoff3d.js`: selects Earth texture resolution using GPU texture-size and device-memory signals, and caps renderer pixel ratio. This is an adaptive-quality pattern; the Three.js kickoff renderer itself is not part of save editing.
- `globe.js` and `land.js`: Canvas 2D globe/land rendering with idle prewarming and reduced drawing density during motion. Useful performance patterns, unrelated to `.imlsave` serialization.
- `mpeg1.js`: a custom MPEG-1 decoder for card video. It is not a save parser or an IML player-data schema.
- `pad.js`: pointer/keyboard/gamepad navigation, front-window gating, and `prefers-reduced-motion` support. Robust interrupted-input lifecycle is relevant to touch-first editor interactions.
- `phone-landscape.css`: targeted short-landscape phone layout rules; useful as a layout reference, not a stylesheet to layer blindly over the editor.
- `theme-ml.css`: consistent theme tokens and a restrained PES-style surface. It is a visual-system reference; wholesale adoption would conflict with the current Touchline design.
- `nav.json`: a calibrated IML AI-division-card screen position, not a general editor setting.

## Changes carried into Touchline

- Added `save-integrity.js` as a separate validator for the observed 73ML v1/schema-6 save shape. It checks root markers, fixed columns the current writer expects, 64-bit player identities, JSON object rows, 147 integer parameter slots, coach rows, and the first squad row. It warns on suspicious skills and unexpected squad counts.
- Import preflight runs before the row parser so a mismatched table layout is rejected before hard-coded row offsets are used.
- Undo/Redo now has both an eight-action cap and an estimated 32 MiB snapshot-payload cap, reflecting the original IML sources' emphasis on resource-aware rendering and explicit cleanup. The estimate is not a measurement of browser heap memory.
- Tactical XI clears drag state on `pointercancel`, preventing an interrupted Android gesture from leaving a stale drag active.
- Corrected Skill and Rating UI wording so the reference app's ten-slot picker is not confused with the native `.imlsave` `_skills` array, and screenshot-derived rating names are not represented as fully verified slot mappings.

## Deliberately not copied

The Three.js kickoff renderer, Canvas globe, land raster, card-video compositor, and MPEG-1 decoder are not included in the Save Editor. They implement the original IML game's rendering/media features, not `.imlsave` parsing or writing. Copying them would add GPU/memory cost and dependencies without improving save integrity.

## Validation boundary

Automated checks validate the observed save structure and editor behavior. They cannot prove that the target game accepts an edited save or that a skill/stat change has the intended in-game effect. That requires a duplicate save, a controlled single edit, export, and a real game load.