# Touchline Save Editor

Android-friendly offline web app for inspecting and editing 73eFootball Schema 6 `.imlsave` files.

## GitHub Pages

1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then Save.
4. After GitHub Pages finishes publishing, open the URL shown there.

## Android installation

Open the published Pages URL in Chrome, then use **⋮ → Add to Home screen** (or **Install app**, when shown). Open the installed shortcut once while online so the offline app shell can be cached.

## Safety

- Import reads the original save and keeps an in-memory working copy.
- The original file is not overwritten.
- Export produces a separate `*_touchline_edited.imlsave` file.
- Export re-opens the GZIP output and checks the main Player, Coach and Squad structures.
- Game compatibility still needs an in-game test on a backup save.

## Position data

Position proficiency levels are shown individually. The app does not bulk-unlock every position. Additional Position IDs are left untouched until their mapping is verified.
