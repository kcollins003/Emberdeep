# Stage 3.14, coder: what was built

Workspace `/home/claude/game` only. Nothing committed or deployed. VERSION is untouched (3.13.2). Nothing in `/home/claude/emberdeep` was changed: I copied its built 3.13.2 page (`index.html`, `anim/`, `scene/`, `fonts/`) to `/tmp/w/v3132` to measure the "before" side of the boss table, and only read it. `src/01b-lore.js` is untouched. `P.v` stays 5. `art/` and the anim build were not touched. No new call on the world's random stream (tests check the bell card, the boss scaling and the dressing; see each part).

New state, all optional on an old save: `P.story.door` (item 5), `S.ptsOpen` (item 2, a setting, default on). Everything else lives on the floor (`G.*`, `G.map.*`) and is not saved, like the rest of a floor.

# Part 1. Quick fixes

## 1. The dagger in the hero picture

**Cause.** 3.13.1 shortened the dagger only in the painted dungeon figure (`WPN.dagger[3]` in `04c-anim.js`; the camp strip and the hollow figure already read the same table). The other places drew every weapon at one size: the doll (Hero tab and Bag picture, `heroDollURL`, 0.5 of the canvas), the death screen (`deathDraw`, 0.36 of the canvas), and the dungeon's pixel-mode and four-pose path in `drawPlayer` (`04-render.js`, 1.05 or 0.8 of a tile).

**Change.** `wpnLen(item)` in `04c-anim.js` is the weapon's `WPN[...][3]` over the sword's. The doll, the death screen and the pixel/four-pose path multiply their weapon size by it. So in every place a figure holds a weapon, a dagger is 0.48 of a sword (and, by the same table, an axe 1.02, a mace 0.95, a spear 1.5, a staff 1.35). Item icons in the bag, on cards and in the paper-doll slots are untouched (a test checks the bag icons are the same size).

**Checked by running.** `test/fix14.py` section f1 records every `drawImage` of the weapon picture in each path and compares a dagger with a sword: dungeon painted 20/42 px, four poses 21/44, pixel 15/32, Hero tab picture 63.4/132, Bag picture 63.4/132, camp strip 29.1/60.6, death screen 41.5/86.4 (all 0.47–0.48).

**Screenshots** (dagger and sword each): `shots/fix14-1-dungeon-{sword,dagger}.png`, `-fourpose-`, `-pixel-`, `-doll-hero-`, `-doll-bag-`, `-camp-`, `-death-`.

**Rough.** In pixel mode the dagger is now a very small icon (15 px at 390 wide); spears and staves in pixel and four-pose mode are 1.5 and 1.35 times what they were. That is what "the same ratio everywhere" means, but pixel mode looks different from 3.13 there. The title screen has no hero figure, so there was nothing to change there.

## 2. Banners never cover the fight

**Cause.** `#banner` was a 40 px title plus a line at 30% of the screen height, or, in painted mode, the 127 px painted plaque, right over the fight.

**Change.**
- Every `banner()` is now a slim strip: left 10 px, right edge 104 px from the screen edge (clear of the Bag/Hero/Camp column), top 74 px (where the guide and lore cards sit, under the orbs), at most 52 px tall. Title 21 px, line 13 px on up to two lines. If the words do not fit, the type shrinks (never cut; `bannerFit`).
- It moves down when something already owns that band: under the lore card or an unlock card when one is up, and under the boss bar in a boss fight (top 110). It is capped at 30% of the screen height. If a card comes up while a strip is showing, the strip moves under it (`bannerReflow`). Toasts below step down while it shows, so they are not covered.
- The painted plaque is no longer used for banners. Zone cards (`zcard`) are unchanged.
- **Level-up**: the fight is not paused (it was not paused before either; the banner just covered it). New `lvlAfterFight` in `03-world.js`: after a level that brings attribute points, or skill points once `opened('points')` (talents count for Skills too), the game waits. When the fight is over (no boss or champion fighting, nothing awake within 8 tiles for 1.5 s, no modal, item card, panel, zone card or boss entrance up, not the tutorial), it opens the pause panel once, on Skills if Skills has something to spend, else Hero, with the heading "Level N. Points to spend." One opening per batch of levels: the pending mark is cleared when it opens, when the points are already spent, when the setting is off, and on going to camp. The level banner is cleared when the panel opens.
- New setting "Open Skills after a fight when you have points" (`S.ptsOpen`, on by default), in the settings list after Auto-flask.

**Checked by running (fix14 f2).**
- Strip geometry at 390x844 and 375x667 for the longest banner texts in the code: "Return to camp?" with its long line, "Cursed chest", "Level 40 / The cap…", "The Rift Guardian". Each is ≤ 52 px tall, top ≥ 70 px, bottom well above the middle, left of the button column, words complete.
- The level-up strip. The boss-fight strip under the bar.
- No opening during a fight (4 s beside an awake monster). It opens 1.5 s after the fight ends, paused, on Skills with the heading. Once only. Hero when only attribute points. It waits for a read card. Setting off: none. A boss fighting: none. Tutorial: none.

**Screenshots.** `shots/fix14-2-banner-{390,375}.png`, `-levelup-*`, `-boss-*`, `-after-fight.png`, `-setting.png`.

**Rough.**
- A boss's "is enraged" strip sits under the boss bar.
- In the plain top position the strip covers the omen chip (the one-line floor rule at y 102–124) for its 2.6 s. I did not move the chip.
- I read "no boss alive" as "no boss fighting" (`aggro`). A boss asleep in its lair on the other side of the floor does not stop the panel; otherwise a hero who levels on floor 5 before the boss would never get it until the boss died.

## 3. The bell floor asks first

**Change.**
- `OM.bell.setup` marks the floor `o.ask = 1` (floor 4 and every floor where the bell omen comes round again).
- `bellAsk()` runs in `update()` right after the zone-card hold. While the question is pending the world does not move at all. It opens the card once no zone card is up or on its way (`G.zcPend`, set while `zoneCard` loads), no modal is open (the first visit's rule card comes first) and the panel is shut.
- The card uses the plan's words unchanged: "The Waking Bell", "Everything on this floor sleeps. The bell rope hangs within reach.", "Ring the bell" / "Wake them all. They come to you." and "Leave it" / "Go quietly. It can still be rung."
- Ringing pays today, so button 1's small text continues: "Loot is richer while it tolls, and when the last of them falls there is a chest and the spark of this floor." The spark clause shows only while that spark is still to be had.
- Ring calls `bellRing(o)`, the same function the rope now calls when the hero stands by it (it was inlined before; behaviour unchanged): all wake and hunt, +100% magic find, the banner, the chip, the bell sound, the bell marked used.
- Leave (or closing the card any other way) leaves the floor as today. The bell rings by hand.
- The harness (`test/run.py` BOT and `test/story.py` H) answers "Leave it" at once, as it does for the read cards, so the bots and the older tests play the floor as in 3.13; fix14 restores the real card.

**Reload.** Floors are not saved in this game: a reload goes to the title, Continue goes to camp, and the next descent builds the floor again. So "survives a reload" here means nothing is stuck after the reload and the next visit asks again. Both are tested. The card cannot be restored mid-floor because the floor itself is not.

**Checked by running (fix14 f3).**
- The card shows on arrival, paused. No monster moves in 2 s, and auto-strike does not hit or wake a sleeper placed beside the hero.
- The words are checked. Ring does what the rope does. Leave wakes nothing and the bell still rings by hand.
- Pixel mode shows the card. On a first visit the rule card comes first, then the choice.
- A fixed-seed floor (tiles, monsters, props, dressing and the next random number) is identical with and without the card. This check was flaky at first, and the cause was the test, not the game: the page's live frame loop ran the world between two `evaluate` calls. It now arrives, answers the card and reads the floor in one `evaluate`, and passed five runs in a row plus the suite.
- The reload case.

**Screenshots.** `shots/fix14-3-card.png`, `-rung.png`, `-card-pixel.png`.

## 4. Floor bosses for an over-levelled hero

**Measured first.** The sim (`test/sim14/ttk.js`, `test/sim14/ttk.py`, not part of the suite; it needs bot snapshots and minutes per table):
- It drives the real game headless at 30 updates a second.
- The hero only moves into reach and lets auto-strike work: no skills, no Strike button, no dodging.
- A refill to full when life falls under 60% stands in for a flask. "taken" is the damage taken over the fight, in multiples of maximum life.
- Three seeds per cell. Medians are shown; `*` marks a cell where a seed hit the 240 s limit.
- The time does not count the boss's entrance.

**Usual level** (arriving on the boss floor, from full bot runs of 3.13.2 that kill everything; two runs per class, `test/sim14/lvl.txt` and `test/sim14/snapC-*.txt`):

| floor | 5 | 10 | 15 | 20 | 25 |
|---|---|---|---|---|---|
| bot arrivals | 6–7 | 12–13 | 17–18 | 22–24 | 27–29 |
| usual used | 7 | 12 | 18 | 23 | 28 |

Deeper bosses (Abyssal tiers) use `floor(f * 1.1 + 1.5)` capped at 40.

**Gear.** I measured two kinds, because it turned out gear decides the time far more than level:
- **bot gear**: the bot's own hero, saved on arrival at each boss floor (whatever it picked up and auto-equipped).
- **kit**: every slot Rare at the floor's item level, weapon +3, attribute points auto-spent (a player who keeps their gear up). The kit's items are rolled afresh each time, so its cells are noisy.

Levels +2/+4/+6 add the levels and auto-spend the points on the same gear.

**Before (3.13.2), seconds / damage taken in max-life multiples, at usual / +2 / +4 / +6:**

bot gear:

| class | f5 | f10 | f15 | f20 | f25 |
|---|---|---|---|---|---|
| warrior | 78/74/70/68 s (6.0–4.1x) | 46/45/44/41 (4.0–2.7x) | 81/86/95/87 (6x) | 54/54/51/52 (4.9–4.1x) | 128/115/131/100 (12–8x) |
| rogue | 62/66/60/55 (5.5–3.5x) | 44/40/37/36 (4.3–2.6x) | 54/61/52/36 (4–2x) | 44/43/41/34 (12–8x) | 69/67/65/55 (12–7.5x) |
| sorcerer | 240*/116/99*/89 | 62*/130*/240*/95* | 80/80/74/74 (7.8–5.8x) | 142/137/129/132 (19–15x) | 240* all |
| conjurer | 74/74/76/76 (6.9–4.4x) | 71/71/71/69 (11–7.6x) | 240* all | 196/193/190/190 (24–21x) | 240* all |

kit:

| class | f5 | f10 | f15 | f20 | f25 |
|---|---|---|---|---|---|
| warrior | 20/20/17/18 (1.1–0.7x) | 47/51/38/43 | 93/90/124/98 | 63/60/61/66 | 152/141/181/117 |
| rogue | 15/18/14/15 (1.2–0.9x) | 34/34/24/28 | 84/73/77/73 | 35/38/34/44 | 112/83/94/70 |
| sorcerer | 50*/42*/240*/48 | 61/54*/56/240* | 74/72/78/75 | 99/86/94/78 | 240*/240*/186*/193* |
| conjurer | 89*/67*/54*/60 | 83/240*/79*/76* | 91/87/95/99 | 137/143/118/94 | 240* all |

**What the table says.**
- Levels hardly matter. Six levels over the usual shorten a fight by 0–20%. Gear decides it: the same floor 5 boss takes a rogue 15 s in a good kit and 62 s in the bot's gear.
- Only floor 5 with a good kit is under 25 s (warrior and rogue, 14–20 s). Every other cell is 35 s to over 4 minutes.
- Nothing at +6 is under 15 s except the kit rogue on floor 5 (14–15 s).
- Auto-strike alone often cannot finish a sorcerer's or Gravecaller's fight at all in 4 minutes (summoner bosses, kiting, a staff's slow shot). Their real fights depend on skills.
- Damage taken is above 1x maximum life in nearly every cell, so a hero who never dodges already needs a flask. The exception is floor 5 with the good kit (0.7–1.2x).
- So Joelle's "trivial in seconds" at level 9 comes from her gear (and class), not from her two extra levels. A level-based multiplier can only partly answer it.

**Change** (`03-world.js`, `spawnBoss`):
- Life and damage are multiplied, once at spawn, by `bossScale(f)`: per level over the usual for that floor, +12.5% life and +5% damage, capped at x3 and x1.6. No random calls.
- Stored on the boss as `hpMul` / `dmgMul`. A level gained mid-fight changes nothing.
- Floor bosses only (also the floor 25 Lantern and the Abyssal tiers). Rift guardians, ordinary monsters, Dread and the daily trial are untouched.
- **I did not use the plan's suggested steepness.** First I built it as x3 life / x1.6 damage at +6 (+1/3 life and +10% a level). With bot gear that made over-levelled fights two to three times longer: a warrior on floor 5 at +6 went from 68 s to 206 s, and a rogue on floor 10 at +6 from 36 s to 105 s. Those fights were already 40–80 s. The plan's suggested caps are kept as the caps. The four numbers are constants at the top (`BOSS_HP_STEP`, `BOSS_DMG_STEP`, `BOSS_HP_CAP`, `BOSS_DMG_CAP`) for the lead to tune.
- **I did not raise the base.** At the usual level only the good-kit warrior and rogue on floor 5 are under 25 s. The bot-gear heroes there take 60–80 s, so raising floor 5 would hurt them more than it fixes the others. This is a judgement; the table is here for the lead.

**After (final build: +12.5% life / +5% damage a level over), same sims, same cells:**

bot gear:

| class | f5 | f10 | f15 | f20 | f25 |
|---|---|---|---|---|---|
| warrior | 80/94/112/122 s (7.1–8.8x) | 44/57/65/74 (4.0–7.0x) | 94/99/136/116 | 54/65/77/89 (4.8–9.0x) | 125/159/169/190 |
| rogue | 67/80/81/93 (6.4–7.9x) | 45/51/57/66 | 70/69/80/77 | 44/50/65/62 | 64/73/91/96 |
| sorcerer | 186*/190*/240*/149 | 63*/73/127/168* | 80/96/113/131 | 140/169/197/229 | 240* all |
| conjurer | 77/97/110/129 | 71/91/104/124 | 240* all | 190/239*/240*/240* | 240* all |

kit:

| class | f5 | f10 | f15 | f20 | f25 |
|---|---|---|---|---|---|
| warrior | 24/28/31/34 (1.6–2.1x) | 44/54/63/65 | 131/116/131/170 | 66/78/94/104 | 135/148/153/240* |
| rogue | 17/17/21/25 (1.6–1.8x) | 32/44/39/51 | 102/86/94/126 | 47/69/76/84 | 117/144/134/176 |
| sorcerer | 111*/42*/240*/52* | 94*/85/240*/240* | 90/83/112/130 | 106/111/112/140 | 240* all |
| conjurer | 36/50*/73/240* | 123/98*/240*/240* | 94/144/124/161 | 132/182/184/186 | 240* all |

(The usual-level column moves between "before" and "after" only by sim noise: the multiplier is 1 there. Kit cells differ more because the kit is re-rolled.)

For comparison, the plan-steepness version (x3 / x1.6 at +6) gave, with bot gear, warrior f5 80/133/172/206 s, rogue f5 67/103/132/167, warrior f10 46/75/101/125, rogue f10 44/64/90/105; with the kit, warrior f5 19/31/54/54 and rogue f5 19/26/39/50 (`test/sim14/bot-after.txt`, `test/sim14/kit-after.txt`).

**Against the plan's targets.**
- "Never under 15 s up to +6": met everywhere (it nearly was already).
- "The boss's hits matter": taken is ≥ 1.6x maximum life in every cell after, so a hero who never dodges needs a flask.
- "25 to 45 s at the usual level": met for the warrior and rogue in a good kit on floors 5–10, and for the bot-gear rogue on floors 10 and 20. Most other cells are longer, a few much longer (sorcerer and Gravecaller with auto-strike only). Gear makes the spread; a level multiplier cannot pull it into one band.
- "A boss already alive in a save keeps its numbers": floors are not saved, so a boss is never in a save. One alive on the floor keeps its numbers through level-ups (tested).

**Tests (fix14 f4).**
- The usual-level table.
- x1 at or below the usual level; the steps at +2/+4/+6/+9; the caps at level 40.
- The floor 5 boss at level 9 has x1.25 life and x1.1 damage. Levels after the spawn change nothing. At the usual level it is exactly 3.13.2's life.
- The random stream after arriving is the same at level 9 and level 7; the numbers also match the 3.13.2 page.

## 5. Skill tweaks (runes) seen before they were announced

**Cause.**
- When a boss falls, the stair opens and `P.maxFloor` becomes f + 1 at once (`03-world.js`), while the hero is still on floor f.
- `opened()` read `P.maxFloor`, so on floor 5 after the boss everything of floor 6 was open: rune choices in Skills, and runes working.
- The card only queues in `unlockCheck`, which runs on arriving on a floor, on a level-up and at camp. So it came at the next one of those: on floor 6 on arrival, on floor 5 if she levelled after the boss, or at camp if she went up.
- That is what Joelle saw. Separately, the card went away by itself after 11 s.

**Change.**
- `P.story.door` is set when a boss opens a floor the hero has not stood on, and cleared on arriving there (`startFloor`).
- `reachedFloor()` is `P.maxFloor`, less 1 while the door is open. `opened()`, the card queue in `unlockCheck` and the Codex slots (`cxOpen`) use it. The floor picker still offers the new floor.
- Ember-touched rolls (`lootGate('ember')`) now also wait for their floor. Before, they went only by item level, so a camp piece of item level 16 could burn before the card. This changes no floor drop; a floor drop on floor 16 means the hero is there.
- The unlock card holds until tapped (no 11 s timer). It has a button to the tab where the new thing lives: "Open Skills", "Open Bag", "Open Gems" or "Open Hero", when that tab exists where the hero is. In the dungeon the camp-only tabs (Forge, Trade, Codex, Rifts) have no button; at camp the "Now open" note sits on the Camp tab as before. The button's words are mine ("Open " + the tab's name); the plan gave none.
- An old save has no door mark, so nothing that was open closes.
- A note for the lead: my first name for the helper, `deepFloor`, clashed with a function of the same name in `03h-meant.js`. That briefly made every `opened()` false in a build I measured with. The tests caught it, it is renamed, and the boss tables above are all from builds without it.

**UNLOCKS audit, row by row.** "Early" means shown or working before arriving on its floor. "Late" means announced after it opens. "Passed" means announced on a floor already passed.

| row | floor | before 3.14 | now |
|---|---|---|---|
| skill2 | 2 | fine (no boss before) | card holds; button Skills |
| card | 2 | fine | card holds; button Bag |
| points | 3 | fine | card holds; button Skills |
| asMagic | 5 | fine | card holds; button Bag |
| **runes** | 6 | **early** after the floor-5 boss (choices shown and working on floor 5); **late or at camp** (card on 6, or on a level-up on 5, or at camp) | opens and is announced on arrival on 6; button Skills |
| forge, trade | 8 | fine | card holds; button only at camp |
| codex, schools | 10 | fine (the boss floor itself) | card holds; schools button Skills |
| **sock** (gems) | 11 | **early** after the floor-10 boss: Gems tab, gem drops, sockets on drops, the Forge's sockets; card at camp or on 10 | opens on arrival on 11; button Gems |
| shop | 12 | fine | card holds |
| talents | 13 | fine | card holds; button Skills |
| sets, cx2 | 15 | fine | card holds |
| **ember** | 16 | **early** after the floor-15 boss (card at camp or on 15), and camp pieces of item level 16+ could be Ember-touched before any card | opens on arrival on 16 |
| gamble | 17 | fine | card holds |
| rifts | 18 | fine | card holds |
| boons | 19 | fine. The first boon is offered before floor 20: floor 19's boon pick happens before the floor opens it. Unchanged. | card holds |
| daily | 20 | fine | card holds |
| cx3 | 25 | fine (the Lantern holds the stair until the ending is chosen) | card holds |
| paragon | level 40 | fine (announced at the level-up that opens it) | card holds; button Hero |

Every row had the 11 s timeout, now gone. No row was announced too late in any other way.

**Checked by running (fix14 f5).**
- The floor-5 boss falls: maxFloor 6, door 6, runes shut. No rune buttons in Skills and the hint still says floor 6. A chosen rune does not work and the rune action is refused. A level-up there does not announce runes. Camp: no note, no choices.
- Arriving on 6: runes open, the card at once, still up 40 s later. "Open Skills" opens Skills with the choices.
- Floor 10 boss: no gems, no Gems tab before 11. Arriving on 11: the card with "Open Gems".
- Ember waits for 16. Codex slots go by the floor reached. An old save keeps everything open.

**Screenshots.** `shots/fix14-5-runes-card.png`, `shots/fix14-5-runes-skills.png`.

## Part 1 tests

- `test/fix14.py` (new, 86 checks, all pass alone and in the suite; about 60 s). Added to `test/all.sh` with `break14`.
- Harness changes (not checks):
  - `test/run.py` BOT and `test/story.py` H answer the bell card "Leave it" at once.
  - They also turn off the after-fight panel (`lvlAfterFight` replaced as `readAuto` already is), so the bots and older tests play as in 3.13.
  - `fix14.py` restores both.
- Existing checks changed:
  - `test/loot36.py` "unlock: a card goes by itself after a while" became "unlock: a card holds until tapped (13 s later still up)" plus "unlock: Got it closes the last card". Why: the plan's item 5, the card holds until tapped.
  - `test/loot36.py` "ember: none before floor 16, about 6%…": the setup now gives the hero `maxFloor` 24 (door clear) before rolling items as dropped on floors 15–24. Why: Ember now also waits for floor 16 to be reached, and a hero dropping floor-24 items has reached it. The check itself is unchanged.
  - `test/sight.py` "a banner asked for during the entrance waits, then shows on the plaque" became "… then shows (as the 3.14 strip, not the plaque)", checking the class is not `plq` and the height is ≤ 52. Why: banners no longer use the plaque.
- Nothing pinned boss life in the existing tests, so none needed a change for item 4 (see the suite results below).

# Part 2. Decorations you can break

Everything is in a new file `src/03j-break.js`. It hooks into `03-world.js` (`dressFloor`, `moveEnt`, `breakProps`, `meleeArc`, the auto-strike target search, player projectiles), into `04b-flair.js` (rubble drawing, no glow from rubble) and into `05-ui.js` (a `crack` sound case).

**The switch.** `const BREAK_ON = true` at the top of `03j-break.js`. Set it to `false` and no piece is marked solid: no blocking, breaking, rubble or loot, and the floor is exactly 3.13's. `window.__noBreak = true` turns it off at runtime (tests), and so does pixel mode (`breakOn()` is `BREAK_ON && !__noBreak && !S.pixel`). Part 1 does not depend on any of it.

**Which pieces.**
- The standing pieces `dressFloor` puts in rooms, the ones in `m.dressS` between the scene's pieces and the Company's:
  - along the walls
  - a room's centre piece
  - a lair's four tall pieces
- Not:
  - ground decals (`dressG`)
  - old remains (`d_bones` with a body)
  - a scene's pieces (3.10)
  - Company pieces
  - story props (they are `G.props`, not dressing)

**Never trap anyone** (`breakSetup`, after placement, no random draws):
- A piece stays walk-through and unbreakable, as in 3.13, if it is in a corridor or within two tiles of a doorway. That covers both "sits in a doorway or a one-tile corridor" and the plan's fallback "keep pieces out of the two tiles around doors".
- It also stays walk-through if making its tile solid would cut the start off from anything that was reachable without it: the stairs, the boss's spot, any room, any doorway, any prop (chests, shrines, echoes, omen props, barrels…), or any point `dressFloor` kept clear (her light, the Company, the vault crack).
- This is a greedy flood fill on tiles, one piece at a time, in placement order. A tile is stricter than the hero's width, because a piece's circle (0.3) is smaller than a tile.

**Blocking.**
- A standing piece is a circle of 0.3 tiles, smaller than the picture.
- After every `moveEnt` step (hero, monsters, allies), anything inside it is put back on its edge, with the step's sideways part kept.
- Pushed straight on, it turns along the edge to the open side, and keeps that side while it is touching that piece. Without that, a monster stepping toward a flow-field tile through a piece dithered between sides; one spider on floor 8 sat stuck for 20 s before I added it.
- Monsters have no path-finding, only the tile flow field, which ignores pieces. This edge slide is the "soft push-around".
- Shots, spells and sight pass through: `los` is unchanged, and a player shot hits a piece only if it was fired at that piece.

**Breaking.**
- An ordinary blow takes one of the piece's two points: a melee basic hit through `meleeArc`, or a shot aimed at it. Any blast (`aoe`, explosions, skill sweeps; everything else that called `breakProps`) breaks it at once.
- Auto-strike aims at a standing piece exactly as at a plain barrel: only when nothing is there to fight, within weapon reach, and for shooters only when close (3.2 tiles) or with Strike held. Note: barrels are struck that way even with Auto-strike off, and so are the pieces.
- A break plays `crack` (a new short noise; tested silent, headless only), throws chips in the piece's colours (a small colour table; others get stone grey) and leaves rubble.

**Rubble.**
- Drawn with the painted `d_rubble` piece (the dressing atlas has one) at 0.62 scale. If it is missing, a code-drawn heap in the piece's colours.
- Never blocks. The hero and monsters whose centre is within 0.42 of it move at 70%, applied in `moveEnt`. Flyers and floaters (`GAIT` fly / float: bats, imps, ghosts, wisps, lanterns) ignore it.

**Loot.**
- 5% of breaks drop something, from the floor's own stream (`m.brkR`, mulberry32 seeded from the floor like the dressing's, with its own salt).
- One loot break in ten goes through the floor's ordinary table (`lootDrop`, falling back to `lootJunk`, as a barrel). Three in ten are scrap (from floor 3). The rest is gold for the floor.
- No toast; it lies on the ground. The world's `Math.random` is swapped for the floor's stream for the whole break, chips included, so a break never moves the world's stream.

**Saving.** Floors are not saved in this game: no prop is, barrels included. A reload goes to camp and the floor is built again with its pieces standing. So "broken stays broken on a reload" cannot happen without saving floors, which is a much larger change; I did not do it. The test checks the floor builds again cleanly.

**Fixed seeds.**
- Dressing positions are untouched. On 40 seeded floors (1–24) this build's dressing is identical to the 3.13.2 page's (one-off check against `/tmp/w/v3132`).
- The setup draws nothing from the world stream (tested).

## Numbers

**Pieces per floor** (`break14` b2, 300 seeds, floors 1–24 spread over the five zones; standing = solid and breakable, kept = walk-through as in 3.13):

| zone | standing per floor | kept walk-through per floor | floors |
|---|---|---|---|
| 1 Crypt | 25.0 | 12.4 | 62 |
| 2 Caverns | 31.8 | 15.3 | 63 |
| 3 Frozen | 35.5 | 16.5 | 63 |
| 4 Hell | 37.9 | 19.4 | 62 |
| 5 Abyss | 42.8 | 20.3 | 50 |

Almost all the kept ones are kept for the two-tile doorway margin. In an earlier count of five floors, none was kept because it would cut a path; with the margin, the flood fill rarely has anything left to refuse.

**No trapped start.** 300 seeds: at hero width (an independent 4-per-tile grid check with the real circle sizes), nothing reachable without the pieces is cut off with them. That covers the stairs, the boss, every prop and every room. No standing piece is in a corridor or on the start (60 seeds, 2,055 pieces).

**Monsters arrive.** 300 seeds:
- Up to six melee walkers per floor that are 3–14 flow-field tiles from the hero, woken at once, the hero standing still. 678 monsters.
- Without pieces, 574 reach melee range within 20 s, mean 5.08 s, worst 14.73 s. With pieces, the same 574, mean 5.07 s, worst 14.73 s.
- The same 104 fail in both: out of the flow field's reach or held by their own AI. The test checks the same monsters fail.
- Pieces turned a monster aside 114 times over the 300 floors: walkers mostly use the room's middle and the corridors, and most pieces stand along the walls.

**Loot rate** over 20,000 breaks on one floor's stream: 5.03% dropped something. Of the 1,006 drops: 611 gold, 396 scrap, 42 items. One in ten loot breaks rolls the item table, but the floor's loot filter and budget turn most of those into scrap, as for a barrel.

**How steering feels** (frame captures `shots/break14-walk-00…11.png`, floor 8, hero driven diagonally across a dressed room past the well):
- He meets the well's circle, slides along it without stopping and comes out the other side. The picture is larger than the circle, so his body overlaps the picture's edge for a few frames rather than stopping at it. That reads as "brushing past", not as a wall.
- The rough part is the plan's own rule: auto-strike swings at every standing piece in reach whenever nothing else is around. Walking through a dressed room, the hero swings at the mushroom clump and the well as he passes (frames 5–8) and wrecks the room's dressing within a few seconds.
- I followed "only as it strikes plain barrels now" to the letter. If that is too much, the lead may want pieces struck only with Strike held. That is one condition in `pieceAim`.

**Screenshots.**
- `shots/break14-before.png`, `shots/break14-mid.png` (the second blow: chips, a swing) and `shots/break14-after.png` (rubble), on floor 8.
- `shots/break14-walk-*.png`, the frame captures.

## Part 2 tests

`test/break14.py`, 26 checks, about 20 s:
- blocking and sliding, for the hero and a skeleton
- sight and shots pass
- `__noBreak` and pixel mode walk through, and blasts do not break
- 300 seeds: no trapped start
- no piece in a corridor or on the start
- fixed seed: the same dressing with breaking on and off, and the same world stream
- 300 seeds: monsters arrive
- two blows, auto-strike breaks one, auto-strike prefers a monster, a blast breaks one, aimed shots
- rubble: hero and walker at 70%, a bat at full speed, walk-over
- loot rate over 20,000 breaks, the loot mix, the world stream untouched
- the floor built again after a "reload"

`BRK_SEEDS=60` runs a short version. `python3 test/break14.py walk` makes only the frame captures.

# Whole suite

One build (`3.13.2-9ed03b43`, 3,967,152 bytes artifact, 3,968,036 web), never rebuilt while the suite ran. Run with `nohup bash test/all.sh > /tmp/suite.txt 2>&1 &`, about 25 minutes here. All 48 names ran (the 46 before plus `fix14` and `break14`).

| result | tests |
|---|---|
| clean (False=0, no errors) | run, p1, p2, p3, tut, fuzz, inv, autoeq, story, flair5, flair, doll, balance, looks, v28, frame, pilot, anim, anim2, hero, elite, anim3, joelle2, ally, joelle, powers36, loot36, reward, voices, presence, sight, company, meant, camp13, walk13, unread13, spawn13, **break14**, **fix14** |
| benign False prints (listed as known) | p4 "attack hold", story2 two state lines, log "off stops", boons state line, cam "body.art after toggle", offhand "kept before care" |
| known flake in the suite, passes alone | codex "reaper resets cleave" (random spot check); place "zone card 3" (the scene file arriving after 380 ms under load; passed alone twice) |
| load errors in the suite, pass alone | ui: `wait_for_function` timeout after the reload (local storage lost under load). p4: once a `TypeError: Cannot read properties of null (reading 'dead')` inside the bot during the daily run, and once the same reload timeout as ui. p4 passed alone three times with only "attack hold". |

The balance bot under the final build: warrior floor 16.0 / level 19.0, rogue 18.0 / 21.0, sorcerer 18.3 / 21.3, conjurer 18.7 / 22.3, deaths 0–1.3 per run, no errors. This is in line with the 3.13 log (15.7/18.7, 18.3/21.7, 18.7/22.7, 12.7/15.0). The bot keeps going down with bosses at x1 for its own level, and breaking pieces does not slow it.

The first full run (before the test fixes listed below) also had:
- break14's skeleton check. The test's own hero cut the skeleton down on the way under load; fixed by Auto-strike off and an unkillable skeleton.
- fix14's bell fixed-seed check (the frame-loop race above).
- walk13 "B2 each of eight directions". The hero swung at a breakable piece mid-walk, so the walk rows under test were broken; walk13 now runs with `__noBreak`.
- camp13 "after stopping, its nodes are let go" (headless sound timing under load; passed alone, and clean in the second run).

## Every existing test changed, and why

1. `test/run.py` (the BOT harness):
   - It answers the bell card with "Leave it" at once (`bellAsk` replaced; `window.__bellAsk` keeps the real one).
   - It turns off the after-fight panel (`lvlAfterFight` replaced; `window.__lvlAfter`).
   - Why: the bots and the older tests play as in 3.13. This is the same as the existing `readAuto` override. No check changed.
2. `test/story.py` (the H harness): the same two overrides, for tests that load H without BOT.
3. `test/loot36.py` "unlock: a card goes by itself after a while" became:
   - "unlock: a card holds until tapped (13 s later still up)"
   - "unlock: Got it closes the last card"
   - Why: item 5, the card holds until tapped.
4. `test/loot36.py` "ember: none before floor 16, about 6%…": only the setup changed (`P.maxFloor` 24, door clear). Why: Ember now waits for floor 16 to be reached. The check is the same.
5. `test/sight.py` "…then shows on the plaque" became "…then shows (as the 3.14 strip, not the plaque)", which checks no `plq` class and height ≤ 52. Why: item 2, banners are the strip now.
6. `test/walk13.py`: `window.__noBreak = true` in its init script. Why: the hero swings at a breakable piece in reach (as at a barrel), which interrupts the walk rows it measures. No check changed.
7. `test/all.sh`: `fix14 break14` added to the list.

No check was deleted. No existing test pinned boss life.

# Screenshots

- Part 1:
  - `shots/fix14-1-{dungeon,fourpose,pixel,camp,death}-{sword,dagger}.png`
  - `shots/fix14-1-doll-{hero,bag}-{sword,dagger}.png`
  - `shots/fix14-2-banner-{390,375}.png`, `-levelup-{390,375}.png`, `-boss-{390,375}.png`, `-after-fight.png`, `-setting.png`
  - `shots/fix14-3-card.png`, `-rung.png`, `-card-pixel.png`
  - `shots/fix14-5-runes-card.png`, `-runes-skills.png`
- Part 2: `shots/break14-before.png`, `-mid.png`, `-after.png`, `-walk-00` to `-walk-11.png`.

# Rough, unverified, or done differently from the plan

- **Bosses (item 4)**:
  - The plan's suggested steepness (x3 / x1.6 at +6) is not used. It is +12.5% life and +5% damage a level, with the plan's caps; the table and reasons are under item 4.
  - The base is not raised.
  - The 25–45 s band is met only for a good-kit warrior or rogue and a few bot cells. The measurements say gear, not level, decides it, so a level multiplier cannot fix "trivial" for a well-geared hero. If the lead wants that, it needs a measure of the hero's damage (for example the sheet's DPS against an expected DPS for the floor) rather than the level. I did not build that, as it is outside the plan's rule.
  - The sims are auto-strike only. Real fights with skills are much shorter for every class, so the plan's targets are measured on a hero who uses no skills, as it asked.
- **Banners**: the strip covers the omen chip for its 2.6 s, and I read "no boss alive" as "no boss fighting" (item 2).
- **Unlock card button**: "Open Skills" and the like are my words; the plan gave none.
- **Reload cases** (bell card mid-reload; broken pieces after a reload): floors are never saved in this game, so neither can persist. Both are tested for what is true (nothing stuck; the floor builds again with its pieces standing). Making floors survive a reload is a larger change I did not make.
- **Part 2's auto-strike rule** wrecks a room's dressing as the hero walks through, and a barrel's rule swings even with Auto-strike off (see "How steering feels"). That is the plan's rule followed literally; it may want "Strike held only" for pieces.
- **Part 2 kept pieces**: about 40–45% of standing pieces stay walk-through, mostly from the two-tile doorway margin. Small rooms with several doors have few solid pieces.
- **Part 2 chip colours** are a small table by piece kind, chosen by me without looking at each painting closely. The rubble uses the painted `d_rubble` at 0.62 scale, so most rubble looks the same whatever broke.
- **Part 2 flyers**: flyers and floaters ignore rubble but are still blocked by standing pieces, as the plan says. A bat walking round a crate may look odd.
- **Not checked in a real browser on a phone.** All checks are headless Chromium at 390x844 and 375x667.
- **The pixel-mode weapon ratio** makes spears and staves larger and daggers very small in pixel mode (item 1).
- **Sequencing**: I wrote Part 2's code before this Part 1 half of the log was finished. While the boss sims ran, I began the module behind `BREAK_ON`. Part 1's tests passed first, and Part 1 does not depend on Part 2: with `BREAK_ON = false`, Part 2 does nothing.
- **Sims and helpers**: copies of the sim scripts and their result tables are in `test/sim14/`. `*-after2.txt` is the final build and `*-after.txt` the plan-steepness one. The scripts still point at `/tmp/w` for the bot snapshots (`snapC-*.json`, about 1 MB each, not copied) and the 3.13.2 page copy. To rerun: `python3 test/sim14/snap.py <class> <seed> 4800` makes snapshots, then `FL=5,10,15,20,25 SN=snapC python3 test/sim14/ttk.py <page url>`. They are not part of the suite.
