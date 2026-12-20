# efootballfile fork audit

Audit date: 2026-12-20

## Repository identity

- Fork: `hhs220022san-dot/efootballfile`
- Upstream parent: `idhuanxiang/efootball-bot`
- Default branch inspected: `main`
- Repository type: Windows eFootball gameplay automation bot; not a save-file editor or the 73ML / Independent Master League save source.

The upstream README describes a Windows 10/11 x64 application for the Steam international eFootball client. Its current main line uses Rust, Tauri and React; a legacy C# / WPF implementation is also referenced. The bot operates the running game by reading screen images and sending simulated controller / keyboard input.

## Inspection scope

Inspected the complete recursive Git tree (1,934 file blobs), repository README, license, module architecture documentation, roadmap, current V2 status summary, the Rust Stud scenario source, and the Stud screenshot/test-data path listing.

The tree is dominated by visual training material and assets: 1,308 files under `training/`, including 633 JPG and 192 PNG files across the repository. The implementation also includes Rust source, UI code, OCR/YOLO models, tests and workflow definitions.

## What the player-skill code actually does

Main implementation: `v2/crates/v2-bot/src/scenarios/stud.rs`.

This is a screen-driven training state machine. It:

1. Navigates through My Team / Players and the training filters.
2. Opens a selected player's action menu and enters the game's Skill Training screen.
3. Looks for an empty additional-skill slot. The implementation prefers a YOLO detection (class 6, confidence at least 0.45) and falls back to a pixel probe.
4. Selects a training item, confirms the training prompt, then reads the large skill-result text using OCR.
5. Counts the displayed skill names in an in-memory result map and returns through the menus.

The repository's Stud screenshot dataset contains 34 named training-flow images, including the skill-slot crop, item-selection screen, confirmation screen and result screen. The source also includes automated tests for navigation, stale-frame handling, filter selection, skill-result handling and training quota behavior.

## What it does not provide for this Save Editor

The inspected player-training implementation observes and automates the game's screen. It does not parse or write:

- GZIP-compressed `.imlsave` files;
- the `73ml-save` JSON root or schema 6 tables;
- `tables.gameplayers` rows;
- the IML `_skills` string-ID array;
- `additional_skill_id`;
- the IML player's 147-entry `parameters` array or `_careerplan_base_parameters`.

Repository searches for `imlsave`, `73ml-save`, `gameplayers`, `_skills`, `careerplan` and `parameters 147` did not surface a save parser/writer. Search-index coverage can be incomplete, so this is a finding about the repository and sources inspected, not a claim about every possible private or unindexed upstream component.

The bot's skill-result OCR gives the displayed name, not the persistent IML string ID or a save parameter index. Its empty-slot logic is about the game's visible training UI; it does not establish an IML storage limit or a mapping to the editor's save fields.

## Integration decision

No Rust/Tauri gameplay automation code or native skill parameter table has been copied into the mobile HTML Save Editor. Those components solve a different problem and are not interchangeable with the browser's GZIP/JSON save writer.

The usable research value is limited to future live-screen automation ideas (state-machine phases, stale-frame guards, result confirmation and visual test fixtures). These are not needed for offline save editing and should only be considered if a separate live-game assistant is deliberately built.

For the current IML editor, skill writes remain isolated to the observed `_skills` string-ID array. The external native enum / parameter layout is not treated as an IML writer contract. Raw `parameters` and `additional_skill_id` remain untouched by skill toggles and bulk skill presets.

## Changes made to Touchline after the audit

- Removed the unverified native skill-ID-to-parameter synchronization from individual skill toggles, bulk skill edits and Super Sub removal.
- Skill badges now show `1 · ON` or `0 · OFF` as the checkbox state; these are UI labels, not values written to raw parameters.
- Kept unknown skill IDs and existing order preservation in `mergeSkillIds`.
- Corrected position slot labels to the latest user-supplied mapping: 1 CF, 2 SS, 3 LW, 4 RW, 5 AMF, 6 CMF, 7 DMF, 8 LM, 9 RM, 10 CB, 11 LB, 12 RB, 13 GK.
- Added CMF / DMF to the OVR selector, but the estimator deliberately returns no estimate for those positions until evidence-based weights are available.
- Updated regression tests and the skill research documentation to match the no-parameter-sync contract.

## License and reuse boundary

The fork's `LICENSE` states that the project is for free personal learning/sharing and prohibits resale, paid redistribution and unauthorized commercial bundling. It also requires preserving credits to maintainer Henry and original author Dabao#1392 when redistributing or referencing the project. This audit references the repository but does not copy its source into Touchline.

## Remaining validation

Automated regression tests can check the browser-side write boundary, but cannot prove that the target game activates an added skill. Export and test a duplicate save in the target IML game before treating the gameplay effect as confirmed. No real-game acceptance test was performed as part of this repository inspection.
