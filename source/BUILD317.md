# Stage 3.17, Round 2 (coder 2): familiars in the field and at camp

Work done in `/home/claude/game` only.
- Nothing committed or deployed. VERSION is still 3.16.1. `/home/claude/emberdeep` not touched.
- `src/01b-lore.js` unchanged, `P.v` still 5.
- `src/04c-anim.js` not touched: I call its `animPick` and copy only the drawing body of `animDraw` into my own function.
- Nothing new draws on the world's random streams. Tested: the familiar's drawing takes 0 random draws, and combat equals the 3.16.1 record.
- No sound plays outside headless tests.

## Files
- **Moved, not reworded:** `next/01i-fambond.js` → `src/01i-fambond.js`. `next/` is now empty.
- **New code:**
  - `src/03l-fambond.js`: field drawing, bond state, the five actions, the camp routine as data and the stepper. About 26 KB.
  - `src/05c-fambond.js`: camp drawing loop, tap handling, the action row, lines, effects and the Familiar screen additions. About 16 KB.
  - CSS appended to `src/style.css`.
- **Changed:**
  - `src/04-render.js`, one call: a familiar is drawn by `famAnimDraw`, everything else by `animDraw` as before.
  - `src/03k-familiar.js`, four small edits:
    - `famCd` × Happy factor;
    - beetle shell sets `a.defAt`;
    - `famDrawOver` follows or hides on the new rows;
    - the overlay moves with the re-centred frames.
- **New art script:** `art/fam17.py`.
- **New art:**
  - `art/anim/fam_<kind>.<sha>.webp` for all ten kinds; the old ones are removed.
  - manifest and cache entries.
  - `art/pilot/fam17_<kind>.{png,json}`.
- **New test:**
  - `test/bond17.py`, added to `test/all.sh`.
  - `test/bond17-base.json`, the 3.16.1 combat record.
- **Existing test changed:** `test/fam15.py`, one check (see "Existing tests changed").

## Art (`art/fam17.py`)
- **How each kind is cut:**
  - Its W and F sheets are keyed and cut with fam15's own key and cut, at the same scale (0.345). Each row stands on its own lowest foot line.
  - They are stacked under the kind's 3.15 frames:
    - frames 0-15 are 3.15's;
    - W is frames 16-31: south, north, south-east, north-east;
    - F is frames 32-47: second attack, defend, the four poses sit/sniff/play/eat, and the four moods delighted/proud/ashamed/yawn.
  - Manifest: `ext: 1`, plus acts `w_s`, `w_n`, `w_se`, `w_ne`, `atk2`, `def`, `rest`, `mood`.
- **W rows are painted larger than the side frames** (the front and back views fill the cell). They are scaled so the three-quarter rows stand about 1.2× the kind's own side walk:
  - hound ×0.80, rat ×0.91, crow ×1.04, toad ×1.05, fox ×0.88, owl ×1.05, wolf ×0.89, cat ×0.88.
- **Toad F row 1** (the tongue) is ×1.25, since the painter drew it at about 0.8.
- **Colour:** the new sheets are pulled toward the first sheet's colour (a Lab a/b transfer, lightness kept).
  - The crow came back lilac-purple (0.9).
  - The toad came back khaki (0.7).
  - The others were a little pinker or paler (0.5-0.75).
  - I checked every kind on the contact sheets after this.
- **Found and fixed a 3.15 cut bug.** `art/fam15.py` added the box's left edge twice when centring a row. Every dx was clamped to 0, so all 3.15 familiar frames sat at the left edge of their cell. The body was drawn 0.1-0.2 of a cell left of its shadow, and a narrow front view would have been far off it.
  - `fam17.py` re-centres every row of every kind, including the beetle's and drake's 16 frames.
  - The manifest's `shx` (row 0's shift) moves the 3.15 accessory points by the same amount in `famDrawOver`, so the collar still sits on the neck. I looked at this.
- **Check pictures:** `shots/bond17-cut-<kind>.png` for the eight kinds: 48 frames on grey and dark floor, foot lines, and the side walk beside the W rows at the same scale.
- **Download size:**
  - Page (`web/index.html`): 4,137,907 → 4,192,599 bytes (+54,692).
  - Familiar animation files, all ten: 528,742 → 1,300,478 bytes.
  - A player loads only the walking kind's file: 132-174 KB for the eight new kinds (was 45-67 KB); beetle 52 KB and drake 48 KB (re-centred only).

## Field
- **Eight-way facing (`famFace8`):**
  - Taken from the body's own movement, with the hero's constants: 12° hysteresis, 90 ms hold, 60 ms smoothing.
  - SE, S, N and NE come from sheet W as painted. SW and NW are SE and NE mirrored. E and W keep the side walk.
  - Walk rows have no cross-fade, as for the hero.
- **Second attack:** each new strike flips between attack row 1 and F row 1, at the same progress through the strike. Drawing only.
- **Defend row (`a.defAt`, a drawing mark), 0.5 s.** It plays on:
  - the hound's guard;
  - the beetle's shell;
  - the cat's rescue and the Bell (all familiars);
  - "dodge", which I read as two things:
    - the hero's Roll (all familiars);
    - a foe missing because of the crow's Eye-pecker.
  - For 0.22 s whenever the familiar is struck, its defend flinch frame shows (F row 2, frame 3).
- **Accessory overlay on the new rows:**
  - S row: on the chest and face; hidden for cape and bags.
  - N row: back items only.
  - SE and NE rows: the side point pulled toward the body.
  - Hidden on the second attack and on defend, where it cannot sit right.
- **Without sheets W and F** (beetle and drake today): side walk only, the first attack only, and the hit frame as the defend.

## Proof that familiar combat is unchanged
- **The record:** `test/bond17.py base` was recorded from the 3.16.1 build before any change. For each of the ten kinds it records:
  - 30 s at 60 fps of `update` and `render`;
  - a flat floor, three tough skeletons striking the hero;
  - bond 5, loyal, no traits;
  - two hero rolls, and one lethal blow for the cat.
  - What is kept: the familiar's damage total at every frame where it changes, every strike frame, its signature moments, its place every second, enemy losses, saves, shell, hoot, the hero's losses, and the famStat totals.
- **Making the record repeatable.** The 3.16.1 record first wobbled between runs.
  - The toad's strikes moved by one frame, and the hero's losses differed by about 0.2%.
  - Causes:
    - the camera zoom reads `performance.now()`;
    - a creature's first painted draw takes one `Math.random()` (animPick's breathing offset), so a skeleton or hero sheet landing mid-run shifted the world's stream.
  - Fix: the recorder now fakes the clock, preloads the sheets, and runs a throwaway fight first.
  - Two recordings of 3.16.1 are now identical, and so are two runs of 3.17.
- **The result:** 3.17 equals the record exactly for all ten kinds, frame by frame, with the hero's losses too.
- **Two further checks:**
  - Over 600 frames of walking, strikes and defends, `famAnimDraw` makes 0 random draws of its own.
  - The second attack is drawn only for kinds with sheet F. The defend moments fire on the rolls, guards, shell and rescue.
- **Happy mood** shortens the signature by 5% on the next descent's first floor only. That is the one intended change in timing, and the record does not cover it (mood is Content there).

## Camp: the routine
- **It is one element (`.famwalk`)** holding one picture: the kind's animation sheet. The frame is a background position, and it is moved and scaled by `transform`. The scene is measured when the panel draws and on resize; there is no layout per frame.
- **When the loop runs:**
  - While it moves: on `requestAnimationFrame`.
  - While it stays, poses or sleeps: a timer about 3 times a second, or once a second when asleep.
  - Measured: asleep, 3 callbacks and 0 style writes in 3 s. Walking, about 35 callbacks a second (headless), 1 transform write each.
  - It stops on another tab or a hidden page, and starts again when shown.
- **Size:** the camp scale rule. Cell = 0.85 × 1.181 × the kind's dungeon scale × a standing person's height at its depth, where 1.181 is the dungeon ratio to the hero's painted figure. This gives about the size it has beside the hero in the dungeon, a little smaller so it fits the floor.
- **Drawing order:**
  - It is drawn behind any person whose figure it overlaps and who stands nearer, and in front otherwise.
  - It sits under the fire's dim and wash, and is dimmed with the people on a low fire and on coals.
- **The day:**
  - On arrival it sleeps 9-14 s on its bed.
  - It wakes with a yawn (mood frame 4, 1.3 s).
  - It walks a round of two of its three `FAM_CAMP` places in random order, from its own stream. It stays 7-13 s at each, in that place's pose. When the pose is not "sit", it shows "sit" for a breath every 5 s.
  - It walks home, yawns (1.4 s), and naps 26-50 s.
  - Over a simulated hour it was asleep 33-54% of the time, depending on the kind.
- **Asleep:** on coals it stays asleep. With reduced motion it stays on its bed (tested over 10 simulated minutes).
- **How it gets about:**
  - Flyers (crow, owl) cruise 6% above the floor track.
  - The toad hops in bursts.
  - Climbing onto a perch is an arc over the last 5% of the walk.
- **The bed while it is away:** the sleeping picture (and its name) is hidden while it walks, because there is no picture of an empty bed, and the resting button is hidden with it.
- **The floor:**
  - `FAM_FLOOR` is a hand-made outline in % of the painting, with ellipses kept off: the fire pit and where Dagna, Merrow, Lucky and the hero stand.
  - Waypoints (`FAM_NODE`): b1 64.8,68.5 · h1 57,61.8 · l1 51,64 · l2 41.5,63.4 · s1 33,62.4 · s2 25.5,60.5 · c1 25.5,53 · c2 27.5,47.5 · r1 70.3,61 · r2 69.3,51.5. The bed is linked to b1.
  - Shortest routes are found with Dijkstra.

### Each kind's stops
Positions are feet x,y in % of the painting. A perch is written as a floor point plus a lift.

| kind | place 1 | place 2 | place 3 |
|---|---|---|---|
| hound | stall 61.8,39.8 sits upright | stash 23.5,60.2 sniffs (on the chest's edge) | fire 53.8,57.2 sits |
| rat | stall: on Merrow's crates 88.6,46.2 + 9.8 → 36.4, sniffs | lucky: on his crate 50.6,62.4 + 3.6, sits | pack (bedroll) 36.2,46.6 sniffs |
| crow (flies) | merrow: on his shoulder 73.6,44.2 + 13.6 → 30.6, in front of him | lectern: on the open book 80,66.5 + 7.2, sniffs | lucky: on his crate 50.8,62.4 + 3.4, play |
| toad (hops) | fire, sits | stair 23.7,76.4, sits | dagna (by the quench tub) 14.6,53.4, eats |
| fox | forge: in the forge mouth 23.2,36 + 2.4, sits | fire, sits | pack, play |
| owl (flies) | lectern: on the book 79.5,66.5 + 7 | dagna: on the anvil horn 10.2,46.4 + 11.8 → 34.6 | merrow: on the stall post top 64.7,36.5 + 11.2 → 25.3 |
| wolf | pack, play | stair, sits | dagna 15.8,53.2, eats |
| cat | lucky (at his feet) 52.4,62.6, sits | stash: on the chest lid 14.5,62 + 8.6 → 53.4 | fire 55.6,56.4, sits |
| beetle | forge (in front) 27.6,39.6, sits | stall, play | stair, sniffs |
| drake | forge mouth (as the fox) | fire, sits | merrow (by his lantern) 62.6,40.2, sniffs |

- All owl perches are drawn in the sitting pose.
- The owl on the anvil horn is drawn behind Dagna, because the anvil stands behind her. Every other perch is drawn in front.
- The bed is where `FAM_REST_AT` says (3.16 lead's fix), and the sleeping picture is unchanged.

### The camp line
- When it arrives at one of its places, there is a 40% chance (own stream) that its `FAM_CAMP` line shows as a small italic line at the top of "At the fire".
- At most one line a visit. The same line not again for the next 6 visits.
- The line belongs to that familiar and that visit.
- Over 60 simulated visits of 10 minutes, 26 lines showed, never two in a visit, and the shortest repeat gap was 7 visits.

## Camp: taps
- **Its picture takes no taps** (`pointer-events: none`).
- **A tap on the painting near it opens the row.** The target is its body box, at least 44 px, and it follows the familiar. This never applies when the tap lands on:
  - a candle;
  - the fire's area;
  - a person it stands behind.
- **On its bed,** the old resting button (z 1, under the plates and keepsakes) now opens the row.
- **One deliberate exception: plate buttons beyond their labels.** A plate's button reaches far past its label: the Stash button covers the whole chest, the Chronicle's even covers the lower part of the Trader label. Where the familiar is drawn over a plate button outside every label, the tap is the familiar's. Labels, Lucky's plate, keepsakes, the fire, candles and the speech mark always keep theirs.
- **Tested:** 147 taps, with each kind of three (hound, crow, rat) parked on top of each of the following, with the fire lit and low:
  - each of the 8 plates;
  - the 5 keepsakes;
  - the 9 candles;
  - the fire;
  - the speech mark over Dagna, Merrow and Lucky.
  - Every tap landed on its own target and none opened the row.

## The five things (rules as built)

| action | rule | bond xp | mood | frame (sheet F) | frame without sheet F |
|---|---|---|---|---|---|
| Pet | any time | 0.05, only the first of a visit | ends Sulking (Content) | delighted | idle |
| Play | once a visit; after that "{name} has had enough of that for now." | 0.12 | Happy | play bow | an attack frame |
| Praise | always allowed | 0.18 once, only if it saved you on the last descent (its `h.saved` rose since the descent began; `FAM_BOND_TXT.saved` shows); otherwise none | — | proud | idle |
| Scold | always | 0 | Sulking until the next pet or treat | ashamed | idle |
| Treat | once a visit; costs `15 + 10 × deepest floor` rounded to 5 (135 at floor 12); without the gold, "You have nothing it wants." | 0.15 | Happy | eating | idle |

- **Cap:** a visit's actions give at most 0.5 xp in total, half of the one floor walked together. 0.05 + 0.12 + 0.15 + 0.18 = 0.5.
- **Visits:** a new visit begins only when coming up from a descent. A reload at camp is the same visit, so it cannot be farmed.
- **Happy:** lasts through the next descent's first floor, with the signature 5% sooner there. It becomes Content after that.
- **Mood on the Familiar screen** is shown under the signature, with `FAM_MOOD` words.
- **What a choice does:**
  - the pose is held about 2 s;
  - the line is shown by the familiar for about 5 s;
  - the kind's call plays (`sndFam(kind,'call')`);
  - an effect: warm motes when pleased, a puff of dust at play, nothing at a scolding.
- **The row:** five 46 px round buttons, and a sixth 40 px button to the Familiar screen. The treat cost is on the Treat button and in a caption under the row.
  - It sits above the familiar, or below its feet when there is no room above.
  - The familiar holds still while the row is open.
  - At 375×667, for every kind at each of its places: all buttons are on screen, each takes its own tap, the words are 12 px, and the row covers at most 5% of the body box.
- **Pixel mode:** no wandering and no art at camp. The five buttons and the last line appear on the Familiar screen.

## Beetle and drake (no sheets W and F yet)
- **What they get now:**
  - their 16 frames, re-centred only;
  - in the field: the side walk, the first attack, and the hit frame as the defend;
  - at camp: the idle loop for sitting, side walk frames for walking, their sleeping picture on the bed, and the idle or attack frame for the five actions.
  - All their camp places, lines and rules work. They were walked for the simulated hour and screenshot at each place.
- **To add sheets 201-204 later:**
  1. Save the sheets as `art/raw/201-fam-beetle-W.png`, `art/raw/202-fam-beetle-F.png`, `art/raw/203-fam-drake-W.png` and `art/raw/204-fam-drake-F.png`. Each is 1254 px, 4×4 on magenta, with the rows in the STAGE317 order. Any file with "try" in its name is skipped.
  2. `cd /home/claude/game && python3 art/fam17.py beetle drake`
  3. Look at `shots/bond17-cut-beetle.png` and `shots/bond17-cut-drake.png`. Adjust only if they need it:
     - colour drift: add the kind to `MATCH` in `art/fam17.py`;
     - a row drawn at the wrong size: add it to `ROWK`;
     - key options: `KEYOPT`. The drake's smoke and halo options from fam15 already apply.
     - Then run step 2 again.
  4. `python3 build.py`
  5. `python3 test/bond17.py` and `python3 test/fam15.py`. Their checks read `ext` from the manifest, and the combat record does not change.
  - No code changes are needed: everything reads the manifest's `ext`, and the camp tables already exist for both kinds.

## Tests
- **`test/bond17.py`: 48 checks, 0 failed alone, about 5.5 min.**
  - Sections: combat (14), field (6), hour (2), places (1), perch (1), taps (2), row (1), acts (11), lines (3), still (3), ends (1), pixel (1), oldsave (3).
- **Whole suite** (`test/all.sh`, 52 entries, nothing rebuilt while it ran): every entry rc=0 except codex. False lines:
  - Benign prints: p4 "attack hold", story2 two state lines, log "off stops", boons state line, cam "body.art after toggle", offhand "kept before care", snd16's frame-time dict.
  - codex: rc 1, a wait timeout after reload. Known. Alone it was rc 0, with only the known random spot check "reaper resets cleave" False, once with "assassin opener bigger" as well.
  - place: zone card 4 (known), and "no dressing ... near stray 22". The second one is not on the known list. Alone, place was 0 False. The stray prop's position comes from a familiar seed taken from the clock (3.15 code I did not change), so this reads as a rare flake.
  - company: "a fixed seed gives the same rooms" (known, rare). Alone 0 False.
  - bond17: 1 False in the suite, and it was my own test's fault: it printed a dict holding the word False. Fixed.
- **After the suite I changed only `test/bond17.py`; `src` was not touched and nothing was rebuilt.** The bond17 changes:
  - the combat warm-up that makes the record repeatable;
  - the record itself, re-taken from 3.16.1;
  - the no-random-draw check;
  - beetle and drake read from the manifest;
  - the line screenshot.
  - I then ran bond17 again alone: 48 True, 0 False. During the suite the old combat section had once shown the toad a frame apart; that was the cause I then fixed.
- **fam15:** 0 False in the suite; its camp section alone, 6 True.

## Existing tests changed
- `test/fam15.py`, camp section: "tapping it opens the Familiar tab" is now "tapping it opens its row, whose last button opens the Familiar tab". The bed's button now opens the row.
- `test/all.sh`: `bond17` added at the end.

## Screenshots (shots/), each looked at
- `bond17-cut-<kind>.png` (8): the cut check pictures.
- `bond17-dir-<kind>.png` (10): eight directions per kind, walking. Beetle and drake show the side walk.
- `bond17-fight-<hound|cat|crow>.png`: first attack, second attack, defend.
- `bond17-camp-<kind>-<place>.png` (30) and `bond17-camp-<kind>-bed.png` (10): each kind at each place and on its bed.
- `bond17-camp.png`: the whole camp with the hound away by the fire.
- `bond17-row.png` and `bond17-row-high.png`: the row at 375×667, with the familiar low and with it high on the stall post.
- `bond17-mood-<kind>.png` (10): the five action frames, zoomed. I checked each: the right animal and the right mood (delighted, play bow, proud, ashamed, eating). Beetle and drake show the idle and attack frames.
- `bond17-said.png`: a line by the familiar after Pet.
- `bond17-line.png`: the camp line at the top of "At the fire".
- `bond17-end-<world>-<fire>.png` (7): ending worlds and the low fire.
- `bond17-pixel.png`: the Familiar screen in pixel mode with the five buttons, the line and the mood.

## Rough or unverified
- **Nobody has watched it on a phone.** The routine's pace, the crow's and owl's flight arcs and the toad's hops were judged from code and still frames. No sound was heard.
- **The floor is crowded.**
  - At the stops no body box has more than an eighth under a plate label, keepsake or candle (a quarter in total). The stair stop for the wolf and beetle comes close to that: it touches the Stash label and the stone keepsake.
  - The paths sometimes pass briefly behind a plate label (the label draws over the familiar), for example near Lucky's plate and the Chronicle.
  - The hound at the fire and at the stall, and the drake at Merrow's, are partly behind the hero (correct depth, partly hidden).
- **No empty-bed picture:** the bed disappears while it is away.
- **Plate overlap counts use the body's rectangle,** not its painted pixels, so they overstate.
- **The hysteresis test** shows no flicker on a wobble round a sector edge. It does not show the exact threshold, as walk13 does for the hero.
- **Coats:** the walking picture at camp is not tinted by coat, like the bed. A coat-3 familiar shows its painted coat at camp.
- **The overlay on W rows** uses one point per row (scaled from the side point). It sits near, not exactly on, the neck on some frames.
- **The treat cost** is estimated from the drop formulas (about 150 + 100 × floor gold per floor). It is not measured in play.
- **Struck flinch:** the defend flinch shows on every hit the familiar takes. In a long fight that is often: 10-19% of frames for the eight kinds with sheet F, and 25% for the taunting beetle (its hit frame). It may read as busy.
- **The row is large:** while open it covers a good part of the painting. Plates under it cannot be tapped until it closes, and any tap closes it.

## Done differently from the plan, and why
- **The 3.15 cut bug.** I fixed it and re-centred all ten sheets. I could not leave the new front views a third of a cell off their shadow, and the old frames had to match them. The overlay points moved with the frames.
- **Colour transfer** on the new sheets. The crow was lilac and the toad khaki next to their first sheets.
- **"Dodge"** is read as the hero's Roll and a foe's pecked miss. The familiar itself has no dodge in 3.16.
- **The `hero` place** in the words' list is not used: no kind's `FAM_CAMP` names it.
- **Each round** visits two of the kind's three places, not all of them, so the familiar naps often.
- **Plate buttons beyond their labels**, where the familiar is drawn over them, take the familiar's tap. The labels always keep theirs. Without this, tapping the familiar in front of the chest opened the Stash.
- **The camp line** is drawn into "At the fire" in place when it can be. Only when that slab is not on the page does the panel redraw, at most once a visit.

## Worth remembering (for the main session)
- From this work: the 3.15 cut placed every familiar frame at its cell's left edge (`art/fam15.py` row-centre bug). `art/fam17.py` re-centres them, and `shx` in the manifest records the shift.
- From this work: a fixed-seed fight record wobbles unless the clock is faked and every sheet is loaded first, because a creature's first painted draw takes one `Math.random()`.
