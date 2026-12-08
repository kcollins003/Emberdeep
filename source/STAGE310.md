# Emberdeep 3.10 "Presence": build brief

Second release of the lore overhaul. Plan doc: https://claude.ai/artifact/WVctjJRopdGJbnygoewfi9 (scope below was settled with Kevin and ChatGPT after that doc; where they differ, this brief wins: no bestiary in 3.10, the scene recipes move up from 3.11). Ships as **3.10.0**. One new art sheet (128). No canon text changes: every string in `src/01b-lore.js` and every line in `src/01c-voices.js` stays word for word.

Four workers use this file: a **writer** (fills `src/01d-presence.js`, nothing else), a **painter** (sheet 128, section 7), a **coder** (everything else; reads `01d-presence.js`, never edits its text) and a **checker** (reads the lines against section 2 and the limits). Each appends to its log at the bottom after every step.

Acceptance test for the whole release: **a hero who walks floors 1 to 5 sees one room where something is plainly wrong, stands on a glowing mark and gets one line about it; meets the Bone King, who says one short line under his name and one more in the fight; and finds one line of history on a legendary's card. None of it opens a card, pauses the game or blocks a path.**

---

## 1. What 3.10 delivers

A. **Boss voices.** Orrin, the Archivist and the last Smith-King each speak: one short line under the boss banner, picked by what has happened between you, and up to two short toasts with their face in the fight. Their banner name changes once the hero has read what reveals it. The Broodmother never speaks. Ysolde keeps her three lines and gains a few for a hero who comes back.
B. **Ysolde ahead.** On some floors from 16 to 24 a lantern glow waits far ahead and withdraws as you come near. Where it stood: lamp oil, and three times in a hero's life a fresh note in her hand.
C. **Scenes.** Eight "what happened here" room recipes, two variants each. One room on some floors holds one thing visibly wrong and one or two glowing traces. Stand on a trace: one line. Seen traces are saved for the Ledger (3.12).
D. **Provenance.** One line of history on the item card for each of the 57 legendary powers and 6 sets.
E. Tests, old saves, pixel mode, play-log events.

Not in 3.10: Invoke (saying Orrin's name), the Company's nine fates, the Pell reveal, the Ledger, the bestiary. A hook for Invoke is left (section 8.A.9).

## 2. Canon sheet (binding for every new line)

Carried over from STAGE39 section 2 without change, then extended. Where a fact is marked NEW it is decided here and binds later releases.

Time: the Lantern Company went down **sixty years ago**. Orrin and the first Keepers are **centuries** older. The Smith-Kings are older still (an age). The Vaultwrights came after the Smith-Kings; their last, the Archivist, did not die and has kept the record ever since (NEW: this is how he saw both the Keepers' army freeze, centuries ago, and the Company pass, sixty years ago).

- **The world**: hearths are going out, winters run long. The camp sits at the mouth of the Emberdeep by the Last Fire. The tale says the First Flame fell down the pit and whoever carries it up relights the world.
- **Orrin**: first to go down, came back without the Flame, hands burned to the bone, locked the stair, founded the Keepers. He is the Bone King (floor 5). Nobody at camp knows the Bone King is Orrin.
- **Keepers**: buried standing, facing down the stair; a candle for each of their dead; hung a bell to wake the dead if the stair was threatened; "turn back" is their one request.
- **Lantern Company**: nine people, nine lanterns, Captain **Ysolde Varn**, clerk **Pell**. Broke the Keepers' seal at dawn. Roll: Ysolde, Pell, **Tam** (shield-bearer), **Wren** (youngest, 17, best shot), **Odo** (cook and chirurgeon), **Corwin**, **Sefa**, **Brant**, **Idony**. Tam and Odo lost in the soft tunnels (floor 9), Wren would not leave them: six go on with five lanterns. Corwin falls on 11, Sefa on 12 (the frost): four reach 13. On 13 Pell deserts against orders with the Captain's gloves on his hands; Brant climbs with him and dies on floor 11; Pell leaves him. Idony stays with Ysolde and dies on 15. Ysolde goes on alone and has fed the Flame for sixty years. **Corwin, Sefa, Brant, Idony and every fate after floor 9 are still not to be named or stated in 3.10** (3.11 does that). Numbers already in the echoes may be used: six after floor 9, four on 13, one from 16.
- **Below the Crypt** (the cold is the Flame taking its fire back, the Smith-Kings chained and sold fire, the Flame is a lid over the Hollow): nobody at camp knows any of this.
- **The Hollow**: under the Flame; "not a beast and not a god, only an absence"; patient; keeps the emptied dead standing. It speaks to the player only at death. It has no king, no court, no servants (NEW, for the Crown's provenance: the name "Hollow King" is a seller's invention).
- **Dagna, Merrow, Lucky**: as STAGE39. Lucky is Pell; 3.10 must not reveal or state it.

### What each boss knows and how each speaks (NEW)

Five bosses, five different jobs. No boss explains game rules. No boss says "Hollow" or "lid". No exclamation marks. Each line stands alone.

- **Orrin, the Bone King (floor 5): a good man held by duty.** He went to the bottom and saw what is under the Flame. He will not say what. He does not hate the hero; he is sorry for them. He speaks of the stair, the lock, his oath, his hands, turning back, how many have passed him. He rises every time the stair is threatened, so a hero who killed him meets him again; he says so plainly ("a Keeper's watch does not end"). He remembers that nine with lanterns passed him once; he says nothing of what became of them. Voice: few words, tired, kind, immovable. He never begs and never boasts. Before the reveal he must not give his name or say he was first; he may speak of his hands only as "my hands".
- **The Broodmother (floor 10): silent.** A beast. Nature doing well out of human ruin. No line, no toast, no title change, ever.
- **The Archivist, the Frost Lich (floor 15): a witness.** Last of the Vaultwrights. He kept the record and could stop nothing: he watched the Keepers' army freeze, he watched the Flame weaken, he watched four with lanterns come through and wrote it down. He fights because the hero is warm and warmth is being called home here; he would rather record than kill, and he records the kill. He speaks of the record, ink, ice that remembers, what he watched, what he wrote of the last one who came. He knows everything through Chapter III (the cold is the Flame drawing its fire back). His record has nothing below the forge and he knows it is missing. Voice: exact, dry, sad, a clerk at a deathbed. He never threatens. Before the reveal he must not call himself the Archivist or a Vaultwright.
- **The last Smith-King, the Pit Lord (floor 20): a perpetrator.** He wrote echo 20. Proud, unrepentant. He defends what his trade built: a hearth in every hall, lit by what his house took. He knows the yield is falling, that the foundation is unsound and that the men he sent to look came back empty; he calls it "the foundation" and treats it as a cost. He speaks of price, yield, ledgers, chains as honest work, the cold halls that begged him for fire. He despises thieves and people who warmed themselves at his fire and now call him a tyrant. Voice: a master of a great house talking down. No regret in any line. Before the reveal he must not call himself a king or name the Smith-Kings; "my forge", "my ledgers" are allowed and are the hint.
- **Ysolde, the Last Lantern (floor 25): a protector whose watch must end.** Her three canon lines stay. New lines are only for a hero who returns: after dying to her (she is not glad of it), after many deaths to her (she is worn, and a little afraid of how stubborn you are), after an ending (she knows what you chose and holds you to it). She never mocks. She does not explain the lid in a line; the finale card does that.

### Ysolde's state of mind by floor band (NEW; binds the three shards and nothing else)

The light ahead is Ysolde herself. For sixty years she has climbed into the Hellforge for the Smith-Kings' lamp oil; it is how the Flame has been fed. She has never gone above floor 16 since the day she came down: she has not been warm since the Vault and will not go back into the cold. (The Kindler ending's "for the first time in sixty years, starts up the stair" means the way out, to the world.) She has watched many come down after her. She leaves oil for the hero for one reason: every death on the stair leaves another emptied body standing in the dark, and she will not help the dark to one more. She still means to stop you at the Flame.

- **Floors 16 to 18, "measuring"**: she has seen you and is counting your steps. Practical, curt. She tells you what the oil is for and to go back up. She sounds like the Keepers she once mocked, and half knows it.
- **Floors 19 to 21, "remembering"**: you are still coming, as she did. She thinks of her Company (she may name Pell and "my clerk", Tam, Wren, Odo; no one else, no new fates). She admits the Keepers were right to ask and that she would not have listened either.
- **Floors 23 to 24, "bracing"**: close to the Flame. Tired, afraid of what she will do when you arrive, resolved to do it. She would rather fight you than find you standing empty. She asks nothing and promises nothing.
- **Never floor 22**: canon says your light is the only one there. **Never once she has been beaten** (`P.story.fin`): she is kneeling, or has been answered.

The shards are written now, to the hero, not sixty years ago. They must agree with echoes 16 to 24 and must not repeat them. They do not say what the Flame is for.

### Scene canon (NEW; binds the trace lines)

- The risen Keepers still keep the vigil's habits: the dead light the candles now. No living hand tends anything in the Crypt.
- One coffin among the standing dead is open from the inside and has been for centuries. It is Orrin's. No trace line names him.
- The Company laid out nine bedrolls at every camp, out of habit, even when fewer slept. Slept-in count by floor: 6 and 8 nine, 10 six, 11 five, 13 four. No trace line names who is missing.
- The goblins sort and carry their kills downward and eat none of it (echo 8). What the heap is for stays unsaid.
- The Vaultwrights measured the Flame's dying with paired fires. The frost always wins the measure.
- The Smith-Kings' works draw the fire off a small bright core into vessels. One chain in such a room has been opened link by link, by hand, not cut (Ysolde, echo 19). The Smith-Kings sealed a shaft over the "unsound foundation" from above; something bent the bars from below.
- In the Abyss the emptied dead stand at the edge of where a light used to be and wait. They do not attack and do not turn.

Voice rules for every line: plain words, short sentences, dark and warm, no modern slang, no jokes that break the world, no exclamation marks, no rules text, no stat numbers. Nothing from any real business. Each line must stand alone.

## 3. How the game does it today (3.9.0)

Line numbers move: search by name.

### Bosses
- `BOSSES` (01-data.js): `The Bone King`, `Broodmother`, `The Frost Lich`, `The Pit Lord`. `FINAL_BOSS` (01b-lore.js): `Ysolde, the Last Lantern`. `spawnBoss(f, x, y)` (03-world.js) makes `G.boss`; floors 30+ get `'Abyssal ' + name`; rift guardians get `'Guardian ' + name` (in `riftUpdate` near `banner('The Rift Guardian'…`).
- `e.name` is used for logic as well as display: `ART_OWN` and the anim `own` lookup (04b-flair.js, 04c-anim.js), `G.slain` in `hurtPlayer` (which feeds the camp lines' `slain:'lich'|'king'|'pit'`), projectile art. **It must not be renamed.**
- Display sites of a boss name: `flairIntro(dt)` / `flairIntroDraw()` (04b-flair.js: the entrance; world stands still for `dur: 2.3` s; draws `I.e.name` and `I.sub = BOSS_TITLE[b.name]`), the boss bar in `drawHud()` (04-render.js, `b.name`), `bossAI` (`e.name + ' is enraged'` at 30% life), `killEnemy` (`e.name + ' falls'`), the death screen through `G.slain`.
- `flairIntro` runs only when `juicy()` and the hero is within 9 tiles; otherwise the boss has no entrance.
- `storyBoss(e, f)` (03b-story.js): on a zone boss kill sets `s.b[f]`, marks `ur['b'+f]`, pushes `since.bosses`, hook toast after 2.4 s. `readDoc('b'+f)` builds the answer page (kicker `'Chapter N · answered'`, face `BOSS_FACE[ch]`).
- Ysolde: `finaleSetup(m)`, `finaleUpdate(dt)` say `FINALE.lines[0..2]` as toasts with her face at aggro, 66% and 33% life (`F.said`). After `s.fin && !s.end` she is not spawned. After an ending she is fought again on a return to floor 25.
- `hollowAtDeath(D, lost)` (03d-voices.js) already works out `boss: G.boss awake` at the moment of death.
- Faces (`facePic(id, px, cls)`, atlas `faces`): `orrin`, `boneking`, `lich`, `wright`, `smithking`, `pitlord`, `brood`, `ysolde` and eight more all exist.

### Light, map and room dressing
- `genFloor(f, demo, rift)` (03-world.js): rooms are `{x, y, w, h, cx, cy, boss?}`, `w` 6 to 11, `h` 5 to 9, boss room 13 x 13; `m.start`, `m.end`, `m.stairs`, `m.torches`, `m.crack`. Monsters spawn in every room but the start room. Movement is tile-based; **props and dressing never block**.
- `startFloor` order: `genFloor`, `storyLeave`, `storyFloor(f)` (echo prop, omen setup, finale), then `dressFloor(m)`.
- `dressFloor(m)` (03-world.js): own random stream (`mulberry32` of floor and room positions), builds `busy` (props, hazards, torches, stairs, start, crack), `nearDoor`, then per room picks a kind from `ROOMS[zone]` and fills `m.dressS` (standing pieces `{k, x, y, fl}`) and `m.dressG` (floor decals `{k, x, y, rot, fx}`). `DRESS` gives each standing key `s` (scale), `tall`, `top`, `corner`, `glow: [radius, colour]`. `DRESS_G` gives decal sizes in tiles.
- Drawing: `flairDressG` (decals, under everything), `flairDressS` (standing, sorted with actors, fades when something is behind it, darkened copy when unlit). Both do nothing when `S.pixel`. Dressing glows come from `flairLights` (at most 8 on screen).
- Living light: `light(x, y, r, col, dur)` for flashes; `flairLights(m, lit, seenAt)` collects `[x, y, r, col, a]` each frame and `flairDark` cuts them out of the dark and adds their colour with `'lighter'`; `storyGlow(sx, sy)` draws extra additive glows after the dark. Sight is `G.visR || 8` tiles; a phone shows about 4.7 tiles to each side and about 8 up and down.
- Story props live in `G.props` with `STORY_PROP[k]`, drawn by `storyDrawProp`, labelled by `PROP_LABEL`, on the minimap by `MINI_COL`. `holdNear(p, dt, r, need)` and `holdArc` give "stand here for a moment". `storySpot(r, clear)` finds a free spot in a room.
- The dead stay where they fall: `animBody(e)` pushes to `FL.bodies` (`{k, tint, x, y, sc, face, t, kx, ky, lift, keep}`), `flairBodies` draws the last death frame once `age` is past the act. `FL.bodies` is emptied when the map changes (the `FL.map !== m` reset in 04b-flair.js). Needs `animOn()` and the creature's sheet loaded (`ANIM_SRC`, lazy files).
- The Chained Spark draws its chains as dashed lines in `storyDrawProp` (`case 'captive'`). `drawFlame(X, Y, s, t)` paints a flame with no art.
- Pickups: `G.items` (`{k: 'gold'|…}`), taken in `tryPickup(dt)`, drawn in `render()`.
- Art on hand: 32 `d_*`, 16 `g_*`, `p_anchor p_bag p_barrel p_bell p_brazier p_brazier_lit p_chest p_chest_open p_coin p_echo p_eggs p_grave p_hourglass p_lamp p_lamp_lit p_shrine p_spike0..2 p_stairs p_statue p_vent`, `i_potion`, `wisp`, every monster sheet. `pic(key, tint)` recolours.

### Legendary powers, sets, the item card
- `LEGENDS` (01-data.js): 57 entries, each `{name, base, power, desc, …}`; `LEGEND_BY_POWER`. Four are `old: 1` (crown, thirst, leechking, avarice): they no longer drop but heroes still own them. `SETS`: `pyre, grave, fool, blood, night, archon`.
- `renderSheet()` (05-ui.js): `<p class="pow">` holds the emblem and `desc`; the set box follows. `codexHTML()` lists known powers with `desc`.

### 3.9 patterns to reuse (03d-voices.js)
- Text tables may be short, missing or empty: every use falls back (`typeof X !== 'undefined'`).
- Condition-picked lines: `hwOk` / `hollowPick` (most specific unheard, then least recently heard, never the last one twice), `campOk` / `campPick`. An unknown `if` key never holds.
- `hookToast(txt, face, key, col)` (9 s, tappable, opens the reader), `toast(txt, col, ms, pic, onTap)`, `readDoc(key)` / `openRead` / `readAuto`, `urMark` / `urList` / `urFloor`, `sinceGet()`, `logEv(k)` (a counter must exist in the `logS` defaults in 02b-log.js).
- `storyDefaults()` adds saved fields safely; `P.v` stays 5.
- `test/voices.py`: `chk(name, ok, extra)`, `boot`, the `BOT` from `run.py` (replaces `readAuto`), word-limit checks done in the page with the tables themselves.

## 4. Decisions

1. **Reveal rule for boss names.** A boss shows its true name once the hero has **read that chapter's answer**: `P.story.b[f]` is set and `'b' + f` is not in `P.story.ur`. A kill alone is not enough (the answer may be sitting unread). A save from before 3.9 with the boss already slain counts as read. Rift guardians and the Abyssal bosses of floor 30+ never change name and never speak.
   - Floor 5: `The Bone King` / `Warden of the Crypt` becomes `Orrin` / `First Warden, the Bone King`.
   - Floor 10: `Broodmother` / `Queen of the Gnawed Caverns`, always.
   - Floor 15: `The Frost Lich` / `Master of the Frozen Vault` becomes `The Archivist` / `Last of the Vaultwrights`.
   - Floor 20: `The Pit Lord` / `Tyrant of the Hellforge` becomes `The Last Smith-King` / `Tyrant of the Hellforge`.
   - Floor 25: `Ysolde, the Last Lantern` / `Keeper of the First Flame`, always.
   - Canon answer 20 names the Smith-Kings but does not say the Pit Lord is one. So the answer page's kicker carries it (new interface text, not canon text): `Chapter I · the Bone King's answer`, `Chapter III · the Archivist's record`, `Chapter IV · the last Smith-King's ledgers`; chapter II stays `Chapter II · answered`.
2. **Where a boss line shows.** The banner keeps its two lines (name, title). The spoken line is a third line under the plate, in quotes, pale, from 0.9 s to the end; the entrance grows from 2.3 s to 2.9 s only when there is a line. With no entrance (`juicy()` off or the hero far away) the same line is a toast with the face. In the fight: one toast at 60% life (`mid`) and one at 30% (`low`, with the enrage banner); one more as the boss falls (`fall`). Never a card, never a pause beyond the entrance.
3. **What "stronger" means.** The hero's level is at least 2 above their level at their last death to that boss.
4. **Ysolde ahead.** Floors 16, 17, 18, 19, 21, 23, 24. Not 20 (a boss floor; the Smith-King's house), not 22, not 25, not in rifts or the daily trial, not after `s.fin`. The first eligible floor a hero ever enters always has her; after that one floor in two, never two floors running. It is light only: no body is drawn, nothing can be struck, nothing collides. Two stands on the way from the start to the stairs. Oil at the first; the band's shard at the second, if that shard is not yet found. Lamp oil gives one flask charge (or 15% life if the flask is full). Details in 8.B.
5. **Three shards**, one per band (16 to 18, 19 to 21, 23 to 24), each found once per hero, read in the 3.9 reader, kept in the Chronicle.
6. **Scenes.** Zones: Crypt 2 (empty coffin, kept candle), Caverns 2 (dwindling camp, sorted kills), Vault 1 (frozen experiment) plus the camp's cold variant, Hellforge 2 (extraction chamber, sealed shaft), Abyss 1 (the standing dead). Allowed floors: 1, 3, 4, 5, 6, 8, 10, 11, 13, 15, 16, 18, 19, 20, 21, 23, 24. Boss floors are safe (the scene is never in the boss room). Omen floors 4, 19 and 24 are safe (their rules do not punish standing still and do not hide the room). Omen floors 2, 7, 9, 12, 14, 17, 22 never (dark, the Last Camp itself, hatching eggs, things that wake when you come near, time that stops when you stand still so a trace would never fill, fire on a timer, the fading light). Never floor 25, floors past 25, rifts, the daily trial, the tutorial.
7. **How often.** A zone in which this hero has seen no trace yet: every allowed floor until one is seen. After that 60% of allowed floors. At most one scene per floor. Never the same recipe as the last scene placed for this hero (`P.story.sc.last`), so a one-recipe zone shows it at most every other time.
8. **Traces.** At most two per scene. A soft gold mark on the floor, drawn by code. Stand on it for half a second with no awake enemy within 6 tiles: one line as a long toast (8 s, no tap, no face). Saved in `P.story.tr` by id. A trace already seen glows dimmer and can be read again.
9. **Pixel mode.** Dressing is painted only, so "Classic pixel sprites" has no scenes and no traces (nothing is placed; a scene on a floor hides and goes quiet if the toggle is flipped mid-floor). Boss lines, Ysolde's light, oil, shards and provenance all work in pixel mode with no art.
10. **Provenance.** One line under the power line on the item card and one under the set's name in the set box; also under each power in the Codex. Italic, small, dimmer than the power text. 18 words.
11. **One art sheet** (128, sixteen pieces). Every recipe has a fallback built from existing art and still places without it.
12. **Files.** Words: `src/01d-presence.js` (loads after `01c-voices.js`). Logic and recipe layouts: new `src/03e-presence.js`. Small hooks elsewhere.

### Not settled (for Kevin; the build goes ahead on the reading given here)
- **The Kindler ending** says Ysolde "for the first time in sixty years, starts up the stair". With her light seen on floors 16 to 24, this brief reads that as the way out to the world, and keeps her below floor 16 always. If Kevin reads it as "she never left floor 25", the light ahead must become something she sends, not herself, and the shards need another source.
- **The camp's count** (nine, nine, six, five, four) shows the Company thinning on floors 10 to 13 before 3.11 names anyone. No names are given. Kevin may prefer the camp to stay in the Caverns only (nine, nine, six).
- **Who lights the kept candle**: decided here as the risen Keepers. It is new canon.
- **The Smith-King's reveal** rests on the answer page's kicker and his own lines, because canon answer 20 does not say the Pit Lord is one of them.
- **Lamp oil** as one flask charge is a guess at "small and useful"; the balance run will say if it is too much on floors 23 and 24.
- Whether sheet 128's coffins and bedrolls read at phone size can only be judged once painted, and then on a phone.

## 5. Data file: `src/01d-presence.js` (writer fills, coder reads)

The coder puts a stub with these exact shapes in place first. Limits are hard (a test fails the build): **boss line 8 words · trace line 8 to 15 · shard text 50 · shard hook 14 · shard title 8 · `seen` 10 · `oil` 6 · provenance 18**. Words are counted as in `test/voices.py` (split on spaces).

```js
// Fixed by the planner. The writer does not change this block.
const BOSS_VOICE = {
  5:  { name: 'Orrin', title: 'First Warden, the Bone King', face: 'orrin', kick: "the Bone King's answer", col: '#e6dfc8' },
  15: { name: 'The Archivist', title: 'Last of the Vaultwrights', face: 'lich', kick: "the Archivist's record", col: '#bfe8ff' },
  20: { name: 'The Last Smith-King', title: 'Tyrant of the Hellforge', face: 'smithking', kick: "the last Smith-King's ledgers", col: '#ffb060' },
  25: { col: '#ffd27a' },
};
// The writer fills everything below.
const BOSS_LINES = [ { id: 'o_first', b: 5, at: 'intro', t: '…', if: { first: 1 } }, … ];        // about 36
const SCENE_LINES = { coffin: { a: ['…', '…'], b: ['…', '…'] }, candle: { a: […], b: […] }, camp: { n9: ['…', '…'], n6: […], n5: […], n4: […] },
  heap: { a: […], b: […] }, frost: { a: […], b: […] }, extract: { a: […], b: […] }, hatch: { a: […], b: […] }, still: { a: […], b: […] } };   // 36 lines
const YSOLDE_AHEAD = { seen: '…', oil: '…', shards: [ { id: 'y1', band: [16, 18], title: '…', hook: '…', t: '…' }, { id: 'y2', band: [19, 21], … }, { id: 'y3', band: [23, 24], … } ] };
const PROVENANCE = { ember: '…', widow: '…', … };          // 57, by power id
const SET_PROVENANCE = { pyre: '…', grave: '…', fool: '…', blood: '…', night: '…', archon: '…' };   // 6
```

### Boss lines

`b`: 5, 15, 20 or 25. Never 10. `at`: `'intro'` (under the banner), `'mid'` (toast at 60% life), `'low'` (toast at 30%), `'fall'` (toast as he dies). `'named'` is reserved for Invoke (3.11); write none. No tokens. The line is shown inside quotation marks by the game: do not type them.

Conditions (`if`), all optional, all must hold:
`first:1` (the hero has never met this boss before) · `diedMin`, `diedMax` (deaths to this boss so far) · `wonMin`, `wonMax` (times this hero has killed this boss) · `stronger:1` (died to him before and is now 2 or more levels higher) · `known:1` / `known:0` (the hero has / has not read the chapter's answer) · `ended:1|'carry'|'keep'|'kindle'` (floor 25 only) · `cls`.
The picker takes the eligible unheard line with the most conditions, then the least recently heard; never the same line twice running in a slot.

A line with no `known` key can show before or after the reveal, so it must be safe before it (section 2, each boss's "before the reveal" rule). Only `known:1` lines may use the true name or state who he was.

What the writer must cover:
- **Orrin (5), the Archivist (15), the Smith-King (20): 10 lines each.** Seven `intro`: `first:1`; died once or twice (`diedMin:1, diedMax:2`); died three times or more (`diedMin:3`); `stronger:1`; met again after killing him (`wonMin:1`); one `known:1` line; one plain line with no `if`. One `mid`, one `low`, one `fall`. An eleventh is allowed: a second `fall` with `wonMin:1`.
- **Ysolde (25): 4 or 5 `intro` lines, nothing else.** `diedMin:1, diedMax:2`; `diedMin:3`; `ended:1`; one for a single named ending; optionally one for `stronger:1`. No `first` line and no line without `if`: a first meeting has only her canon lines. After an ending the game still has her fight; the line must fit that.
- **Broodmother: nothing.**

### Scene lines

Each array holds the lines for that variant's traces in order (trace 1, trace 2). Section 6 says where each trace is and what its line is about. A line says what the hero notices, as the hero would: no "you", no names of the dead, no explaining. It must be true of what is on screen, and true of the fallback art as well (so: "the coffins", not "the upright coffins"; "the bedding", "the vessels"). `camp` has four states by how many slept: `n9`, `n6`, `n5`, `n4`. Number words, not digits.

### Ysolde ahead

`seen`: the one toast the first time a hero ever sees the light. `oil`: the words that float up when oil is taken. Three shards, each a note written now, to the hero, in the band's state of mind (section 2). `title` is where it was left, in an echo's style ("Pinned under a lamp, the ink wet"). `hook` teases and never retells. No shard says what the Flame is for, names anyone outside Pell, Tam, Wren, Odo, or mentions floor numbers.

### Provenance

One line per power id and per set id: who made it, carried it, lost it or sold it. History, not effect: nothing about what the item does, no stats, no numbers but "sixty years", "nine", "centuries", "an age". Do not repeat the item's name. Evocative, not explanatory: a legendary can drop on floor 2, so a line may not tell what the stair has not yet shown.

- Free to use anywhere: the camp, the Last Fire, the long winters, the stair, the Keepers and their ways (standing burials, candles, the bell, "turn back"), the nine who went down sixty years ago, goblins and beasts, traders and smiths above.
- Sparingly: Tam, Wren or Odo (3 lines at most in all, never how they died); "Captain Varn" (2 at most, no fate); Dagna, Merrow or Lucky (2 each at most, none of their secrets); the Smith-Kings as makers of old (4 at most, never that they chained, bled or sold fire).
- Never: Orrin, Pell, Corwin, Sefa, Brant, Idony, the Archivist, the Vaultwrights, "lid", "chained", "called home", what is under the Flame. The word "Hollow" appears in one line only:
- **`crown` (Crown of the Hollow King) is fixed in meaning**: the Hollow has no king; someone named the crown that to sell it. Say it in 18 words, plainly, a little dry.
- The four retired pieces (`crown`, `thirst`, `leechking`, `avarice`) need lines like the rest.

The 57 power ids and their items: ember Emberbrand · widow Widow's Kiss · storm Stormcall · grave Gravedigger · skull Skullsplitter · reach Longwatch · briar Bulwark of Briars · frostheart Frostheart · wind Windrunners · crown Crown of the Hollow King · thirst Bloodthirst Grips · second Second Wind · leechking Leech King's Band · echo Tome of Echoes · avarice Band of Avarice · reaper Reaper's Due · gravity Lodestone Greaves · banner Horn of the Last Stand · cyclone Stormspindle · juggernaut Juggernaut Plate · bloodprice Bloodprice Signet · recall Boots of the Returning Shade · orbit Halo of Razors · frenzy Mirrorsteel · caltrops Tripwire Wraps · assassin First Blood · deathmark Deathmark Pendant · split Cinderwake · icebound Shatterglass Cowl · arcloop Thunderloom · starfall Starfall Vestment · spellblade Spellblade Loop · manashield Aegis of Thought · legion Gravecaller's Bell · alpha Alpha's Fang · soulbond Heart of the Mountain · sacrifice Knife of the Last Rite · overseer Overseer's Mask · souls Soulharvest Loop · rimequake Rimequake Greaves · bonefall Bonefall Helm · warhorn Warhorn of the Pack · cinderwhirl Cinderwhirl Plate · conductor Conductor's Ring · starwolf Starfall Wolves · lastbreath Golem's Last Breath · emberpact Pact of Embers · emberstep Emberstep Boots · echoroll Echo Tome · shatterfang Shatterfang · thornhide Thornhide Mantle · collar Collar of the Hunt · splitfire Splitfire Staff · cinderflask Cinder Flask · glassember Glass Ember · gravecleaver Gravecleaver · stormlash Stormlash Spear.
The 6 sets: pyre Pyreguard · grave Gravewarden's Oath · fool Stormdancer · blood Bloodmoon Rites · night Nightstalker's Pack · archon Archon's Regalia.

### Counts
BOSS_LINES 34 to 38 (30 to 33 for the three, 4 or 5 for Ysolde) · SCENE_LINES 36 · YSOLDE_AHEAD `seen` 1, `oil` 1, shards 3 · PROVENANCE 57 · SET_PROVENANCE 6. About 1,500 words in all.

## 6. The eight scene recipes

### How a recipe is written
- **Anchor `c`**: the origin is the room's centre tile, `(r.cx + 0.5, r.cy + 0.5)`. **Anchor `t`**: the origin is the top row under the back wall, `(r.cx + 0.5, r.y + 0.5)`; pieces on `dy 0` get the same small nudge up as `D.top` pieces.
- `(dx, dy)` are whole tiles from the origin; `+dy` is down the screen. **S** = standing piece (into `m.dressS`), **G** = floor decal (into `m.dressG`), **T1 / T2** = traces (into `G.props` as `{ k: 'trace', x, y, id }`).
- `alt` = the existing art used when the sheet 128 piece is missing (`pic(key)` is null at floor start). `alt none` = leave that piece out. `dead` = drawn with the darkened copy at 55% over it and no glow. `sc` = scale override.
- **Chains** are dashed lines from point to point (the `captive` style), flat, under the actors.
- **Bodies** are monsters' last death frames (`FL.bodies`, `keep: true`, already settled). **Stands** are a monster's idle frame 0, darkened, no bob, facing the origin.
- A variant may be mirrored left to right (every `dx` negated, `fl` flipped), one chance in two.
- **Fit**: every S, G and T tile is inside the room, is not `nearDoor`, and the recipe's bounding box holds no `G.props`, `G.haz`, stairs, crack or torch foot. The room is not the start room, the end room or a boss room. The scene room gets no other dressing. Nothing in a scene blocks, hurts, drops loot or can be struck.
- The **anomaly** is the one thing wrong. If a phone screenshot at 390 x 844 does not show it at a glance, the recipe is not done.

New `DRESS` entries: `q_coffin {s:1.25}`, `q_coffin_open {s:1.25}`, `q_coffin_lid {}`, `q_candles_dead {}`, `q_candle_one {s:0.7, glow:[2.2,'#ff963c']}`, `q_bedroll {}`, `q_bedroll_b {}`, `q_bedroll_tied {s:0.8}`, `q_fire_dead {}`, `q_core {glow:[2.4,'#ff9a3a']}`, `q_vessel {s:1.1, glow:[1.8,'#ffb060']}`, `q_vessel_dark {s:1.1}`, `q_chain_end {s:0.8}`, `q_lectern {}`, `p_brazier {s:1}`, `p_brazier_lit {s:1, glow:[3.6,'#ff963c']}`, `p_lamp {s:1.05}`. New `DRESS_G`: `q_hatch: 2.2`.

### 1. `coffin` · The empty coffin · Crypt (floors 1, 3, 4, 5)
Anomaly: a rank of sealed coffins and one standing open, empty. (Orrin came back. No line says so.)
- **a, the rank** (anchor `t`, 7 x 3): S `q_coffin` at (-3,0) (-2,0) (-1,0) (1,0) (2,0) (3,0); alt `d_sarc` at (-3,0) (-1,0) (1,0) (3,0), alt none at (-2,0) (2,0). S `q_coffin_open` at (0,0), alt `d_rubble`. S `q_coffin_lid` at (-1,1), alt none. G `g_cracks` at (0,1) and (1,2). **T1** (0,1): before the open one; the line: it was opened from the inside. **T2** (3,1): by the sealed ones; the line: these were sealed from outside, and all face the same way, down.
- **b, the horseshoe** (anchor `c`, 5 x 5): S `q_coffin` at (-2,1) (-2,-1) (-1,-2) (1,-2) (2,-1) (2,1); alt `d_sarc` at the four with `dx` ±2, alt none at (±1,-2). S `q_coffin_open` at (0,-2), alt `d_rubble`. S `q_coffin_lid` at (0,1), alt none. G `g_cracks` at (0,-1) and (0,0). **T1** (0,-1): the line: nothing inside, and no sign anything ever lay down in it. **T2** (1,1): by the lid; the line: the lid lies far from the coffin; it was not lifted off.

### 2. `candle` · The kept candle · Crypt (floors 1, 3, 4, 5)
Anomaly: a field of burnt-out candle stands and one flame, freshly lit.
- **a, the field** (anchor `c`, 5 x 5): S `q_candles_dead` at (-2,-2) (0,-2) (2,-2) (-2,0) (0,0) (-2,2) (0,2) (2,2); alt `d_candles` `dead`. S `d_candles` (lit, existing) at (2,0). **T1** (1,0): beside the lit one; the line: the wax is soft, the wick trimmed; today. **T2** (-1,-1): among the dead ones; the line: how many stubs there are, set against how few could be left to light them.
- **b, the full rack** (anchor `t`, 7 x 3): S `q_candles_dead` at (-3,0) to (3,0), seven; alt `d_candles` `dead`. S `q_candle_one` at (0,1), alt `d_candles` `sc 0.7`. **T1** (0,2): the line: every stand is full, so this one was set on the floor. **T2** (-3,1): the line: the oldest wax is black; nobody alive lit that; nobody alive lit the new one either.

### 3. `camp` · The dwindling camp · Caverns (6, 8, 10) and Vault (11, 13)
Anomaly: nine places laid out round a cold fire; from floor 10 down, some still rolled and tied. Slept-in count `U` by floor: 6 and 8 nine, 10 six, 11 five, 13 four. Line state: `n9`, `n6`, `n5`, `n4`. The variant follows the zone.
- **a, the ring** (Caverns; anchor `c`, 7 x 5): S `q_fire_dead` at (0,0), alt `d_fire` `dead`. Nine places in this order: (-2,-1) (-1,-2) (1,-2) (2,-1) (3,0) (2,1) (0,2) (-2,1) (-3,0). The first `U` are slept in: S `q_bedroll` and `q_bedroll_b` in turn; alt G `g_straw`. The rest: S `q_bedroll_tied`; alt S `p_bag` `sc 0.7`. **T1** (0,1): at the fire. **T2** (-1,1): by the last places in the order (the tied ones when there are any).
- **b, the huddle** (Vault; anchor `c`, 5 x 3): S `q_fire_dead` at (0,0), alt `d_fire` `dead`. Places in order: (-2,-1) (-1,-1) (0,-1) (1,-1) (2,-1) (-2,1) (-1,1) (1,1) (2,1). G `g_snow` at (-1,0) and (1,0). **T1** (0,1). **T2** (2,0).
- Lines: `n9`: T1 nine places and one fire, and in sixty years the goblins have touched none of it; T2 all nine slept in. `n6`, `n5`, `n4`: T1 nine laid out and how many slept in; T2 at the tied rolls: laid out anyway, never undone. The four states must not repeat each other's words.

### 4. `heap` · The sorted kills · Caverns (floors 6, 8, 10)
Anomaly: dead things laid out in order, untouched, all pointing one way: down.
- **a, the row** (anchor `c`, 7 x 2): bodies on `dy 0`, smallest first, all facing `+dx`: `bat` (-3,0), `bat` (-2,0), `spider` (-1,0), `spider` (0,0), `goblin` (1,0). G `g_stain` at (2,0). G `g_grate` at (3,0) `sc 1.6`. **T1** (-1,1): the line: none of them is eaten; they are laid out by size, like goods. **T2** (3,1): at the grate; the line: warm air comes up; the drag marks go under.
- **b, the shaft** (anchor `c`, 5 x 5): S `d_well` at (0,0). Bodies facing the well: `bat` (-2,-1), `spider` (0,-2), `goblin` (2,-1), `spider` (2,1), `goblin` (-2,1). G `g_stain` at (-1,0) and (1,0). **T1** (1,1): the line: every head points at the shaft. **T2** (0,1): at the lip; the line: the rope is new and the bucket is not for water (the painted well has a frame and a bucket).
- A body whose sheet is off or not loaded (`!animOn()` or no `ANIM_SRC[key]`): alt S `d_bones`. Call the sheet loader for `bat`, `spider`, `goblin` when the scene is placed.

### 5. `frost` · The frozen experiment · Vault (floors 11, 13, 15). No new art.
Anomaly: two braziers, one dead under ice, and a tongue of frost that has crossed the floor to within one pace of the other.
- **a, east to west** (anchor `c`, 7 x 4): S `p_brazier` at (-3,0). S `d_ice` at (-3,-1). S `p_brazier_lit` at (3,0). S `d_table` at (0,-2). G `g_ice` at (-3,0) (-2,0) (-1,0) (0,0) (1,0). G `g_snow` at (-2,1). The tile (2,0) stays bare. **T1** (-3,1): at the dead one; the line: no ash; it did not burn out; it was taken. **T2** (2,0): the bare gap; the line: one pace of dry stone left; someone was measuring.
- **b, north to south** (anchor `c`, 5 x 5): S `p_brazier_lit` at (0,-2). S `p_brazier` at (0,2). S `d_ice` at (-1,2). S `d_table` at (2,0). G `g_ice` at (0,2) (0,1) (0,0). G `g_snow` at (-1,1). The tile (0,-1) stays bare. **T1** (1,2). **T2** (0,-1). Same two subjects, other words.
- These braziers are dressing, not omen props: they cannot be lit or put out.

### 6. `extract` · The extraction chamber · Hellforge (floors 16, 18, 19, 20)
Anomaly: a small flame at the centre, chained to fat glowing vessels; one chain hangs open and its vessel is dark.
- **a, four corners** (anchor `c`, 7 x 5): S `q_core` at (0,0); alt `p_anchor` with `drawFlame` at half a tile on it. S `q_vessel` at (-3,-2) (3,-2) (-3,2); alt `d_cauldron` with glow `[1.6,'#ffb060']`. S `q_vessel_dark` at (3,2); alt `d_cauldron` `dead`. S `q_chain_end` at (2,1); alt `d_chains` `sc 0.7`. G `g_scorch` at (0,0). Chains: (0,0) to (-3,-2); (0,0) to (3,-2); (0,0) to (-3,2); a stub from (3,2) to (2.3,1.4). **T1** (0,1): at the core; the line: how small it is, for all of this. **T2** (2,2): at the dark vessel; the line: the chain was not cut; each link was opened, by hand.
- **b, the wall of vessels** (anchor `c`, 5 x 4): S `q_core` at (0,1). S `q_vessel` at (-2,-2) and (0,-2). S `q_vessel_dark` at (2,-2). S `q_chain_end` at (1,0). G `g_scorch` at (0,1). Chains: (0,1) to (-2,-2); (0,1) to (0,-2); a stub from (2,-2) to (1.6,-1.2). **T1** (-1,1). **T2** (2,-1). Same two subjects, other words.

### 7. `hatch` · The sealed shaft · Hellforge (floors 16, 18, 19, 20)
Anomaly: a hatch in the floor, chained and weighted shut from above, its bars bent upward from below.
- **a, weighted** (anchor `c`, 5 x 3): G `q_hatch` at (0,0); alt `g_grate` `sc 2.0`. S `d_chains` at (-2,-1) (2,-1) (-2,1) (2,1). S `d_anvil` at (-1,0) and (1,0). G `g_cracks` at (-1,1) and (1,-1). Chains: each `d_chains` to (0,0). **T1** (0,1): the line: chained and weighted from this side; bent from the other. **T2** (2,0): the line: they stacked their own anvils on it; smiths, giving up anvils.
- **b, the tally** (anchor `c`, 5 x 3): G `q_hatch` at (0,0). S `d_cage` at (-2,-1). S `q_lectern` at (2,-1); alt `d_table`. S `d_anvil` at (0,-1). S `d_chains` at (-2,1) and (2,1), each chained to (0,0). **T1** (0,1). **T2** (2,0): at the ledger; the line: a column of names sent down, and one word beside each: empty.

### 8. `still` · The standing dead · Abyss (floors 21, 23, 24)
Anomaly: creatures standing in a ring round a dead lamp, facing it, not moving, not attacking.
- **a, the ring** (anchor `c`, 7 x 5): S `p_lamp` (unlit) at (0,0). Stands: `hound` (-3,0), `shade` (-2,-2), `voidmage` (2,-2), `shade` (3,0), `hound` (2,2), `shade` (-2,2); alt S `d_idol`. **T1** (0,1): at the lamp; the line: the lamp is dry; they are waiting where its light stopped. **T2** (-2,0): beside one of them; the line: it does not turn; there is nothing behind the eyes to turn.
- **b, the edge** (anchor `c`, 7 x 5): S `p_lamp` at (0,-2). Stands in an arc: `shade` (-3,0), `hound` (-2,1), `shade` (-1,2), `voidmage` (1,2), `shade` (2,1), `hound` (3,0). **T1** (0,-1). **T2** (0,1): standing among them; the line: from where they stand there is nothing to see; they look anyway.
- A stand is drawn from `artFor(MON[key], 0)`, then the dark copy at 50% over it; no shadow bob, no health bar, no label. It is dressing: auto-strike and skills ignore it.

## 7. Art: one sheet

### 128-scene-props.png: scene pieces
- Kind: object sheet, 4 x 4 = 16 objects on flat pure magenta. Square, 1024 x 1024.
- Attach: `ref-props.png` as in Stage 6 (one row of `p_barrel p_chest p_brazier_lit p_grave p_shrine p_statue` on magenta) and a new `ref-scene.png` (one row of `d_sarc d_candles d_fire d_cauldron d_chains d_tent` on magenta), both PNG under `/home/claude`, under 3.8 MB.
- Painter's rules: PLAN.md "Art pipeline" and STAGE6 section 4 hold (one chat, save as `emberdeep-128-scene-props.png`, move to `/Users/kevin/Emberdeep Art/128-scene-props.png`, stage into `art/raw/`, look at every cut). If the daily limit is hit, stop and report. Next free number after this: 129.

Prompt:
```
Make a sprite sheet of story props for my dark fantasy game Emberdeep, in exactly the same hand-painted style, lighting and three-quarter top-down viewing angle as the attached props (the barrel, chest, brazier, gravestone, sarcophagus, candelabra and campfire). Square image, 1024 x 1024. Flat pure magenta (#FF00FF) background, no shadows on the background, no floor under the objects. An even grid of 4 rows and 4 columns: 16 separate objects, one per cell, each centred and fully inside its cell with clear magenta around it, each resting on the same base line in its cell. Do not use magenta or pink anywhere on the objects. No text, no labels, no numbers, no people, no skeletons.

Muted, worn, earthy colours; saturated colour only for flame and stored fire (orange).

Row 1, crypt things:
1. A grey stone coffin standing upright on its foot, lid on and sealed with dull lead bands, seen from the front.
2. The same upright stone coffin with no lid: open, empty, dark inside, the lead bands snapped and curling outward.
3. A stone coffin lid lying flat on the ground, cracked across the middle.
4. A tall wrought-iron candelabra with three candles burnt down to cold stubs, no flame, old wax hanging in drips.
Row 2, an old camp:
5. A bedroll laid out flat on the ground: a grey wool blanket thrown back, rumpled, slept in.
6. A second laid-out bedroll with a faded dull red blanket, rumpled, a small pack at its head.
7. A bedroll still rolled up tight and tied with two cords, never opened, lying on its side.
8. A dead campfire: a ring of stones around cold grey ash and a few charred sticks, no flame, no glow.
Row 3, forge things:
9. A small bright orange flame held in a low black iron cradle with four heavy iron rings on its rim.
10. A squat round vessel of thick glass bound in black iron straps, with an iron ring on its lid, full of glowing orange fire.
11. The same iron-bound glass vessel, cracked, dark and empty, cold.
12. A heavy round iron hatch set in a stone rim, seen from above at the same angle, its thick bars bent and bulging upward, with a broken padlock.
Row 4, small things:
13. A short length of heavy black iron chain lying on the ground, its last link pulled open.
14. A wooden lectern holding a large open ledger with a brass clasp, pages blank.
15. One short fat candle standing in a pool of fresh pale wax, lit, with a small steady flame.
16. A small stoppered clay flask of lamp oil with a cord handle, a drop of golden oil on its lip.
```

Cells in order: `q_coffin, q_coffin_open, q_coffin_lid, q_candles_dead, q_bedroll, q_bedroll_b, q_bedroll_tied, q_fire_dead, q_core, q_vessel, q_vessel_dark, q_hatch, q_chain_end, q_lectern, q_candle_one, q_oil`.

Cutting: a new `art/presence10.py` in the manner of `art/place6.py`:
```
python3 art/cells.py art/raw/128-scene-props.png q_coffin,q_coffin_open,q_coffin_lid,q_candles_dead,q_bedroll,q_bedroll_b,q_bedroll_tied,q_fire_dead,q_core,q_vessel,q_vessel_dark,-,q_chain_end,q_lectern,q_candle_one,q_oil art/out bottom 112
python3 art/cells.py art/raw/128-scene-props.png -,-,-,-,-,-,-,-,-,-,-,q_hatch,-,-,-,- art/out center 112
```
then save each as webp at quality 80, and dim `q_hatch` to 0.7 as the decals were. Sixteen pieces, about 0.1 MB embedded; the page stays under 3.5 MB (check and report).

Checks after cutting (painter, by eye): the open coffin reads as open and empty at 56 px wide; the sealed and open coffins are the same height; the tied bedroll cannot be mistaken for a slept-in one at 48 px; the dark vessel is plainly the lit vessel gone out; no pink fringe. If a cell fails twice, leave it out (`-`) and say so: its `alt` takes over.

**If the sheet is missing altogether**, every recipe still places with its `alt` pieces: coffins become four closed sarcophagi with rubble where one should be; dead candles are the lit stands darkened; bedrolls are straw and packs; the core is a painted anchor with a drawn flame; vessels are cauldrons; the hatch is a large grate; the lectern is a table; oil is a gold-tinted `i_potion`. Recipes 5 and 8 need no new art.

## 8. Code changes (coder)

New file `src/03e-presence.js` holds all new logic and the recipe layouts (`SCENE_RECIPES`, from section 6). Hooks elsewhere are one line each where possible. Every table in `01d-presence.js` may be short, missing a key or empty: each use falls back to today's behaviour (no line, no trace, no provenance), never an error.

New saved state in `storyDefaults()` (`P.v` stays 5): `bv: {}` (boss voice by floor: `{ met, died, won, lvl, said: { id: meeting number }, last: { slot: id } }`), `ya: { n: 0, last: 0 }` (floors on which her light was seen; the last such floor), `ys: {}` (shard id -> floor found), `tr: {}` (trace id -> times read), `sc: { last: '', n: 0 }`. Seed for old saves: for 5, 15, 20 with `s.b[f]` set and no `bv[f]`: `{ met: 1, died: 0, won: 1 }`; for 25 with `s.fin`: the same.

### A. Boss voices
1. `bossF(e)`: 5, 10, 15, 20 or 25 when `e.boss`, not in a rift, `G.floor <= 25` and `e.name` is that floor's own `BOSSES` / `FINAL_BOSS` name; else 0 (guardians, Abyssal bosses).
2. `bossKnown(f)`: `BOSS_VOICE[f]` has a `name`, `s.b[f]` is set and `'b' + f` is not unread.
3. `bossShown(e)`: `{ name, title, face }`. Known: from `BOSS_VOICE`. Otherwise `e.name`, `BOSS_TITLE[e.name]`, `BOSS_FACE[f / 5 - 1]`. **`e.name` itself never changes.**
4. Use `bossShown` at every display site: `flairIntro` (the `sub`), `flairIntroDraw` (the name), the boss bar in `drawHud`, the enrage banner in `bossAI`, the `falls` banner in `killEnemy`. Death screen: `hurtPlayer` also sets `G.slainShown` when the killer is a boss; `showDeath` prints that when set. `G.slain` stays as it is (camp lines and the log read it).
5. `bossCtx(f)` builds `{ first, died, won, stronger, known, ended, cls }` from `s.bv[f]`; `bossOk(L, c)` in the manner of `hwOk` (unknown key never holds); `bossPick(f, at)`: eligible lines for that boss and slot, the unheard one with the most `if` keys, else the least recently said, never `last[at]` twice running when another is eligible; records `said` and `last`.
6. `bossMeet(e)`: called once where `flairIntro` sets `b._intro = 1`, whether or not the entrance plays. Works out `first` (`met === 0`), then `met++`, then picks the `intro` line. With an entrance: `FL.intro.line`, `.lineCol`, and `dur` 2.9. Without: for 5, 15, 20 a toast after 0.6 s; for 25 nothing (her canon line is already a toast).
7. `flairIntroDraw`: a third line, the text in quotes, italic body face at `H * 0.1`, colour `BOSS_VOICE[f].col`, dark shadow, centred at `H * 0.62` below the plate's centre (`H * 0.42` on the plain banner), shrunk to fit `W * 0.9`, fading in from 0.9 s to 1.2 s. Nothing else in the entrance moves.
8. `bossSay(e, at)`: the one way a boss speaks in a fight. Picks with `bossPick`; toast `'"' + t + '"'`, the boss's colour, 5500 ms, `facePic(bossShown(e).face, 32)`; `logEv('bossLine')`. Callers: `bossAI` (first frame under 60% life: `mid`, once per fight, flag on `e`), the enrage branch (`low`), `storyBoss` (`fall`, after 0.5 s, before the answer hook at 2.4 s). Floors 5, 15, 20 only. Floor 10: never. Floor 25: never (her three canon toasts are untouched).
9. **Invoke hook (3.11, not now)**: `'named'` is a legal `at` value with no caller and no lines. Invoke will call `bossSay(G.boss, 'named')` and keep its state in `s.bv[5]`. Build nothing else for it.
10. `bossFell(e, f)` from `storyBoss`: `won++` (floor 25 too). `bossDied()` from `hollowAtDeath` when a boss was awake: `died++`, `lvl = P.level`.
11. `readDoc('b' + f)`: kicker `'Chapter ' + C.n + ' · ' + (BOSS_VOICE[f] && BOSS_VOICE[f].kick || 'answered')`.
12. `BOSS_TITLE` stays as the fallback table.

### B. Ysolde ahead
1. `yaOk(f)`: `f` in `[16, 17, 18, 19, 21, 23, 24]`, no rift, no tutorial, `!s.fin`, and (`s.ya.n === 0` or (`s.ya.last !== f - 1` and one chance in two)).
2. `tilePath(m, ax, ay, bx, by)`: breadth-first over floor tiles, returns the tile list (maps are at most 60 x 60).
3. `yaSetup(f)` at the end of `storyFloor`: path from the start room's centre to the stairs (the end room's centre). No light if the path is under 30 tiles. **Stand 1**: the first path tile at or past `max(14, 40%)` of the path that lies in a room that is not the start or a boss room. **Stand 2**: the first path tile at or past 75% in a different room, at least 2 tiles from the stairs; none if there is no such tile. Each stand is nudged up to 2 tiles to keep 1 tile clear of props and hazards. `G.ya = { st: [...], i: 0, x, y, phase: 'wait', path, a: 0, vis: 0 }`; `s.ya.last = f` is set only when the light is first seen. `storyLeave` clears `G.ya`.
4. `yaUpdate(dt)` from `storyUpdate`:
   - `vis` turns on when the hero is within 10 tiles and `los()` holds; it stays on while the light moves. Alpha `a` eases over 0.6 s.
   - First time ever (`s.ya.n === 0`), when seen and no awake enemy is within 9 tiles of the hero: one toast `YSOLDE_AHEAD.seen` (6 s). Then `s.ya.n++` once per floor seen; `logEv('yaSeen')`.
   - `wait`: when the hero comes within 4.5 tiles, the light leaves: at stand 1 it drops `{ k: 'oil' }` into `G.items` where it stood and runs the path to stand 2 at 7 tiles a second (`go`), then waits again. At the last stand it goes out over 0.5 s (`out`, then `gone`) and, if this band's shard is not in `s.ys`, leaves `{ k: 'shard', id }` in `G.props` there. With one stand: oil and shard both at it.
   - It never waits for or reacts to monsters, draws no body, has no collision, and raises no card. If the hero never comes near, nothing happens.
5. Light: one entry in `flairLights` with no `seenAt` test (`3.4 * flick(7)`, `'#ffd27a'`, `0.85 * a`) and, in `storyGlow`, a soft glow (radius 2.2, alpha `0.4 * a`) and a small bright core (radius 0.35, `'#fff3b0'`). Only while `vis` and `a > 0`. This is all of her that is ever drawn: it works the same in pixel mode.
6. Oil: drawn in `render()` with `pic('q_oil') || pic('i_potion', '#e0b23c') || hd('lamp', …)`; taken in `tryPickup` like gold: `pl.flask = min(flaskMax(), pl.flask + 1)`, or `heal(15%)` when the flask is full; floats `YSOLDE_AHEAD.oil`; `logEv('oil')`; `hudDirty()`.
7. Shard: `STORY_PROP.shard`, drawn as the echo with a warm tint (`pic('p_echo', '#ffd27a')`), `PROP_LABEL` `['A fresh note', '#ffd27a']`, found by walking into it (in `storyUpdate`, as echoes are): `s.ys[id] = f`, `urMark(id)`, `hookToast(hook, 'ysolde', id, '#ffd27a')`, `logEv('shardFound')`, save. Not counted in `ECHO_COUNT`, gives no spark.
8. Reader: `readDoc('y1')` gives `{ kick: 'A fresh note · floor ' + s.ys[id], face: 'ysolde', title, text }`; `urFloor('y…')` is `s.ys[id]`; reading one logs `shardRead`. Chronicle (`chronHTML`): found shards listed after the echoes of chapters IV and V, signed "— Ysolde Varn, lately".
9. In `dressFloor`, her stands join `busy` (radius 2) so no scene and no dressing sits on them.

### C. Scenes
1. `sceneAllowed(f)`: section 4.6. Also false when `S.pixel` at floor start.
2. In `dressFloor`, after `busy` is built and before the room loop: `scenePlace(m, busy, nearDoorFor)`. It uses its **own** random stream, `mulberry32((dressSeed ^ 0x5CE7E) >>> 0)`, so floors without a scene dress exactly as in 3.9.
   - Roll: always, if no trace id of this zone's recipes is in `s.tr`; else 60%.
   - Recipes: those listing this floor, less `s.sc.last`. First choice: one with an unread trace (its ids against `s.tr`); else any. Variant: the unread one first; `camp` by zone. Mirror: one in two.
   - Room: every room that passes Fit (section 6), one at random. No room: try the other variant, then the next recipe, then give up for this floor.
   - Place: pieces into `m.dressS` / `m.dressG` with their flags (`dead`, `sc`, `glow`, `stand`, `flame`); `m.scene = { id, v, state, room, chains: [], bodies: [] }`; traces into `G.props` only when their line exists in `SCENE_LINES`; `s.sc.last = id`, `s.sc.n++`. Add the bounding box to `busy`.
   - In the room loop: `if (m.scene && r === m.scene.room) continue;` (no ordinary dressing there; `m.kinds` gets `'scene'`).
3. Drawing: `flairDressS` honours `d.sc`, `d.dead` (dark copy at 55%), `d.stand` (monster frame, dark copy at 50%, no fade-when-hiding change), `d.flame`; the dressing-glow loop in `flairLights` skips `dead` pieces and honours `d.glow`. `flairDressG` honours `g.sc` and then draws `m.scene.chains` as dashed lines (both ends seen). Bodies: pushed into `FL.bodies` once per floor after the `FL.map !== m` reset. The art-loading test `/^(t\d|g_|d_)/` in 04b-flair.js gains `q_`.
4. Traces: `STORY_PROP.trace`. `storyDrawProp` `case 'trace'`: two thin rings and three rising motes in `'#ffe9a0'`, pulsing between 35% and 60%; 20% once `s.tr[id]` is set; a small entry in `storyGlow`. `traceUpdate(dt)` from `storyUpdate`: `holdNear(p, dt, 0.6, 0.5)` while no awake enemy is within 6 tiles (`holdArc` shows the half second); on completion `s.tr[id] = (s.tr[id] | 0) + 1`, `toast(line, '#ffe9a0', 8000)`, `logEv('traceSeen')` the first time only, save; the trace re-arms when the hero steps 2 tiles away. No minimap mark, no label, no arrow.
5. If `S.pixel` is switched on mid-floor: dressing already hides; traces must not draw or fire (`sceneOn()` = `!S.pixel && m.scene`).

### D. Provenance
1. `provText(power)`, `setProvText(id)`: the string or `''`.
2. `renderSheet()`: after the `.pow` paragraph, `<p class="prov">…</p>` when there is a line; in the set box, the same under the set's name line. `codexHTML()`: under each power's `desc`.
3. `style.css`: `.prov { font-style: italic; font-size: .82em; opacity: .78; margin: 2px 0 6px; }`. Check at 390 x 844 that a legendary set piece (power, provenance, set box, set provenance, stat lines) still shows its buttons as it does today.

### E. Play log, guide, old saves
- `logS` defaults gain `traceSeen`, `shardFound`, `shardRead`, `oil`, `yaSeen`, `bossLine` (additive; the export shape is otherwise unchanged).
- Guide "The descent" gains two sentences, written in 03e the way 3.9 rewrote it: "Now and then a room holds something that is plainly wrong, and a pale mark on the floor. Stand on the mark to see what happened there."
- Old saves: nothing is lost or re-run. A hero past floor 5 has `bv[5].won = 1`, so Orrin's `first` line does not play for a boss they have already killed. A 3.5 save must load (`test/loot36.py` shows how).

## 9. Tests: `test/presence.py` (added to `test/all.sh` after `voices`)

Model on `test/voices.py` (`chk`, `boot`, the bot, screenshots to `shots/presence-*.png`).
1. **Limits and shape**: every line within its word limit (section 5); trace lines at least 8 words; ids unique; every `b` is 5, 15, 20 or 25 and none is 10; every `at` is one of the five; no `named` lines; every `if` key is known; each of 5, 15, 20 has the seven intro kinds, a `mid`, a `low` and a `fall`; floor 25 has no `first` line and no line without `if`; no line holds `!`, `%`, a digit, "Hollow" or "lid"; lines without `known:1` hold none of `Orrin`, `Archivist`, `Vaultwright`, `Smith-King`, `king` (floor 20 only for the last word); SCENE_LINES has all 36 and none holds `Orrin|Pell|Corwin|Sefa|Brant|Idony|Tam|Wren|Odo`; three shards with the right bands, none holding `Corwin|Sefa|Brant|Idony|lid|Hollow`; PROVENANCE has exactly the 57 power ids of `LEGENDS` and SET_PROVENANCE the 6 of `SETS`; provenance holds none of the "never" words, "Hollow" only under `crown`, and stays within the "sparingly" counts; no provenance line contains its item's name.
2. **Boss names**: floor 5 fresh hero: banner and boss bar say "The Bone King"; kill him, leave the answer unread: still "The Bone King" on a return; read it: "Orrin" in the entrance, the bar, the enrage and falls banners and the death screen, while `G.boss.name` is still `'The Bone King'` and a death to him still picks a `slain:'king'` camp line. The same for 15 and 20. Floor 10 never changes. A rift guardian and a floor 30 boss never change and never speak. The answer page's kicker reads as section 4.1.
3. **Boss lines**: first meeting shows the `first` line under the banner (read `FL.intro.line`); die to him and return: a `diedMin` line; three deaths: the `diedMin:3` line; two levels up after a death: the `stronger` line; after a kill: a `wonMin` line; 12 meetings never give the same intro twice running; `mid` and `low` toasts appear once each per fight with a face (none in pixel mode faces, text still there); `fall` shows before the answer hook; the Broodmother fight produces no quoted toast; with `S.juice` off the intro line is a toast; the world is held no longer than 3.0 s; Ysolde: first meeting only her canon lines, after a death to her one new line under the banner, canon toasts unchanged word for word.
4. **Ysolde ahead**: 40 generated floors each of 16, 18, 21, 23: when `G.ya` exists both stands are on floor tiles in the right rooms and reachable; never on 20, 22, 25, in a rift, or with `s.fin`; a first-ever eligible floor always has her; never two floors running. Walk to stand 1: the light is in `flairLights`' output only when within 10 tiles with line of sight; at 4.5 tiles it leaves and oil lies where it stood; oil adds a flask charge (or heals when full); at stand 2 it goes out and the band's shard lies there; taking it shows a hook, no card, no pause; the reader shows the writer's text; a second visit to the band leaves oil and no shard; nothing here fires a toast while an enemy is awake within 9 tiles except the shard hook the hero walked into.
5. **Scenes**: for every recipe and variant (force with a test hook `window.__scene = 'coffin.a'`): a fitting room is found within 30 generated floors; every piece and trace is inside the room, off door tiles, clear of props and hazards; the room is never start, end or boss; at most one scene and two traces per floor; never on 2, 7, 9, 12, 14, 17, 22, 25, 26, in a rift or the tutorial; never the same recipe on two scenes running over 60 floors; `camp` shows 9, 9, 6, 5, 4 slept-in places on floors 6, 8, 10, 11, 13 and the matching line state; standing on a trace for 0.5 s gives its exact line as a toast, sets `s.tr[id]`, opens nothing, pauses nothing; with an awake enemy 4 tiles away it does not fire; the hero can walk through every tile of the scene (nothing blocks); the balance bot's floors have the same monsters and loot as 3.9 for a fixed seed; with every `q_*` image blocked each recipe still places with its `alt` pieces and no page error; in pixel mode no scene and no trace exists.
6. **Provenance**: a legendary's card shows its line under the power line; a set piece shows the set's line; the Codex shows it; an item without a power shows none; with `PROVENANCE` emptied the card is as in 3.9; buttons on the card are on screen at 390 x 844.
7. **Saves and log**: a brand-new hero, a mid-game hero (floor 12), a post-ending hero and the 3.5.0 save all load, reach camp, go down a floor and show no page errors; the post-ending hero gets no light ahead; the log export holds the six new counters and counts a trace and a shard.
8. **The acceptance run** (top of this file) by script on floors 1 to 5.

Screenshots the lead will look at: each of the 16 scene variants at phone size (painted, and four with the sheet blocked), a trace toast, Orrin's entrance before and after the reveal with a line, a `mid` toast with a face, the Archivist and Smith-King entrances after the reveal, the light ahead down a corridor, oil on the floor, a shard in the reader, a legendary card and a set card with provenance, the Codex, pixel mode on a boss entrance.

Existing tests that assert on boss names or banners (`boss.py`, `cam.py`, `flair.py`, `story2.py`, `reward.py`: grep for `Bone King`, `BOSS_TITLE`, `falls`) and on dressing (`place.py`) must be moved to the new behaviour, not deleted. The whole suite must end at the 3.9.0 baseline plus `presence`.

## 10. Rules
- Workers do not commit, deploy or change `VERSION`. No sound on the Mac. Never rebuild while `test/all.sh` runs.
- Build: `cd /home/claude/game && python3 build.py` (globs `src/0*.js` in name order: `01d-presence.js` after `01c-voices.js`, `03e-presence.js` after `03d-voices.js`).
- The writer edits only `src/01d-presence.js`. The coder never edits its text; a line that breaks a test goes back to the writer through the Checker's log. Nobody edits `01b-lore.js` or `01c-voices.js`.
- The painter follows PLAN.md "Art pipeline": one ChatGPT tab of this session's own, every image saved to `/Users/kevin/Emberdeep Art`, stop at the daily limit, no client data in ChatGPT.
- Honest reporting: say what was tested headless and what only Kevin's iPhone can tell (whether each anomaly reads at arm's length; whether the light ahead is noticed at all; whether the third banner line can be read in 2 seconds).
- When done, copy new and changed files into `/home/claude/emberdeep/source/` the way `deploy.sh` does, `art/presence10.py` to `source/art/`, and this brief to `source/STAGE310.md`. Update PLAN.md's Status and "next free sheet number: 129".

---

## Writer's log

- Step 1: `src/01d-presence.js` created as a valid stub (all six consts, right shapes), `node --check` clean, before any reading of the lore files.
- Block 1, BOSS_LINES: 38 (Orrin 11, the Archivist 11, the Smith-King 11, Ysolde 5). Each of the three has the seven intro kinds, one `mid`, one `low`, one `fall`, and a second `fall` with `wonMin:1`. Ysolde: `diedMin:1/diedMax:2`, `diedMin:3`, `stronger`, `ended:1`, `ended:'keep'`. No `named` lines. All 8 words or fewer. No line without `known:1` holds a true name or the letters "king" (so no "asking", "taking").
- Block 2, SCENE_LINES: 36, each 8 to 15 words. No "you", no names. Lines avoid details only the painted sheet shows (no "bands", "blankets", "upright"); `coffin.b` trace 2 does speak of the lid, as section 6 asks, and the fallback has no lid piece (coder/checker: your call whether that trace is skipped when `q_coffin_lid` is missing).
- Block 3, YSOLDE_AHEAD: `seen` 10 words, `oil` 5, shards y1/y2/y3 at 47/49/48 words, titles 7, hooks 13/10/11. y2 names Tam, Wren and "my clerk" only.
- Block 4, PROVENANCE 57 and SET_PROVENANCE 6, all 18 words or fewer. Sparing names used: Wren 1, Odo 1, Tam 0, Captain Varn 0, Dagna 1, Merrow 1, Lucky 1 (a ring, kept clear of gloves), Smith-Kings 1 (as makers only). "Hollow" only under `crown`. No "spell", "solid", "stamp" or other words that hide a banned name.
- Checked with my own node script (loads the file, counts by splitting on spaces, banned words, ids, coverage against `LEGENDS`): 0 faults. Total about 1,900 words against the brief's "about 1,500": every line is inside its own limit; the overrun is provenance lines running 13 to 16 words.
- Not run: the build, the test suite.

## Checker's log

(checker, 2026-12-08. I read this brief, 01b-lore.js, 01c-voices.js, every line of 01d-presence.js, and 03e-presence.js for how conditions and traces work. I did not edit 01d. Every word count was run with the test's rule, splitting on spaces. All current lines are within their limits, and so is every fix below.)

### MUST FIX (5)

1. **BOSS_LINES `a_mid`**: "Four came through with lanterns. I wrote four." This breaks canon. Four reached floor 13, and Pell and Brant turned back there, so only Ysolde and Idony reached the Archivist on 15. Six entered the Vault, Corwin fell on 11, and four is a count of no group that "came through" to him. 3.11 names the fates and will contradict this line. The brief's own Archivist bullet ("watched four with lanterns come through") has the same slip and should be reworded too. Fix (8 words): **"Lanterns crossed my ice. I wrote each one."**
2. **SCENE_LINES `coffin.a` trace 1**: "This one was not broken into. It was opened from the inside." Sheet 128 has not arrived, so every coffin scene today shows `d_rubble` where the open coffin should stand. A pile of rubble labelled "not broken... opened" contradicts what is on screen, and section 5 requires lines to be true of the fallback too. Fix (11 words), which holds for the rubble and for the painted coffin with bands snapped outward: **"This one was not broken into. It was broken out of."**
3. **PROVENANCE `cinderflask`**: "Odo's, the camp says. Whatever he kept in it, nobody asked for more." The writer asked whether this is acceptable. It is not. "The camp says" makes the camp the source of an in-joke about Odo's cooking, and that joke is only in Pell's page (echo 7: "Odo cooked it, which we all regret"). The only person at camp who could know it is a survivor of the Company, so the line points at Lucky being Pell. Use the narrator's voice instead. Fix (15 words): **"Odo's, carried down sixty years ago. Whatever he kept in it, nobody asked for more."**
4. **PROVENANCE `shatterfang`**: "Wren traded a good bowstring for it, and called that a bargain all the way down." The writer asked about this one too. The small invented fact (a bowstring traded) is fine: it comes before the descent, fits echo 7 (she is the best shot and bets), and says nothing of her death. "All the way down", though, says she went far down the stair. Wren stopped on floor 9 and would not leave Tam and Odo, so this touches her fate and contradicts it. Fix (14 words): **"Wren traded a good bowstring for it, and swore she had the better bargain."**
5. **YSOLDE_AHEAD `y1.title`**: "Under a flask, the ink still wet". When the light has two stands, the oil drops at stand 1 and the shard lies alone at stand 2, so in the common case there is no flask where the note is found. Fix (8 words): **"Pinned under a stone, the ink still wet"**.

### SHOULD (15)

6. **`o_low`**: "My hands still hold. So does my oath." This has no `known` key, and echo 5 lies on the same floor ("The First Warden's oath... I will show you my hands"). Putting hands and oath in one line names the First Warden in all but word before the answer is read. Fix (8 words): **"My hands still hold. So does the lock."**
7. **`s_died`**: "You paid once. The price has not fallen." The condition is `diedMin:1, diedMax:2`, so at two deaths "once" is false. Fix (8 words): **"You paid before. The price has not fallen."**
8. **`a_plain`**: "Everything that comes here, I write down." A near-duplicate of `a_first` ("I will write you down") and `a_fall` ("Write it down. Someone must write it down."). A hero on a second visit hears the same idea twice in a row. Fix (7 words): **"The ice remembers. I keep its record."**
9. **`coffin.b` trace 1**: "Nothing inside. No bones, no dust. Nothing ever lay down in it." Over the fallback rubble, "nothing inside... no dust" reads wrong. Fix (13 words): **"Whatever was kept here left no bones behind. Nothing ever lay in it."**
10. **`candle.b` trace 1**: "Every stand is full. So this one was set down on the floor." The fallback for `q_candle_one` is a small `d_candles` stand, so the line calls a stand "set down on the floor" and contrasts it with the stands. Fix (13 words): **"Every stand is full. This one had to go in front of them."**
11. **`candle.b` trace 2**: "The oldest wax is black. No living hand lit that. Nor this new one." The hero cannot see that no living hand lit the new candle. That is the conclusion (the dead light the candles), stated rather than left for the player to reach. Also, "this new one" is said three tiles from it. Fix (13 words): **"The oldest wax is black. Nobody alive lit that. The new one, then?"**
12. **`camp.n9` trace 2**: "All nine were slept in. The bedding is thrown back, as if for morning." "Thrown back" is a detail only the painted blanket shows. The fallback is straw. Fix (12 words): **"All nine were slept in. Nobody rolled the bedding up that morning."**
13. **`heap.a` / `heap.b` trace 1** ("None of them is eaten...", "...Not one has been gnawed."): with `S.still` on, or a sheet not loaded, the bodies fall back to `d_bones`, and "none eaten" over five bone piles is false. Condition fix for the coder, keeping the lines: place trace 1 only when the bodies are drawn from death frames, the same way `coffin.b` trace 2 is gated on `q_coffin_lid`. If the lead wants a line instead, for `heap.a` (13 words): "Laid out in a row, all facing one way, like goods for market."
14. **`hatch.a` / `hatch.b` trace 1** ("...The bars are bent from the other.", "...Whatever bent these bars was pushing up."): the fallback `g_grate` shows no bent bars. Condition fix, keeping the lines: gate trace 1 on `q_hatch`, as the lid trace is gated. Note for the lead: without `q_hatch` this recipe has no visible anomaly at all.
15. **`frost.b` trace 2**: "A stride of bare floor between frost and flame. Somebody kept count of the rest." It is unclear what "the rest" refers to. Fix (15 words): **"One stride of bare floor left between frost and flame. Someone was watching it close."**
16. **`still.b` trace 1**: "No oil left in it. Their faces are still lifted to where it shone." Stands only turn left or right, so no face is shown lifted. Fix (14 words): **"No oil left in it. Their faces are still turned to where it shone."**
17. **`y1.hook`**: "Fresh ink, in a hand from the old pages. It is to you." "The old pages" most naturally means the clerk's pages (6 to 13), which reads as Pell writing fresh notes down here. That misleads, and it brushes against the Pell thread. Fix (11 words): **"Fresh ink, in a captain's hand. It is written to you."**
18. **`y2.t`**: "...The Keepers asked me to turn back, and they were right to ask. I would not have listened either." The Keepers did ask her and she did not listen, so "would not have" is the wrong tense. Fix: replace that sentence with **"I did not listen either."** (48 words in all).
19. **`y3.t`**: two slips. "This is the last oil I can spare" is contradicted by the oil she keeps leaving on 23 and 24 on later descents. "I ask nothing... Come with your lamp lit" asks something right after saying she asks nothing, and the hook ("She asks nothing of you") makes the clash plain. Fix (44 words): **"Here is oil, while I have it. I am tired, and I am afraid of what I will do when you come. I will do it. Better to fight you than to find you standing empty. I ask nothing of you. I promise nothing."**
20. **PROVENANCE `legion`**: "...The founder kept the smaller for himself." Next to "the Keepers' bell", "the founder" reads as the founder of the Keepers, which means Orrin, a name provenance must never touch. Fix (16 words): **"Cast from the same pour as the Keepers' bell. The bellfounder kept the smaller for himself."**

### Clean (one line each)
- Orrin: clean apart from `o_low`. `o_fall2` correctly needs a previous kill, because `bossFell` picks before `won++`.
- The Archivist: clean apart from `a_mid` and `a_plain`. `a_known` and `a_fall2` fit his job as witness.
- The Smith-King: clean apart from `s_died`. He is proud with no regret, and his only "king" is under `known:1`.
- Ysolde's boss lines: clean. There is no `first` and no line without `if`, and all fit a fight after an ending.
- Traces: `coffin.a` trace 2, `candle.a`, `camp` n6/n5/n4, `heap` trace 2, `frost.a`, `extract`, `hatch` trace 2 and `still.a` are clean. `hatch.b` trace 2 comes close to echo 20 but shows it rather than retelling it. The art prompt's "pages blank" on the lectern is harmless at sprite size.
- `seen` and `oil` are clean.
- The other 54 PROVENANCE lines and all 6 SET_PROVENANCE lines are clean. Counts: Wren 1, Odo 1, Merrow 1, Lucky 1, Dagna 1, Smith-Kings 1. "Hollow" is only under `crown`, and no banned name or effect text appears.

### Answers to the writer's two flags
- **Inventing small facts about Wren and Odo**: acceptable in principle when the fact comes before the descent, fits the echoes and implies no fate or source. The two lines as written fail on one phrase each: "all the way down" (Wren) and "the camp says" (Odo). See items 3 and 4.
- **`coffin.a` trace 1 over rubble**: not acceptable as written while the fallback is what ships. Use the fix in item 2, which holds for both art sets.

## Painter's log

(empty)

## Build log (coder)

(empty)
(coder, Opus worker, 2026-12-08; entries in order)
- Step 0: read the brief, PLAN rules and code map, the STAGE39 build log. `src/01d-presence.js` does not exist yet (writer working in parallel); polling for it while I read the code. Snapshot of src/ and test/ before any change kept outside the tree for diffing.
- Step 1 (code, first pass) done, builds, smoke-tested headless. New `src/03e-presence.js`: boss voices (`bossF/bossKnown/bossShown/bossName`, `bossCtx/bossOk/bossPick`, `bossMeet` from `flairIntro`, `bossSay` mid/low, `bossFell` from `storyBoss`, `bossDied` from `hollowAtDeath`, third banner line `bossLineDraw`, `G.slainShown` for the death screen), Ysolde ahead (`yaOk/tilePath/yaSetup/yaUpdate`, oil in `G.items`, shard prop, reader key `y1..y3`, Chronicle entries), scenes (`SCENE_RECIPES` with all 16 variants, `scenePlace` from `dressFloor` on its own stream, `sceneFits/sceneLay`, traces, chains, bodies and stands drawn by `sceneDrawS`), provenance (`provText/setProvText/provHTML`), Guide sentence. One-line hooks in 03b-story, 03d-voices (kicker, `y` notes, `shardRead`, `bossDied`), 03-world (dressFloor, kill/enrage banners, `bossVoiceTick`, oil pickup, `slainShown`), 04-render (boss bar name, oil drawing, no minimap mark for traces), 04b-flair (intro name/line, lights, dead/flame/sc dressing, chains, `q_` art without white copy, `q_hatch` decal size), 05-ui (death screen, card and Codex provenance), 02b-log (six counters), style.css (`.prov`).
- Decisions beyond the brief (step 1): (a) the brief's Fit forbids a torch foot in a scene's box, but nearly every room 7 wide has a wall torch over its top row, so the two back-wall recipes (coffin.a, candle.b) never fitted (0 in 30 floors). A torch over a scene is now taken down instead (light only). (b) Props and hazards must also stay a tile clear of the box (a chest was standing inside the candle field in a shot). (c) When the room's centre does not fit, the origin may slide one tile (both axes, anchor `c`) or two tiles along the back wall (anchor `t`): same picture, off centre. Measured natural placement with no trace seen: Crypt 70 to 100% of floors, Caverns/Vault/Hellforge 80 to 100%, Abyss 35 to 60% (many hazards there). (d) `dead` pieces get the dark copy at 72%, not 55%: at 55% the alt campfire still read as lit. Stands get it at 60% (85% unlit), not 50%: at 50% they read as live monsters. (e) `coffin.b` trace 2 speaks of the lid, which the fallback does not draw (writer's note): that trace is not placed while `q_coffin_lid` has no picture. (f) A test switch `window.__noPresence` turns placement off, to prove the floor's own random stream is untouched.
- Step 2: `test/presence.py` written (sections 1 to 8 of brief section 9, plus every-variant screenshots and pixel mode; 70 s alone) and added to `test/all.sh` after `voices`. With the writer's file as of its log (all four blocks): every check passes. Fixed on the way: the shard could not be picked up once her light had gone out (the pickup sat behind the light's early return); a nudged stand could leave its room; the Chronicle dropped a note's "new" mark for chapters not open. Decisions: (g) the spoken line under the plate is drawn at 0.13 of the plate's height, not 0.1 (0.1 is 11 px on a 390 px phone, smaller than the toasts); (h) bodies in the heap recipe are standing pieces in `m.dressS` drawn from the last death frame (not pushed into `FL.bodies`), so they need no re-push after the map reset and sort with the room; (i) the 'lid' word check exempts `coffin.b` trace 2, whose subject the brief sets as the coffin's lid. `art/presence10.py` written and dry-run on a fake 16-cell sheet (outside the tree): cuts, dims the hatch, re-saves at q80; a build with those fake pieces drew every recipe from them and passed sections 4 and 5. Sheet 128 has not arrived; nothing from it is in `art/out`.
- Writer-text notes (not edited): `coffin.b` trace 2 (the lid) is skipped while `q_coffin_lid` has no picture, as the writer offered. `coffin.a` trace 1 ("This one was not broken into...") stands over rubble in the fallback, which looks broken: true of the painted open coffin, a little off for the fallback. No line breaks a limit or shape.
- Step 3: writer's file unchanged since 13:58 and its log lists all four blocks checked; sheet 128 not arrived. Rebuilt once (3,433,900 bytes artifact, 3,434,784 web; was 3.38 MB in 3.9: the text and code add about 55 KB) and started the whole suite at 14:37.
- Step 4: whole suite on that one build, against shots/log-baseline-382 plus voices: run, ui, p1, p2, p3, fuzz, tut, inv, autoeq, story, flair, flair5, balance, looks, doll, v28, frame, pilot, anim, anim2, anim3, hero, elite, ally, joelle, joelle2, powers36, loot36, reward, voices clean; p4, log, boons, cam, offhand one benign False each and story2 two (its state lines), all as baseline; presence 0 False, ERRORS []. Two needed a second look: place ("a tap skips the card" under load; clean alone, as it was flaky in 3.9) and codex (one random-roll spot check per run: reaper, assassin, deathmark or orbit; its fights are on floor 12, where 3.10 places nothing; the 3.9 build run four times from the snapshot failed "reaper resets cleave" once the same way). No page errors anywhere.
- Step 5: sheet 128 had not arrived when everything else was done and tested (14:50): finished without it. Every recipe draws from existing art; `art/presence10.py` is ready (`python3 art/presence10.py`, then rebuild; `--skip` leaves out a failed cell). When it comes: cut, LOOK at `art/out/q_*.png`, rebuild, run `python3 test/presence.py` and look at `shots/presence-scene-*.png` (painted) and `shots/presence-alt-*.png` (sheet blocked, four recipes). `coffin.b` trace 2 starts appearing once `q_coffin_lid` exists.
- Files copied to /home/claude/emberdeep/source/ (src/*.js including the writer's 01d-presence.js and the new 03e-presence.js, style.css, index.tpl.html; test/*.py with the new presence.py, all.sh; art/presence10.py; this file as STAGE310.md). Nothing committed or deployed; VERSION untouched; PLAN.md's Status left to the lead.
- Not tested, only a phone can tell: whether each anomaly reads at arm's length (the fallbacks are weakest for the coffin rank, where rubble stands for the open coffin, and the camp, where straw stands for slept-in bedding); whether the light ahead is noticed at all; whether the 14 px spoken line can be read in the 2 s it is up.
