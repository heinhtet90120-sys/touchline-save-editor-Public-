# 73efootball / eFootball Game-Data Extract Audit (2026-12-19)

## Inputs inspected

- `Efootball edit.7z` — web frontend files including `app.js`, `ml.js`, `ml.css`, `index.html`, and supporting assets.
- `arm64.7z` — ARM64 Android shared libraries, including `libUE4.so` (about 162 MB).
- `chaquopy.zip` — Chaquopy Python runtime/app payload.
- `pak+dt200.zip` — Unreal IoStore/Pak resources and a `dt200_mobile_all.cpk` game database archive.

This document distinguishes what is directly visible in the supplied files from independent public format research. No unverified raw-index mapping has been added to Touchline.

## 1. 73efootball frontend contract

The supplied `index.html` loads `ml.js`, `ml.css`, and `mpeg1.js`; it does not load the legacy `app.js` player editor. The current `ml.js` UI communicates with a local host through endpoints including `/api/state`, `/api/history`, `/api/fixture/<id>`, `/api/team/<id>`, and `/api/season/options`.

The legacy `app.js` frontend shows:
- 26 named abilities grouped into Attack, Passing, Dribbling, Defense, Body, and Goalkeeper.
- Main position and position aptitudes are separate.
- Skill selection is a separate 67-item list supplied by the backend.
- Save requests separate ability, potential, age, position, aptitude, and skill patches.

This is useful UI/API evidence, but does not prove which of Touchline's 147 raw IML save parameters map to those attributes.

## 2. Chaquopy payload findings

The supplied `chaquopy.zip` contains a Python 3.12 runtime payload:
- `chaquopy/app.imy`: 188 entries, including 186 `.pyc` modules.
- `player_editor_names.json.gz`: 652,277 compressed bytes; expands to 2,182,896 bytes of JSON with 46,465 player-ID keys.
- The names index is a useful ID/name reference, but is not itself a raw save-parameter map.
- Many application modules are tiny protected stubs (roughly 239–265 bytes). `_protected_overlay.pyc` is a large protected payload. The plain `_protected_runtime.py` boot shim says the full frozen runtime is loaded from `efr/python/_protected_runtime.pyc` under the app files directory; that full runtime was not included in this ZIP.
- Visible module names include `player_editor`, `player_bin`, `iml_player`, `iml_ability`, `iml_finance`, `iml_market`, `iml_saves`, `diy_iostore`, and `diy_native_reader`. These names are leads, not readable implementation source.

The supplied Chaquopy payload therefore gives us a substantial module map and a player-name index, but not the protected backend implementation.

## 3. Native library findings

Strings in the supplied ARM64 `libUE4.so` include game-side identifiers such as:
- `CAREERPLAN_PARAMTER_SHOOT`, `PASS`, `DRIBLE`, `QUICKNESS`, `STRENGTH`, `AERIAL`, `DEFENCE`, `GK1`, `GK2`, and `GK3`.
- `ECareerPlanType::CAREERPLAN_POSITION`, `CAREERPLAN_SKILL`, and `CAREERPLAN_PARAMETER`.
- `GetPositionAptitude`, `m_positionAptitude`, `CheckPlayerSkillId`, and `PlayerSkill.bin`.

These support the existence of separate career-plan, aptitude, and skill systems. Symbol strings alone do not reveal numeric enum values or save-array offsets.

## 4. dt200_mobile_all.cpk findings

The supplied `pak+dt200.zip` includes Unreal IoStore containers and a CRI CPK archive named `dt200_mobile_all.cpk` (4,355,584 bytes in the inspected listing).

The CPK header/TOC was parsed. Observed metadata:
- CPK format version 7, revision 2.
- Alignment: 512 bytes.
- TOC file entries: 3,110.
- One group; one attribute.
- The CPK tool string identifies `PES CPK TOOL by StpN_17, DLL3.11.05`.

Relevant TOC paths under `common/etc/pesdb` include:
- `Player.bin` — 2,289,863 bytes.
- `PlayerAssignment.bin` — 195,243 bytes.
- `PlayerSkill.bin` — 175 bytes.
- `PlayerVariationDetail.bin` — 9,677 bytes.
- `PlayerVariationPrSkill.bin` — 1,025 bytes.
- `PlayerWeekly.bin` — 2,797 bytes.
- `Playstyle.bin` — 95 bytes.
- `Team.bin` — 108,195 bytes.
- `PlayerBooster.bin` — 1,654 bytes.
- `CategoryTeamList.bin` — 10,871 bytes.
- `GameDefine.bin` — 1,865 bytes.
- `PlayerAppearance.bin` and `Coach.bin` are also present.

The extracted table entries are wrapped in WESYS containers. For the inspected `Player.bin` entry, the 16-byte header begins `FF 22 83 57 45 53 59 53` (`WESYS` at bytes 3–7), with a compressed payload size of 2,289,847 and declared decompressed size of 9,684,272 bytes. `PlayerSkill.bin` has the same WESYS signature, a 159-byte payload, and declared decompressed size of 296 bytes.

The CPK TOC/file listing is confirmed. The WESYS payloads have **not yet been successfully decoded and validated** in this audit, so no contents of `Player.bin` or `PlayerSkill.bin` are claimed.

## 5. Independent public format research

The independent study guide [Reading eFootball's Player.bin From Scratch](https://jiahao.uk/en/blog/efootball-player-bin-study-guide/) describes a 400-byte fixed-record Player.bin layout for the author's eFootball 2027 **Steam/PC** database, plus 26 bit-packed abilities, 67 skill flags, two playing-style fields, and 12 position aptitudes. The author explicitly says their analysis was not performed on mobile.

The public [eFootball Database Decoder](https://github.com/WelsonLiong/eFootball-Database-Decoder) documents a WESYS container with:
- A 16-byte header.
- Compression and encryption flags.
- A 32-bit xorshift128 XOR keystream.
- Key variants selected from the header, with executable-based key extraction supported by that project.

The supplied mobile CPK's WESYS header indicates variant 2 and both compression/encryption flags. This is a promising decoding route, but a successful decode plus structural validation is still required before applying the PC 400-byte layout or any PC bit offsets to this mobile database.

## 6. What this means for Touchline

The new files materially improve our research:
1. We now know the 73 app includes a 46,465-entry player-ID/name index.
2. We have identified the mobile CPK tables needed for player attributes, skills, playstyles, squad assignments, and appearances.
3. We have a concrete WESYS decoding route to investigate.
4. The native symbols independently confirm distinct career-plan, aptitude, and skill subsystems.

However, eFootball's offline database (`dt200_mobile_all.cpk`) and an IML career save (`.imlsave`) are different data layers. A field or bit offset in `Player.bin` must not be copied directly into Touchline's 147-parameter IML save array.

Keep current confirmed Touchline attribute mappings unchanged. Do not automatically sync skills to raw parameter slots. Only add a mapping after the mobile WESYS table is decoded and a controlled save/in-game comparison proves the corresponding IML field.

## 7. Next required artifact

The most useful next file is the standalone `dt200_mobile_all.cpk` (about 4.36 MB), extracted directly from the supplied archive. This avoids another large archive upload and lets us finish WESYS decoding and inspect `PlayerSkill.bin`, `Player.bin`, and the related tables.

If available, the complete external runtime resource `efr/python/_protected_runtime.pyc` may help explain 73's protected backend, but it is not required to continue the CPK/database investigation.
