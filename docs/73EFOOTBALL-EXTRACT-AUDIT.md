# 73efootball / eFootball Game-Data Extract Audit (2026-12-19)

## Inputs inspected

- `Efootball edit.7z` — web frontend files including `app.js`, `ml.js`, `ml.css`, `index.html`, and supporting assets.
- `arm64.7z` — ARM64 Android shared libraries, including `libUE4.so` (about 162 MB).
- `chaquopy.zip` — Chaquopy Python runtime/app payload.
- `pak+dt200.zip` — Unreal IoStore/Pak resources and a `dt200_mobile_all.cpk` game database archive.
- `dt200_mobile_all.cpk` — the standalone CPK supplied afterward (4,355,584 bytes).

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

These support the existence of separate career-plan, aptitude, and skill systems. Symbol strings alone do not reveal numeric enum values or IML save-array offsets.

## 4. dt200_mobile_all.cpk: CPK and WESYS decoding

The standalone mobile CPK was successfully parsed:
- CPK format version 7, revision 2; alignment 512 bytes.
- TOC contains 3,110 entries.
- CPK tool string: `PES CPK TOOL by StpN_17, DLL3.11.05`.
- Relevant tables are under `common/etc/pesdb`.

The CPK's table entries use a 16-byte WESYS header. The supplied files use header prefix `FF 22 83 57 45 53 59 53`; the payload uses the variant-2 XOR keystream followed by zlib inflation. The decoded output length was checked against the uncompressed-size field in each header. This is based on the public WESYS format research linked below; the successful decode is independently validated by the mobile table structures and record invariants.

### Decoded table results

| Table | CPK entry size | Decoded size | Observed structure |
|---|---:|---:|---|
| `Player.bin` | 2,289,863 | 9,681,200 | 24,203 records × 400 bytes |
| `PlayerAssignment.bin` | 195,243 | 584,760 | Divides evenly into 24-byte records; field semantics not independently confirmed |
| `PlayerSkill.bin` | 175 | 296 | 74 little-endian 32-bit values |
| `PlayerVariationDetail.bin` | 9,677 | 240,912 | Decoded; record schema not yet confirmed |
| `PlayerVariationPrSkill.bin` | 1,025 | 4,592 | Decoded; record schema not yet confirmed |
| `Playstyle.bin` | 95 | 144 | 36 little-endian 32-bit values |
| `PlayerAppearance.bin` | 661,723 | 1,548,992 | 24,203 records × 64 bytes |
| `Team.bin` | 108,195 | 1,624,000 | Decoded; record schema not yet confirmed |
| `Country.bin` | 30,067 | 318,432 | Decoded; contains multilingual country-name text |
| `GameDefine.bin` | 1,865 | 4,136 | Decoded; schema not yet confirmed |

### Player.bin structural checks

The decoded mobile `Player.bin` passes these checks:
- Decoded size is exactly divisible by 400; count is 24,203.
- The 64-bit little-endian IDs at record offset 8 are strictly ascending across all 24,203 records.
- The five 61-byte name slots at byte offsets 88–392 are structurally readable as UTF-8; no invalid UTF-8 sequences were found in non-empty slots.
- Bytes 393–399 are zero for every record.
- Registered-position values read from the public PC-study candidate bit offset (bit 556, width 4) fall in codes 0–12 across this mobile dataset.
- The 26 ability candidate bit offsets from the public PC study produce values in the range 40–99 across the mobile records.
- `PlayerAppearance.bin` has exactly 24,203 64-byte records, matching the Player.bin record count.

These checks show that the mobile database has a strong structural match to the public 400-byte Player.bin layout. They do **not** prove every PC-derived bit offset or conversion rule is identical on mobile. The public study explicitly says it was performed on Steam/PC, not mobile. The mobile candidate offsets therefore remain reference hypotheses until checked against a known mobile in-game player sample or a trusted mobile-specific source.

Candidate ability fields from the public PC study were also read across all 24,203 mobile records. Every candidate returned a plausible 40–99 range, but this is a consistency check, not a mobile-specific proof:

| Ability | Candidate bit offset | Observed decoded range |
|---|---:|---:|
| Speed | 434 | 40–99 |
| Acceleration | 486 | 40–99 |
| Finishing | 530 | 44–99 |
| Dribbling | 492 | 40–99 |
| Low Pass | 524 | 40–99 |
| Lofted Pass | 448 | 40–99 |
| Defensive Awareness | 390 | 40–99 |
| Physical Contact | 518 | 43–99 |
| Offensive Awareness | 498 | 40–99 |
| Ball Control | 396 | 41–99 |
| Tight Possession | 550 | 40–99 |
| Heading | 402 | 40–99 |
| Set Piece Taking | 368 | 40–99 |
| Curl | 428 | 40–99 |
| Tackling | 454 | 40–99 |
| Aggression | 512 | 40–99 |
| Defensive Engagement | 544 | 40–99 |
| Kicking Power | 384 | 45–99 |
| Jumping | 408 | 40–99 |
| Balance | 504 | 40–99 |
| Stamina | 480 | 40–99 |
| GK Awareness | 472 | 44–99 |
| GK Catching | 416 | 40–99 |
| GK Reflexes | 460 | 40–99 |
| GK Parrying | 466 | 40–99 |
| GK Reach | 422 | 40–99 |

This confirms that the candidate 26-field extraction is internally plausible on the supplied mobile build. It does not establish whether regular-card display scaling is identical, nor does it establish any mapping to the IML career-save parameter array.

### PlayerSkill.bin and Playstyle.bin

- `PlayerSkill.bin` decodes to 74 32-bit integers.
- `Playstyle.bin` decodes to 36 32-bit integers.
- These are useful native ID/index tables. Their numeric values alone do not provide localized display names or prove a one-to-one mapping to Touchline's IML `_skills` strings.
- The supplied app frontend exposes a 67-item skill selector, while the mobile native table contains 74 integers. This difference must be investigated; do not truncate, renumber, or auto-map skills based on count alone.

## 5. Independent public format research

The independent study guide [Reading eFootball's Player.bin From Scratch](https://jiahao.uk/en/blog/efootball-player-bin-study-guide/) describes a 400-byte fixed-record Player.bin layout, 26 bit-packed abilities, 67 skill flags, two playing-style fields, and 12 position aptitudes for the author's eFootball 2027 **Steam/PC** database. The author explicitly says their analysis was not performed on mobile.

The public [Efootball-Mod-Studio WESYS architecture notes](https://github.com/Master-Antonio/Efootball-Mod-Studio/blob/main/docs/UNREAL_ENGINE_EFOOTBALL_ARCHITECTURE.md) describe the 16-byte WESYS header, xorshift128 XOR stream, and key variants. We used that public description as a decoding lead, then validated the resulting mobile payloads using their declared sizes and table structure.

## 6. What this means for Touchline

The new files materially improve our research:
1. We now have the decoded mobile Player.bin, not just its CPK listing.
2. The mobile Player.bin contains 24,203 structurally consistent 400-byte records and a matching 24,203-row appearance table.
3. We have native PlayerSkill and Playstyle numeric tables to compare with the 73 skill catalogue.
4. We have a player-ID/name index with 46,465 keys from the 73 Chaquopy payload.
5. The mobile data gives us a strong reference for player identity and offline database attributes.

However, eFootball's offline database (`dt200_mobile_all.cpk`) and an IML career save (`.imlsave`) are different data layers. A bit offset in Player.bin must not be copied directly into Touchline's 147-parameter IML save array. The IML career-plan parameters, player aptitude slots, native database abilities, and `_skills` array must remain separate until a controlled cross-file comparison proves their relationship.

Keep current confirmed Touchline attribute mappings unchanged. Do not automatically sync skills to raw parameter slots. Only add a mapping after a controlled mobile in-game comparison or an exact before/after IML save diff proves the corresponding field.

## 7. Next research steps

1. Compare native PlayerSkill's 74 numeric values with the 73 backend's 67 skill names and the IML `_skills` string IDs. Identify which values are native database IDs, UI IDs, or unused/reserved entries.
2. Decode/inspect the relevant 73 backend player-editor module if the full protected runtime becomes available.
3. Match a few identifiable players across Player.bin, PlayerAppearance.bin, and a mobile IML save using exact IDs or reliable names.
4. Validate the 26 mobile candidate ability bit offsets against known mobile in-game attributes before treating them as confirmed.
5. Use the Sato Save 12/13 differential separately to continue mapping IML career-plan parameter indices.

No unverified mappings have been written into Touchline's player editor.
