# Stage 3.15, coder B: per-weapon strikes (Part B)

Workspace `/home/claude/game` only. Nothing committed or deployed, VERSION untouched (3.14.0), nothing in `/home/claude/emberdeep` touched, `next/01h-familiar.js` and Part A not touched, nothing under `art/raw` written or changed (the painter's sheets 159+ left alone). `P.v` stays 5. No new call on any random stream (the new drawing uses a sine hash, never `Math.random`; proved by the combat test below, which renders every frame on a seeded stream). Pixel mode and the four-pose fallback are untouched (tested).

## Files

- New: `art/strike15.py` (cuts sheet E and appends it to the hero atlases, walk13's method), `test/strike15.py`, `test/strike15-base.json` (the 3.14.0 combat record, 230 KB), `art/pilot/<class>_<tier>_e.{png,webp,json}` (12 cut sheets).
- Replaced: the 12 hero atlases and 4 masks in `art/anim/`; `art/anim/manifest.json` and `cache.json` updated.
- Changed:
  - `art/hero_fix.py`: grips for frames 58-73 (all four classes); conjurer frame 63 `single` and its head point.
  - `src/04c-anim.js`: the strike sequences, per-move frame timing, after-image, crack/dust/kick, per-weapon trails, whirlwind frame.
  - `src/04b-flair.js`: one line: a basic swing's `arc` fx tagged `bas` goes to `strikeTrail()` first (falls back to the 3.14 crescent when it returns false).
  - `src/03-world.js`: one property, `bas: 1`, on the arc fx that `basicHit` pushes (a drawing tag; nothing reads it in the game logic).
  - `test/all.sh`: `strike15` added at the end.
  - `test/walk13.py`: two checks said `n === 58`; now `n >= 58` and all tiers equal (the atlases have 74 frames).

## 1. Cutting and packing sheet E (147-158)

- Method as BUILD313B / `art/walk13.py` (anim_build.py still cannot rebuild heroes): even 4x4 grid, `walk13.key` (usual key, then any pixel at least 3 px from a magenta-ish pixel inside the filled silhouette gets its colour back at full opacity). Pixels restored: 134-585 on most sheets, conjurer std 1,113, **158 (conjurer heavy) 3,535** (its pink-violet runes). After packing there are 0 magenta-ish pixels (r>170, b>150, g<90) in the new frames of every atlas except 1 in conjurer heavy. I zoomed 149, 152 and 158 cells on green: no fringe, crimson capes and runes whole.
- **Scale (judgement):** each class uses its sheet D scale (warrior 0.3613, rogue 0.3635, sorcerer 0.3470, conjurer 0.3439). My first rule (guard pose as tall as the idle) gave 0.384-0.391, 6-13% bigger than every other frame, because the sheet E guard is a crouch. With sheet D's scale the heads match the idle and the 3.14 strikes (`shots/strike15-cut-<class>.png`: the 16 cells per tier, with the idle and the 3.14 slash/chop/thrust blows beside them, feet line drawn).
- **Placement:** one source-to-cell map per sheet (the painter kept one figure size and feet line), so the lunges move forward as painted instead of being re-centred. The guard column's upper body lands where the idle's upper body stands; each row stands on its own median feet line. Light and heavy use the standard sheet's map: overlap with std 0.71-0.90, lowest warrior heavy (0.62-0.78: horns and cape). No cell touches the cell edge.
- **Packing:** frames 58-61 `backhand`, 62-65 `flourish`, 66-69 `sweep`, 70-73 `smash`; n = 74 (10 rows of 8) in all 12 entries; cell sizes unchanged (136, conjurer 144). The 58 old frames are decoded and re-encoded once more at q84: PSNR 36.4-39.1 dB against the 58-frame atlases (one more lossy generation, as in 3.13; I could not see it at game scale).
- **Masks:** rebuilt for all four classes. The finder read the new frames acceptably except **conjurer 63** (back-view turn), where it labelled the whole figure legs and put the head in the corner: set `single` (the chest piece decides that frame) and its head point by hand. As on sheet D, arms held across the body are often labelled chest, so gloves show only on the fists in those frames.
- **Grips:** all 64 new frames have one. The finder found few fists on these poses, so I started from the painter's fist positions put through the cut map and corrected them by eye per class on 3x pictures (standard and heavy checked; the tiers register). Two-handed rows follow the leading fist. Angles: backhand -140 (cocked over the far shoulder, **drawn behind the body**: in front it crossed the face), -25, 10, guard -40; flourish raised -95/-100, back view -15 **behind the body**, low stab 15, guard; sweep 165 (trailing behind the hip), -60, -5, guard; smash -150 overhead, 25 at the belt (40 put the head through the front foot), 5 (head on the ground ahead), guard.

## 2. The sequences (src/04c-anim.js)

- `STRIKE_SEQ`: dagger thrust-backhand-flourish; sword slash-backhand; axe chop-sweep; mace chop-smash; spear thrust-sweep; staff thrust-smash-sweep (as the plan). The first move is always the 3.14 strike, so a single swing looks as before.
- `strikeMove()`: a counter in `HERO_AN`, advanced when a new `pl.swing` object appears; it starts again after `STRIKE_RESET = 1.2` s without a swing (measured from the last frame a swing was on), and when the weapon type changes (judgement: a new weapon starts its own sequence). Drawing state only.
- Fallback: if any move of the weapon's sequence has no act in the manifest (class without sheet E), or in pixel mode / `__noSight`, the 3.14 strike for the weapon is used on every swing.
- Per-move frame timing (`STRIKE_CUT`, share of the swing where each of the four frames starts; the hit stays at 0.38 in the game code): slash/chop/thrust as 3.14 `[0, 0.17, 0.33, 0.68]`; backhand `[0, 0.2, 0.36, 0.62]`; flourish `[0, 0.13, 0.33, 0.7]` (the turn is quick); sweep `[0, 0.22, 0.35, 0.66]`; smash `[0, 0.24, 0.36, 0.74]` (long recovery). In every move the contact frame (cell 3) is on screen when the hit lands (tested for all six weapons, warrior and rogue).
- Off-hand: hidden during chop, sweep and smash (both hands on the weapon; 3.14 already did this for chop); drawn behind the body in the flourish's back-view frame.
- Whirlwind: its second quarter now shows the flourish's back view (63) when the class has sheet E; still four different frames (the sight test passes).

## 3. Each weapon's feel (drawing only)

- Trail (`strikeTrail`, used only while the painted hero swings; the 3.14 crescent otherwise): dagger two thin quick crescents, the second a beat behind (the flourish adds a third, the other way); sword the 3.14 width; axe 1.85x as broad, mace 1.45x, staff 1.4x, spear 1.25x; the sweep 1.3x wider in angle and thickness; the backhand's crescent runs the other way (mirrored painted slash too); spear/staff thrust a straight line along the thrust at weapon height (spear 1.25x reach, thin; staff shorter, fatter).
- Smash: no crescent; at the hit, a small camera kick (`kick(dir, 0.09)`, juice-gated, no random), then a crack in the floor (five jagged lines, dark with a lit edge) and eight dust puffs thrown out low, over 0.6 s, at the weapon head's ground point. Shapes from a sine hash of the impact point. Not drawn when the weapon fires a projectile (see below).
- Flourish: an after-image of the pose just left (38% fading) during the turn and the stab.

**Staff note:** with the stats the test hero gets, the staff's basic attack is a projectile (`st.proj`, range 5.5), so `basicHit` pushes no arc and no trail appears; the staff's thrust/smash/sweep poses play, and the smash makes no crack (a crack under a bolt read wrong). The staff line trail only appears for a melee staff, which I did not see in play. The staff "hit + trail" tile in the screenshots shows a line only because the screenshot pushes the fx by hand.

## 4. Proof that combat is unchanged

- `test/strike15-base.json` was recorded with `python3 test/strike15.py base` from the untouched 3.14.0 build (also kept a copy at the time), **before any change**, twice, byte-identical.
- The probe (`__combat`): the hero and floor made on a seeded stream, the game loop stopped, the hero state, clock, particle pool and frame-rate watch reset per weapon, gear and weapon made on a seeded stream; a 1e12-HP dummy; attack held; `update(1/60)` **and `render()`** every frame on `Math.random = mulberry32(7151)`. Per swing it records start time, `dur`, the swing time when `hit` flipped, and what the dummy lost; per weapon `aps`, `range`, `arc`, `reachL`, `proj`. (Getting it deterministic needed the floor seeded and the flair state reset: `FL.amb`, `FL.p`, `FL.fps/q` otherwise vary with what ran before.)
- Result after all changes: **all 12 records (warrior and rogue, six weapons, 200 swings each) are identical to 3.14.0 as JSON** (damage per swing, swing duration, hit moment, attack speed, reach, arc). Because render runs on the same seeded stream, any new random draw in the drawing would have shifted the damage; none did. The suite compares the warrior's six weapons (to keep the test under the suite's 420 s timeout under load); `python3 test/strike15.py full` also compares the rogue's (run once, all True).

## 5. Tests

- `test/strike15.py` (in the suite): 29 checks, all True, 94 s alone. Manifest acts and n 74; all tiers agree, masks present; every new frame has a grip and only 58 and 63 are behind; the sequence for each of the six weapons over 7 swings, warrior and rogue, with the contact frame on screen at the hit (12 checks); reset after 1.3 s but not after 1.0 s (sword) and the dagger restarting; smash makes the crack and kicks; flourish after-image; each weapon's trail tagged with its move; whirlwind uses 63; missing sheet E (acts removed) keeps the 3.14 strike for every weapon on every swing; pixel mode and four-pose give no painted hero and the 3.14 crescent with no crack; combat identical to 3.14.0 (6 checks; 12 in `full`).
- Whole suite (`bash test/all.sh`, final build, nothing rebuilt during it): 49 entries, all rc=0 err=0 except codex.
  - codex rc=1: Playwright `wait_for_function` timeout (8 s) under load. Alone: rc=0, no False.
  - place False=4: two zone cards (known flake), "old save without P.zc: card shows" (zone card, same flake), and "50 floors: no dressing on doorways ... doorway 12 p_statue". Alone: once False=1 (the same doorway/statue line), then False=0. That check generates random floors; I changed nothing in generation (my only world-file change is a property on a drawing fx), so I take it for a rare random-floor case, but I have **not** proven it is pre-existing.
  - reward False=1 ("death-pad: scene shown and covering the screen"): alone False=0. A scene-load timing miss under load, I believe; not in the known list.
  - Benign known prints: p4 "attack hold", log "off stops", boons state line, cam "body.art after toggle", offhand "kept before care", story2 two state lines.
  - walk13 (with its updated count check), hero, anim, anim2, anim3, sight, camp13, break14, fix14 and strike15 all passed.
- Existing tests changed: `test/walk13.py` only (the frame count 58 became >= 58 with all tiers equal).

## 6. Screenshots (shots/)

- `strike15-<class>-<weapon>.png` for warrior, rogue, sorcerer, conjurer x dagger, sword, axe, mace, spear, staff in standard gear (24), plus `strike15-rogue-<weapon>-light.png` (no armour, shield) and `-mixed.png` (heavy helm, no chest, gloves, heavy boots, tome) (12). One row per move of the weapon's sequence: its four frames (each mid-stretch, no cross-fade, frame number on the tile), then a "hit + trail" tile. 390x844 at DPR 3, cropped round the hero.
- `strike15-cut-<class>.png` (the cut check), `strike15-sweep-motion.png` (an axe and a spear sweep at 60 fps against a dummy, every third frame), `masks-<class>*.png` regenerated.
- What I looked at and fixed from them: the backhand's cocked blade crossed the face (now behind the body); the smash's mace head went through the front foot at 40 degrees (now 25); the smash's white wedge of a crescent looked wrong (removed: crack and dust only); the crack was too faint (darker, lit edge); the spear line sat at the waist (lifted to the weapon). I viewed warrior sword/dagger/axe/mace/staff, rogue spear/spear-light/mace-mixed, sorcerer sword/staff and conjurer dagger closely; the rest I only checked were produced with the right moves. The 3.14 frames 32 (sorcerer slash blow, sword pointing down-back) and 41 (thrust recovery, blade across the body) look as they did in 3.14; not changed.

## 7. The wide sweep (row 3): judgement

It does **not** read as a wide side-to-side arc. In game it reads as a heavy two-handed swing from behind the hip, up through upright and out level in front: a back-to-front swing, clearly different from the overhead chop and the thrust, and with the broad wake it reads as a powerful blow. I kept it for axe, spear and staff as planned rather than remapping, because it works as a move; if the lead wants a true sideways arc, that needs a repaint, and the simple fallback is mapping axe to chop-smash and spear to thrust only (two lines in `STRIKE_SEQ`). The heavy sorcerer's and conjurer's row 3 frame 2 (fists at face height) is in, and reads as a higher swing.

## 8. Sizes

| file | before (3.14.0) | after |
|---|---|---|
| hero_warrior / _l / _h / _m | 181,646 / 185,804 / 223,962 / 103,484 | 232,126 / 235,274 / 284,786 / 133,600 |
| hero_rogue / _l / _h / _m | 177,822 / 180,596 / 193,106 / 86,014 | 234,976 / 235,156 / 251,112 / 110,922 |
| hero_sorcerer / _l / _h / _m | 193,382 / 193,326 / 231,504 / 85,340 | 250,058 / 248,242 / 292,604 / 110,462 |
| hero_conjurer / _l / _h / _m | 212,648 / 215,982 / 255,724 / 107,880 | 273,820 / 277,754 / 324,160 / 137,582 |

- One class's download: warrior 694,896 -> 885,786 (+190,890, +27%); rogue 637,538 -> 832,166 (+194,628); sorcerer 703,552 -> 901,366 (+197,814); conjurer 792,234 -> 1,013,316 (+221,082).
- All anim side files: 7,198,894 -> 8,003,308 (+804,414). Page web/index.html: 3,968,405 -> 3,981,845 (+13,440: manifest grips/heads and the code).
- Decoded memory for the hero: 74 frames x 3 tiers, about 16.4 MB (conjurer 18.4 MB), was 12.9 MB.

## Rough or unverified

- Nobody has watched the strikes on a phone. I judged from still frames and one 60 fps strip.
- The staff's per-weapon trail is not seen in normal play (its basic attack is a bolt); its poses are.
- Grips are one set per class for all tiers; checked on standard and heavy pictures, light only through the rogue-light screenshots.
- Masks: arms across the body often take the chest's painting; conjurer 63 is single (no gear mixing on that frame).
- The sequence counter is drawing state: frames that are not drawn (the invulnerability flicker) cannot skip a move, but a swing that is never drawn at all would not advance it.
- The place doorway/statue False (above) was not traced.
- The camera kick moves the view by at most about 0.09 tile; touch aiming reads screen positions, so for a few frames after a smash an aim point is off by that much (juice off disables it).
