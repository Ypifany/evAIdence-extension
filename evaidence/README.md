# evAIdence layer

This folder holds everything Ypifany adds. Changes to the original code are kept small and listed below.

## Places we touched the original code

- `src/background.ts`: one line added to start the evAIdence recorder. Two calls commented out that sent people to the original author's website (on uninstall, and after updates).
- `src/manifest.json`: the toolbar button now opens the evAIdence panel, and its hover text says evAIdence. The original popup is still in the code.
- `vite.config.ts`: one line changed so the build includes the evAIdence report page and the original popup page.

## What the layer does now (version 0.1)

- `recorder.ts`: every 2 seconds, while a deliverable is turned on and the person has used the keyboard or mouse in the last minute, saves the full address and title of the page in front of them. Nothing is recorded when no deliverable is on.
- `panel.html` / `panel.ts`: the toolbar panel. Start recording for a named piece of work, or stop and review.
- `report.html` / `report.ts`: the review page. Remove pages, add AI chat share links and a note, then download.
- `report-file.ts`: builds the one-file report to send with the deliverable. It has no scripts and needs no internet.
- `store.ts`: saves everything in this browser only.

## Items from the original to replace or remove before release

- `src/assets/icons/16x16.png`, `32x32.png`, `48x48.png`, `128x128.png`: the original author's logo. Replace with evAIdence icons.
- `src/assets/clear-youtube-promo.png` and `clear-youtube-logo.svg`: promotion for the original author's other product. Remove.
- `src/assets/pomodoro-sounds/`: license for these sounds is not stated. Remove or replace.
- Site blocking and daily limits: off unless someone sets a limit, but a limit can block a source page during work. Remove before release.
- `src/welcome.html`: the original welcome page still opens on install. Replace with an evAIdence welcome.
- Extension name and store text in `src/manifest.json` and `src/_locales/`: change to evAIdence.

## First goal

Record the full page address and page title, not just the site name, only while a deliverable is switched on. Then let the person trim the log and export it for evAIdence.
