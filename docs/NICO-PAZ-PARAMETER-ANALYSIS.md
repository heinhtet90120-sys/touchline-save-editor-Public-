# Nico Paz parameter comparison (2026-12-14)

## Sources inspected
- In-game Rating screenshot supplied in the conversation for Nico Paz.
- User's newer save: `73ML-马德里竞技-S3-20261214-1942.imlsave` (GZIP JSON, `73ml-save` v1/schema 6).
- The matching `gameplayers` row was identified by the literal player name `Nico Paz`.

## Exact values read from the save
- Player: Nico Paz
- `_overall`: 95
- `parameters`: 147 integer slots
- `parameters[14..28]` (inclusive): `[81,59,40,85,85,87,81,85,80,59,68,71,68,68,84]`
- `parameters[34..40]` (inclusive): `[85,81,84,85,88,62,84]`
- `_careerplan_base_parameters` has the same values in these ranges for this player.
- `_iml_fit`: `{cut:0,gap:0,ref:0}`
- `_iml_role`: `{role:"starter",season:3,fixture:0}`
- `_iml_ca`: `{ca:164,pa:180,kv:0.5,kw:0.655,lv:155.7}`
- `_iml_contract`: `{wage:149,until:5}`
- Skills include 11 string IDs; `additional_skill_id` and `additional_position` are empty arrays.

## Comparison to the screenshot
The screenshot visibly shows rating values grouped as Attack, Passing, Defending and Physical. The numeric values visible in those groups overlap strongly with the values in parameter ranges 14–28 and 34–40. In particular, the seven Physical values shown in the screenshot (85, 88, 81, 84, 85, 62, 84) match the multiset in `parameters[34..40]` (85, 81, 84, 85, 88, 62, 84).

This is strong evidence that these parameter ranges contain rating-related values. It does **not** prove the exact slot-to-label mapping: several values repeat (85, 84, 68, 59), and the screenshot's truncated labels do not uniquely identify which duplicate slot corresponds to which displayed stat. The single value 40 in `parameters[14..28]` is also not clearly accounted for by the visible screenshot rows.

## Safe editor decision
Do not yet rename these slots to named abilities or write a named-stat editor against them. Keep the current 147-slot editor index-based until the slot order is independently verified using either:
1. a second screenshot + save pair for the same player after changing exactly one known attribute, or
2. a trusted 73ML-specific schema / source implementation that documents the array order.

Do not map eFootball's general stat catalogue directly onto 73ML's parameter array. Similar display names are not proof of identical storage order or semantics.

## Confirmed related data fields
The save exposes named fields for overall, CA/PA, level/level limit, wage/contract-until, years, role metadata and fit metadata. These are not equivalent to the screenshot's full rating panel. The `_iml_fit` object does not contain clearly named Fitness, Injury or Morale values in this player record.


## Follow-up: screenshot value-set check

The supplied Nico Paz Rating screenshot shows these readable values:
- Attack: 81, 85, 85, 87, 81, 59, 68, 84 (some labels are clipped in the image)
- Passing: 85, 80
- Defending: 59, 68, 71, 68
- Physical: 85, 88, 81, 84, 85, 62, 84

The 14 values in `parameters[14..28]` after excluding the unexplained 40 are the same multiset as the 14 Attack/Passing/Defending values. The seven values in `parameters[34..40]` are the same multiset as the seven Physical values. However, the sequence order differs from the visual list and duplicate values prevent a unique slot-to-stat assignment. Thus this is evidence for the *ranges*, not a verified per-index mapping.

**Implementation decision:** keep the 147-slot raw editor available; do not add named rating fields yet. A named editor would risk writing the wrong slot. Require a controlled before/after save pair (change one single stat only) or authoritative 73ML-specific mapping before enabling named fields.
