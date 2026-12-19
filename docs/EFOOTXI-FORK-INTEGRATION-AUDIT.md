# efootxi fork integration audit

Date: 2026-12-19

## Fork located

The linked GitHub account contains `heinhtet90120-sys/efootxi`, a fork of `SantiagoChenCN/efootxi`. Its public tree includes native skill selector research, player parameter helpers, player migration and progression/allocation code, compatibility notes, and automated tests.

## What was useful to Touchline

- The native skill catalogue and parameter cross-reference provide useful names and candidate relationships for research.
- The fork clearly separates native skill enum IDs from parameter-array indexes.
- Its compatibility notes and tests show that skill-slot layout, parameter layout, and learned-skill behavior are version-specific.
- The allocation helper documents a game-native recommendation algorithm, but it belongs to the fork's own card/progression model.

## What was not copied into IML writes

Touchline edits GZIP-compressed `73ml-save` JSON (v1 / schema 6). The fork's native structures are from a different application/runtime build. Similar-looking 147-slot arrays or skill names do not prove identical storage semantics.

Therefore:
- Do not write fork-native numeric skill IDs into IML `_skills`.
- Do not use the fork's five learned-skill slots as an IML limit.
- Do not set IML parameter flags based only on the fork's skill-to-index map.
- Do not transplant player migration, level progression, booster, or recommended-allocation writers into the IML editor without matching-format before/after evidence.

The existing Touchline skill editor remains limited to the IML string-ID array and preserves unknown IDs. External mappings remain research-only.

## New Touchline feature

The Position Recommender now reads each selected player's existing `parameters[1..13]` proficiency values and highlights the corresponding position cells:
- Green: Natural (2)
- Blue: Available (1)
- Muted: Locked (0)

It is read-only and does not mutate the save. It reuses the slot labels already present in the current editor. Positional label semantics still require controlled in-game confirmation.

## References

- Fork: https://github.com/heinhtet90120-sys/efootxi
- Upstream: https://github.com/SantiagoChenCN/efootxi
- Native skill selector: `docs/NATIVE_SKILL_SELECTOR.md`
- Skill compatibility: `docs/skills-compatibility.md`
- Player migration: `docs/player-migration.md`
- Touchline native skill cross-reference: `docs/EFOOTXI-NATIVE-SKILL-CROSSREFERENCE.md`
