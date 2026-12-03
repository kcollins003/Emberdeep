# Emberdeep art overhaul: working state

Read this first in any new Claude session. It replaces re-deriving context. Update the "Status" section at the end of every session and commit it.

- Owner: Kevin (plays the warrior on iPhone; new to technical setup; wants answers short, verified, and honest about what was not tested).
- Plan document (what Kevin approved): https://claude.ai/artifact/Lg1FGVMWCTja87g6t28ER3
- Art direction review it came from: https://claude.ai/artifact/4VwxKweVfBD7iBsgTn88qC
- Game artifact: slug `771a163d-ed13-4e59-9c66-e3a99a7409fa` (read the live version with get_artifact before publishing).
- Web app: https://kcollins003.github.io/Emberdeep/ (GitHub Pages from `gh-pages`; repo `kcollins003/Emberdeep`).

## Status

- 2026-12-03: 2.8.1 live (artifact and web). Plan approved. Kevin said "Go" for Stage 0 and Stage 1 and asked for the work to happen in a new chat.
- Stage 0 (pilot): NOT STARTED. No pilot images generated yet.
- Stage 1 (2.9 Frame): NOT STARTED.
- Kevin confirmed his warrior save survived the re-install. Nothing to recover.
- Nightly image batches: Kevin said YES (2026-12-03). Set up the scheduled task only after the pilot, once Kevin has picked path A, B or C and the generate-save-slice routine has worked end to end by hand. It must run silently, save every image to `/Users/kevin/Emberdeep Art`, stop at the daily image limit, and report what it made. Tell Kevin what approval setting the task got.

## Workspace setup (new session)

1. Add the repo with push access (`kcollins003/Emberdeep`), clone to `/home/claude/emberdeep`.
2. `bash source/setup.sh` rebuilds `/home/claude/game` (src, test, art, build.py, deploy.sh) and checks the build matches the published one.
3. Edit `/home/claude/game/deploy.sh`: replace the `Claude-Session:` line with the new session's URL.
4. Build: `cd /home/claude/game && python3 build.py`. Deploy: `./deploy.sh "subject"` then poll `curl` + `cmp` against `web/index.html` (Pages can take 10 minutes).
5. Publish the artifact with publish_files: `index.html` from `dist/index.html`, `thumb.jpg` from `dist/thumb.jpg`, `base_version` = live version. Two warnings (download link, contract) are expected.
6. If new workspace files are added (art scripts, build changes), copy them into `source/` so the repo stays the source of truth: art scripts to `source/art/`, the game build to `source/workspace/build-game.py`, deploy to `source/workspace/deploy.sh`.

Code map: `src/01-data.js` data and VERSION, `01b-lore`, `02-core`, `02b-log`, `03-world`, `03b-story`, `03c-boons`, `04-render` (tiles, sprites), `04b-flair` (effects, all painted-art code, hero gear compositor), `05-ui`, `06-main`. One HTML file; art is embedded as base64 webp (`ART_SRC`).

Tests (Playwright + `/usr/bin/google-chrome` headless, run from `/home/claude/game`): `test/run.py`, `ui.py`, `p1..p4.py`, `fuzz.py N`, `balance.py`, `tut.py warrior` (fresh install, tutorial), `inv.py`, `autoeq.py`, `story.py`, `story2.py`, `flair.py`, `log.py`, `codex.py`, `boons.py`, `doll.py`, `looks.py`, `v28.py`. Known flake: tests that write localStorage then reload sometimes lose it on file:// (rerun). LOOK at the screenshots in `shots/`; the tutorial pixel-tile bug shipped in 2.8 because nobody looked at `t4-roll.png`.

## Rules that must hold

- Never disable TLS verification or unset HTTPS_PROXY. Do not use `--ignore-certificate-errors`.
- GitHub: pushing `main` and `main:gh-pages` is allowed. Creating repos or changing Pages settings by API is not. If a permission is denied, stop and explain.
- Commits end with the Co-Authored-By and Claude-Session lines (deploy.sh does this).
- No sound on the Mac (family may be asleep nearby). Headless tests and ChatGPT are silent.
- Every ChatGPT image is saved to `/Users/kevin/Emberdeep Art` on the Mac (Kevin's standing permission for those downloads only).
- Never put Heart & Ledger client data into ChatGPT or Gemini. Do not write Kata Warrior scripts.
- Another Claude session uses the same ChatGPT account for a different game (Bellfall). Work only in tabs this session opens; close them when done.
- Honest reporting: say what was tested headless and what only Kevin's iPhone can confirm.

## Art pipeline (as used for sheets 01 to 16)

1. In Claude in Chrome, open a new ChatGPT chat. For a new subject on an existing character, upload its existing strip (`art/out/<name>.png`, must be under /home/claude, 3.8 MB max) through the hidden `input[type=file]` with the file_upload tool.
2. Prompt for a sheet on flat pure magenta (#FF00FF), no shadows on the background, no text, even grid, each figure fully inside its cell, feet on one line.
3. Save: run JS in the page that finds the generated `img`, fetches it as a blob and clicks a temporary `<a download="emberdeep-NN-name.png">`. Then on the Mac shell: `mv ~/Downloads/emberdeep-NN-name.png "$HOME/Emberdeep Art/NN-name.png"`.
4. `device_stage_files` the file into the session, copy to `/home/claude/game/art/raw/`.
5. Slice: `art/slice.py` (rows of 4 poses, `CELL` env: 120 creatures, 200 bosses), `slice_ref.py` (hero tiers aligned to a reference sheet), `cells.py` (single objects), `tiles.py`. Output `art/out/*.webp`; the build embeds every webp there.
6. Existing sheets: 01-heroes, 02..05 monsters, 06-bosses, 07-finale, 08-items, 09-props, 10/11 tiles, 12-heroes-heavy, 13-heroes-light, 14-traps, 15-title, 16-icon. Next free number: 17.
7. ChatGPT has a daily image limit of unknown size. Count images per day during the pilot and record the number here. If the limit hits, stop and tell Kevin; do not work around it.

Hero edit chat that produced the tier repaints: https://chatgpt.com/c/6b118229-77f0-83e8-b4e6-25ae295e1e5a

## Stage 0: pilot (about 6 images, no release)

Goal: decide how animation frames are made before spending about 87 more images.

Subjects: goblin (ordinary monster), Bone King (boss), warrior in three armour tiers.

Frame budget: monsters 16 frames = idle 2, walk 4, attack 4, cast 2, hit 1, death 3. Bosses and heroes 32 = idle 4, walk 8, attack 6, cast 6, hit 2, death 6 (two sheets).

Images to make:
1. Goblin, one 4x4 sheet, one action per row group, reference uploaded.
2. Goblin again as small strips (for example walk as its own 4-frame image) to test Gemini's claim that small strips hold together better than 16 at once. One or two images.
3. Bone King sheet A (first 16 of 32).
4. Warrior, standard armour, sheet A (hero bodies are painted without the weapon; the weapon is drawn separately and must follow the hand).
5. Warrior light: ask ChatGPT to repaint image 4 exactly, same poses, light outfit.
6. Warrior heavy: same, heavy plate.

Build for the pilot:
- A slicer that normalises each frame to the reference (scale, foot line) and prints a drift score per frame (silhouette height and width against the reference, mean colour distance).
- A test page (separate small HTML, not the game) that plays each action in a loop at game scale on the Crypt floor, with the code-motion layer on and off, and for the warrior a button cycling gear combinations through the existing region-mask compositor.
- Publish the test page as its own artifact so Kevin can watch on his iPhone.

Decision Kevin makes after watching:
- A: frames hold up, proceed as planned.
- B: monsters fine, hero tiers do not line up in motion: heroes use whole-outfit looks while moving (heaviest piece decides), full mix in portrait and when standing.
- C: too much flicker at 16: drop to 8 painted key poses per creature and more code motion.

## Stage 1: 2.9 Frame (2 images)

1. Camera and scale: zoom in about 30%, centre the hero in the area above the control buttons (today the bottom third of the screen is black), pull back for bosses.
2. Typeface: replace the pixel body font (Jersey 15) with a readable serif or humanist face; keep Pirata One for headings. Restyle damage numbers; crits larger and coloured; fewer overlapping numbers.
3. Health bars: thin bar above the head for enemies; remove the hero's bar under the feet (the orbs show it).
4. Loot: light beam and floor glow by rarity; a short slow-motion beat on a legendary drop.
5. Rim light on dark monsters (bat, spider) so they stand out on dark floors.
6. Painted interface kit (2 sheets): stone-and-iron panel frame (9-slice), button plates, tab bar, orb frames, parchment tooltip. Apply everywhere. Build behind the existing toggle so Kevin can compare; readability on his phone is the acceptance test.

Style rules for everything: nothing is a flat rectangle or a square pixel; two typefaces only; saturated colour only for fire, arcane, poison and loot rarity; light tells the story; the hero is the largest readable thing outside boss fights; every action has wind-up, hit, aftermath; every named thing has a picture.

## Later stages (need Kevin's go after the pilot)

| Stage | Release | Contents | Sheets |
| --- | --- | --- | --- |
| 2 | 3.0 Engine | Art in per-zone files (lazy load, four-pose fallback stays embedded, release memory on zone exit), animation player with per-frame timing and code-motion layer, Crypt monsters + Bone King | 5 |
| 3 | 3.1 Bestiary | Other 14 monsters, 4 bosses, summons, last pixel sprites (echo scroll, wisp, frozen statue), 5 variant bodies + elite overlays | 30 |
| 4 | 3.2 Heroes | 4 classes x 3 tiers, weapon tiers (3 looks per type + rarity glow), weapon follows the hand, animated portrait | 23 |
| 5 | 3.3 Flair | 32 skill icons, painted effects, living light, boss entrances | 8 |
| 6 | 3.4 Place | Camp scene, dressed rooms, zone cards, wall caps, calmer floors | 11 |
| 7 | 3.5 Reward | Boon and relic icons, portraits, death and victory scenes, trophy hall | 8 |

Bodies: 19 monsters (rat, skel, archer, zombie, bat, spider, goblin, shaman, ogre, yeti, slime, ghost, hound, imp, demon, horror, mage, bloat, golem), 5 bosses (boneking, broodmother, lich, pitlord, ysolde), 4 heroes x 3 tiers. 29 monster types share those 19 bodies by tint.

Quality upgrades to fold in at no image cost: wind-up frames as attack telegraphs; hit-stop, shake and weapon trails timed to the strike frame; bodies stay on the floor after death; portrait breathes and reacts to gear changes.

Out for now: five gear looks per slot (revisit after Stage 4). Capes as a separate layer only if the pilot shows tiers align.

Not yet built from the earlier gameplay plan: Pact of Dread, reactive camp lines, Nemesis; tuning from Kevin's play log. If his play time drops during art stages, switch back to these.

## Second opinions already taken (2026-12-03)

ChatGPT and Gemini both said: 16 frames per monster, hybrid of painted key frames and code motion, biggest risk is armour tiers not registering frame to frame, watch decoded image memory on iPhone. They disagree on sheet size (ChatGPT: 16 in one sheet with consecutive frames in rows; Gemini: never 16 at once, small strips per action). The pilot tests both. Gemini's "250 to 350 MB" iPhone memory ceiling is unverified.
