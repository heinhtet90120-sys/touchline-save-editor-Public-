# IML Player Skills native mapping and slot placement

Date: 2026-12-21

## Key conclusion

The Player Skills editor previously changed only the _skills string list. That list is useful as a display/catalogue layer, but it is not sufficient to make a skill active in the game.

The native player representation has two separate skill layers:

1. **Innate skills:** binary flags in the 147-element parameters array.
2. **Learned skills:** native numeric IDs in additional_skill_id.

The public efootxi-derived reference implementation uses a maximum of **10 innate flags plus 5 learned slots**. It writes learned native IDs into additional_skill_id and sets is_skill_added to YES/NO. The app now uses this two-layer structure internally through the Player Skills screen; it does not add a separate Additional Skills editor.

## Direct evidence from the supplied IML saves

In Sato Save 12, all nine existing _skills IDs had value 1 at the corresponding native parameter index:

| IML string ID | Native parameter index |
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

In Save 13, those same nine _skills IDs remained present, but eight of the corresponding parameter values changed from 1 to non-binary values (6, 13, 11, 14, 19, 7, 6, 2); only cutBehindTurn → parameters[74] remained 1. This directly supports the rule that an enabled innate skill flag must be 1, not an arbitrary nonzero number.

Save 13 also had 29 new _skills entries, but those entries did not receive corresponding native parameter flags or learned-slot IDs. The _skills list alone therefore did not represent the active native game state.

Across six supplied save snapshots, 162 player rows were checked (some players repeat across snapshots). The additional_skill_id field existed but was empty in every inspected row. Thus the learned-slot layout is supported by the reference implementation, but there is not yet a supplied IML example with a non-empty additional_skill_id array.

## Native skill map used by the editor

Indexes are zero-based. The first number is the native skill ID for additional_skill_id; the second is the parameters index for the innate flag.

| IML string ID | Native ID | Parameter index |
|---|---:|---:|
| scissorsFeint | 0 | 70 |
| doubleTouch | 1 | 107 |
| flipFlap | 2 | 71 |
| marseilleTurn | 3 | 72 |
| sombrero | 4 | 73 |
| crossOverTurn | 5 | 108 |
| cutBehindTurn | 6 | 74 |
| scotchMove | 7 | 75 |
| tapTrick | 8 | 135 |
| stepOnSkillControl | 10 | 102 |
| momentumDribbling | 11 | 116 |
| accelerationBurst | 12 | 124 |
| magneticFeet | 13 | 130 |
| headingSkill | 15 | 76 |
| bulletHeader | 16 | 121 |
| longRangeDrive | 17 | 77 |
| blitzCurler | 18 | 120 |
| chipShotControl | 19 | 101 |
| knuckleShot | 20 | 78 |
| dippingShot | 21 | 103 |
| risingShots | 22 | 104 |
| longRangeShooting | 23 | 109 |
| lowScreamer | 24 | 127 |
| acrobaticFinishing | 27 | 79 |
| hellTrick | 28 | 80 |
| firstTimeShot | 29 | 81 |
| phenomenalFinishing | 30 | 114 |
| attackTrigger | 31 | 131 |
| oneTouchPass | 32 | 82 |
| throughPassing | 33 | 110 |
| weightedPass | 34 | 83 |
| pinpointCrossing | 35 | 84 |
| edgedCrossing | 36 | 119 |
| outsideCurler | 37 | 85 |
| rabona | 38 | 86 |
| noLookPass | 39 | 98 |
| gameChangingPass | 40 | 117 |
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
| gkSpiritRoar | 54 | 129 |
| gamesmanship | 55 | 91 |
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
| willPower | — | 128 |

GKHighPunt, GKLongThrow and GKLowPunt are accepted as legacy uppercase aliases for the corresponding lowercase IDs.

Attack Trigger is written to parameter 131. The external source's older generic map lists ID 31 at 128, but its current player-parameter normalizer explicitly corrects Attack Trigger to 131 and Willpower to 128. The editor follows that correction. Willpower has no native learned-slot ID in this map, so it can only occupy an innate parameter flag.

Cross Over Turn maps to native ID 5 / parameter 108. The skill description identifies it as the faster Chop Turn variant; it is not an unrelated skill.

## Separate COM Playing Styles

These IDs are not Player Skills and are not written to native skill slots:

- earlyCross
- incisiveRun
- longBallExpert
- mazingRun
- trickster

The reference player data exposes playerSkills and comSkills as separate arrays. Existing occurrences of these COM style IDs in _skills are preserved in the save, but they are hidden from the Player Skills editor and do not consume the 10+5 native skill capacity.

## Unresolved IDs

GKPknuckleShot and GKSaver have no confirmed native ID/parameter mapping in the inspected source. They remain preserved but read-only in the Player Skills screen. The editor does not guess their IDs. Snap Strike has native ID 9 / parameter 136 in efootxi, but that source marks ID 9 as having no client string (the game displays a Dummy label); it is therefore not offered as an editable named skill. GK Spirit Roar is a named native skill (ID 54 / parameter 129) and is now included in the Player Skills catalogue.

## App behavior

- A mapped Player Skill toggle updates the _skills catalogue and the native game layer together.
- It fills an available innate parameter flag first (value 1); after 10 innate skills, it uses one of the 5 additional_skill_id slots.
- Learned skills are stored as native numeric IDs in additional_skill_id. When that array changes, is_skill_added is updated to YES or NO.
- Removing a skill clears its innate flag and/or removes its learned slot.
- **Apply selected to Game** attempts to synchronize all selected mapped skills. If the selected set exceeds the native 10+5 capacity, it refuses the whole change rather than truncating or silently dropping skills.
- COM styles and unresolved IDs are preserved without being written into the native Player Skill fields.
- Unknown save fields remain untouched.

## Validation boundary

The Sato IML pair directly confirms the nine listed parameter links and the 0/1 flag behavior. The 10+5 placement and additional_skill_id semantics come from the public efootxi-derived native implementation. The supplied IML files have no non-empty additional_skill_id example, so learned-slot export still needs a duplicate-save in-game test. Do not claim every skill effect has been physically verified in-game.

## References

- Native skill IDs and parameter map: https://github.com/iOSVNNews/efootxi-ios/blob/main/efootxi/gateway-release/work/tools/player_skills.py
- Native 10 innate / 5 learned placement: https://github.com/iOSVNNews/efootxi-ios/blob/main/efootxi/bridge/efootxi_panel_ios.py
- Attack Trigger / Willpower correction: https://github.com/iOSVNNews/efootxi-ios/blob/main/efootxi/gateway-release/work/tools/player_parameters.py
- Player Skills versus COM Skills and Cross Over Turn description: https://github.com/ryotaflash2009-bit/efootball-team-ai/blob/main/docs/player-detail-findings.md
- Sato Save 12 → 13 reverse engineering: SATO-SAVE-12-13-REVERSE-ENGINEERING.md


## Full efootxi cross-check: skill catalogue, positions and attributes

The 28 Oct 2026 efootxi native skill source defines native IDs 0–73, an empty-slot sentinel 74, and 74 ID-to-parameter registrations. Its selectable set excludes unnamed/unverified IDs {14, 25, 26, 43, 51, 52, 63, 68, 70, 74}. The efootxi selectable set contains 65 IDs. The current editor maps 64 of them; ID 9 (Snap Strike) is intentionally withheld because efootxi marks it as having no client string and the game may display Dummy. The editor also retains the three uppercase GK aliases and the innate-only Will Power compatibility entry. Tap Trick (ID 8) and Attacking Surge (ID 73) have native mappings but efootxi marks their client strings as missing; they are retained with that display limitation in mind.

**Important mapping distinction:** the generic `player_skills.PARAMETER_BY_SKILL` table records Attack Trigger ID 31 at parameter 128 and hidden companion ID 70 at 131. The later `player_parameters._normalize_card_skill_flags()` normalizes the effective 147-slot game representation differently: Attack Trigger is parameter 131, Will Power is parameter 128, and Game-changing Pass is parameter 117. The editor deliberately follows this later effective-engine normalization (Attack Trigger 31/131; Will Power innate-only/128), not the generic table in isolation. Do not swap these values without new evidence from the exact game build.

### Position proficiency slots

efootxi `player_operations.POSITION_ENUMS` explicitly defines the order inside `parameters[1:14]` as:

| Slot | App label | efootxi native label |
|---:|---|---|
| 1 | CF | CF |
| 2 | SS | ST |
| 3 | LW | LWG |
| 4 | RW | RWG |
| 5 | AMF | OMF |
| 6 | DMF | DMF |
| 7 | CMF | CMF |
| 8 | LM | LMF |
| 9 | RM | RMF |
| 10 | CB | CB |
| 11 | LB | LSB |
| 12 | RB | RSB |
| 13 | GK | GK |

The previous app display had slots 6 and 7 reversed. This UI/Advisor label correction now aligns with efootxi. The underlying parameter indices and values are unchanged.

### Player attributes

The efootxi panel's native `STATS` table contains 26 fields: 21 outfield attributes at indices 14–28 and 34–40, plus five goalkeeper attributes at 16 and 29–32. The app's named controls cover the same 21 outfield indices; its separate GK controls cover all five goalkeeper indices. No attribute mapping change is needed.

### Verification scope

- Native skill IDs and generic parameter registrations: efootxi `player_skills.py`.
- Effective Attack Trigger / Will Power normalization: efootxi `player_parameters.py`.
- Position proficiency order: efootxi `player_operations.py`, `POSITION_ENUMS`.
- Attribute names and indices: efootxi `efootxi_panel_ios.py`, `STATS`.
- IML-specific 10 innate + 5 learned save writing remains independently verified by the user's in-game test of the duplicate Sato save.


### Attribute label corrections

The efootxi `STATS` index check also found several display-name mismatches in the editor. The app now uses the exact efootxi labels without changing any parameter indices:

| Parameter | Correct efootxi label |
|---:|---|
| 14 | Offensive Awareness |
| 17 | Dribbling |
| 19 | Tight Possession |
| 20 | Finishing |
| 24 | Ball Winning |
| 27 | Place Kicking |
| 28 | Curl |
| 34 | Speed |
| 36 | Balance |
| 39 | Jump |

The other outfield and goalkeeper labels already matched. This is a label-only correction; save-writing indices and current IML input validation remain unchanged. efootxi's standalone card panel permits 40–120, while the current IML editor keeps its existing 0–99 range because the supplied IML save samples use that range; no range expansion is made without a direct IML in-game test.
