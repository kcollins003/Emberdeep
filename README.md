# Emberdeep

An old-school dungeon crawler that runs in the browser. Descend, kill, loot, go deeper.

**Play:** https://kcollins003.github.io/Emberdeep/

Touch, keyboard and gamepad all work. On a phone, use "Add to Home Screen" to install it; on a computer, use the install button in Chrome or Edge. It plays offline after the first visit.

## The descent

The game has a story and an ending. The First Flame lies on floor 25, and reaching it is how the game is won; what you do with it is a choice between three endings.

- **Echoes.** Every floor from 1 to 24 hides a few words someone left behind. Together they tell what happened on the stair.
- **Omens.** Two floors in each zone (2, 4, 7, 9, 12, 14, 17, 19, 22, 24) play by a rule of their own: a floor in darkness, a floor where time moves only when you do, a floor of your own past deaths. Each hides a goal.
- **Sparks.** Fifteen pieces of the Flame: four from the zone bosses, ten from omen goals, one for finding every echo. Each gives +1% damage and life, and all fifteen open the third ending.
- **The Chronicle** tab keeps everything found and shows what is still missing.

Below floor 25 the dungeon goes on without end, and the omens come round again.

## Saves

Your hero is saved in the browser on the device you play on. To move a hero to another device or browser, open System, choose **Save code**, and paste the code into **Load a save** on the other one.

## What is in this repository

| Path | What it is |
| --- | --- |
| `index.html`, `sw.js`, `manifest.webmanifest`, `fonts/`, `icons/` | The built web app that GitHub Pages serves. Do not edit `index.html` by hand; it is generated. |
| `source/src/` | The game's source: data, core rules, world, rendering, interface, styles and the page template. |
| `anim/` | Painted animation sheets, one file per creature, fetched when a floor needs them. Generated. |
| `source/build.py` | Builds the web app into the repository root, and a single-file version into `source/dist/`. |
| `source/mkicons.py` | Draws the app icons from the game's hero sprite. |
| `source/test/` | Browser tests driven by Playwright. They were written against a local checkout and have hard-coded paths. |

## Changing the game

1. Edit the files in `source/src/`.
2. Run `python3 source/build.py`.
3. Commit and push to `main`, then publish with `git push origin main:gh-pages`. GitHub Pages serves the `gh-pages` branch and republishes within a minute or two; players get the new version the next time they open the game online.

The address is case-sensitive: it must be `/Emberdeep/` with a capital E.

The version number lives in `source/src/01-data.js` as `VERSION`.
