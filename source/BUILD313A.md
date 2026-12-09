# Stage 3.13, coder A: what was built

Workspace `/home/claude/game` only. No commit, no deploy, VERSION untouched (still 3.12.1), nothing in `/home/claude/emberdeep` changed, nothing in `art/` or the anim build changed (art files were only read, to measure). `P.v` stays 5. New saved state is all under `P.story` (`fr`, `rc`, `rcp`); an old save fills in defaults. All new chance at camp (sound pops, swell) uses its own `mulberry32` stream, so no new calls on `Math.random`, which is the world's stream. Nothing new in `update()` draws chance.

## Files

- New: `src/03i-camp.js` (all of Part A's logic, with the A5 table at the top), `test/camp13.py`, `test/walk13.py`.
- Changed: `src/05-ui.js` (camp tab layout, acts `feedfire`, the receipt hook in `enterCamp`, `rcStart` in descend, rift and daily, the bar sync after `renderPanel`, the music duck), `src/03f-sight.js` (hero and people placed by `campFig`), `src/03d-voices.js` (At the fire: receipt, fire line and hint, speech mark over the speaker's head), `src/03b-story.js` (`campDefaults`, `rcBoss`, `rcAdd('ech')`), `src/03-world.js` (`rcDeath` in `die()`, `rcAdd('leg')` on legendary pickups, `faceUpdate(dt)` after `updatePlayer`), `src/04-render.js` (camera), `src/04c-anim.js` (walk smoothing, the eight-way facing), `src/style.css` (appended 3.13 block), `test/all.sh` (camp13 and walk13 added), `test/voices.py` (two Descend checks, see below).
- `src/01g-camp.js`: I changed only its first comment line, from `/* ---- 3.13 ... ---- */` to `/* ============ 3.13 ... ============ */`. No words changed. Why: test/meant.py's fallback section cuts the page from the `WHAT IT MEANT (3.12)` header to the next `/* ============` header, and that cut took 01g's words out with it, so `DESCEND_BAR` was undefined. My code now also copes with the words missing.

## A1. Descend pinned, page cut

- `#campbar` is a strip between the scrolling page and the currency bar. It holds `<button id="campDescend" class="btn go" data-act="descend">`. That is the same `data-act` as before, so the same `ACT.descend` runs, boon gate and charge included. It is a sibling element and not an overlay, so the page scrolls inside the space above it and its last element always clears it. The page also has extra bottom padding while the bar shows.
- The bar's text is `DESCEND_BAR` with the picker's floor, and it updates on every render.
- The bar shows only on the Camp tab at camp. It also shows in pixel mode. It is hidden on every other tab and in the dungeon panel.
- Cut: the stair slab's own Descend, the "Deepest floor reached…" line, the four power numbers, the kills, bosses, deaths and bag row, and the Forge/Trade hint. The old "Last run" line is no longer built. `UI.runMsg` still shows the Threshold line and the loot-sweep line.
- Kept: the attribute and skill points reminder, shown only when there are points to spend. It was the tail of the cut hint paragraph, and it is not about Forge or Trade.
- The safe-ground explainer shows while `cv.n <= 3`.
- Dread, Daily trial and Rifts (`endgameHTML`) now come right after the stair slab in the painted layout. In the pixel layout they come right after the slab too, but the pixel layout keeps its own older order above that.
- Measured (camp13 a1): the bar is at the same box in every state tested at both sizes. At 390x844 it is at y 743–791 with the currency bar at 797. At 375x667 it is at 566–614 with the currency bar at 620. The states tested were a new hero, floor 12, after two "more" taps, after a bet, and each ending world. At 375x667 the first line of At the fire is at y 399, well above the bar.

## A2. The receipt

- `P.story.rc` is created when a descent, rift or daily starts. It holds the level, gold, deepest floor, keystones and shards at the start, plus counters for legendaries (rarity 3 only, not set pieces), echoes, the boss name (`bossName(e)`, which is what the player saw) and death with gold lost. It is saved with the hero.
- On arrival from a run, or on Continue after a reload mid-run, the receipt is built into `P.story.rcp`. Coming from the title with no run since shows the last receipt with the `.dim` class. The next descent drops it.
- Display order follows the plan's importance order: first floor, boss, level, legendaries, echoes, shards, keystones, gold. At most four items. After a death with gold dropped it uses `goldLost`, where "earned" is the gold before the drop. With nothing to list it shows `bare` or `bareDead`.
- It is the first element after the "At the fire" heading, in gold 14px type. It shows in pixel mode too.

## A3. Sound (nobody has heard it)

- One fire voice: the looping noise buffer through a 900 Hz bandpass, a slow random swell, and pops through a highpass at random 0.6–3 s gaps. On coals the pops are rare ticks (3–9 s) and the bandpass is raised to a hiss.
- Bed gain: 0.022 lit, 0.011 low, 0.004 coals. Pops peak at 0.035. The music master is 0.55, and its notes are 0.045–0.11 before that. The bed should sit well under the music, but that is reasoning, not listening.
- Music ducks to 70% (`fireDuck()` inside `musicTick`).
- A low 78→42 Hz thump plays on arrival at camp. It plays only on arrival, not on every return to the Camp tab, so 20 tab flips do not give 20 thumps.
- Feeding plays a rising bandpass whoosh (320→2200 Hz) and 2–3 pops.
- The fire stops on another tab, when the page is hidden, when sound is switched off, and on descend, rift or daily. It is checked on every render, every 120 ms tick, and on `visibilitychange`. It is silent until `actx` exists; I never create the context myself.
- `window.__fireSnd` exposes `{on, level, live, made, state, voices}`.
- Tested headless only, by node counts and gain values: one voice after 20 tab flips, nodes released after stopping. No sound was played anywhere else. Kevin needs to judge it by ear.

## A4. The fire burns low until tapped

- `P.story.fr = {t, h, n, l}`. A new hero, or an old save, starts with `t = now`.
- States by wall clock: lit under 20 min, low from 20 min to 8 h, coals after 8 h. `window.__fireNow` overrides the clock for tests.
- Look, all CSS:
  - Low: a cool dark wash, a smaller and dimmer `.cfire`, fewer embers, a soft dark patch over the painted flame, and the people dimmed to 80%.
  - Coals: a darker wash, `.cfire` and embers off, a near-opaque patch over the painted flame with a red coal glow at its foot, a thin animated smoke line, and the people at 62% brightness.
- The wash is masked at the top and bottom so it does not dim the heading or the At the fire slab.
- The ending worlds keep their own classes (`end-carry`, `end-keep`, `end-kindle`). Low and coals add on top, and feeding removes them. See `shots/camp13-fire-coals-*.png` and `camp13-fire-low-*.png`.
- Sheet 146 path: built behind `FIRE_ART = false`. It expects atlas `fire` with keys `fi_coals`, `fi_low`, `fi_tall_a`, `fi_tall_b`. This path is **untested** because there is no sheet yet, and `FIRE_PIT` needs fitting when it lands.
- The tap target `.ffeed` is 58x56 px at 390 width and only exists when the fire is low or on coals. Its centre is at 52%, 41%. It sits at z 2, under the plates at z 3. Checked with `elementFromPoint`: the fire, Pack, Lucky and Trophies each get their own taps, and Pack and Lucky still open with the fire low.
- Feeding:
  - It flares over 0.9 s: the glow overshoots, 8 embers burst, and the dim lifts. The animation uses a negative delay, so a re-render mid-flare carries on instead of restarting.
  - It sets `fr.t = now`, plays the whoosh, and stores a line in `fr.l`. It does not touch `cv.seen`.
  - From low, the line is a `FIRE_FED.low` narration line. From coals, it is the bucket for the time away, by a rotating speaker among those at the fire. `{d}` is the whole days away.
  - Lucky is skipped once `luckyNamed()` (or `pellOut()`). See "Differences from the plan" for why that is wider than the plan.
  - Anyone with no unblocked line in the current world is skipped. No ending removes a person, so all of them stay in every world. If nobody is left, a low line is used.
- The line shows under the receipt with the speaker's name, as the slab does it. It is dropped at the next descent.
- `FIRE_HINT` shows once per hero, at the bottom of the slab, the first time the fire is low or on coals. After that, a slow pulse plays on the pit.
- Reduced motion: no flare and no smoke animation.
- Pixel mode: nothing is shown and nothing can be tapped, but `fr` still keeps time.

## A5. Proportions

- One rule: `campStand(feetY) = a + b*feetY` (as a fraction of the scene height), with `a = 0.048`, `b = 0.343`, and seated = 0.62 of that.
- The fit, measured by hand on `scene/camp.webp` at 720x680:
  - the stall's front post is about 150 px with its foot at 44%
  - the anvil and stump are 110 px with the foot at 48%; "a head above" that gives about 132 px
  - floor slabs are about 55 px wide at y 345 and 70 px at y 465, which gives the perspective slope
- **The stash chest disagrees.** It is 130 px tall at 74%, where the rule gives 205 px, so it comes to the waist, not mid-thigh. Fitting to the chest would make everyone about 1.5x taller. I left the chest out of the fit.
- Sizes are measured on the painted figure inside the cell, measured once with PIL and written into `CAMP_FIG`:
  - people: Dagna 166/192, Merrow 164/192, Lucky 146/192, feet at 179/192 (Lucky 175/192)
  - hero idle: 93/136, feet at 130/136; conjurer 93/144, feet at 138/144
- Positions (`CAMP_PLACE`, feet x% and y%): hero (62, 61), Dagna (9, 52), Merrow (72, 45), moved right from 67 so the bigger hero does not overlap him, and Lucky (45, 61).
- The resulting painted heights: hero 25.7%, Merrow 20.2%, Dagna 22.6%, seated Lucky 15.9% of the scene. Before, they were hero 14.4%, Merrow 18.8%, Dagna 18.8% and Lucky 16.7%.
- The speech mark is now placed over the speaker's head from the same figures (`CAMP_HEAD`). Lucky's mark is offset to his left, so it does not cover the fire's tap area.
- All tables are at the top of `03i-camp.js`.
- Keepsakes, candles and Company tokens: I only looked at them in the ending screenshots (the lantern, and the candles where present). They looked in scale, so I did not rescale anything. I did not set up a hero with all five keepsakes and nine candles for this check.

## B1. Walk smoothing: measured first, then fixed

How it was measured: `test/walk13.py measure` drives `update()` and `render()` by hand at fixed frame times on a flattened floor, with a warrior at 390x844 and DPR 3. The "before" numbers come from a build of the untouched sources in my scratchpad. Units are device px unless marked. Each run is 3 s of input, 0.8 s still, after 0.25 s standing.

| Suspect | Before | After | Mattered? |
|---|---|---|---|
| 1a. Camera eases by frame | lag 17.8 px at 60 fps, 8.9 at 120, 24.7 average on mixed 16/33 ms frames with a 6.7 px spread; hero moves on screen up to 4–5 px a frame on mixed frames (rms 2.6–2.9) | lag 17.8 px at every rate, spread 0; hero still on screen in straight walks (0.0) | **Yes, the biggest.** Now exact time-based following (`camFollow`, `CAM_TAU = 0.05` s, which matches 3.12.1 at 60 fps); a jump of 3+ tiles is not treated as speed |
| 1b. Hero vs world rounding | hero vs tiles: max 0.8–1.2, rms 0.2–0.6 (pure quantisation; the hero was already drawn at `round(ox + x*TS)`). Hero vs screen ±1 px every frame (rms 0.3–1.0 at steady speed), because `ox` and the hero rounded separately | hero vs tiles unchanged; hero vs screen 0.0 in straight lines | The plan's premise was slightly off: the hero did not shimmer against the floor. The shimmer was the hero against the screen. Fixed by making `ox`/`oy` the hero's own pixel minus a whole-pixel lag (and the feet's 0.39-tile offset for y) |
| 2. 45% cross-fade between walk frames | 25–29% of walking frames show two walk frames both over 35% visible | 0% (`WALK_FADE = 0`) | Yes. `shots/walk13-fade-045.png` shows a double leg (frame "4>5 0.90"); 018 still has it briefly; 000 is crisp. Chose none |
| 3. Start/stop pop | every start and stop a hard switch between idle and walk (2 per run) | 0: blends over 0.1 s (`WALK_BLEND`); stopping carries the legs on to the next passing (feet-together) frame, then blends to idle; idle within 0.27 s of release | Yes |
| 4. Old squash, lean and bob on painted frames | squash moves the head 2.5 px; the lift bob is 4.2 px at a rate (one bob per 1.43 tiles) that does not match the painted steps | 0 and 0 (`WALK_SQUASH = 0`, painted full heroes only) | Yes (they beat against the paint). The four-pose fallback and pixel mode keep them |
| 5. Step rate vs ground | one loop per 2.3 tiles; painted stride measured on the sheet is about 1.28 tiles a loop, so the feet slide 1.02 tiles a loop (44%) | `WALK_CYCLE = 1.45`: slide 0.17 tiles a loop (12%) | Yes. **This is a compromise.** At 1.28 the legs cycle 3.4 times a second at base speed (4.4 with haste), which I expect to look frantic. The phase follows distance walked (`pl.step`), so haste, chill and the swing slow keep the same ratio (ground per step = 1.000 measured with haste and chill). The stride estimate comes from the feet's spread at contact on painted frames that are not consistent frame to frame, so treat it as ±20% |
| 6. `pl.face` flips | 59 flips in 3 s on a thumb held near straight up with x wobbling ±0.25 | 0 flips of the side drawn | Yes. The drawn side (`pl.fs`) now comes from the eight-way facing with hysteresis (B2); north and south keep the side he had. The game's `pl.face` is untouched |
| 7. Noisy or stepped stick | stepped ±8° stick: no side flips before (it stayed east of 0.2) | eight-way facing: 1 change (the first one) in 3 s; smoothed with a 60 ms low-pass for drawing only | Minor on its own; it matters for the eight-way rows coder B will wire |

Did not matter: the hero against the floor tiles (sub-pixel quantisation only, under about 1 device px, same before and after) and camera overshoot (0 before and after; the ease never overshoots).

Unchanged and checked: movement speed is exactly 4.3 tiles/s at 60 fps with the code on, and position, `pl.dir` and `pl.face` are byte-identical over 300 frames with `faceUpdate` on and off. Pixel mode keeps the 3.12.1 camera and `pl.face` drawing; that was checked for `pl.face`.

## B2. The eight-way facing (logic only, no art wired)

- `faceUpdate(dt)` is called right after `updatePlayer` and is drawing state only.
  - `pl.f8` holds the sector: 0 = E, 1 = SE, 2 = S, 3 = SW, 4 = W, 5 = NW, 6 = N, 7 = NE.
  - `pl.fa` is the drawing angle, smoothed with a 60 ms low-pass.
  - `pl.fs` is the side the painted hero shows.
- The sector changes only when the angle is more than 12° past the edge (34.5° off the current sector's centre), and never within 90 ms of the last change.
- A strike, cast, roll, leap or whirl sets `fs = pl.face`. Standing still keeps the last facing.
- `heroDraw` uses `heroFace(pl)`, which is `pl.fs` when sight is on and `pl.face` otherwise.
- Tests (walk13 checks): 16 input angles, hysteresis at 32.5° (kept) and 36° (changed), changes at least 90 ms apart (measured 100 ms), no flicker on a noisy near-vertical stick, drawing state only (byte-identical movement), a player without the state, standing still keeps the facing, and pixel mode untouched.
- Not done (coder B, with the art): the walk rows, the stand-still passing frame, the shots of all eight directions per class and gear, and download sizes.

## Tests

- `test/camp13.py`: 110 checks.
  - a1 (bar, cuts, explainer, endgame order, ending worlds, pixel mode, boon gate)
  - a2 (each item alone, the cap and order, deaths, nothing gained, reload mid-run, dim from the title, dropped on the next descent, pixel mode, old save)
  - a4 (three states, low, hint once, 56 px, taps not stolen, feeding from low and coals, each bucket, `{d}`, speakers with and without Pell, nobody left, each world, old save, `__fireNow`, pixel mode, Descend unfed, reduced motion)
  - a3 (the sound, headless)
  - a5 (the rule, seated 0.62, plates tappable for each class, speech mark over Dagna, and 32 A5 screenshots before and after)
- `test/walk13.py`: the measure table plus 17 checks, and the fade captures.
- Both are added to `test/all.sh`.
- Whole suite, `nohup bash test/all.sh` on the final build (its log is in `/tmp/suite.txt` and `shots/log/`): **all 44 suite entries ran, rc=0 and err=0 for every one.**
  - camp13: 110 True, FAILED []. walk13: 17 True, FAILED [].
  - Every remaining `False` is a known benign print or flake: p4 "attack hold True -> False", story2 (two state prints), log "off stops", boons (a state print), cam "body.art after toggle", hero "dead False" (a print), offhand "kept before care", and place "a tap skips the card" (the known place zone-card flake).
  - camp13's single "False" in that run was my own diagnostic print. It contained the word False, and I have since removed it.
- During development (earlier full run and reruns):
  - `meant` failed once with a real error: `DESCEND_BAR is not defined` in its fallback section. Fixed as described under Files, then passed.
  - `camp13` a2 failed twice under suite load: after `page.reload()`, `localStorage` no longer held the save, which had just been written (5 KB present before the reload, 0 after). That is the same pattern as the known "voices tap timeout" flake. The test now writes the same save back and reloads again if that happens, and prints that it did. With that, it passed 4 of 4 runs in parallel.
  - The other Falses were the known flakes or benign prints: p4 "attack hold", log "off stops", cam "body.art after toggle", offhand "kept before care", boons and story2 state prints, codex "deathmark" random spot check, place zone card tap, and meant "cold" timing.
- A machine restart killed one earlier full run partway. The full run above was started afresh on the final build.

### Existing tests changed

- `test/voices.py`, "fresh hero at 390x844: Descend on screen": it required the Descend bottom ≤ viewport − 70. The bar now sits just above the currency bar (bottom 791 of 844), so the check is now "on screen and clear of the currency bar (bottom ≤ `#pfoot` top)".
- `test/voices.py`, "first death: Descend on screen at camp…": same change (it was ≤ viewport − 60). No checks were deleted.
- No other test needed a change. `place.py`'s Descend check still passes against the bar. `joelle2.py` and `story2.py` only print the explainer and `UI.runMsg`.

## Screenshots (shots/)

- A1: `camp13-a1-390-new`, `-390-f12`, `-390-carry/keep/kindle`, `-375-new`, `-375-f12`, `-375-f12-more` (after the "more" taps), `-375-carry/keep/kindle`, `camp13-a1-pixel`.
- A2: `camp13-a2-receipt`, `camp13-a2-dim`.
- A4: `camp13-fire-lit`, `-low`, `-coals`, `-fed` (from low, mid-flare), `-fed-coals` (from coals, with the speaker's line), `-coals-carry/keep/kindle`, `-low-carry/keep/kindle`.
- A5 (scene only, DPR 2):
  - `camp13-a5-before-*` and `camp13-a5-after-*` for warrior, rogue, sorcerer and conjurer × std, light and heavy, plus `warrior-new` (level 1) and `end-carry/keep/kindle`.
  - The before set comes from a build of the untouched sources.
- B1: `walk13-fade-045`, `walk13-fade-018`, `walk13-fade-000` (12 consecutive 60 fps frames, frame index and blend printed over each).

## Rough or unverified

- The sound has not been heard by anyone.
- The fire-art path (`FIRE_ART`) has never run.
- The low and coals looks are CSS over a painting whose floor is lit by the painted fire, so the floor still glows warm on coals; only the pit itself goes dark. The lead should judge it.
- `WALK_CYCLE` 1.45 is a judgement, not a measurement.
- A5 numbers are a hand fit. The hero now reads clearly larger than Merrow (nearer), and the lead may want `b` smaller.
- Lucky sits partly behind the Pack plate's label, as he did in 3.12.1.

## Differences from the plan and the words to check

- **The ending words contradict A4.** In Carry the world line says the fire "takes no wood", and in Kindle "No wood has gone on it since, and none is needed". I built what the plan asks (low and coals dim that world's fire too, and feeding works there) but Fable may want those worlds exempt.
- The comment in 01g shows "level 14 (+1), +210 gold, 1 echo". By the plan's order echoes come before gold, and I followed the plan. Also "You came up with floor 13 reached for the first time." reads a little stiff.
- Lucky is skipped from the fire lines from the moment he is named (`luckyNamed()`), not only once `pellOut()` is true. The Company code silences his ordinary lines from the naming on, and 01g says "after that only Dagna and Merrow speak here".
- The bar is a strip between the page and the currency bar, not an overlay the page scrolls under. The effect is the same: it never moves, and the page's last element clears it.
- The pixel-mode camp tab also loses the cut lines and gets the bar, because this is layout.
- The thump plays on arrival at camp, not on every return to the Camp tab.
- B1 suspect 1's premise (the hero not rounded) was not what the code did; see the table.
