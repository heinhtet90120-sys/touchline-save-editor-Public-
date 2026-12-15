# Final engineering hardening review

Date: 2026-12-15

## Reference boundary

- 73efootball is the primary reference for the observed skill catalogue and player/position editing workflow. Its own 10-slot skill picker and aptitude model are not treated as the native .imlsave representation.
- efootxi release notes describe player editing, extra skill/booster slots, playing-style editing and player level-cap controls. Its application source is private; its public notes do not establish the .imlsave field mapping. Those features are not copied into unverified save fields.

## Supplied save files directly inspected

Three supplied GZIP JSON saves were inspected:
- 73ML-马德里竞技-S2-20261212-0852.imlsave: 26 players, 74 coaches.
- 73ML-马德里竞技-S3-20261214-1942.imlsave: 28 players, 74 coaches, 5,624 career-plan rows, 22,164 player-rating rows, 76 rating-round rows and 29 telemetry rows.
- 73ML-spur-S3-players-budget-manager-modified.imlsave: 30 players, 74 coaches.

All three use 73ml-save, v1, schema 6, GZIP-compressed UTF-8 JSON. The actual coach table columns are coach_id, serial, json (not id, serial, json). The squad table columns are squad_id, json.

## Critical compatibility fixes

1. **Coach table schema:** corrected the shared validator to require the real coaches.coach_id column. Earlier tests used the wrong id column and therefore did not represent the supplied saves.
2. **Manager wallet compatibility:** the two Atlético saves contain an object wallet (balance_eur, salary_total_eur, ledger); the supplied modified Spurs save contains a numeric wallet (9000000). The UI and validator now support both without changing the stored shape.
3. **CA / PA semantics:** supplied files include records with CA greater than PA (for example 165 / 155). Removed the incorrect CA <= PA rule from bulk editing and validation. Each value is still range-checked independently.
4. **Import safety:** the full shared validator now runs before parseRows() on imported saves, manual slots and auto-save drafts. This prevents hard-coded row offsets from being read before the expected table schema has been confirmed.
5. **Input validation:** manager attributes, wallet/budget, player core fields and coach tactical values are range-checked before mutation. Invalid inputs are rejected without writing partial data.
6. **History and local recovery:** supported mutations continue to use lossless snapshot history and local draft scheduling.

## Kept safe / intentionally unmapped

- Original save bytes are not overwritten; export is a separate .imlsave.
- 64-bit player and coach IDs/serials are preserved with lossless JSON.
- Unknown tables, JSON properties and untouched rows remain in the root object.
- _skills remains a string-ID array. The observed 73-ID catalogue is used, unknown IDs are preserved, and native arrays are not capped at the reference UI's ten slots.
- Numeric additional_skill_id, play_style codes, and named rating index mappings remain unmodified/read-only where semantics are not proven.
- Natural Positions changes only observed slot values 1 -> 2 and never unlocks 0.
- The provisional rating labels continue to display their raw parameter index and warning. The 147-slot raw editor remains the authoritative index-based control.
- Manager and finance metadata are edited only in existing keys found in supplied saves.

## Verification boundary

CI tests verify parser/validator logic, actual column names, both wallet encodings, independent CA/PA values, input validation wiring, history behavior and removed-feature regressions. GZIP export is round-trip checked. No automated test can prove the target game accepts every changed field; a controlled in-game load test is still required for skills, rating slots and any game-side effect.
