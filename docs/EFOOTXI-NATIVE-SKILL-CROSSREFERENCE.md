# efootxi native skill cross-reference — research only

Date: 2026-12-19

## Newly located public technical reference

A public GitHub repository, `SantiagoChenCN/efootxi`, contains a detailed 11.1.1-era native skill selector audit and the corresponding `player_skills.py` / `player_parameters.py` implementation. Its documentation identifies a specific Android `libUE4.so` SHA-256 and describes a 147-slot native player parameter layout. The repository's own notes explicitly distinguish native skill enum IDs from parameter-array indexes and state that the mapping is version-specific.

This is a valuable external reference, not proof that the Touchline IML save uses the same writer or semantics. It is not the original 73/efootxi application source and must not be treated as an authoritative IML schema.

## Selected name correspondences

The following are candidate name correspondences between the IML `_skills` string catalogue and the efootxi native enum. The ID and parameter index are taken from the external 11.1.1 reference, not inferred from the IML array.

| IML string ID | External native enum ID | External parameter index |
|---|---:|---:|
| scissorsFeint | 0 | 70 |
| doubleTouch | 1 | 107 |
| flipFlap | 2 | 71 |
| marseilleTurn | 3 | 72 |
| sombrero | 4 | 73 |
| crossOverTurn | 5 | 108 |
| stepOnSkillControl | 7 | 75 |
| tapTrick | 8 | 135 |
| momentumDribbling | 11 | 116 |
| accelerationBurst | 12 | 124 |
| magneticFeet | 13 | 130 |
| bulletHeader | 16 | 121 |
| blitzCurler | 18 | 120 |
| chipShotControl | 19 | 101 |
| dippingShot | 21 | 103 |
| risingShots | 22 | 104 |
| longRangeShooting | 23 | 109 |
| acrobaticFinishing | 27 | 79 |
| hellTrick | 28 | 80 |
| firstTimeShot | 29 | 81 |
| phenomenalFinishing | 30 | 114 |
| oneTouchPass | 32 | 82 |
| throughPassing | 33 | 110 |
| weightedPass | 34 | 83 |
| pinpointCrossing | 35 | 84 |
| edgedCrossing | 36 | 119 |
| outsideCurler | 37 | 85 |
| rabona | 38 | 86 |
| noLookPass | 39 | 98 |
| visionaryPass | 41 | 118 |
| phenomenalPassing | 42 | 122 |
| lowLoftedPass | 44 | 87 |
| gkLowPunt | 45 | 88 |
| gkHighPunt | 46 | 105 |
| longThrow | 47 | 89 |
| gkLongThrow | 48 | 90 |
| penaltySpecialist | 49 | 99 |
| gkPenaltySaver | 50 | 100 |
| gkDirectDefending | 53 | 126 |
| manMarking | 56 | 92 |
| trackBack | 57 | 93 |
| interception | 58 | 106 |
| blocker | 59 | 111 |
| aerialSuperiority | 60 | 112 |
| slidingTackle | 61 | 113 |
| longReachTackle | 62 | 125 |
| fortress | 64 | 115 |
| acrobaticClear | 65 | 94 |
| aerialForte | 66 | 123 |
| shadowHunt | 67 | 132 |
| captaincy | 69 | 95 |
| superSub | 71 | 96 |
| fightingSpirit | 72 | 97 |
| attackingSurge | 73 | 133 |

These rows are semantic cross-references only. They do not prove the IML `_skills` string is encoded as the same native enum, nor that toggling the IML string should set the listed parameter to 1.

## Comparison against the Sato 12 → 13 experiment

The Sato comparison remains the controlling IML evidence:

- 29 `_skills` string IDs were added.
- 59 live parameter indexes changed.
- Several external skill flag candidates that overlap the newly added string names did **not** change in that experiment (for example, momentumDribbling → external index 116, bulletHeader → 121, phenomenalFinishing → 114, phenomenalPassing → 122, attackingSurge → 133).
- Some other changed parameter indexes happen to match unrelated external skill flags (for example, 77, 81, 82, 85, 93, 99, 107 and 110), but the observed values changed to values greater than 1. The external native implementation treats its innate flags as binary 0/1 and overlays learned flags on a copy. This mismatch is a strong reason not to import its write behavior into IML.

Therefore the external mapping is useful for prioritizing future comparisons and understanding the native game model, but it is **not** a validated IML skill-to-parameter map.

## Current implementation decision

- The IML `_skills` string-ID array remains the primary saved skill list; unknown IDs and ordering are preserved.
- Touchline retains a **candidate-only** `skillParameterIndex` cross-reference because the editor previously exposed this behavior, but the native fork mapping is not proven to be the IML writer contract.
- To reduce risk, a candidate parameter flag is synchronized only when the existing IML slot already contains binary `0` or `1`. Any multi-valued slot (2–255), unusual integer, or malformed value is preserved and never overwritten by skill toggles.
- The manual sync action follows the same binary-only guard. This is a compatibility safeguard, not proof that the game uses the candidate mapping.
- Keep `additional_skill_id` read-only until its IML role and numeric encoding are established.
- Do not import the external five-slot learned-skill cap into the IML `_skills` array.
- A controlled in-game load test is still required before calling any candidate mapping verified.

## External references

- Public efootxi repository: https://github.com/SantiagoChenCN/efootxi
- Native skill selector audit: `docs/NATIVE_SKILL_SELECTOR.md`
- Native skill ID and parameter map: `gateway/work/tools/player_skills.py`
- 147-slot parameter layout: `gateway/work/tools/player_parameters.py`
- Skill compatibility evidence: `docs/skills-compatibility.md`
- Touchline Sato experiment: [SATO-SAVE-12-13-REVERSE-ENGINEERING.md](SATO-SAVE-12-13-REVERSE-ENGINEERING.md)


## Additional supplied IML Backup → Edited comparison (30-player save)

A separate supplied pair, `73ML-spurlatest-S3-20261202-backup.imlsave` and `73ML-spurlatest-S3-20261202-edited.imlsave`, was decompressed and matched by `(gameplayer row ID, serial)`. All 30 player identities matched. Twenty-eight player records had `_skills` changes; each changed record retained the same number of entries or added entries without any corresponding `parameters` index changes. Across the pair, no player's `additional_skill_id` changed, and no player's `parameters` array changed. This is stronger IML-format evidence that the checkbox target should remain `_skills`, not the external fork's numeric learned-skill IDs or parameter flags. It still does not prove that the target game activates every modified skill after loading.

## UI contract clarification

The Player Skills checkboxes now label each item `SAVE ID` rather than `ID-only`. They toggle the player's `_skills` string-ID list and schedule the local draft save. The UI notice records the 30-player comparison and explains that `PlayerSkill.bin` numeric IDs are not mapped into the IML string catalogue. The numeric `additional_skill_id` field and `parameters[0..146]` remain untouched by skill toggles. Do not remove this guard unless a controlled IML sample or matching game build establishes the exact mapping.
