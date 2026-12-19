# Finance ledger reverse-engineering audit

Date: 2026-12-19

## Source inspected

The supplied `Touchline-Edited-Save.imlsave (15).gz.txt` sample contains an `iml_finance_v1` object. Its observed top-level fields include:

- `budget`, `start`, `start_value`
- `ledger`
- `contract_base`, `fin_applied`, `left`, `fin_settled_to`
- `scale`, `ops`, `rev_week`, `relationships`

The editor already writes only existing `budget` and `start` fields, and exposes numeric existing ledger `amount` values without creating records.

## Observed ledger kinds

The inspected save contains records of these kinds:

- `tv` — monthly TV / broadcast revenue
- `sponsor` — monthly sponsorship / commercial revenue
- `matchday` — matchday income
- `transfer-in` and `transfer-out` — transfer spending and receipts
- `wages` — monthly player wage expense
- `coach-wage` — coach wage expense (also has `amount_eur` and a coach reference)
- `opex` — operating expenses
- `start` — starting budget entry

The current Finance panel now calculates per-kind totals from existing finite numeric `amount` values and displays the record count. It includes separate player and coach wage categories. Amount edits still target the selected original ledger row only; category totals are derived display values, not additional saved fields.

## Fields not established

The inspected finance object does not contain verified dedicated fields for:

- Shirt front sponsorship
- Kit manufacturer
- Stadium naming rights

Do not create guessed keys for these. The presence of generic sponsor ledger entries does not prove that the game stores individual sponsorship-contract names or values in this metadata. A different save sample or an in-game controlled change is needed to establish those fields.

## Safety boundary

- Keep unknown finance keys and metadata unchanged.
- Do not infer semantics for `contract_base`, `fin_applied`, `scale`, `ops`, `rev_week`, or nested `relationships` from their names alone.
- The category totals are read-only calculations. They must never be serialized back into the save.
- A valid structural edit does not prove that the game accepts every changed ledger amount; test an exported duplicate in-game.
