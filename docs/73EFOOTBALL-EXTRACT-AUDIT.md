# 73efootball Extract Audit (2026-12-19)

## Inputs inspected

- `Efootball edit.7z` — 10 files: `app.js`, `ml.js`, `ml.css`, `cards.js`, `globe.js`, `kickoff3d.js`, `land.js`, `mpeg1.js`, `index.html`, `nav.json`.
- `arm64.7z` — 17 Android ARM64 shared libraries, including a 161,955,840-byte `libUE4.so`.

Both archives were successfully listed and extracted for inspection.

## What the web source establishes

### Current entry point

The supplied `index.html` loads `/ml.css`, `/mpeg1.js`, and `/ml.js`. It does **not** load `app.js`. The `ml.js` header identifies it as the newer Independent Master League UI and says it talks to a local host through endpoints such as `/api/state`, `/api/history`, `/api/fixture/<id>`, `/api/team/<id>`, and `/api/season/options`.

### Legacy Player Editor UI in app.js

The supplied `app.js` contains a detailed player-edit interface, but it is a legacy frontend file and is not referenced by the supplied `index.html`.

Its frontend contract shows:
- 26 named ability keys: `OffAware`, `BallCtrl`, `Dribble`, `TightPoss`, `LowPass`, `LoftPass`, `Finish`, `Header`, `SetPiece`, `Curl`, `DefAware`, `Tackle`, `Aggress`, `DefEngage`, `GKAware`, `GKCatch`, `GKReflex`, `GKParry`, `GKReach`, `Speed`, `Accel`, `KickPow`, `Jump`, `Physical`, `Balance`, `Stamina`.
- Six ability groups are named Attack, Passing, Dribbling, Defense, Body, and Goalkeeper.
- Ability sliders are displayed with a frontend range of 40–103; potential is 40–99. This is the editor's UI range, not proof of the raw save-byte range.
- Main position is edited separately from position aptitudes. The UI renders the position list supplied by `/api/edit/enums`; each aptitude uses levels 0, 1, 2. A source comment says goalkeeper aptitude is retained in the backend but skipped when writing to the game.
- The UI enumerates 67 skills from `/api/edit/enums`; the list itself is not embedded in the supplied frontend.
- Save changes are sent to `POST /api/player/edit` as separate patch groups: `ab` (abilities), `pot`, `age`, `pos`, `ap` (aptitudes), `sk` (skill names/IDs), and other profile/style/motion/contract fields.
- The player page obtains data from `/api/player/<pid>`.

These are useful editor/API design clues, but they do not reveal which of Touchline's 147 raw parameter indices correspond to each named ability.

## What the ARM64 native library establishes

`libUE4.so` is an ARM64 Android ELF shared library. Its strings include game-native symbols and data names such as:
- `ECareerPlanParameterType` with `CAREERPLAN_PARAMTER_SHOOT`, `PASS`, `DRIBLE`, `QUICKNESS`, `STRENGTH`, `AERIAL`, `DEFENCE`, `GK1`, `GK2`, and `GK3`.
- `ECareerPlanType::CAREERPLAN_POSITION`, `CAREERPLAN_SKILL`, and `CAREERPLAN_PARAMETER`.
- `GetPositionAptitude`, `m_positionAptitude`, `ADD_POSITION_APTITUDE`, and `CreatePlayerAptitudeInfoList`.
- `CheckPlayerSkillId` and the resource name `PlayerSkill.bin`.

This is strong evidence that the native game contains distinct career-plan, position-aptitude, and player-skill systems. It does **not** expose the full enum numeric values, PlayerSkill.bin contents, or a verified mapping to Touchline's 147-byte player parameter array. Do not hardcode a mapping from symbol names alone.

The library is stripped and contains many engine/audio symbols. A strings hit is a lead for further analysis, not proof of the game's serialization layout.

## Important missing material

The two archives do not contain the Python/local-host backend referenced by the frontend, nor the data resources referenced by the native library. In particular, the following were not present:
- `server.py`, `iml_player.py`, `iml_ui.py`, `iml_host` backend source/modules.
- `PlayerSkill.bin`, player database files, `dt200`, game data/Pak files, or the full Android APK/DEX and complete assets tree.

## Next evidence needed

If available, provide the original full 73 app APK (including base and split APKs if applicable), the complete app extraction including `assets/`, `classes.dex`, and all `lib/arm64-v8a/` files, plus the app's local-host Python source/modules. Most valuable are the actual `PlayerSkill.bin`, player database/config files, and a before/after save pair where only one known in-game attribute or skill was changed.

## Touchline implementation rule

Use the 73 frontend contract and native symbols as research leads only. Keep Touchline's existing save parser and confirmed mappings unchanged until a controlled save comparison or decoded game resource proves the raw field/index relationship. Never infer that the 26 UI abilities map one-to-one to 26 raw parameter slots.
