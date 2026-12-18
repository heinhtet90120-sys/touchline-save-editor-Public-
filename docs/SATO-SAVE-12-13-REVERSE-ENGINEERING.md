# Sato Save 12 → 13: verified structural comparison

## Files and format

- Original: `Touchline-Edited-Save.imlsave (12)`
- Edited: `Touchline-Edited-Save.imlsave (13)`
- Both are GZIP-compressed UTF-8 JSON with root marker `73ml-save`, version 1, schema 6.
- Both contain 26 `gameplayers` rows, 147 `careerplan` rows, 72 coaches, 5,039 player-rating rows, 15 rating-round rows, and 6 match-telemetry rows.
- Comparing the complete parsed JSON documents found exactly one changed leaf: `tables.gameplayers.rows[25][2]`, the JSON payload of the player record at row index 25.
- No other table, row, root metadata, squad, coach, or career-plan record changed.

## Exact player record

- Table row ID: `105880876118884`
- Serial: `1500000033`
- No `name`, `name_en`, or `player_name` field was present in either version.
- The player's `_skills` array grew from 9 to 38 entries.
- All 9 original skill IDs remain; none were removed.
- 29 IDs were added:

```text
momentumDribbling
stepOnSkillControl
scissorsFeint
marseilleTurn
risingShots
phenomenalFinishing
longRangeShooting
dippingShot
bulletHeader
chipShotControl
acrobaticFinishing
sombrero
hellTrick
crossOverTurn
pinpointCrossing
weightedPass
phenomenalPassing
longBallExpert
lowLoftedPass
edgedCrossing
earlyCross
attackingSurge
captaincy
magneticFeet
mazingRun
tapTrick
shadowHunt
visionaryPass
attackTrigger
```

## Parameter differences

Exactly **59 of 147** `parameters` values changed (not 60).

| Index | Before | After |
|---:|---:|---:|
| 0 | 11 | 19 |
| 1 | 2 | 3 |
| 2 | 2 | 3 |
| 3 | 2 | 3 |
| 4 | 2 | 3 |
| 5 | 2 | 4 |
| 7 | 2 | 9 |
| 8 | 2 | 8 |
| 9 | 2 | 6 |
| 10 | 0 | 4 |
| 11 | 0 | 2 |
| 12 | 2 | 7 |
| 13 | 0 | 3 |
| 14 | 72 | 75 |
| 15 | 55 | 56 |
| 16 | 40 | 42 |
| 17 | 88 | 89 |
| 18 | 88 | 89 |
| 19 | 90 | 93 |
| 20 | 76 | 79 |
| 21 | 77 | 79 |
| 22 | 69 | 70 |
| 23 | 46 | 48 |
| 24 | 53 | 55 |
| 25 | 63 | 66 |
| 26 | 59 | 62 |
| 27 | 68 | 69 |
| 28 | 71 | 73 |
| 29 | 40 | 42 |
| 30 | 40 | 43 |
| 31 | 40 | 44 |
| 32 | 40 | 45 |
| 33 | 2 | 3 |
| 34 | 84 | 86 |
| 35 | 63 | 65 |
| 36 | 83 | 85 |
| 37 | 79 | 82 |
| 38 | 86 | 89 |
| 39 | 57 | 59 |
| 40 | 82 | 84 |
| 41 | 1 | 6 |
| 42 | 1 | 7 |
| 46 | 19 | 14 |
| 47 | 171 | 172 |
| 48 | 65 | 66 |
| 49 | 2 | 9 |
| 61 | 13 | 17 |
| 62 | 0 | 10 |
| 64 | 0 | 11 |
| 66 | 0 | 12 |
| 77 | 1 | 6 |
| 81 | 1 | 13 |
| 82 | 1 | 11 |
| 85 | 1 | 14 |
| 93 | 1 | 19 |
| 99 | 1 | 7 |
| 107 | 1 | 6 |
| 110 | 1 | 2 |
| 145 | 0 | 2 |

The first 14 values were:

- Before: `[11,2,2,2,2,2,0,2,2,2,0,0,2,0]`
- After: `[19,3,3,3,3,4,0,9,8,6,4,2,7,3]`

This proves that these raw slots can contain values above 2 in the edited save. It does **not** establish the semantic meaning of each parameter index or the exact mapping between any parameter and any added skill.

## Career-plan baseline

The player's `_careerplan_base_parameters` array is byte-for-byte equal between the two saves. The separate `careerplan` table also has no changes. The observed skill additions and current parameter changes therefore occurred in the player's live JSON payload, not in the career-plan baseline or career-plan table.

## Editor implications

1. The raw 147-parameter editor must permit integer values 0–255 at every raw index. Restricting indices 1–13 to 0/1/2 would reject values present in the edited reference save.
2. The app's raw parameter editor has been changed to write directly to `o.parameters[j]`, with the existing history and draft-autosave flow.
3. The separate natural-position helper still validates its own 0/1/2 representation. Do not apply it to slots that contain other codes; it should refuse rather than silently rewrite them.
4. Skills are stored in the player's `_skills` string-ID array in this comparison. The 29 new skill IDs can be documented as observed valid IDs for this save format. This comparison alone does not prove a skill-to-parameter index mapping.
5. Do not auto-sync `_skills` to parameter bits or rewrite the 147 values when toggling a skill. Preserve unknown skill IDs and untouched parameter values.

## Validation limits

This is a structural before/after comparison of the two supplied saves. It does not identify the meaning of all 147 slots, prove the game accepted save 13, or prove each added skill appears in-game. Those require controlled single-variable save experiments and an in-game load check.
