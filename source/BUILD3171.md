# 3.17.1: the familiar sleeps on the floor as itself (no bed); the Bold check

Work done in `/home/claude/game` only.
- Nothing committed or deployed. The build's VERSION is still 3.17.0. `/home/claude/emberdeep` was not touched. No text file was reworded.
- Owner's request: when the hound lay down, the picture did not match the walking one. It got smaller and changed colour. The owner suggested it curl up by the fire or at its master's feet, with no bed. The bed also vanished whenever the familiar walked off.

## What changed
- **The bed is gone.**
  - The painted rest pictures (atlas `famrest`), the name under the bed and the resting button are no longer drawn at camp.
  - The atlas is no longer requested at camp. The test checks this: there is no `SCENES.famrest` and no resource request whose name contains "famrest".
  - Kept as they were, just not used: `art/scene/famrest.*`, its build/manifest entry, `art/fam15.py`'s atlas step, and the words `FAM_TXT.campRest` and `FAM_KINDS[k].rest`.
  - Removed from the code:
    - `famRestHTML`, `famRestGeo` and `FAM_REST_BOX/AT/NAME/TAP/ACC` from `src/05b-famui.js` (a comment marks the place);
    - the call in `src/05-ui.js`;
    - the 05c wrapper;
    - the `.famsleep`, `.restb` and `.restname` CSS;
    - the `famBedAt` function and the `bed` graph node from `src/03l-fambond.js`.
  - `G.famGreet` (the bed's "lifts its head on arrival") is still set by 3.15 code but nothing reads it now.
- **Asleep, it is the same picture as when it walks.**
  - It is the same `.famwalk` element, drawn from the kind's animation sheet, at the scale the routine uses at that depth (`famCampStand(y)`).
  - It uses the same filter (fire dim) and the same coat. At camp the walking picture shows its painted coat, not a coat tint (as in 3.17), so asleep matches that.
  - The accessory is not shown asleep, the same as when it walks at camp. The old bed did show it.
- **Breathing on the interim frame** is pure CSS on the picture: `fambreath`, scaleY 1 → 1.02 → 1 over 4.2 s (5.6 s on coals).
  - It is anchored at the feet line (transform-origin 50% 95.3%), with no tilt and no shift.
  - Reduced motion turns it off.
  - It causes no style writes. Asleep, the loop still wakes about once a second.

## The frame chosen per kind, and why
I looked at frames 0, 13, 14, 15, 40, 41, 44 and 47 of every sheet, first zoomed, then at camp size at both spots.

| kind | frame | why |
|---|---|---|
| hound | 15 (fall row's last, lying on its side) | Stretched out on its side, eyes closed, head on the floor. With the breath it reads as a dog flat out asleep. It has no settled pose of its own: the F sheet's rest row is sit/sniff/play/eat. |
| fox | 15 | Curled low, eyes closed, tail round. The best sleeper of the lot. |
| wolf | 15 | Lying on its belly with its head on its paws, eyes closed. |
| cat | 15 | Lying low, head down, eyes closed. |
| beetle | 15 | Its lying frame: right way up, legs folded. |
| drake | 15 | Lying flat, eyes closed. |
| rat | 44 (delighted: sitting, eyes closed) | Its frame 15 lies on its side with the eye open and reads as a dead rat. This is the fallback the brief allows. |
| crow | 44 (delighted: sitting, eyes closed) | Frame 15 is flat on its belly with an open eye, which reads as dead. Its rest row has no low-headed sit: 41 is pecking seeds with an open eye. So it gets the eyes-closed sit. It is upright, not head-low. |
| toad | 44 (its sit, eyes closed) | The brief said "its sit". The plain sit (40) has a wide-open eye and does not read as asleep. The delighted frame is the same squat with the eyes shut. Frame 15 would also pass (flattened, eyes shut). |
| owl | 41 (rest row "sniff": sitting hunched, head low) | This is the "sitting pose with the head low". The face is turned down and no eye shows. Its 15 lies flat on its belly. |

The choice is the table `FAM_SLEEP_FR` in `src/03l-fambond.js`: `[act, index]`. A kind that lacks that act lies on its last fall frame.

## The two sleep spots (`FAM_SLEEP_AT` / `FAM_SLEEP_K`, % of the painting, feet x,y)
- **fire: 54.6, 55.6**, approach node `h1`.
  - It is on the lit floor at the lower edge of the pit, between Lucky (x ≤ 51) and the hero. That is the side away from Lucky.
  - The fire's tap area ends at y 48.5. The body box at this spot runs about y 50-55.5, so it stays clear of it.
  - It is drawn behind Lucky and the hero where it overlaps them (they stand nearer). For the larger kinds, its tail end tucks behind Lucky's feet.
- **feet: 68.4, 66.2**, approach node `b1`.
  - It is just in front of the hero's feet (he stands at 64,63) and to his right, at his right boot and in front of the lectern's foot.
  - Its feet are nearer than his, so it is always drawn in front of him (z 2, tested).
  - The left (fire) side of his feet is taken by Lucky's plate label (x 48.4-62.1, y 64-72.8). That is why it lies on the right.
  - The largest bodies (hound, drake) put at most about 1.5% of their box under Lucky's label. The limit is a 3% sliver.
- **It faces left at both spots:** toward the flames, and toward the hero's feet.
- **Crow and owl** doze on the stall post top (64.7, 36.5, lift 11.2, approach `r2`, the owl's "merrow" perch) in place of the fire spot, or at the feet.
  - I tried the crow on the lectern book first. With it sitting upright, its box was 8.8% under the Trader label, so I moved it to the post.
- **Choice per nap,** from the familiar's own stream (`famBondR`): `FAM_SLEEP_K[kind].p` is the chance of the fire or perch spot.
  - fox, drake 0.85; toad 0.85; beetle 0.8; hound, wolf, cat 0.25; rat 0.15; crow, owl 0.5.
  - Over a simulated hour: hound 9 fire / 38 feet; fox 41/4; toad 38/5; crow 28 perch / 25 feet; owl 30/12.
- **On arrival** it lies at a spot chosen the same way.
- **On coals** every kind sleeps at the ground fire spot (the owl and crow come down too). If it was at the feet, it moves there.
- **Reduced motion:** it stays asleep where it lay down on arrival.
- **Tapping it,** asleep or awake, opens the action row as before. A woken familiar gets up where it lay.
- **Its name** now shows small (12 px, `.famname`) just under its feet, and only while the row is open. When the row has no room above, it goes below the name.

## Painted sleep frames later: no code change needed
- **How the game picks them up.** `famSleepPainted(M)` is true when the kind's manifest entry has an act `sleep` with 4 frames. Then:
  - **asleep:** frames 0 and 1 alternate every 1.9 s, and the CSS breath is off;
  - **settling:** the walk home ends with the yawn (0.9 s), then frame 2 (0.9 s), then sleep;
  - **waking:** frame 3 (0.7 s), then the yawn (1.3 s), then off on its round.
  - Without the act, the interim frame and the breath are used.
  - I tested this by faking the act on one kind's frames: asleep [40, 41], wake 43 then yawn, settle yawn then 42.
- **Steps to add them:**
  1. Save each sheet as `art/raw/NNN-fam-<kind>-sleep.png`, numbered 205-214 in kind order (205 hound, 206 rat, 207 crow, 208 toad, 209 fox, 210 owl, 211 wolf, 212 cat, 213 beetle, 214 drake).
     - Each is 2×2 on magenta: top row asleep and asleep-breathing, bottom row settling and waking.
     - At 1254 px square, the animal should be drawn about as large in its cell as on the 4×4 sheets. Files with "try" in the name are skipped.
  2. `cd /home/claude/game && python3 art/fam17.py sleep <kind> [<kind> ...]`, or with no kinds for every kind whose sheet exists.
     - It keys with fam15's key and the kind's `KEYOPT`, at fam15/fam17's scale: SC per source cell width, so SC/2 for a 2×2 sheet.
     - All four frames go on one foot line, centred like the other rows, with the colour pulled toward the first sheet (`MATCH`).
     - The four frames are appended as one row after the kind's last row in `art/pilot/fam17_<kind>.png`.
     - The manifest gets `acts.sleep = [[n..n+3], 0]` and `n + 4`; `shx` and `ext` are kept. The cache entry is updated and the old webp replaced.
     - Running it again replaces the row; it does not add a second one.
     - A later full `python3 art/fam17.py <kind>` (for example when the beetle's W/F arrive) rebuilds the sheet and re-adds the sleep row by itself.
  3. Look at `shots/bond17-cut-<kind>-sleep.png`: the four frames beside the kind's lying frame 15 and side walk, at the same scale, with the foot line.
     - The script prints "asleep is N x the width of its lying frame 15". Outside 0.8-1.25 it says to look.
     - To fix the size, set `SLEEPK[kind]` in `art/fam17.py` and run step 2 again.
  4. `python3 build.py`
  5. `python3 test/bond17.py sleep` and `python3 test/fam15.py camp`. The frame-choice check, "asleep: the frame chosen per kind", will then fail for that kind on purpose: update its expected numbers, or note that the painted act is now in use.
- **Dry run.** I ran the step on a copy of `art/` in the scratchpad with a fake hound sheet made from 159's fall frames. It gave frames 48-51, n 52, `shx` 14 kept, ext kept, the same result on a second run, and a size 1.00× frame 15. The real `art/` was not touched (`python3 art/fam17.py sleep` in the game folder finds no sheets and changes nothing).

## Bold: it was the test
- **The check:** fam15 "temper bold charges first and far; wary stays at your heel".
- **What it did:** it placed a foe 8 tiles from the hero and required line of sight from the hero. It never considered where the familiar stood: at its heel spot, 0.7-1.3 tiles from the hero.
- **What the game does:** `famMove` picks foes within 9 tiles of the familiar itself (7.5 for the others), within 11 of the hero for Bold, and with line of sight from the familiar.
- **Measured over 16 runs:** 3 failed.
  - Twice the familiar had no line of sight past a corner the hero could see past (familiar to foe 8.26 and 8.77).
  - Once the foe was 9.23 tiles from the familiar.
- **So the game is right:** Bold's range is applied. The test now puts the familiar where the hero stands before it looks, so the 8 tiles and the line of sight are its own. Passed in 3 runs of the section and in the suite.

## Tests
- **`test/bond17.py`: 56 checks, 56 True, 0 False alone** (409 s, after the suite). On the first full run my new approach-path check failed: it counted the flight up to the post as a floor walk, which the hour check already exempts. I fixed the check.
  - New section `sleep` (8 checks, about 60 s):
    - same sheet and same size as walking at that depth (within 3%, against both the rule and the walking picture), same filter, coat 0 and 3, every kind at both spots;
    - the frame per kind;
    - the breath (≤ 2.5%, at the feet line, no tilt);
    - no bed and no atlas request;
    - the name only while the row is open;
    - 294 taps on plates, Lucky, keepsakes, candles, the fire (low) and speech marks, with the hound, drake and owl asleep at either spot, fire lit and low: all land, none opens the row;
    - painted sleep frames used automatically.
- **`test/fam15.py`: 171 True, 0 False.** The Bold check passed. The camp section was rewritten (below).
- **camp13:** 125 True, 0 False, rc 0. **meant:** 131, 0 False. **company:** 124, 0 False.
- **Whole suite** (`test/all.sh`, 52 entries, nothing rebuilt while it ran): rc 0 for every entry except ui (rc 1), story2 (rc 1) and bond17 (rc 124).
  - **Benign False prints only:** p4, log, boons, cam, offhand, and snd16's frame-time dict.
  - **ui:** a wait timeout. A known flake: rc 0 alone.
  - **story2:** a known flake. Alone, rc 0 with only its benign state lines.
  - **company:** "a fixed seed gives the same rooms" (known, rare). Alone, 0 False.
  - **snd16:** "no machine-gun: at most 36 sounds started in any second (busiest 38)". This is not on the known list. Alone it passed, with only the benign frame-time line. It is a timing count under three-way load, and I touched nothing in sound.
  - **bond17: rc 124. `all.sh` killed it at its 420 s per-test limit,** during `lines`; it never reached `still`, `ends`, `pixel` or `oldsave`.
    - It now takes about 410-450 s alone, because of the new `sleep` section (about 60 s).
    - **I raised the per-test limit in `test/all.sh` from 420 s to 600 s.** This is the only change to all.sh.
    - Before it was killed, one False under load: combat, "toad identical to 3.16.1". The frames differed, but the final total was identical (370.958). This is the toad wobble BUILD317 already describes for suite load. My change touches no combat code, and alone combat was 14/14 True both times.
    - Rerun alone afterwards: 56 True, 0 False, rc 0.

## Existing checks changed
- **bond17:**
  - **hour:** sleep points must be on the floor too, and the naps are tallied per spot. It also checks each kind's preference (fox, drake, beetle, toad ≥ 60% by the fire; hound, wolf, cat, rat ≤ 45%; crow, owl 25-75%).
  - New check: each sleep spot's approach walk stays on the floor.
  - The old check "every walk between waypoints ... all kinds' beds" no longer mentions beds.
  - **places:** the bed screenshots are replaced by sleep screenshots and two whole-camp pictures.
  - **taps:** "on its bed the resting button opens it" became "asleep, a tap on it opens it (it stays asleep)".
  - **still:**
    - "reduced motion: stays on its bed" became "stays asleep where it lay down on arrival, no breathing movement";
    - "coals: asleep on its bed" became "sleeps by the fire pit, on the ground", for the fox, hound and owl, whether it was about or asleep at the feet.
  - **ends:** it also sleeps at the feet in each ending world and fire state.
  - **pixel:** no `.famwalk`, `.famsleep` or `.famname`.
  - GOTO's plan now ends in `{w:'sleep'}` (was `{w:'bed'}`).
- **fam15:**
  - The camp section's bed geometry check (painted-pixel overlap of the bed atlas, width per size class, name box, `.restb` tap share, behind the hero) became a sleep-spot check for each kind at both spots, fire lit and low. It checks:
    - same sheet and size as walking (within 3%);
    - on the floor;
    - at most 3% of the body box under any plate label, keepsake, candle or the fire's tap area;
    - a 44 px or larger tap target that is its own;
    - in front of the hero at the feet;
    - no bed or atlas.
  - The 14-letter-name check was removed: there is no permanent name now.
  - "tapping it opens its row ..." now taps it asleep at the feet.
  - "the resting place shows in each ending world ..." now checks the familiar, and that it is asleep at the fire spot on coals.
  - "it greets the hero on arrival (lifts its head once)" was removed, since the bed's greet animation went with the bed.
  - The pixel-mode check also looks for `.famwalk`.
  - The Bold check, as above.

## Screenshots (all looked at)
- **`shots/bond17-sleep-<kind>-<fire|feet>.png` (20).** Each is the right animal, the same size and colour as its walking frames in `bond17-camp-<kind>-<place>.png`:
  - hound flat out asleep;
  - fox, wolf, cat and drake lying with eyes shut;
  - beetle folded;
  - rat, crow and toad sitting with eyes closed;
  - owl hunched head-down;
  - crow and owl small on the stall post top for "fire".
- **`shots/bond17-sleep-camp-feet.png`:** the whole camp with the hound asleep at the hero's right boot, in front of him and clear of the labels.
- **`shots/bond17-sleep-camp-fire.png`:** the whole camp with the hound asleep at the fire's lower edge between Lucky and the hero.
- **`shots/bond17-sleep-row.png`:** the row open over the sleeping hound, with its name "Whin" small under it.
- **`shots/fam15-camp-<kind>.png`:** each kind asleep at the feet.
- **`shots/fam15-camp-<end>-<fire>.png`:** the ending worlds and fire states.
- Removed as stale: `shots/bond17-camp-<kind>-bed.png` (10) and `shots/fam15-camp-longname.png`.
- **Also looked at with my own eyes:**
  - the candidate frames of every kind, zoomed (to choose);
  - each kind at both spots at camp size, plus a 2× zoom of each;
  - the full camp at both spots;
  - the dry-run cut picture.

## Rough or unverified
- **The rat, crow and toad do not lie down.** They sit with their eyes closed: the rat looks content rather than asleep, the crow upright rather than head-low. The painted sleep frames will fix this.
- **The hound's lying frame is stretched out, not curled.** With its eyes shut and the breath it reads as asleep, but it is the fall row's last frame. Someone might still read it as limp.
- **By the fire,** the larger kinds tuck their tail end behind Lucky's feet. This is correct depth, but partly hidden.
- **The fire spot is a narrow gap** (Lucky to the hero's legs). It is the only lit floor by the fire that is off the fire's tap area and not behind the hero.
- **Nobody has watched it on a phone.** The breath was judged from the CSS values, not seen moving. No sound was heard.

## Files
- **src:**
  - `03l-fambond.js`: sleep spots, frame choice, painted-act hook, routine changes, graph without the bed.
  - `05c-fambond.js`: draw asleep, body box lying down, tap asleep, name with the row; bed wrapper removed.
  - `05b-famui.js`: the A6 bed section removed.
  - `05-ui.js`: one call removed.
  - `style.css`: bed rules removed; breath and name added.
- **art:** `art/fam17.py` gets the `sleep` step and `SLEEPK`, and `pack()` drops a stale `sleep` act.
- **test:**
  - `test/bond17.py` and `test/fam15.py`;
  - `test/all.sh`: the per-test timeout raised from 420 to 600 s, because bond17 runs past 420 s now.
- **Page:** `web/index.html` is 4,192,595 bytes by the build's count (3.17's was 4,192,599).

## Worth remembering (for the main session)
- From this work: in fam15's temper check, a foe's distance and line of sight must be measured from the familiar, not the hero. Bold's 9-tile reach is the familiar's own.
- From this work: Lucky's plate label covers the floor just left of and below the hero's feet. Anything placed "at the hero's feet" has to go to his right (x 66-71, y 64-67).
