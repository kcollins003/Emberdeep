# Stage 3.13 "The camp, warmer; the walk, smoother" — Fable's plan for Opus

Kevin's words (2026-12-09): "Do 1, 2, and 3, and I love the fire burning low until tapped. Also, the proportions of our character in the camp is incongruous, the NPCs and decor should match size. Also, the walking needs smoothing, and art/angles for walking up/down/diagonals. Fable plans, Opus builds."

Background: `CAMP.md` (the camp analysis; Q1, Q2, Q3 and M3 are what is built here), `source/PLAN.md` (rules, pipeline), `PAINT10-NOTES.md` (painter method).

## 0. Rules for every worker

- Workspace `/home/claude/game`. Build with `python3 build.py`. Do NOT commit, deploy, change VERSION, or touch the repo in `/home/claude/emberdeep`. The lead ships.
- Canon text in `src/01b-lore.js` never changes. `P.v` stays 5. New state goes under `P.story` and must load cleanly on an old save (missing = default).
- Everything new sits behind "Classic pixel sprites" (pixel mode shows the camp and the walk exactly as 3.12.1) unless a line below says otherwise. Fixed-seed floors must not change: no new calls on the world's random streams.
- New words are in `src/01g-camp.js` (written by Fable). Do not reword them; report anything that reads wrong.
- Tests: Playwright, `bash test/all.sh [names]`. The whole suite takes about 12 minutes; run it with `nohup bash test/all.sh > /tmp/suite.txt 2>&1 &` and poll. Never rebuild while it runs. Add `test/camp13.py` and `test/walk13.py` and add both names to the suite list.
- No sound may play on Kevin's Mac. Sound is tested headless only.
- Report honestly: what was checked by running it, what was only read, what is rough.

## Part A. Camp (coder A)

Put the logic in a new `src/03i-camp.js`; touch `05-ui.js`, `03f-sight.js`, `04b-flair.js`, `style.css` only where needed.

### A1. Descend pinned, page cut (CAMP.md Q1)

- On the Camp tab, one bar pinned directly above the currency bar: text `DESCEND_BAR` ("Descend · Floor 12"). It is the same button the tests use today (keep its id and its behaviour, boon gate included); the stair slab keeps the floor picker and loses its own Descend button. The bar's text follows the picker.
- The bar never moves: same box after the fire line grows by two "more" taps, after a bet, in every ending world. The page scrolls under it; give the page bottom padding so the last element can scroll clear of the bar.
- It shows only on the Camp tab at camp (not on Bag, Hero and the rest, not in the dungeon panel). In pixel mode too: this one is layout, not art.
- Cut from the page: the "Deepest floor reached…" line, the four power numbers, the kills/bosses/deaths/bag row, the closing hint about Forge and Trade, the old "Last run" line (replaced by A2).
- The "safe ground" explainer shows on a hero's first three camp visits only (`cv.n` counts visits). It stays in the Guide.
- Dread, Daily trial and Rifts move up to sit right under the stair slab.
- Check at 390x844 and 375x667, new hero, floor 12, after each ending: the bar is fully on the first screen, does not cover the first line of "At the fire" at 375x667 before scrolling, and clears the currency bar. Screenshots for the lead: `shots/camp13-*.png`.
- Tests that tap Descend or read the cut lines must be updated, not deleted.

### A2. The receipt at the fire (Q2)

- The first line inside the "At the fire" slab, in the small gold type of the slab's heading. Words from `RECEIPT`.
- Built when the hero arrives at camp from a run (death or live return). Not on a first-ever visit, not when camp is entered from the title screen with no run since the last receipt was shown (then show the last one again, dimmer, so Continue still says what the last run earned; drop it after the next descent starts).
- Items, in this order of importance, four at most: first-time floor (`floorNew`), boss slain (`boss`, the name the player saw, so use `bossShown`), level gained, legendaries, echoes, shards, keystones, gold. Gold is what the run earned; after a death with gold dropped use `goldLost`. Zero-count items are left out. Nothing to list: `bare` / `bareDead`.
- Find what the run already counts (the old "Last run" line and the play log have kills, floors, gold). Count the missing ones during the run in a small object that is saved with the hero, so a reload mid-run does not lose them.
- Tests: each item alone, the four-item cap and order, death with and without dropped gold, nothing gained, the reload case, pixel mode (the receipt shows there too: it is text).

### A3. A fire you can hear (Q3)

- While the Camp tab is open at camp: a low crackle made from the existing noise buffer (band-passed, slow random swell) with a pop at random 0.6 to 3 s gaps. A soft low thump on arrival. Music gain drops to about 70% under it and comes back on leaving.
- Under the existing sound switch. Silent until the audio context exists (never create it without a user gesture, as now). Stops on descending, on another tab, when the page is hidden, and when sound is switched off. No stacked copies after tab flips: one fire voice, proven by a test that flips tabs 20 times and counts live nodes.
- Loudness follows the fire state of A4: coals = a faint hiss with rare ticks; low = about half; fed = full. Feeding plays a rising whoosh and two or three quick pops.
- Keep it gentle: peak well under the music. Expose `window.__fireSnd` (level, live node count, state) for tests. Kevin judges the sound on his phone; say plainly in the report that nobody has heard it.

### A4. The fire burns low until tapped (M3, widened)

- State: `P.story.fr = { t: <ms the fire was last fed>, h: <hint shown 0/1> }`. A new hero's fire counts as just fed. Old saves: treat as fed now (no surprise coals on update day).
- Three states from time since fed (wall clock): **lit** under 20 minutes; **low** from 20 minutes to 8 hours; **coals** from 8 hours. So a quick death finds the fire still burning, a long run or a new sitting finds it low.
- Look: low = the scene a little dimmer and cooler, the fire's glow small, few embers. Coals = clearly dim camp, red glow at the pit, no flame light on the people, a thin line of smoke. The painted flame is part of the camp picture, so cover it: CSS first (a soft dark patch over the flame with a red coal glow). If the painter delivers `fire` art (Part C, sheet 146) use it over the pit instead when it looks better; the lead decides from screenshots, so build both paths with a switch.
- It must compose with the three ending worlds (Carry bigger and warmer, Keep small and blue with her lantern, Kindle steady and pale): low and coals dim whatever that world's fire is; feeding returns to that world's fire.
- One tap on the fire feeds it: it flares over about 0.9 s (glow overshoots, embers burst), the scene comes back to full, A3's whoosh plays, `fr.t = now`. The fire is a tap target only when low or coals (when lit, a tap does nothing or the smallest ember puff). Tap area at least 56 px, and it must not steal taps from the plates beside it (Pack, Lucky, Trophies).
- Words on feeding: from low, one `FIRE_FED.low` line (narration, no speaker). From coals, one line from the bucket for the time away (`hours` under 24 h, `day` 24 to 48 h, `days` 2 to 7 days with `{d}` = whole days, `long` beyond), said by a speaker who is at the fire now: skip Lucky once `pellOut()` is true, and skip anyone the ending world or the Company code has removed or silenced; nobody left = a `low` line. The line shows in the "At the fire" slab under the receipt, above the person's ordinary line, with the speaker's name as the slab does it. It does not use up or replace the ordinary line. It makes no change to `cv.seen`.
- The first time a hero's fire is low or coals, show `FIRE_HINT` once as the slab's small hint (then `fr.h = 1`). After that the dim fire is the only cue, plus a slow pulse on the pit.
- No reward, no penalty. Descend, the plates, bets and tabs all work with the fire unfed. Reduced-motion: no flare animation, just the state change.
- Pixel mode: no painting, so no fire state shown and nothing to tap; `fr` still keeps time.
- Tests: the three states by setting `fr.t`; feeding from low and coals; each bucket; `{d}`; speaker rules (Pell named, ending worlds); the hint once; old save; Descend with an unfed fire; composes with each ending world; the fire tap does not open Pack/Lucky/Trophies and those plates still open. A test hook to set the clock (`window.__fireNow`).

### A5. Camp proportions

What is wrong (see `shots/place-camp.png`): the hero is a small three-heads-tall figure about two thirds the height of Merrow, who stands at the same depth and is painted six heads tall. Dagna, Merrow and seated Lucky are each a different scale. Nothing agrees with the forge door, the stall or the chest.

- One scale rule for everybody on the painting: standing height as a share of the scene height `H(y) = a + b * feetY`, nearer figures (lower on the picture) a little larger. Fit `a` and `b` to the painting's own things: a standing person should come to about the top of the stall's counter awning post, a head above the anvil, and the stash chest should come to about mid-thigh. Seated Lucky = 0.62 of standing height at his depth. Put the rule in one function and place hero, Dagna, Merrow and Lucky with it. The sizes are measured on the painted figure (its real bounding box inside the cell, which the atlas and the hero strip already know or can measure once), not on the cell.
- The hero's feet stay on the open floor right of the fire, facing it. Move anyone a little if two figures or a plate now overlap; plates must stay fully tappable and the "talk" glow and the speech bubble must still sit on the right person.
- New people art is coming (Part C, sheet 136): the three redrawn in the hero's build, the same style and head-to-body ratio as the hero sheets, two breathing frames each. Coder A builds the scale rule on the present sheet 130; coder B swaps in sheet 136 when it lands (same keys `pe_dagna`, `pe_dagna_b`, …, so the swap is a re-cut and a re-measure). If sheet 136 does not arrive, the size rule alone ships.
- Also check the keepsakes, the nine candles and the Company tokens against the new sizes; rescale any that now look like toys or boulders.
- Screenshots for the lead at 390x844: before and after, each class (warrior, rogue, sorcerer, conjurer), light and heavy gear, a new hero and a floor-12 hero, each ending world. The lead picks final numbers from these, so make `a`, `b` and each figure's position one table at the top of the file.

## Part B. Walking

### B1. Smoothing (coder A; measure first)

Nobody has said exactly what looks rough, so find it by measuring, then fix what the numbers show.

- Write `test/walk13.py` to hold a steady input (right, then up, then a diagonal, then a slow circle) for a few seconds at 60 fps, at 120 fps and with uneven frame times (16/33 ms mixed), and record per frame: hero screen x/y, camera x/y, the hero's position relative to the floor tiles in screen pixels, the walk frame index and blend, `pl.face`. Report for each: frame-to-frame jitter of the hero against the tiles (max and RMS, in device pixels), camera lag and overshoot, how often the facing flips, the foot-slide (ground covered per walk cycle against the painted stride), and any frame where two walk frames are both more than 35% visible (ghosting).
- Suspects, from reading the code:
  1. The camera eases by a fixed 25% per frame (`camX += (fx - camX) * 0.25`), so it is frame-rate dependent, and the world offset is rounded to whole pixels while the hero is not: the hero can shimmer one pixel against the floor. Make the ease time-based and make hero and world round the same way.
  2. The walk loop cross-fades neighbouring frames over 45% of each frame. Two painted poses half-visible at once reads as a blur or a double leg. Try a shorter fade (15 to 20%) or none with eight frames, and choose by looking at frame captures.
  3. The walk starts and stops as a pop between idle and walk. Blend in and out over about 100 ms; settle the feet instead of freezing mid-stride.
  4. The squash and stretch from the old four-pose code still runs at 40% on top of painted frames (`Q.sx`, `Q.sy`, `Q.r`). With painted walks it may fight the paint. Measure with it off.
  5. Step rate against ground speed (`pl.step / 2.3`, stride 1.0): tune until the planted foot does not slide, including under haste, chill and the 0.8 swing slow.
  6. `pl.face` flips the instant `|mx| > 0.2`; on a thumb-stick held near straight up it flickers. Add hysteresis.
  7. Input: if the stick value is noisy or stepped, smooth the direction used for drawing only (never the movement itself).
- Movement speed, collision and anything a fight depends on must not change. Only what is drawn, and the camera.
- Report before and after numbers for each suspect, and which ones turned out not to matter.

### B2. Eight-way walking (coder A writes the facing logic; coder B wires the art)

- Facing: an eight-way direction from the movement vector, with hysteresis (about 12 degrees past a sector edge before it changes, and no change within 90 ms of the last one). Kept on the player as drawing state only.
- Art (Part C): per class and armour tier one new sheet "D", 4x4: row 1 walking toward the camera (south), row 2 away (north), row 3 down-diagonal (south-east), row 4 up-diagonal (north-east); four frames each: right foot contact, passing, left foot contact, passing. West-side diagonals are mirrored. The present eight-frame side walk stays for east and west.
- Pack the 16 new frames after the present 42 (`art/anim_build.py`, hero format 2 grows to 58: acts `walk_s`, `walk_n`, `walk_se`, `walk_ne`), keep one cell size per class, rebuild the masks (`art/hero_masks.py`). The mask finder reads the unarmoured painting by dark hair, bare forearms and the red sash; back views may defeat it. Where a frame will not cut cleanly, list it under `single` (the chest piece decides the whole figure) rather than ship a bad join. Set a grip per new frame (fist position, angle, behind-body flag) so the weapon is held: on north frames the weapon is mostly behind the body or over the shoulder; check each by eye on `shots/masks-<class>.png`. Off-hand: on north frames draw it before the body.
- Drawing: while walking, use the row for the facing. Standing still after a walk: hold that row's passing frame (frame 2) with a small breathing scale, so the hero keeps looking where he went. Every other act (swing, cast, hit, roll, leap, whirl, death) uses the side art as now with `pl.face`; coming out of one, the walk row returns on the next step. When the hero has a target and is attacking, the side art wins.
- A class or tier without sheet D behaves exactly as today. The camp hero stays the side idle. Monsters stay side-on. Pixel mode and the four-pose fallback are untouched.
- The trail effects that reuse the hero frame (roll ghost) and anything keyed to `HERO_AN.act === 'walk'` must cope with the new acts.
- Tests: the facing for 16 input angles with hysteresis; no flicker on a noisy near-vertical stick; each row chosen; stand-still frame; a class without sheet D unchanged; frame captures of all eight directions for each class and three gear mixes into `shots/walk13-*.png` for the lead; download size of each hero file before and after.

## Part C. Art (painter, in Kevin's Chrome, ChatGPT art chat)

Method exactly as `PAINT10-NOTES.md` and PLAN.md's art pipeline: own tab, the art chat `https://chatgpt.com/c/6b118d38-d4b4-83e8-a3b4-463efd1267d2`, one chat at a time; before EVERY send click the box, cmd+a, Delete, and check with JS that it is empty; flat magenta #FF00FF background; save every image to `/Users/kevin/Emberdeep Art/NN-name.png` and copy to `art/raw/`. No sound on the Mac. Never paste anything but these art prompts. If ChatGPT says the image limit is reached, stop, note the reset time it gives, and report it to the lead at once.

Order (most valuable first; Kevin plays a warrior):

| No. | File | What |
|---|---|---|
| 133 | 133-warrior-D.png | Warrior, standard armour, sheet D |
| 134 | 134-warrior-D-light.png | same 16 poses, unarmoured |
| 135 | 135-warrior-D-heavy.png | same 16 poses, heavy plate |
| 136 | 136-camp-people.png | Dagna, Merrow, Lucky in the hero's build |
| 137-139 | rogue D, light, heavy | |
| 140-142 | sorcerer D, light, heavy | |
| 143-145 | conjurer D, light, heavy | |
| 146 | 146-camp-fire.png | fire states for the pit |


**Sheet D prompt (standard tier; attach that class's standard sheet A or B as the style and character reference):**
"Sprite sheet for the same character as the attached sheet, same painting style, same outfit, same size in the cell, same lighting from the upper left. A 4 by 4 grid of equal square cells on a flat pure magenta #FF00FF background, nothing crossing a cell edge, no text, no ground shadow. Three-quarter top-down game view, the same camera as the attached sheet. Each row is a four-frame walk cycle: right foot contact, passing pose with feet together, left foot contact, passing pose. Row 1: walking straight toward the viewer (we see the face and chest). Row 2: walking straight away from the viewer (we see the back; the cape or pack if the outfit has one). Row 3: walking toward the lower right corner, a three-quarter front view. Row 4: walking toward the upper right corner, a three-quarter back view. Both fists closed as if holding an invisible weapon handle; no weapon and no shield drawn. Head the same size in every cell, feet on the same line in every cell of a row."

**Light and heavy tiers:** attach the finished standard sheet D and that class's light (or heavy) sheet A, and say: "Repaint the first attached sheet: the same 16 poses in the same positions, the same cell grid, the same magenta background. Change only the outfit, to the one in the second attached sheet." For light add the cues the mask finder needs, as in PLAN.md: dark-haired (or the class's hair) bare head, bare forearms, red sash.

**136 camp people (attach `130-camp-people.png` for who they are and what they wear, and the warrior standard sheet for build and style):**
"Repaint the three people from the first attached sheet in the body proportions and painting style of the character in the second attached sheet: about three heads tall, large head, sturdy small body, the same outline weight and lighting. Keep each person's clothes, colours, tools and pose from the first sheet. A grid of 3 columns by 2 rows on flat pure magenta #FF00FF: column 1 Dagna the smith standing with her hammer, column 2 Merrow the old trader standing with his lantern, column 3 Lucky the hooded gambler seated on a crate with his cards. The second row is the same three a breath later: chest slightly raised, nothing else moved. The two standing figures the same height as each other; nothing crossing a cell edge; no text; no ground shadow."

**146 camp fire (attach a crop of the camp painting's fire pit, `ref-camp.png`):**
"The stone fire pit from the attached painting, same angle, same style, drawn alone on flat pure magenta #FF00FF in a 2 by 2 grid: (1) the pit with grey ash and a few red coals, no flame, a thin wisp of smoke; (2) the pit with a small low flame; (3) the pit with a tall bright flame leaning left; (4) the same tall flame leaning right. The pit stones identical in all four cells and in the same place in each cell. No text, no ground beyond the pit stones."

Painter's notes go in `PAINT11-NOTES.md`: sizes, tries, what each cell shows, anything off (a pose missing, a row facing the wrong way, cells crossing lines). Check each sheet D before moving on: four rows, the right facing in each, 16 poses; one retry with a sharper prompt if a row is wrong. Report the next free number.

## Part D. Order of work

1. Painter and coder A start together. Coder A: A1 to A5, B1, the facing logic of B2, tests. Does not touch `art/` or the anim build.
2. When both are back: coder B cuts and packs the sheets that arrived (people, sheet D per class, fire), wires the eight-way drawing, adds the tests and the screenshots.
3. The lead looks at every screenshot, runs the whole suite, ships.

A class whose three sheet D tiers are not all in keeps its side walk. Anything not painted today is left for a later run; say so plainly.
