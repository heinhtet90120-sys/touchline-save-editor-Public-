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

## Skill-layer interpretation after native-source cross-check

The nine original skills correspond to these parameter slots:

| Existing _skills ID | Parameter index | Save 12 | Save 13 |
|---|---:|---:|---:|
| cutBehindTurn | 74 | 1 | 1 |
| longRangeDrive | 77 | 1 | 6 |
| firstTimeShot | 81 | 1 | 13 |
| oneTouchPass | 82 | 1 | 11 |
| outsideCurler | 85 | 1 | 14 |
| trackBack | 93 | 1 | 19 |
| penaltySpecialist | 99 | 1 | 7 |
| doubleTouch | 107 | 1 | 6 |
| throughPassing | 110 | 1 | 2 |

This supports the user's observation: a mapped innate skill flag is not "any non-zero value"; it must be the binary enabled value 1. Eight of the nine original flags became non-binary in Save 13 while their string IDs remained present.

The 29 additions split into **26 native Player Skills** and **3 COM Playing Styles** (longBallExpert, earlyCross, mazingRun). The COM styles are a separate player-data category and should not be counted as native Player Skills. The player now has 35 selected native Player Skills in _skills, but the public efootxi-derived native implementation exposes 10 innate parameter flags plus 5 learned slots. Save 13 therefore requests 20 more native skills than that 15-slot layout can hold.

Both Sato records have an empty additional_skill_id array. The learned-slot numeric mapping is therefore not directly demonstrated by this pair; it is implemented from the native reference source and remains subject to an in-game duplicate-save test.

## Editor implications

1. The raw 147-parameter editor must continue to permit integer values 0–255 at every raw index. Restricting indices 1–13 to 0/1/2 would reject values present in the edited reference save.
2. The Player Skills screen now updates both the _skills string catalogue and the native game layer: up to 10 innate flags in parameters, then up to 5 native IDs in additional_skill_id.
3. A mapped innate skill is enabled only with parameter value 1. Arbitrary non-binary values are shown as RAW and can be repaired to 1 when that skill remains selected.
4. The Player Skills apply action refuses to exceed the native 10+5 capacity. It does not truncate the _skills list or silently drop requested skills.
5. COM Playing Styles are not written into native Player Skill slots; their existing IDs are preserved. Unresolved legacy skill IDs are read-only.
6. The separate natural-position helper still validates its own 0/1/2 representation. Do not apply it to slots that contain other codes; it should refuse rather than silently rewrite them.

## Validation limits

This is a structural before/after comparison of the two supplied saves. It does not identify the meaning of all 147 slots, prove the game accepted save 13, or prove each added skill appears in-game. Those require controlled single-variable save experiments and an in-game load check.
