# DCMP TODA · V4 Android Edition

A mobile-first Progressive Web App for the DCMP TODA admin workflow.

## V4 changes
- Android-first five-item bottom navigation: Home, Members, Dispatch, Funds, More.
- Units & Franchise, Violations, and Documents are grouped under More.
- Larger touch targets, compact cards, safe-area spacing, and mobile-friendly record cards/forms.
- Updated service worker cache version and network-first refresh for app shell files to reduce stale-version issues.
- Keeps the existing IndexedDB database name (`dcmp-toda-v2`) and local PIN key (`dcmp_v2_pin`) so V3 records and PIN remain on the same browser profile.

## Deploy to GitHub Pages
1. Make a backup from the current app before replacing files.
2. Extract this ZIP.
3. Upload the five files inside `dcmp_toda_v3` to the **root** of your existing GitHub repository, replacing the old files: `index.html`, `app.js`, `manifest.webmanifest`, `sw.js`, and `README.md`.
4. Commit changes to the `main` branch. GitHub Pages will redeploy automatically.
5. Open the app in a regular browser tab and refresh. If the old layout remains, close the tab and reopen the URL; the V4 service worker uses a new cache name.

## Data compatibility and safety
- V4 intentionally retains the V3 IndexedDB database name and object store. Existing records should remain on the same browser profile/device.
- Do not clear site data or uninstall/clear browser storage before exporting a JSON backup.
- Data remains local to the browser/device. There is no cloud database, multi-device sync, or server-side authentication.
- The PIN is only a basic app lock, not encryption. Do not use this prototype for confidential production records.
- Import adds records; it does not deduplicate them. Export a backup first.
- The A–E generator still creates five group schedule headers only, not individual driver assignments. Confirm the official coding calendar before operational use.
