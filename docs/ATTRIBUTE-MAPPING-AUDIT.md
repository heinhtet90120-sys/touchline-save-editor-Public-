# Player attribute / parameter mapping audit

Audit date: 2026-12-19

## Scope

This audit checks the current named Attribute editor against the five IML save samples already supplied in the project Library. It does not alter the attribute index mapping.

## Samples inspected

| Save | Player rows | Parameters per player |
|---|---:|---:|
| 73ML-马德里竞技-S2-20261212-0852.imlsave | 26 | 147 |
| 73ML-马德里竞技-S3-20261214-1942.imlsave | 28 | 147 |
| 73ML-spur-S3-20261129-2343.imlsave | 30 | 147 |
| 73ML-spur-S3-modified-12-players.imlsave | 30 | 147 |
| 73ML-spur-S3-players-budget-manager-modified.imlsave | 30 | 147 |

All five files decompressed as GZIP UTF-8 JSON with the expected 73ml-save v1 / schema 6 root. Every player had exactly 147 integer parameter values. Across all 144 player records, all parameter values were within 0–255. The observed combined minimum was 0 and maximum was 216.

All players in these samples also had a 147-entry _careerplan_base_parameters array. Its observed values were also within the byte range.

## Current named Attribute controls

The app currently exposes 21 named rating controls, all writing directly to the corresponding `parameters[index]` value:

| Group | Label | Index |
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

The 21 current indices are unique and do not overlap the reserved 1–13 range used by the separate position-slot helper. The named controls validate 0–99; the raw editor remains 0–255.

## Cross-save comparison

The Spurs original save and its 12-player edited variants changed 12 players' `_overall`, `_iml_ca`, and `_iml_contract` fields. Their 147-entry `parameters` arrays did not change. This confirms those edits did not overwrite the named rating values.

Comparing the Atletico S2 and S3 saves by matching player serials found 19 common player records with changes. For the changed parameter values, the changed index set was exactly the same as the changed index set in each player's `_careerplan_base_parameters` array. This is consistent with those changes being progression / career-plan-related updates, not a clean one-attribute-at-a-time experiment.

## Confidence and limitations

- **High confidence:** all supplied samples use 147 integer parameter slots; values are byte-range; the current named controls write to the intended raw array index without changing other slots; named indices are unique and outside indices 1–13.
- **Medium confidence:** the current 21 labels are useful provisional names based on the user's earlier in-game screenshots and the existing sample comparison.
- **Not proven yet:** every label-to-index semantic mapping, the meaning of the remaining 126 slots, the relationship between current and career-plan baseline parameters, and whether every exported edit is reflected in-game.

No label/index remapping was made in this audit. Do not change the existing mapping based only on correlations between players or season saves. A definitive label check requires a controlled single-stat edit or before/after in-game screenshot for a known player. Preserve the current working editor until such evidence exists.
