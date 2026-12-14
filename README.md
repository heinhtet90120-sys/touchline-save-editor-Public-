# Touchline Save Editor

Android-friendly, single-page editor for the verified 73eFootball save format.

## Supported format

- GZIP-compressed JSON saves with `format: 73ml-save` and `schema: 6`.
- Player, coach, squad, manager/finance metadata, skills, natural-position slots, lineup and formation fields that are explicitly exposed in the interface.
- Other formats and schema versions are not editable in this build. Import is stopped rather than guessing field mappings.

## Data integrity

- Save processing happens locally in the browser; save contents are not uploaded to a server.
- Large integer IDs are parsed and serialized losslessly using BigInt-backed JSON handling. This avoids JavaScript Number precision loss for 64-bit IDs and serials.
- Unknown tables and fields are retained in the in-memory save object and are not intentionally discarded.
- Export writes a separate `.imlsave` file and never overwrites the imported original.
- Before download, the app recompresses the JSON, reopens the GZIP output, and compares the complete serialized data with the edited in-memory data.
- Keep the original save and test exported files in-game on a backup. Browser-side structural validation cannot guarantee game acceptance.

## Android / offline use

1. Open the published GitHub Pages URL in Chrome.
2. Choose the `.imlsave` file from the device.
3. Make changes, run validation, then export a separate edited save.
4. To install: Chrome menu **⋮ → Add to Home screen** (or **Install app** when offered).
5. Open once while online so the app shell is cached. The app can then load offline.

## GitHub Pages

Repository **Settings → Pages → Build and deployment** should use **Deploy from a branch**, branch `main`, folder `/(root)`. GitHub Pages must finish publishing before the public app URL becomes available.
