# IML Player Skills ↔ native parameter cross-reference

Date: 2026-12-21

## Result

The earlier conclusion that no skill-to-parameter link could be used in IML was too conservative. Rechecking the supplied Sato 12 → 13 pair alongside the other supplied IML saves revealed a direct correspondence for the nine skills already present in Sato Save 12.

In Save 12, all nine existing _skills IDs had value **1** at the corresponding native skill parameter index:

| IML _skills ID | parameters[index] |
|---|---:|
| cutBehindTurn | 74 |
| doubleTouch | 107 |
| firstTimeShot | 81 |
| longRangeDrive | 77 |
| oneTouchPass | 82 |
| outsideCurler | 85 |
| penaltySpecialist | 99 |
| throughPassing | 110 |
| trackBack | 93 |

In Save 13, those same nine _skills IDs remained enabled, but eight of their parameter values were changed from 1 to non-binary values (6, 13, 11, 14, 19, 7, 6, 2); only cutBehindTurn → parameters[74] remained 1. This is consistent with the user's observation that changing a skill flag to arbitrary digits causes the in-game skill to stop appearing. The 29 newly added _skills IDs did not have their corresponding mapped native flags set in that comparison.

The Sato pair is not a single-variable test of every new skill, but it is direct IML evidence that the nine pre-existing skill strings and the listed parameter slots are linked. The efootxi native source supplies the wider 147-slot cross-reference. A separate check across six supplied save snapshots (162 player rows, with repeated players across snapshots) found the same 0/1 relationship for a number of additional skills, including cutBehindTurn, blocker, superSub, GK skills, noLookPass and several defensive skills.

## Mapped skills used by the editor

The native parameter indexes below are 0-based indexes into the 147-element parameters array. They are not native skill enum IDs.

| IML string ID | Parameter index | Evidence |
|---|---:|---|
| scissorsFeint | 70 | efootxi native map + IML cross-save |
| flipFlap | 71 | efootxi native map + IML cross-save |
| marseilleTurn | 72 | efootxi native map + IML cross-save |
| sombrero | 73 | efootxi native map + IML cross-save |
| cutBehindTurn | 74 | Direct Sato pair + cross-save |
| scotchMove | 75 | efootxi native map |
| headingSkill | 76 | efootxi native map + IML cross-save |
| longRangeDrive | 77 | Direct Sato pair + cross-save |
| knuckleShot | 78 | efootxi native map + IML cross-save |
| acrobaticFinishing | 79 | efootxi native map + IML cross-save |
| hellTrick | 80 | efootxi native map + IML cross-save |
| firstTimeShot | 81 | Direct Sato pair + cross-save |
| oneTouchPass | 82 | Direct Sato pair + cross-save |
| weightedPass | 83 | efootxi native map + IML cross-save |
| pinpointCrossing | 84 | efootxi native map + IML cross-save |
| outsideCurler | 85 | Direct Sato pair + cross-save |
| rabona | 86 | efootxi native map + IML cross-save |
| lowLoftedPass | 87 | efootxi native map + IML cross-save |
| gkLowPunt | 88 | efootxi native map + IML cross-save |
| longThrow | 89 | efootxi native map + IML cross-save |
| gkLongThrow | 90 | efootxi native map + IML cross-save |
| gamesmanship | 91 | efootxi native map + IML cross-save |
| manMarking | 92 | efootxi native map + IML cross-save |
| trackBack | 93 | Direct Sato pair + cross-save |
| acrobaticClear | 94 | efootxi native map + IML cross-save |
| captaincy | 95 | efootxi native map + IML cross-save |
| superSub | 96 | efootxi native map + IML cross-save |
| fightingSpirit | 97 | efootxi native map + IML cross-save |
| noLookPass | 98 | efootxi native map + IML cross-save |
| penaltySpecialist | 99 | Direct Sato pair + cross-save |
| gkPenaltySaver | 100 | efootxi native map + IML cross-save |
| chipShotControl | 101 | efootxi native map + IML cross-save |
| stepOnSkillControl | 102 | efootxi Sole Control correspondence + IML cross-save |
| dippingShot | 103 | efootxi native map + IML cross-save |
| risingShots | 104 | efootxi native map + IML cross-save |
| gkHighPunt | 105 | efootxi native map + IML cross-save |
| interception | 106 | efootxi native map + IML cross-save |
| doubleTouch | 107 | Direct Sato pair + cross-save |
| longRangeShooting | 109 | efootxi native map + IML cross-save |
| throughPassing | 110 | Direct Sato pair + cross-save |
| blocker | 111 | efootxi native map + IML cross-save |
| aerialSuperiority | 112 | efootxi native map + IML cross-save |
| slidingTackle | 113 | efootxi native map + IML cross-save |
| phenomenalFinishing | 114 | efootxi native map + IML cross-save |
| fortress | 115 | efootxi native map + IML cross-save |
| momentumDribbling | 116 | efootxi native map + IML cross-save |
| gameChangingPass | 117 | efootxi native map + IML cross-save |
| visionaryPass | 118 | efootxi native map + IML cross-save |
| edgedCrossing | 119 | efootxi native map + IML cross-save |
| blitzCurler | 120 | efootxi native map + IML cross-save |
| bulletHeader | 121 | efootxi native map + IML cross-save |
| phenomenalPassing | 122 | efootxi native map + IML cross-save |
| aerialForte | 123 | efootxi native map + IML cross-save |
| accelerationBurst | 124 | efootxi native map + IML cross-save |
| longReachTackle | 125 | efootxi native map + IML cross-save |
| gkDirectDefending | 126 | efootxi native map + IML cross-save |
| lowScreamer | 127 | efootxi native map + IML cross-save |
| magneticFeet | 130 | efootxi native map + IML cross-save |
| shadowHunt | 132 | efootxi native map + IML cross-save |
| attackingSurge | 133 | efootxi native map + IML cross-save |
| tapTrick | 135 | efootxi native map + IML cross-save |
| gkSpiritRoar | 129 | efootxi native map |

The editor writes the mapped parameter flag as **1 when enabled** and **0 when disabled**. The IML _skills string list is still updated in the same operation. Native skill enum IDs are not written into the IML save, and additional_skill_id is not modified.

## Ambiguous or currently unmapped IDs

These IML IDs remain _skills-only until a reliable cross-reference is found:

- crossOverTurn: the old external cross-reference to parameter 108 was incorrect; the current native source labels that slot Chop Turn, not Cross Over Turn.
- attackTrigger: conflicting external mappings exist (128 versus 131); not safe to guess.
- earlyCross, longBallExpert, incisiveRun, mazingRun, trickster: no supported 147-slot mapping found.
- GKPknuckleShot, GKSaver, and willPower: aliases/semantics are not sufficiently stable across the external source versions.

The external source itself contains version-specific corrections and unresolved cases. In particular, its player_skills.py mapping and player_parameters.py normalization disagree about the Attack Trigger / Willpower slots. The editor therefore does not map attackTrigger or willPower.

## App behavior

- Toggling a mapped Player Skill updates both _skills and its mapped parameters[index] flag (1/0).
- Bulk add/remove performs the same paired update.
- The selected-player **Repair mapped flags** action sets flags to 1 for currently enabled mapped skills. It deliberately does not clear any other parameter flags, to avoid deleting a flag whose IML string alias is unknown.
- Every skill row displays its mapped parameter index and current raw flag, or PARAMETER MAP · pending for unresolved skills.
- additional_skill_id is left untouched. It is a distinct native learned-skill slot field, and its semantics must not be conflated with the IML string catalogue.
- Unknown _skills IDs and their order remain preserved.

## Validation boundary

The mapping is now supported by the Sato IML pair, cross-save observations and the external native source. It is not yet a physical in-game validation of every skill effect. The app should export a duplicate save for the next in-game check; do not claim every mapped skill has been tested in-game.

## External references

- efootxi public repository: https://github.com/SantiagoChenCN/efootxi
- Native skill selector audit: https://github.com/SantiagoChenCN/efootxi/blob/main/docs/NATIVE_SKILL_SELECTOR.md
- Native skill ID and parameter map: https://github.com/iOSVNNews/efootxi-ios/blob/main/efootxi/gateway-release/work/tools/player_skills.py
- 147-slot parameter layout and normalization: https://github.com/iOSVNNews/efootxi-ios/blob/main/efootxi/gateway-release/work/tools/player_parameters.py
- Compatibility caveats: https://github.com/SantiagoChenCN/efootxi/blob/main/docs/skills-compatibility.md
- Sato Save 12 → 13: SATO-SAVE-12-13-REVERSE-ENGINEERING.md
