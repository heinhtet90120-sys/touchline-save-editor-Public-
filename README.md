# Touchline Save Editor

Android-friendly, offline-first tool for inspecting 73eFootball `.imlsave` files across save instances.

## Universal inspection

- Reads GZIP streams beginning at the file start or after a detected wrapper prefix.
- Parses JSON without losing large 64-bit integer IDs.
- Discovers table names and row counts dynamically; it does not assume a fixed player, coach, or squad count.
- Inspects JSON-encoded string cells and metadata keys.
- Keeps unknown tables and fields untouched.
- Supports a read-only inspection mode for valid GZIP/JSON saves whose schema or field layout has not yet been verified.

## Editing compatibility

The structured editing interface is currently enabled only for the verified `73ml-save`, Schema 6 layout with the expected Player, Coach, and Squad structures and validation rules. Other readable schemas are shown in safe, read-only inspection mode; the app does not claim they are editable yet.

Natural-position proficiency values are edited individually. The editor does not bulk-unlock every position. Additional Position IDs remain unchanged until their mapping is verified.

## Safety

- Import reads the original save and keeps an in-memory working copy.
- The original file is not overwritten.
- A separate original backup can be exported.
- Edited Schema 6 saves are re-compressed and re-opened for structural validation before download.
- Game compatibility must still be tested in-game on a backup save.

## GitHub Pages

1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then Save.
4. After GitHub Pages finishes publishing, open the URL shown there.

## Android installation

Open the published Pages URL in Chrome, then use **⋮ → Add to Home screen** (or **Install app**, when shown). Open the installed shortcut once while online so the offline app shell can be cached.
