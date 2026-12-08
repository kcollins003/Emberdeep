# Emberdeep 3.10.1 "Sight": graphics brief

Kevin: "run a graphics analysis, to find not just what could be improved, but how to maximize the utility we get out of our art and animation. After the analysis, work with ChatGPT on planning implementation (using it for any new art assets), update the build plan and execute."

The analysis is `/home/claude/game/GRAPHICS.md` (read Parts 1.6, 2, 3 and 4 in full: it names every asset key and function). The plan below was agreed with ChatGPT ("CONSENSUS. Approved for implementation."). Ships as **3.10.1**. Acceptance test (ChatGPT's): **the first ten minutes look clearly better without one new animation frame.**

Two workers: a **painter** (three sheets) and a **coder**. Each appends to its log at the bottom.

## Guard rails (binding)
- No per-frame pixel work. Every derived picture (tints, silhouettes, fog, dots) is made once and cached; caches are bounded and released with their source (see how tinted monster atlases and `animZone` do it).
- No new bloom, glow stacking or screen shake. Enemy silhouettes and attack telegraphs must stay as readable as today.
- Hit frames never interrupt or delay a wind-up, an attack, a cast or a death. Telegraphs and death always win.
- Knockback is drawn only: no change to position, collision, pathing or range.
- Breathing scales from the feet, 2% at most, out of phase per creature.
- The fog edge changes only how the boundary is drawn: never what is visible, never shows an enemy early.
- Sprites are never stretched into rubber. Cast frames are never used as idle.
- No HUD element may take more screen than today.
- Frame pacing: measure a crowded fight (20+ monsters, weather, lights, minions) before and after with the harness `PERF` helper used in `test/flair.py`; if an item costs more than 1 ms a frame on the test machine, cache harder or drop it and say so.
- Everything sits behind "Classic pixel sprites" (pixel mode keeps today's look) and "juice"/"Four-pose monsters" toggles where they apply. Old saves untouched.

## Build order

### A0. Combat frames (GRAPHICS.md: the animation findings in 1.3 and Part 3)
1. Monsters and bosses show their **hit** frame for about 90 ms on each damaging blow that is not a damage-over-time tick (today only when stunned), subject to the guard rail. At most once per 0.25 s per creature.
2. **Whirlwind** cycles the hero's slash, chop and thrust frames while spinning, with the painted crescent turning, instead of one frozen frame.
3. A crit draws the target pushed 0.1 tile away from the blow for 120 ms, easing back (drawn only).
4. Idle cycles start at a random phase per monster; idle bodies breathe (2%, from the feet).

### A1. The things seen every minute
5. **Fog edge**: one small cached canvas, smoothed, in place of the staircase of black squares at the edge of sight (`render`).
6. **Item picture on the item card** (`renderSheet` + the item's icon with its tier look and rarity frame). The card must still fit: check the legendary and set cards at 390 x 844.
7. **Frozen enemies** (floor 12 and any freeze): the creature's own shape tinted ice blue with a pale rim, made once per body and cached, in place of the pale-blue rectangle (`render`, `storyEnemyMark`).
8. **Omen rooms from existing art** (GRAPHICS.md A7): the teal `d_fire` for the Company's fire, `g_grate` or the new `x_plate` under the floor-17 plates, `d_cage` round the Chained Spark, decals under story props, `fx_p_flask` as the Sapper's thrown flask, `d_well` somewhere it fits, chains on floor 19 from `x_chain` when sheet 129 is in (dashed line stays as the fallback).
9. **Painted icons for buffs and boons on the HUD** using existing `s_*`, `b_*`, `r_*` pictures inside the existing chip space (no bigger than today's text chips).

### A2. Occasions
10. **Boss bar**: the boss's painted face (`f_*` atlas cell, when loaded) in the existing `ui_ring` at the left of the bar; the floor-name banner drawn on the painted `ui_banner` plaque; the floor banner never drawn over a boss entrance.
11. **Hollows** (floor 24) use the player's own class, gear look and swing (hero animation sheets; fall back to slash frames for the attack). **Tam, Wren and Odo** (floor 7) get three different bodies (warrior, rogue, conjurer) with the ghost tint. Hero sheets of classes not in use are released (`animZone`).
12. **The hero stands at the camp fire** on the camp painting (their real gear, idle frames, small), and plates shrink so the painting shows (GRAPHICS.md A9).
13. **A beaten boss's trophy rises** from where it fell for 2 s (the `trophies` atlas cell) the first time that boss is killed.
14. **Old remains**: death frames of a zone's own monsters, darkened, as rare room dressing (never where a scene recipe stands).
15. **Soft round weather**: snow, embers, spores as cached soft dots (`drawAmbient`).

### B. New art (painter): three sheets
16. **Sheet 128** (scene props for 3.10's recipes): prompt and cells are in `/home/claude/game/STAGE310.md`; the coder there left `art/presence10.py` ready. Wire it per STAGE310's section on the sheet and rerun `test/presence.py` (it writes `presence-alt-*.png`).
17. **Sheet 129, odds and ends** (4 x 4, magenta): cells in reading order `i_scrap, c_gold, c_dust, c_crystal, c_ember, c_shard, c_key, ui_mini, ui_chip, x_sleep, x_chain, x_plate, sp1, sp2, sp3, sp4`. Uses: scrap on the floor (today a grey gem); currency icons in the panel footer and floor slab (icon + number, same height as today); a bronze minimap frame; a buff chip frame; a pale wisp over sleepers in place of the letter "z"; a chain link drawn along floor 19's chains; a cold iron plate for floor 17.
18. **Sheet 130, the camp's people** (3 columns x 2 rows, magenta): Dagna at her anvil, Merrow by his stall, Lucky seated on a crate; row 2 is the same three a breath later. Cut to `scene/` as a lazy atlas `people` (like `faces`), drawn small on the camp painting at fixed spots with a slow two-frame breath; the one whose line is showing in "At the fire" glows faintly. Fallback: nobody drawn, as today.

Cut or deferred (agreed): a boss-bar frame sheet, an ice-shell sheet, weather mote sheet, extra idle frames, zone cards in the Chronicle.

## Painter's prompts

General rules, style reference and saving are exactly as in STAGE7 (`/home/claude/emberdeep/source/STAGE7.md` section 4 "General rules for the painter" and "Reference images to attach") and `/home/claude/emberdeep/source/wip-3.8/PAINT7-NOTES.md` (read both). One chat only, the existing art chat https://chatgpt.com/c/6b118d38-d4b4-83e8-a3b4-463efd1267d2, a tab you open yourself, one prompt at a time. **Before every send: click into the message box, press cmd+a then Delete, and check the box is empty** (another session's draft was once sent by accident from a scripted clear). At most 2 attempts per sheet. Save to `/Users/kevin/Emberdeep Art/NN-name.png`, stage into `/home/claude/game/art/raw/`. Notes per sheet in `/home/claude/game/PAINT8-NOTES.md`. If ChatGPT says the daily image limit is reached: stop, write the reset time into the notes and report it; do not work around it.

**128-scene-props.png**: use the prompt in STAGE310.md unchanged. Attach `ref-props.png` (build as in STAGE7).

**129-odds.png** (attach `ref-icons.png` and `ref-props.png`):
```
Paint a sheet of 16 small game objects for a dark-fantasy dungeon game, in the same hand-painted storybook style as the attached references: rich oil and gouache texture, warm torchlight from the upper left, dark outlines, each object solid and readable when shrunk to a fingertip. Square image. A 4 by 4 grid of equal cells on a flat pure magenta #FF00FF background, no shadows on the background, no text, no numbers, no borders, each object centred and fully inside its cell with clear magenta all round it, nothing touching a cell edge. No violet or pink in any object.
Row 1: a small heap of scrap metal (bent nails, a broken buckle, a snapped blade tip); a short stack of gold coins; a pinch of glowing pale-blue arcane dust in a tiny open pouch; a clear cut crystal wrapped in a strip of dark cloth.
Row 2: a small ember glowing orange inside a soot-black iron cage the size of a thimble; a jagged shard of dark glass with a blue-white rift light inside it; an old iron key with a round bow; a square bronze picture frame, empty in the middle (the middle is magenta), riveted corners, plain and sturdy.
Row 3: a small round bronze ring frame, empty in the middle (the middle is magenta); a pale drifting wisp of breath curling upward, soft white-grey, like sleep; one heavy iron chain link seen from above, lying flat, dark iron with an orange glow along one edge; a round cold iron floor plate seen from above with frost at its rim.
Row 4: a tin flask of lamp oil with a cork; a stub of candle burning; a small roll of parchment tied with cord; a clerk's quill pen in a brass inkwell.
```
**130-camp-people.png** (attach `ref-camp.png` and `ref-faces.png`; say in the message that the faces of the smith, the trader and the gambler are the three at the right end of the faces reference if it shows them, otherwise describe as below):
```
Paint a sheet of three small standing or seated figures for the camp scene of a dark-fantasy game, in exactly the style, palette and firelight of the attached camp painting: hand-painted, warm fire light from the right, deep shadow on the left side of each figure. Landscape image 1536 x 1024. A grid of 3 columns and 2 rows of equal cells on a flat pure magenta #FF00FF background, no shadows on the background, no ground, no text. Each figure whole from head to feet, centred, fully inside its cell with clear magenta round it, all three at the same scale, feet on the same line within a row. No violet or pink.
Row 1, left to right: (1) Dagna the smith: a broad woman in her forties, leather apron, sleeves rolled, short dark hair tied back, a hammer resting head-down at her side, standing square. (2) Merrow the trader: a thin old man in his eighties in a long patched coat and scarf, white beard, slightly stooped, an oil lamp held low in one hand. (3) Lucky the gambler: a small wiry old man about eighty in a hooded cloak, seated on a wooden crate, shuffling cards, wearing leather gloves far too big for his hands.
Row 2: the same three figures in the same poses and the same positions, each changed only very slightly as if a breath later: shoulders a touch higher, head tilted a few degrees, the lamp or cards moved a finger's width. Keep outlines almost identical to row 1.
```

## Coder notes
- Read GRAPHICS.md for exact keys and functions; where it and this brief differ, this brief wins.
- 3.10.0 is live. Its scene recipes work from fallbacks. Wiring sheet 128 is your first job once it arrives; then, with the sheet in: place coffin/hatch/heap traces only when what they describe is drawn (checker's note: with fallback art the hatch shows nothing wrong, and "none eaten" over bone piles is false: gate `hatch` trace 1 on the `q_hatch` picture and `heap` trace 1 on death-frame bodies, the way the lid trace is gated).
- New cutting: extend `art/presence10.py` or write `art/sight11.py` (modelled on `art/reward7.py`, `art/cells7.py --solid` for the frames with magenta middles: check the empty middles of `ui_mini` and `ui_chip` come out see-through). Camp people go through `art/atlas7.py` into `art/scene/`.
- Test: `test/sight.py` (added to `test/all.sh` after `presence`): each item above has at least one check and one screenshot (`shots/sight-*.png`): a hit frame shows on a blow and never during a wind-up; whirlwind changes frames; fog canvas exists and visibility is unchanged for a fixed seed (same set of visible enemies as with the old edge); item card shows a picture and still fits; a frozen creature is drawn from its own cached silhouette (no rectangle path taken); omen props use the named art; HUD buff icons present and the chip area is no taller than before; boss bar face; Hollows carry the hero's class sheet and three ghosts differ; hero at the camp fire; trophy rise once; weather dots; with each new sheet blocked or missing, the fallback shows and nothing errors; frame-time comparison printed for a crowded fight before/after (use a build flag or `window.__noSight` to switch the new drawing off for the comparison).
- LOOK at every screenshot. Compare before and after for the fight, the frozen floor, the boss bar, the item card and the camp.
- Whole suite at the end (`bash test/all.sh`, never rebuild while it runs; rerun failures alone; known load flakes: codex random spot checks, place timing, p1, voices). Baseline: `shots/log-baseline-382/` plus `voices` and `presence`.
- Do not commit, deploy or change VERSION. Copy new and changed files into `/home/claude/emberdeep/source/` as deploy.sh does, plus new `art/*.py` to `source/art/`, new `art/scene/*` are carried by deploy.sh, and this brief to `source/`.
- If the painter's sheets do not come (limit or Chrome unreachable), finish everything that needs no new art, keep fallbacks, and say what waits.

---

## Painter's log

## Build log (coder)
