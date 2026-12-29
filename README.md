# DCMP TODA Mobile-first Admin App · V3

Android-first Progressive Web App (PWA), designed for Chrome on Android and installable to the Home Screen.

## UI inspiration / open-source references
- Volt Bootstrap 5 Dashboard: https://github.com/themesberg/volt-bootstrap-5-dashboard (MIT)
- AdminKit: https://github.com/themezoz/admin-adminkit (check repository license before reusing code/assets)
- Gentelella: https://github.com/colorlibhq/gentelella (MIT)

This project uses a custom lightweight HTML/CSS interface inspired by common dashboard patterns; it does not bundle those templates.

## GitHub Pages deployment
1. Create a public repository named `dcmp-toda`.
2. Upload all five files in this folder to the repository root.
3. Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
4. Open the Pages URL in Chrome on Android. Chrome menu → Add to Home screen / Install app.

## Data and safety
- Keeps the same local IndexedDB database name as V2, so existing V2 records on the same browser profile should remain available.
- Works offline after first successful load and service-worker installation.
- Records remain in that browser/device. No cloud database, secure multi-user authentication, or cross-device sync yet.
- PIN gate is not encryption. Do not enter actual sensitive member or financial records into a public prototype.
- Export JSON backups regularly.
- A–E generator creates group schedule headers only, not individual driver assignments. Confirm the official coding calendar before operational use.

## Modules
Dashboard, Members (Operator / Driver / both), Units & Franchise, Dispatch, Fund Ledgers (Butaw, Damayan, Boundary, General Fund), Violations, Documents, backup/restore.
