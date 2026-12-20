# Touchline Save Editor

Mobile-first, local-only Android PWA for editing the supported 73eFootball / 73ML save format.

## Current tools

- **Player Editor:** Overall, CA/PA, wage, contract, years, market value (when mapped), shirt number, level, skill IDs, provisional named rating fields, and all 147 raw parameter slots.
- **Bulk Edit:** select players and batch-edit Overall, CA, PA, wage, contract, and known skills. Includes role-based skill presets and optional removal of `superSub`.
- **Wage & Contracts:** individual and selected-player batch editing using the save's existing `_iml_contract.wage` and `_iml_contract.until` fields.
- **Manager & Finance:** manager attributes, wallet (supports both numeric and balance/salary object forms observed in supplied saves), salary total where present, transfer/starting budget, detected TV/broadcast plus shirt/jersey/kit/merch revenue fields when those numeric keys exist in the save's finance metadata, and category totals for existing TV, sponsorship, matchday, transfer-in/out, wages and operating-cost ledger entries. Unknown or absent keys are not invented.
- **Natural Positions:** raises only existing available position slots (1) to Natural (2); locked slots (0) are never unlocked.
- **Coaches:** inspect coach records, identify the assigned coach using ID + serial, and edit observed style values.
- **Save Slots:** five browser-local IndexedDB slots plus an auto-save draft.
- **Undo / Redo:** up to eight lossless snapshots, bounded by an estimated 32 MiB payload budget.
- **Player Card Studio:** searchable, sortable read-only player cards with squad MVP / top-potential spotlights and local appearance settings.
- **Validation / Export:** structural validation and GZIP round-trip comparison before exporting a separate `.imlsave` copy.

The Tactical XI Builder, Formation/Lineup editor, Player Tools, Player Comparison/Favorites, Position Recommender, Squad Dashboard, Additional Positions editor and AI Transfer Hub remain outside the current navigation. Player Card Studio remains available; redundant read-only analysis tabs are not exposed.

## Native skill research

See [efootxi Native Skill Cross-reference](docs/EFOOTXI-NATIVE-SKILL-CROSSREFERENCE.md) for the newly found external 11.1.1 native ID/parameter table and why it is kept read-only rather than applied to IML without matching-format proof.

See [efootballfile fork audit](docs/EFOOTBALLFILE-REPO-AUDIT.md) for the review of the Windows gameplay-automation fork and why its screen-training code is not an IML save writer.

## Finance field research

See [Finance Ledger Audit](docs/FINANCE-LEDGER-AUDIT.md) for the fields and ledger categories directly observed in a supplied save, including the fields that remain unverified and are therefore not fabricated by the editor.

## Data safety

- Save processing stays in the browser; no save contents are uploaded.
- The imported original is never overwritten. Export produces a separate edited file.
- 64-bit IDs and serials are parsed and serialized losslessly.
- Unknown JSON fields, unknown tables and untouched rows are retained.
- The validator checks the observed 73ml-save v1 / schema 6 structure, exact gameplayers / coaches / squads column names (coach_id on the coach table), unique ID+serial pairs, player fields, manager/finance metadata, JSON rows and all 147 parameter slots.
- GZIP integrity is checked by the browser's decompressor. No separate application-level checksum field has been confirmed in the supplied save.
- Structural validation does not prove the target game accepts the modified save. Always test an exported duplicate in the game and keep the original.

## Verified format boundary

The inspected saves use GZIP-compressed UTF-8 JSON with root marker `format: "73ml-save"`, `v: 1`, `schema: 6`. The current editor only writes this supported schema. Other save formats are not guessed or modified.

### Skills

The supplied saves contain 73 distinct `_skills` string IDs across 28 archived saves (774 player records), but this array is not the game's only skill storage layer. The Player Skills screen now keeps `_skills` as the editor catalogue while synchronizing actual native state: up to 10 innate skill flags in the 147-element `parameters` array, followed by up to 5 learned native IDs in `additional_skill_id`. This 10+5 layout and the learned-slot field are based on a public efootxi-derived native implementation; the Sato Save 12 → 13 comparison independently confirms nine IML skill-to-parameter links and that enabled innate flags must be exactly 1. The editor writes learned IDs only through the Player Skills screen (there is no separate Additional Skills editor), updates `is_skill_added` when learned slots change, and refuses to exceed the 10+5 capacity rather than truncating or silently dropping skills. COM Playing Styles (earlyCross, incisiveRun, longBallExpert, mazingRun, trickster) are kept separate from Player Skills and preserved without being written into native skill slots. Unresolved legacy IDs remain read-only. The supplied IML samples have empty `additional_skill_id` arrays, so learned-slot export still requires a duplicate-save in-game test; do not treat every skill effect as physically verified. CA and PA are validated independently: supplied saves contain valid records where CA is greater than PA, so the editor does not impose a false CA ≤ PA rule.

### Player ratings and raw parameters

The named Attack / Passing / Defending / Physical labels are provisional, based on a Nico Paz screenshot and matching save-value sets. The actual parameter index is displayed beside each label. Do not treat every label-to-index mapping as independently verified. The advanced editor exposes all 147 raw slots by index. Raw editing accepts 0–255 safe integers; existing unusual values remain preserved on import and the integrity validator warns when they are outside the commonly observed byte range. Position slots 1–13 use the observed 0=Locked, 1=Available, 2=Natural states only where present. Existing values outside that set are read-only in the Position Slot controls and must be changed through the raw index editor; they are never silently normalized. Parameter edits and skill edits schedule a local draft save. The editor also preserves expanded/collapsed details when a player panel is re-rendered. Index 47 is annotated as Height (cm) based on a matching before/after in-game sample; other raw indexes remain unmapped until independently verified. Position Proficiency slots are exposed separately as parameters[1]–parameters[13], with observed values 0=Locked, 1=Available, 2=Natural. Position slot labels are shown directly in the Player Editor; the separate read-only Position Recommender is intentionally not exposed in the main navigation. Verify positional labels in-game before treating them as definitive. When a position slot is deliberately edited through the UI, the same slot in `_careerplan_base_parameters` is updated when that 147-slot base array exists, preventing the two position representations from drifting. A malformed base array blocks the edit rather than being overwritten. Skills are edited through the existing native _skills identifier list, preserving unrecognized IDs. The provisional rating controls use 0–99.

### Manager and finance fields

Manager / finance values are edited in the existing game metadata keys (iml_coach_v1 and iml_finance_v1). Supplied saves show two real wallet encodings: a numeric wallet balance, and an object containing balance_eur, salary_total_eur and a ledger. The editor preserves the encoding already present and does not convert one shape into the other. Salary total is shown only when that field exists.

## Android / offline

1. Open the GitHub Pages URL in current Chrome on Android.
2. Import a copy of the `.imlsave` file.
3. Edit, validate, then export a separate copy.
4. Use Chrome's menu → **Install app** / **Add to Home screen**.
5. Open the app online once so its shell is cached for offline use.

The PWA is not an APK. A Trusted Web Activity wrapper can be considered after the Pages domain and signing identity are configured.

## Tests

Run the browser-independent regression tests with Node.js:

```bash
node --test tests/*.test.mjs
```

Automated tests cover lossless JSON integers, history behavior, skill-array handling, save integrity, feature-removal regressions, and edit-history wiring. They do not replace a real target-game acceptance test.
