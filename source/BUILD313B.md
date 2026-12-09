# Stage 3.13, coder B: what was built

Workspace `/home/claude/game` only. Nothing committed or deployed. VERSION is untouched (3.12.1). Nothing in `/home/claude/emberdeep` was changed; I only read PLAN.md there. `src/01g-camp.js` is not reworded. `P.v` stays 5. There are no new calls on any random stream. Movement, combat, pixel mode and the four-pose fallback are unchanged; a test checks the last two.

## Files

- New scripts:
  - `art/walk13.py` cuts sheets D and appends them to the hero atlases.
  - `art/people13.py` cuts sheet 136 into the `people` atlas.
  - `art/fire13.py` cuts sheet 146 into the `fire` atlas.
- New art:
  - `art/pilot/<class>_<tier>_d.{png,webp,json}` (12 cut sheets D).
  - `art/pilot/hands-<class>.json` (the fists the finder saw).
  - `art/cut13/fi_*.png` and `art/scene/fire.*.webp`.
  - `art/cut11/pe_*.png` and `art/scene/people.*.webp` are replaced (the new people).
  - The 12 hero atlases and 4 masks in `art/anim/` are replaced. `art/anim/manifest.json` and `cache.json` are updated.
- Changed:
  - `art/hero_fix.py`: grips for frames 42–57.
  - `art/hero_masks.py`: it now also writes the found fists to `art/pilot/hands-<class>.json`.
  - `art/anim_build.py`: it knows sheet D (see the note below).
  - `src/04c-anim.js`: the walk rows, the stand-still frame, per-frame mirroring, and the off-hand drawn behind on north rows.
  - `src/03i-camp.js`: the A5 tables, the fire art path, the Carry and Kindle exemption, and the fed-line rule.
  - `src/style.css`: a few fire-art rules.
  - `test/walk13.py` and `test/camp13.py`: extended.
- **anim_build.py cannot rebuild the heroes in this workspace.** The cut sheets A–C (`art/pilot/*.png`) are gone; only their `.webp` copies remain, and `sig()` reads the PNGs, so the script would crash. `walk13.py` therefore decodes the packed 42-frame atlases and re-encodes them with the 16 new frames at the same quality (q84). That is one extra lossy generation for the old frames: PSNR 37.7–38.0 dB against the originals, mean error 2.3/255. I could not see it at game scale. `anim_build.py` now appends sheet D and the new acts when all three tiers are cut, so a rebuild with the PNGs restored gives the same 58 frames.

## 1. Eight-way walking (B2)

### Cutting

- Each class's three sheets D are cut on an even 4x4 grid.
- **Key:** the usual key, then the figure's inside is protected. Any pixel at least 3 px from a magenta-coloured pixel, inside the filled silhouette, gets its own colour back at full opacity.
  - Pixels restored per sheet: conjurer heavy (145) 8,911, mostly the pink-violet runes. Every other sheet 120–976.
  - I zoomed in on 145: the runes and robe are whole and there is no pink fringe.
- **Scale:** one per class, chosen so the front row (upright) stands as tall as the class's painted idle frame. Warrior 0.361, rogue 0.364, sorcerer 0.347, conjurer 0.344, against sheet A's 0.358/0.336/0.347/0.336. Head size follows from the height.
  - Check pictures: `shots/walk13-cut-<class>.png`. Each row shows the 16 cells with the present idle and side-walk frames beside them, with the foot line drawn.
- **Placement:**
  - Each frame is centred on its upper body.
  - Each row stands on its own median foot line, so warrior row 3 cell 4 (a knee-up passing pose painted 21 px higher) floats as painted instead of sinking.
  - Light and heavy use exactly the standard frame's source-to-cell mapping, so the tiers lie on each other.
  - Overlap with the standard tier is 0.80–0.91 for most frames. It is lowest for sorcerer heavy rows 3–4 (0.52–0.75), because of the hat and different strides.
- **Packing:**
  - Frames 42–45 `walk_s`, 46–49 `walk_n`, 50–53 `walk_se`, 54–57 `walk_ne`; n = 58 in all 12 entries, same cell sizes as before (136, conjurer 144).
  - Sorcerer and conjurer `walk_se` is [50, 51, 52, 51]: cell 4 is a stride on 141–145, so cell 2 plays again. Frame 53 is packed but unused for those two classes.
  - Warrior and rogue use all four cells.
  - 135's missing back cape is accepted.
- **Masks:** rebuilt. The finder read every new frame cleanly enough (heads, chest, arms, legs) in `shots/masks-<class>.png`, so **no frame is set `single`**.
  - On the conjurer's back views the long hair is labelled chest. With a heavy helm and a light chest, the hair comes from the chest's painting. That is acceptable, but it is a mix.
- **Grips:** every one of the 64 new frames has a grip, taken from the finder's fists. Where it found none they were set by eye (conjurer S and SE) or copied from the row's first frame (rogue SE 51–53).
  - S: right fist (viewer's left), −105°, in front of the body.
  - SE: −30°, in front. I tried −50° first, but it crossed the face.
  - N: right fist on the viewer's right, −80°, **behind the body**.
  - NE: the right fist is the near one, so −65° in front.
  - Pole weapons keep the existing −78° in walks.
- **Off-hand:**
  - N: drawn before the body, at the viewer's left.
  - NE (and NW mirrored): drawn before the body, a little left, so the rim peeks out.
  - S and SE: in front, as now.

### Drawing (src/04c-anim.js)

- `heroRow(pl, M)` maps `pl.f8` to a row:
  - SE → se; S → s; N → n; NE → ne.
  - SW and NW are se and ne mirrored.
  - E and W return null, so the eight-frame side walk is kept.
- **Mirroring is per frame** (`AN.fi` and `AN.fj`), not from `pl.fs`, so the S and N rows are never mirrored. The cross-fade from idle into a row can mix two flips correctly, and grip blending is skipped when the flips differ.
- **The act stays `'walk'`** on rows. `AN.row` names the row. Everything keyed on `HERO_AN.act === 'walk'` (pole angle, render.js, the camp) is unaffected. The roll ghost uses the roll frame as before; a test covers a roll while walking south.
- **Stand-still:** after a walk on a row, the legs settle to the next passing phase (coder A's rule). Then he holds that row's cell 2 (frame 43/47/51/55) with a breathing scale (sy ±1.2%, sx ∓0.4%, about 0.37 Hz) and act `'idle'`. After E or W he goes to the side idle as before.
- **Any other act** (strike, cast, hit, roll, leap, whirl) clears the hold and sets the walk blend to 0. He is side-on through it, and the row comes back, blended in, on the next step. Standing after a strike is the side idle.
  - Setting `H.wl = 0` there is a small change to coder A's B1 behaviour. Before, the old walk blend could resume settling after a strike while he stood still.
- **Smoothing:**
  - Rows have no cross-fade between walk frames.
  - Coder A's 0.1 s blend in and out still applies.
  - A turn onto a row with a different loop length keeps the phase continuous (the offset is recomputed), so there is no frame jump. A test checks this.
- **Cycle length:** `WALK_CYCLE4 = 1.3` tiles per four-frame loop (side walk: 1.45).
  - Measured on the diagonal contact poses: the feet spread about 0.41 tiles a step, which is 0.82 a loop across the screen and about 1.17 along a 45° path. 1.3 leaves about 10% slide on diagonals and keeps the step rate within 11% of the side walk's, so a turn does not visibly change cadence.
  - Front and back rows foreshorten the stride, so slide hardly reads there. I used the same value rather than a measured one. This is a judgement.
- A class without the acts is exactly as before: side walk and side idle. A test removes the acts to check this.

### Sizes (download)

| file | before | after |
|---|---|---|
| hero_warrior / _l / _h / _m | 140,196 / 142,794 / 171,360 / 81,668 | 181,646 / 185,804 / 223,962 / 103,484 |
| hero_rogue / _l / _h / _m | 134,766 / 136,356 / 146,420 / 64,052 | 177,822 / 180,596 / 193,106 / 86,014 |
| hero_sorcerer / _l / _h / _m | 149,700 / 146,804 / 178,160 / 64,158 | 193,382 / 193,326 / 231,504 / 85,340 |
| hero_conjurer / _l / _h / _m | 165,212 / 166,960 / 196,914 / 79,168 | 212,648 / 215,982 / 255,724 / 107,880 |

- A player downloads one class:
  - warrior: 536,018 → 694,896 bytes (+158,878, +30%)
  - rogue: +156k
  - sorcerer: +164k
  - conjurer: +184k
- All anim side files: 6,535,362 → 7,198,894 (+663,532).
- Scene side files: 969,620 → 1,013,800 (+44,180). The people atlas went from 47,500 to 44,516, and the new fire atlas is 47,164.
- Page (web/index.html): 3,935,034 → 3,943,945 (+8,911 bytes: the bigger embedded manifest and the code).
- Decoded memory for the hero: 58 frames × 3 tiers ≈ 12.9 MB (was 9.3 MB).

## 2. Camp people (sheet 136)

- Cut with `art/people13.py`:
  - One scale for all six cells; whole 512 px cells go to 256 px, then into atlas7 at 192 px; same keys and order as before.
  - Row 2 (the breath) is moved so its feet sit exactly on row 1's feet.
  - Where it was more than 1.2% taller it is scaled down about its feet to that. Merrow ×0.986, Lucky ×0.987, Dagna ×0.996. Otherwise the step-swapped frame reads as a hop.
  - After this, each breath raises the head by 5 px of 512.
  - Check picture: `shots/atlas-people.png`. There is no magenta fringe; the lantern glow keyed clean.
- `CAMP_FIG` re-measured: Dagna h 0.828, feet 0.936; Merrow 0.826, 0.934; Lucky 0.781, 0.932 (seated).
- **Lead's size direction:**
  - `a` 0.048 → 0.040 and `b` 0.343 → 0.300. The hero is now 22.9% of the scene where he stands (was 25.7%), Dagna 19.6%, Merrow 17.2%, seated Lucky 0.62 of his depth's height (14.1%).
  - At equal depth, hero, Dagna and Merrow are equal by the rule; a test puts all three at one depth.
  - The slope is still the painting's floor slope: 1.56× from 40% to 70% depth. I read "mild" as "not steeper than now".
- **Positions:**
  - Hero 62,61 → 64,63 (a step nearer and right): this clears Merrow's feet and the fire's tap area.
  - Merrow 72,45 → 71,44.
  - Dagna 9 → 7, off the Forge label.
  - Lucky 45,61 → 47,62, off the Pack label.
- **Overlap check** (painted boxes measured in the page, all four classes):
  - No two figures overlap by more than 12% of the smaller box. Merrow and hero are 8–10%: loose boxes, not touching paint.
  - No figure covers more than 10% of the fire's tap area (hero 4–7%).
  - No figure has more than 15% of its painted box under a plate label (Dagna 5.5% under Forge, Merrow 0.5% under Trader).
  - Plates stay tappable; coder A's a5 tap checks pass.
- **Keepsakes, nine candles and Company tokens** (`camp13-b-people-keepsakes.png`, floor 26, Keep world): they look in scale with the smaller people, neither toys nor boulders, so I did not rescale them. I set up all five keepsakes and nine candles. "Company tokens" are not drawn on the camp painting as far as I can see; the candles stand for the roll there.

## 3. Fire art (sheet 146)

- Cut with `art/fire13.py`. All four cells use one square box, so the stones register exactly.
  - Blue is clamped at or under green everywhere. This turns the pink flame fringe red-orange; fire and stones never need more blue.
  - The coals cell loses the smoke wisp (alpha cut above the logs) and is darkened and cooled to 36%, except the glowing embers.
  - The low cell is at 78%.
  - Atlas `fire`, 2×2 at 256 px.
- `FIRE_PIT = [50.6, 53.4, 21]`, fitted over the painted ring (scene x 297–430 px, bottom 353 of 720×680). The art ring is slightly larger than the painted one so it covers it.
- With the art, the CSS cover is drawn opaque over the painted flame (`.fcover.wart`), the pit picture lies on top, and the CSS smoke is kept for coals.
- **Comparisons** (`shots/camp13-b-fire-lit.png`, `-low.png`, `-coals.png`): left is CSS only, right is art.
  - **Low:** CSS only barely reads as low; the painted flame is plainly still burning under a 0.62 patch. The art (a small flame) clearly reads as burning low.
  - **Coals:** both read as out. The art (a dark ring with a few embers) reads as a dead pit; CSS reads as a red glow.
  - **Lit:** the art's tall flame is cartoonish against the painting, and its warm brown stones look pasted on. The painted flame plus CSS glow is better.
- **Default: `FIRE_ART = true` for low and coals, `FIRE_FLICKER = false`** (the lit fire stays the painting). Both are `let` switches at the top of the fire section.
  - Weakness: the pit stones change look between lit (the painting's grey ring) and low or coals (the art's browner, slightly larger ring). The lead should judge whether that swap is acceptable; if not, set `FIRE_ART = false`.
- **Fed-line bug:** it was real. `fr.l` lived until the next descent, so after the fire went back to coals the old line still showed. Now `fireLineHTML` shows the line only while the fire is lit since that feeding (under 20 min), and drops `fr.l` once it is low again. A test checks fed, low again and coals.

## 4. Lead's decisions

- **Carry and Kindle:**
  - `fireExempt()` makes `fireState()` return `'lit'` in those worlds.
  - So there is no low or coals class, no tap target, and no hint, `fireFeed()` does nothing, and the sound plays at full.
  - `fr.t` keeps its time untouched.
  - Keep and no-ending behave as built.
  - camp13 is updated: Carry and Kindle are checked as exempt, and Keep is checked as before.
- **RECEIPT.floorNew:** camp13's order check used the literal 'first time'. It now reads `RECEIPT.floorNew`, `.level` and `.legend` from the page. No other test used those words.
- **Keepsakes:** see part 2.

## 5. Tests and screenshots

- `test/walk13.py`: 33 checks, all True (coder A's 17 plus 16 new B2 checks), plus the measure table.
  - The B2 checks: manifest n 58 and acts; every class and tier agree; the stride rows replay cell 2; every new frame has a grip; north weapons are behind; eight directions each walk their row, with west-side diagonals mirrored and E/W on the side walk; standing after S holds frame 43 and breathes; standing after NW is the mirrored NE passing frame; standing after E is the side idle; a strike goes side-on, the side idle after it, then the row on the next step; a roll while walking S works; the rows keep act 'walk'; a class without D is unchanged; the rows have no ghosting and no pops at 60 fps or on mixed frames; turning keeps the phase; pixel mode and four-pose give no painted hero.
  - New modes: `python3 test/walk13.py b2` (the B2 checks) and `python3 test/walk13.py dirs [class...]` (the direction pictures; not in the suite).
  - The pop counter now ignores the switch to and from the held passing frame. It is a change between two passing poses, not an idle/walk pop.
- `test/camp13.py`: 125 checks, all True. That is coder A's 110 (the ending-world check rewritten for the exemption) plus the B sections `bpeople` and `bfire`.
  - `bpeople`: the people keys; CAMP_FIG; equal height at equal depth; the hero 22–23% and the slope; per class, no overlap of figures, fire tap area or plate labels.
  - `bfire`: the fire atlas; CSS and art for low and coals; flicker; the fed-line rule. The Carry and Kindle exemption is checked in a4.
- **Whole suite** (`bash test/all.sh`, final build, nothing rebuilt during the run): 44 entries, all rc=0 and err=0 except ui and codex.
  - ui and codex had rc=1 with a Traceback: `page.reload()` lost the save, which is the known localStorage-after-reload loss under load. Rerun alone, ui is rc=0 with no False. codex is rc=0 with only random spot checks False: "icebound shatter", and on a second run also "reaper resets cleave". These differ run to run; they are power spot checks and I did not touch combat.
  - place: "no scene file: plain banner within 0.4 s" was False under load, and passed alone.
  - The other Falses are the known benign prints: p4 "attack hold", story2 (two state prints), log "off stops", boons (a state print), cam "body.art after toggle", offhand "kept before care".
  - camp13: 125 True, FAILED []. walk13: 33 True, FAILED []. hero, anim, anim2, anim3, sight, meant (with its keepsake-clearance check), voices and presence all passed.
- **Screenshots (shots/):**
  - `walk13-dirs-<class>-<gear>.png` for warrior, rogue, sorcerer and conjurer × std (sword), light (spear and shield, no armour) and mixed (heavy helm, no chest, std gloves, heavy boots, legendary axe and tome). Each has eight rows (E, SE, S, SW, W, NW, N, NE), with each walk frame and the stand-still frame, at DPR 3. The frame number is on each tile; "m" means mirrored.
  - `walk13-cut-<class>.png` (the cuts beside the present frames) and `masks-<class>.png`, `-1`, `-2` (regenerated).
  - `camp13-b-people-<class>.png` (390×844, warrior, rogue, sorcerer, conjurer, with the fire low), `camp13-b-people-end-carry/keep/kindle.png`, and `camp13-b-people-keepsakes.png`.
  - `camp13-b-fire-lit/low/coals.png` (CSS left, art right) and `camp13-b-fire-coals-page.png`.
  - Coder A's camp13 shots were regenerated with the new numbers. `camp13-fire-coals.png` no longer shows the fed line. `camp13-fire-coals-carry/kindle.png` now show the always-lit fire.
  - `atlas-people.png` and `atlas-fire.png`.

## Rough or unverified

- Nobody has seen the walk in motion on a phone. I judged from frame captures and the direction pictures only. The 1.3 cycle for the rows is a judgement, not a measured no-slide value.
- Mixed gear on the new frames joins acceptably at game scale in the pictures (worst: sorcerer heavy hat over light robe on the diagonals, where tier overlap is 0.52–0.75). Nothing was set `single`, and a closer look may want some.
- Mirroring the west diagonals puts the weapon in the other hand. That is standard for sprites but visible: the sword is in his left hand walking NW.
- The SE weapon still crosses the chest a little (−30°); NE crosses the hair edge.
- The fire art's pit stones are browner and a little larger than the painting's. This is the main reason the lead may prefer CSS.
- The breath frames were shrunk 1.2–1.4% for Merrow and Lucky to avoid a hop. That is a small departure from the painting.
- The conjurer's back-view hair belongs to the chest region in the masks.
- The old 42 frames were re-encoded once (PSNR about 38 dB).

## Differences from the plan

- I did not run anim_build.py (it cannot run without the A–C PNGs). The new sheets are appended to the packed atlases instead, and anim_build.py is made sheet-D-aware for later.
- Standing still after a strike is the side idle, not the row frame. I read "coming out of one, the walk row returns on the next step" that way.
- The row frames keep act `'walk'` (with `AN.row`) rather than new act names at draw time. The manifest acts are named `walk_s` and so on, as planned.
- `FIRE_FLICKER` is off: the painted lit flame is kept.
- Lucky and Dagna moved a little, as well as the hero and Merrow.
