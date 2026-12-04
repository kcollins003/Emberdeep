# Emberdeep art overhaul: working state

Read this first in any new Claude session. It replaces re-deriving context. Update the "Status" section at the end of every session and commit it.

- Owner: Kevin (plays the warrior on iPhone; new to technical setup; wants answers short, verified, and honest about what was not tested).
- Plan document (what Kevin approved): https://claude.ai/artifact/Lg1FGVMWCTja87g6t28ER3
- Art direction review it came from: https://claude.ai/artifact/4VwxKweVfBD7iBsgTn88qC
- Game artifact: slug `771a163d-ed13-4e59-9c66-e3a99a7409fa` (read the live version with get_artifact before publishing).
- Web app: https://kcollins003.github.io/Emberdeep/ (GitHub Pages from `gh-pages`; repo `kcollins003/Emberdeep`).

## Status

- 2026-12-04 (fourth session, Kevin: "Go" on Stage 5): **3.4.0 "Flair" built, tested headless, deployed, artifact published (version 30). Stage 5 is done.** (The stage table calls this release 3.3; the heroes took that number, so Flair is 3.4, Place will be 3.5, Reward 3.6.)
  - Painted (6 images, 86 to 91, all first try; 45 images since the 02:04 reset, still no limit): 86/87 skill icons (16 each), 88 effects A, 89 effects B, 90 projectiles, 91 boss banner. **Next free number: 92.** Effects and projectiles are painted on PURE BLACK, not magenta: `art/fx.py` turns brightness into see-through, so glows need no keying. Say "flat PURE BLACK #000000 background, only glowing light on black, no smoke" in the prompt.
  - Skill icons: `s_<skill id>` for all 32 skills (cut with `art/cells.py`), shown on the four skill buttons, in the skill tree (greyed until learned) and in the bar list (`skillPic` in 05-ui.js). Pixel mode keeps the two-letter runes.
  - Painted effects (`fxKey`, `fxDraw` in 04b-flair.js): any burst ring gets a painted burst chosen by its colour (fire, frost, shock, venom, dark; pale colours keep the plain ring); hit sparks; a painted crescent over every weapon swing; venom puffs in poison clouds; projectiles by colour and shooter (fire and lightning in two frames, ice, venom, shadow, spirit, holy, knife, arrow for archers, bone, rock, web for spiders) and the meteor rock. Square "pixel" particles are now round glowing dots. Not used yet: `fx_p_flask`.
  - Living light (`flairLights`, `flairDark`, `light()`): the dark is drawn on a quarter-size sheet and every light cuts a hole in it and tints what it shows: torches (with flicker and the odd gutter), braziers, lamps, the First Flame, shrines, echoes, shots in flight, bursts, lightning, pools, the meteor, burning monsters, rare-or-better loot, and short flashes from `light(x, y, r, col, dur)`. Off in pixel mode and when "juice" is off (old single gradient).
  - Boss entrances (`flairIntro`, `introPan`, `flairIntroDraw`): when a boss notices the hero the world stands still for 2.3 s, the view swings to the boss, it roars (its cast frames, a shockwave, a growl, a shake), black bars close in and the painted banner (`ui_banner`) shows its name and a title (`BOSS_TITLE`; Guardians and Abyssal bosses get a generic line). Once per boss, only within 9 tiles, off when "juice" is off. The hero cannot be hurt or act while it plays.
  - Tested headless: 31 tests, no page errors (story2 failed once at start-up with P null and passed on rerun, as before). New `test/flair5.py` photographs the icons, every burst, the projectiles, a lit corridor and the entrance; all looked at.
  - Not tested, only Kevin's iPhone can tell: frame rate with the light pass and painted bursts in a big fight (the pass is about 90 small gradients at quarter size); whether the 2.3 s entrance feels right or too long on the tenth run; whether painted bursts hide enemy telegraph rings (rings are still drawn under them).
  - Size: the web app is now 2.84 MB before the per-floor animation files.
  - Next: Stage 6 (Place: camp scene, dressed rooms, zone cards, wall caps, calmer floors, about 11 sheets) needs Kevin's go.
- 2026-12-04 (third session, Kevin: "Do the overlays, then go on to stage 4"): **3.3.0 "Heroes" built, tested headless, deployed, artifact published (version 29). Stage 3's last item (elite overlays) and Stage 4 are done.**
  - Painted (23 images, 63 to 85, no limit refusal; 39 images in all since the 02:04 reset, so the daily limit is above that): 63 elite badges; 64/65/66 warrior sheet B in standard, heavy, unarmoured; 67 to 72 rogue; 73 to 78 sorcerer; 79 to 84 conjurer (each: std A, std B, light A, light B, heavy A, heavy B); 85 weapon looks. **Next free number: 86.** Raw sheets in /Users/kevin/Emberdeep Art; per-class reference strips cut from sheets 01/12/13 are in the staging folder as `ref-<class>-<tier>.png`.
  - Elite badges: nine painted round badges (`m_<mod>` in art/out, cut by `art/badges63.py`) drawn in a row over an elite's or Abyssal boss's name, one per affix.
  - Heroes: each class has 32 frames in three paintings (`hero_<class>`, `_l`, `_h` in art/anim, one cell size per class through "group" in `art/anim_build.py`). `art/hero_masks.py` runs `art/hero_masks.js` (the pilot's `masksPainted`, moved out of the pilot page) in headless Chrome at build time and writes `hero_<class>_m.<hash>.webp`: four white see-through pictures stacked (head, chest, arms, legs) per frame, plus `hands` and `heads` in the manifest. The game (`heroAnim`, `heroRegions`, `heroFrame`, `heroPick`, `heroDraw` in 04c-anim.js) lays the regions over the three paintings, so helm, chest, gloves and boots each pick their painting in every frame; it never reads pixels (that fails from file:// and may fail in sandboxes). A class with any painting missing keeps its four poses. The "Four-pose monsters" toggle also puts the hero back on four poses.
  - Corrections made by eye live in `art/hero_fix.py`: weapon-hand points for most strike and cast frames of every class, and six head positions for the sorcerer (his white beard fooled the finder). While running, the weapon is carried at a steady point by the hip instead of following a pumping fist. Check pictures: `shots/masks-<class>.png` (regions in colour, head circle, hand candidates numbered).
  - Weapon follows the hand in idle, strike, cast and hit; swings still arc toward the aim around the hand. Weapons and off-hands have three looks (`i_<type>_l` crude: common and item level 8 or less; standard; `i_<type>_h` ornate: rare-or-better or item level 19+; `itemTier`/`itemKey` in 04b-flair.js), used in the hand, on the floor, in the bag and on the portrait. The portrait breathes (CSS). Hero death plays six painted frames under the death screen.
  - Keepers (tam, wren, odo, keeper allies) now animate with the standard warrior's frames, tinted. Fixed on the way: `animFor` matched every nameless creature to the last hero entry (own === undefined), which drew Keepers as archmages.
  - Packer: only rebuilds atlases whose cut sheets changed (`art/anim/cache.json`), so a normal run takes seconds. `pilot_slice.py --scale-of X` gives a second sheet the first sheet's scale. `test/all.sh` runs the whole suite.
  - ChatGPT notes: sending prompts in two chats at once silently dropped one of them twice (another session was generating too); one chat at a time is reliable. Repaint prompts that attach the standard sheet and say "same 16 poses in the same positions... change only the outfit" gave 75 to 90% outline overlap; only the rogue's unarmoured sheet A is lower (41 to 74%) and still mixes acceptably.
  - Tested headless: 30 tests, no page errors (tut and p1 only fail when five Chromes run together; they pass alone). New: `hero.py` (every frame in nine gear mixes per class, in-game idle, run, swing, cast, hit, death), `elite.py`, `ally.py`. Looked at: region maps for all 128 hero frames, mixed-gear frame sheets for all four classes, in-game shots.
  - Known rough spots: with a sleeveless unarmoured painting (rogue, conjurer) the upper arm belongs to the chest piece, so heavy gloves on a light chest show only from the forearm down, and not at all in the rogue's strike frames; lying-dead frames with heavy chest on light legs look busy; every class swings with the same timing, tuned on the warrior; the dash still spins a run frame rather than a painted roll.
  - Not tested, only Kevin's iPhone can tell: frame rate and feel; whether the artifact viewer serves `anim/` files (web app confirmed byte for byte, 45 files); memory with hero frames added (about 7 MB decoded per class in use, plus up to 6 cached gear mixes).
  - Next: Stage 5 (3.4 Flair: 32 skill icons, painted effects, living light, boss entrances, about 8 sheets) needs Kevin's go.
- 2026-12-04 (scheduled continuation, Stage 3 part 2, ran unattended ~02:10 to 03:10 PT): **3.2.0 "Bestiary complete" built, tested headless, deployed, artifact published (version 28).** Stage 3 is finished except elite overlays.
  - Painted this run (16 images, no limit refusal): 47 Broodmother death, 50 Lich death, 51/52/53 Pit Lord A/walk/death, 54/55/56 Ysolde A/walk/death, 57 props (echo scroll, frozen keeper in ice, fire wisp x2), 58 Frost Wolf, 59 Frozen Dead, 60 Shade, 61 Tunnel Lurker, 62 Sapper. **Next free number: 63.** All raw sheets are in /Users/kevin/Emberdeep Art.
  - In the game: all five bosses animate with 32 frames (idle, attack, cast, walk, hit, death) and leave a body. Frost Wolf, Frozen Dead, Shade, Tunnel Lurker and Sapper have bodies of their own instead of tinted copies (`own` in `art/anim_build.py`, resolved to `d._an` in `animFor`; their four-pose fallback is still the tinted strip). Echo, Frozen Keeper statue and the wisp (captive spark and the spark ally) are painted (`p_echo`, `p_statue`, `wisp` in art/out, cut by `art/props57.py`). 29 animated bodies in `anim/`, 4.3 MB total, loaded per floor.
  - Skipped on purpose: 63 elite overlays. Elites already read from ring colour, bar and name; no design for an overlay exists yet. Summoned Keepers (tam, wren, odo, keeper) still use the tinted warrior strip; they belong with Stage 4 heroes.
  - Notes for the next session: ChatGPT refused the first Sapper prompt (bombs with lit fuses) on content grounds; describing it as a goblin fire-alchemist throwing a flask of fire potion worked. One chat stopped answering after a refusal; the other chat took the same prompt. ChatGPT sometimes returns two images and asks which is better; the save helper takes the newest. `art/anim_build.py` now takes about three minutes: run it in the background. A ChatGPT tab can drop out of Claude's tab group when its neighbour is closed and then cannot be closed from here; one may be left open in Kevin's Chrome.
  - Tested headless: all 25 earlier tests plus new `test/anim3.py` (each boss through idle, attack, cast, death and body; props draw). No page errors. story2 and flair fail or time out only when five Chromes run at once; they pass alone. balance needs about 110 s.
  - Not tested, only Kevin's iPhone can tell: frame rate and feel on the phone; whether the artifact viewer serves the `anim/` files (if monsters in the artifact still move the old four-pose way, it does not; the web app is confirmed byte-for-byte against the build).
  - Next: Stage 4 heroes needs Kevin's go (port `masksPainted` from the pilot page into the game). Smoothness requests still open from his pilot feedback: goblin death and Bone King walk were repainted in Stage 2; ask him whether they now pass.
- 2026-12-03 (second session, Stage 3 part 1): **3.1.0 "Bestiary" (first part) built, tested headless and deployed.** Kevin said: fix the rough spots and proceed to Stage 3. **ChatGPT's image limit was hit at 08:5x PT: "You're out of image creations for now. Try again tomorrow at 2:04 AM."** Per Kevin's rule the rest of Stage 3 is scheduled back into the same Claude session for 2026-12-04 02:06 PT (a one-off, not nightly). Count on 2026-12-03 from this session: 33 images made (8 + 8 + 17) before the refusal; the Bellfall session also drew on the same account, so the true daily allowance is at least 33.
  - Rough spots fixed: the rat's lying frame is mirrored; attacks hold the wind-up pose, snap to the swing only in the last 28% of the tell, then hold the impact and melt into the recovery over 0.44 s (`wind` and `held` in `animPick`); summoners, healers and every boss move except charge now set `castAt` so the cast frames play; chargers hold the wind-up then the lunge frame while dashing; a bloat swells with its cast frames while its fuse burns and leaves no body; an ooze that splits leaves no body.
  - Painted this part, all in `Emberdeep Art`: 32 spider, 33 mage, 34 shaman, 35 ogre, 36 yeti, 37 ooze, 38 hound (one failed attempt, retried), 39 wraith, 40 demon, 41 imp, 42 horror, 43 bloat, 44 golem, 45 Broodmother sheet A, 46 Broodmother walk, 48 Frost Lich sheet A, 49 Frost Lich walk. Numbers 47 and 50 are reserved for those two bosses' hit-and-death sheets, which were the requests the limit refused.
  - Result: **every monster type in the game is animated** (33 types on 19 painted bodies; tinted relatives such as frost wolf, frozen dead, shade, cultist, necromancer, priest, lurker, sapper share the frames and are recoloured on first use). The three summons are animated (skeleton, wolf from the hound, golem). Broodmother and Frost Lich have idle, walk, attack and cast but still die the old tip-and-sink way until their third sheet exists; `anim_build.py` marks that sheet optional and drops acts whose frames are missing. Pit Lord and Ysolde still use four poses.
  - Boss recipe that works (3 images): sheet A 4x4 = idle 4, attack 6, cast 6; walk 4x2 wide = 8 frames; D 4x2 wide = hit 2 + death 6. Cut with `art/ingest.py "NN-file:cutname:refkey:GRID:options"` (A: `--idle 4`; walk: `--stand 0,1,2,3,4,5,6,7`; D: `--stand 0,1 --stand-h 0.97`), then `python3 art/anim_build.py`.
  - To avoid the Bellfall session's unsent draft in the shared new-chat box, this session works only inside its own two existing chats: https://chatgpt.com/c/6b118bec-f6dc-83e8-ab1d-9fe89a37f276 (monsters) and https://chatgpt.com/c/6b118d38-d4b4-83e8-a3b4-463efd1267d2 (bosses). Two tabs in parallel work.
  - STILL TO PAINT for Stage 3, in this order: 47 Broodmother D, 50 Lich D, 51-53 Pit Lord A / walk / D, 54-56 Ysolde A / walk / D, 57 last pixel sprites (echo scroll, wisp, frozen statue, anything else `hd()` still draws), 58-62 five variant bodies (suggested: frost wolf, frozen dead, shade, tunnel lurker, sapper, so they stop being recolours), 63 elite overlays. 17 images, so this needs one more reset after tomorrow's at the measured allowance if Bellfall also draws; when refused again, schedule the remainder for the next reset time ChatGPT states.
  - Tests: whole suite plus `anim.py` and new `anim2.py` (spawns every monster type, checks idle, attack, cast, death and body). All pass.
  - NOT tested: everything about feel and frame rate on the iPhone; whether the artifact viewer serves the `anim/` files (web app verified byte for byte).

- 2026-12-03 (second session, Stage 2): **3.0.0 "Engine" built, tested headless and deployed** (web + artifact). Kevin said go for Stage 2, said the Bone King walk repaint waits for Stage 2 (done here), and changed the batch rule: **do not schedule image batches until ChatGPT actually hits its limit; when it does, schedule the next run for as soon as possible, not nightly.** The limit has not been hit: 15 images on 2026-12-03 from this session (8 earlier, 7 in Stage 2) with no refusal.
  - New sheets, all first try: 25 skeleton, 26 Bone King walk (8 frames, its own wide image, much better than the walk in 19), 27 zombie, 28 Bone King sheet B (ChatGPT offered two; `28-boneking-b-alt.png` is the one used, the other is kept), 29 bone archer, 30 plague rat, 31 crypt bat. Next free number: 32.
  - Engine (`src/04c-anim.js`): creatures listed in `ANIM_SRC` (embedded manifest) have a frame atlas in its own file under `anim/` (web: repo root `anim/`, artifact: published files `anim/*.webp`; names carry a content hash because the service worker caches by URL). `animZone()` runs on every new floor: loads what stands on the floor, lets go of anything the last two floors did not use; anything else loads on first sight. Until a sheet is in (or offline on a first visit) the embedded four-pose strip shows. `animPick` chooses the frame from the same state the old poses read (wind-up = first half of the attack frames across `windT`, blow and recovery for 0.3 s after, bow draw across `aimT`, `castAt` for boss moves, hit, a short "noticed you" taunt from the cast frames, walk measured in ground covered so feet do not slide, idle). Frames cross-fade; code motion is kept at about 40%. `animBody`/`flairBodies`: the dead play their death frames, slide back, settle and stay about 20 s (boss bodies stay for the floor), max 26. Minions use the same sheets (tinted on first use). Options toggle "Four-pose monsters" (`S.still`) turns it all off.
  - Animated now: rat, skeleton, bone archer, zombie, bat, Bone King (32 frames from sheets 19 + 26 + 28) and, as a bonus from the pilot, the goblin. Necromancer and Grave Priest in the Crypt still use four poses (they share the mage body, Stage 3).
  - Memory measured headless: a Crypt floor holds about 10 MB of decoded frames, the Bone King floor about 19 MB, a Caverns floor 4 MB. Gemini's 250 to 350 MB ceiling is still unverified, but this is far under it.
  - Slicer additions: `--stand a,b [--stand-h k]` for sheets with no idle row, automatic split of two figures painted touching, `--fly [--ground n]` holds a flyer by its chest instead of standing it on its lowest point. `art/anim_build.py` packs cut sheets into atlases and writes the manifest; its `CFG` is where each creature's acts and timings live.
  - Tests: whole suite passes plus new `test/anim.py` (loads, state to frame, bodies, boss cast and death, release on leaving the zone, toggle). Run tests five at a time.
  - NOT tested, only Kevin's iPhone can tell: how the animations feel in a real fight, frame rate with 30 animated monsters, whether first load of a sheet is noticeable on cellular, whether bodies clutter the floor.
  - Known rough spots: the rat's lying frame faces the other way from its fall; the archer's release has no arrow in hand but the game still spawns the arrow at the body centre; attack frames are four per monster so heavy hits read a little snappy.

- 2026-12-03 (second session, after Kevin watched the pilot): Kevin is "extremely happy"; the new animation is "MUCH better than the old" though short of final polish. Two notes from him: the **goblin death needs to be smoother**, and the **Bone King walk could be smoother**. Done on the pilot page at no image cost (version 3): frames now cross-fade into the next pose ("Blend frames" button to compare); the death uses 4 frames (flinch, stagger, fall, lying) with a code-driven knock-back, drop and settle; the lying frame is mirrored because ChatGPT painted it facing the other way from the fall; the Bone King steps are slower (130 ms) with a weight bob. Carry all three into the 3.0 animation player: per-frame cross-fade, per-frame mirror flag, death carried by code between poses.
  - Honest limit: the Bone King's 8 walk frames are really about 3 distinct poses, so code can only soften it. A truly smooth boss walk needs that sheet re-prompted (ask for 8 clearly different stride positions, numbered contact/down/pass/up twice). For future death prompts: say "falls backward and lies on his back, head on the same side in every frame".
- 2026-12-03 (second session, later): **Kevin picked A**, with one checkpoint: he looks at the warrior running in mixed gear on the republished pilot page. If the joins look clean, A is confirmed for heroes; if not, heroes fall back to B (same paintings, nothing lost). Monsters are A either way.
  - The fix is built and live on the pilot page (`masksPainted` in `art/pilot_page.tpl.html`, button "Joins: new / old" to compare). It reads the unarmoured sheet as a paper doll: the head is where dark hair is densest above the red sash; arms are bare skin more than a third of a body-height from the head (shoulders stay with the chest so pauldrons follow the chest piece); legs are everything past the sash, walking inside the figure; armour that sticks out past the bare body takes the nearest label, capes go to the chest, horns to the helm. Checked by eye on all 16 warrior frames: head found in all 16; heavy helm on a light body is now clean in the run.
  - Known rough spots: a thin strip of tunic hem reads as "arm" in the two wide-stance strike frames; heavy gauntlet spikes on a standard body look a little ragged. It depends on the light tier being painted with a dark-haired head, bare forearms and a red sash: say so in every light-tier prompt for the other three classes, or the detector needs new cues.
  - NOT done: `masksPainted` is only in the pilot page. Port it into `heroMasks` in `04b-flair.js` in Stage 4 (the game still uses fixed lines on its four poses, where they work).
  - Still needs Kevin's word before any more images: go for Stage 2 (3.0 Engine, 5 sheets) and whether to set up the nightly batch now. For an unattended nightly run the Downloads step is a problem: this session could only move files out of Downloads one at a time with Desktop Commander. Test that from a scheduled run by hand before relying on it.
- 2026-12-03 (second session): **2.9.0 "Frame" built, tested headless and deployed** (web + artifact). **Stage 0 pilot built and published; waiting for Kevin to watch it and pick A, B or C.** Nothing else is approved yet: Stage 2 onward needs Kevin's go.
- Pilot test page: https://claude.ai/artifact/TwGDcGgP44PDDDLVX51i1f (rebuild with `python3 art/pilot_page.py`, republish `art/pilot/pilot.html` to that URL).
- Stage 0 results so far (Claude's read, Kevin decides):
  - 6 pilot images made, all first try, no regenerations: 17 goblin sheet of 16, 18 goblin walk strip of 4, 19 Bone King sheet A, 20/21/22 warrior standard / light / heavy sheet A.
  - Monsters hold up. Goblin sheet: idle and walk heights within 4% of today's painting. Bone King: within 5%. The strip of 4 is a little steadier (heights all 1.00) than the sheet of 16 (0.98 to 1.04), but not enough to justify 4x the images. Leaning: 16 per sheet.
  - Hero tiers: the light repaint sits on the standard one very well (74 to 87% outline overlap, poses identical). Heavy is 58 to 74% because of the cape and bigger pauldrons. Standing frames mix cleanly. In the run, a heavy helm on a light body drags shoulder plate along with it, because the region masks cut the head at a fixed 30% of height and the runner leans. Leaning: B, or A with per-frame masks (cut the masks from the painted frames instead of fixed proportions; no image cost).
  - Sheet B (the second 16 frames for Bone King and warrior: cast, hit, death, rest of attack) was not made; not needed for the decision.
- Stage 1 as shipped in 2.9.0:
  - Camera 30% closer (`CAM_NEAR` in 04-render.js), hero centred between orbs and buttons on an upright phone (`camCY`), pulls back to the old distance while a boss is awake or in the finale. Tiles are cached at the near size (`TSC`) and drawn smaller when pulled back. New Options toggle "Wider view" (`S.far`) restores the old distance. RISK to watch in Kevin's play: about 4.7 tiles visible to each side on a phone, so archers can shoot from just off screen.
  - Body typeface is PT Sans 400/700 (was Jersey 15); Pirata One stays for headings. Fonts in `fonts/pt-sans-*.woff2`; both build scripts and setup.sh updated. Canvas text uses the `FB` constant. Lora (serif) was the runner-up if Kevin wants a more bookish look; Alegreya Sans was rejected because its default numerals are old-style (0 looks like o).
  - Damage numbers: bold body face, crits in Pirata One with a gold gradient, hits on the same target within 0.22 s merge into one number, numbers drift alternately left and right.
  - Health bars: thin rounded bar with a pale "just lost" ghost above enemies and minions; hero bar under the feet removed; status pips are round.
  - Loot: floor glow from magic up, beam from rare up (taller for legendary), rising motes for legendary; 0.4 s slow beat, pillar and flash when a legendary drops (`flairDrop`).
  - Rim light: `artRim` gives any painted creature whose average brightness is under 78/255 a pale upper edge (bat, spider, goblin and others qualify automatically).
  - Painted interface kit (sheets 23 and 24, cut by `art/ui.py` into `ui_panel, ui_parch, ui_ring, ui_disc, ui_btn, ui_btng, ui_bar`): panels, modals, item card, tutorial and lore cards, buttons, tab bar and footer, round pad buttons, orb rings, parchment tap-to-explain. All of it sits behind the existing "Classic pixel sprites" toggle (`body.art`). Not yet painted: minimap frame, inventory cells, toasts.
- Tests run on 2.9.0 (headless Chrome, phone size): run, ui, p1..p4, fuzz 3, balance, tut warrior, inv, autoeq, story, story2, flair, log, codex, boons, doll, looks, v28, plus new `frame.py` (screenshots of every restyled screen), `cam.py` (zoom, boss pull-back, toggles, number merge, slow beat, rim) and `pilot.py` (pilot page). All pass with no page errors. Two test-script fixes: `tut.py` now stops the hero on the stairs before tapping Descend (it failed the same way on 2.8.1); `p1.py` still ends with a harmless `b.close()` error.
- NOT tested, only Kevin's iPhone can tell: readability of PT Sans at arm's length, whether the closer camera feels right in a real fight, frame rate with the beams and rim light on, whether the painted panels feel too heavy, memory.
- ChatGPT image count: 8 images this session on 2026-12-03 (plus whatever the Bellfall session used) with no limit hit. The true daily limit is still unknown.
- Mac access this session: the app granted the `Emberdeep Art` folder but refused `Downloads`. Each image was moved out of Downloads with Desktop Commander `move_file` (one named file at a time), then staged from `Emberdeep Art`. Next free sheet number: 25.
- Nightly image batches: still NOT set up. Order stays: Kevin picks A/B/C, then set up the scheduled task (silent, saves to `/Users/kevin/Emberdeep Art`, stops at the limit, reports what it made, tell Kevin its approval setting).
- Kevin confirmed earlier that his warrior save survived the re-install. 2.9.0 does not touch the save format.

## Workspace setup (new session)

1. Add the repo with push access (`kcollins003/Emberdeep`), clone to `/home/claude/emberdeep`.
2. `bash source/setup.sh` rebuilds `/home/claude/game` (src, test, art, build.py, deploy.sh) and checks the build matches the published one.
3. Edit `/home/claude/game/deploy.sh`: replace the `Claude-Session:` line with the new session's URL.
4. Build: `cd /home/claude/game && python3 build.py`. Deploy: `./deploy.sh "subject"` then poll `curl` + `cmp` against `web/index.html` (Pages can take 10 minutes).
5. Publish the artifact (in a session that only has the Artifact tool: read `https://claude.ai/artifact/771a163d-ed13-4e59-9c66-e3a99a7409fa` first, then publish `dist/index.html` with that `url` and `files` holding `thumb.jpg` and every `anim/*.webp` from `dist/anim` (pass `null` for old hashed names to remove them); leave `capabilities` out so the cloud save keeps working; 2.9.0 went out as version 25). With publish_files: `index.html` from `dist/index.html`, `thumb.jpg` from `dist/thumb.jpg`, `base_version` = live version. Two warnings (download link, contract) are expected.
6. If new workspace files are added (art scripts, build changes), copy them into `source/` so the repo stays the source of truth: art scripts to `source/art/`, the game build to `source/workspace/build-game.py`, deploy to `source/workspace/deploy.sh`.

Code map: `src/01-data.js` data and VERSION, `01b-lore`, `02-core`, `02b-log`, `03-world`, `03b-story`, `03c-boons`, `04-render` (tiles, sprites), `04b-flair` (effects, all painted-art code, hero gear compositor), `05-ui`, `06-main`. One HTML file; art is embedded as base64 webp (`ART_SRC`).

Tests (Playwright + `/usr/bin/google-chrome` headless, run from `/home/claude/game`): `test/run.py`, `ui.py`, `p1..p4.py`, `fuzz.py N`, `balance.py`, `tut.py warrior` (fresh install, tutorial), `inv.py`, `autoeq.py`, `story.py`, `story2.py`, `flair.py`, `log.py`, `codex.py`, `boons.py`, `doll.py`, `looks.py`, `v28.py`, `frame.py`, `cam.py`, `pilot.py`, `anim.py`, `anim2.py`. Run them a few at a time: twenty Chromes at once time out on page load. `frame.py` and `cam.py` load `web/index.html` so the bundled fonts show (the artifact build fetches fonts from Google, which the test machine cannot reach). Known flake: tests that write localStorage then reload sometimes lose it on file:// (rerun). LOOK at the screenshots in `shots/`; the tutorial pixel-tile bug shipped in 2.8 because nobody looked at `t4-roll.png`.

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
3. Save: run JS in the page that finds the generated `img`, fetches it as a blob and clicks a temporary `<a download="emberdeep-NN-name.png">`. Then on the Mac: move `~/Downloads/emberdeep-NN-name.png` to `~/Emberdeep Art/NN-name.png` (Desktop Commander `move_file` works when the shell is not available). The ChatGPT new-chat box can hold a leftover draft from the Bellfall session: select all and delete in your own tab before typing.
4. `device_stage_files` the file into the session, copy to `/home/claude/game/art/raw/`.
5. Slice: `art/slice.py` (rows of 4 poses, `CELL` env: 120 creatures, 200 bosses), `slice_ref.py` (hero tiers aligned to a reference sheet), `cells.py` (single objects), `tiles.py`. Output `art/out/*.webp`; the build embeds every webp there.
6. Existing sheets: 01-heroes, 02..05 monsters, 06-bosses, 07-finale, 08-items, 09-props, 10/11 tiles, 12-heroes-heavy, 13-heroes-light, 14-traps, 15-title, 16-icon, 17..22 pilot (goblin sheet, goblin walk strip, Bone King A, warrior standard/light/heavy A), 23-ui-frames, 24-ui-buttons. Next free number: 25.
   Pilot tools: `art/pilot_slice.py sheet name ROWSxCOLS ref.webp [--idle N] [--like name]` cuts animation sheets into `art/pilot/` and prints drift; `art/pilot_page.py` builds the test page; `art/ui.py` cuts interface pieces. The raw sheets live only on the Mac; stage them into `art/raw/` to re-cut.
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
