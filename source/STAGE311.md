# Emberdeep 3.11 "The Company": build brief

Third release of the lore overhaul. Scope was settled with Kevin and in a debate with ChatGPT that ended in consensus; this brief refines it and drops nothing. Ships as **3.11.0**. No new art sheet is needed (section 9: four spare cells of sheet 129 are cut; an optional sheet 131 is written up in case Kevin wants it). No canon text changes: every string in `src/01b-lore.js`, `src/01c-voices.js` and `src/01d-presence.js` stays word for word.

Four workers use this file: a **writer** (fills `src/01e-company.js`, nothing else), a **coder** (everything else; reads `01e-company.js`, never edits its text), a **checker** (reads the lines against section 2 and the limits) and, only if Kevin asks for sheet 131, a **painter**. Each appends to its log at the bottom after every step.

Acceptance test for the whole release: **a hero on floor 11 finds a boot by the stair up and gets one line about a man who was climbing; back at camp the Chronicle shows nine names with one more candle lit; the same hero, having read the clerk's last page, heard about the gambler's gloves and found one torn page, opens the Ledger, taps "Pell, the Company's clerk", taps two traces, confirms, and at the next visit the gambler answers to his name. All of it in under 15 seconds of Ledger time, and a player who never opens the Ledger loses nothing.**

---

## 1. What 3.11 delivers

A. **The Company roll.** Nine names on a page of the Chronicle, each with a candle. Four are found as a token on the floor where that person fell (floors 11, 11, 12, 15), three at the existing Last Camp (floor 7), one by meeting her (floor 25), one by naming him. Each find gives one line on how they ended. One lit candle per found name on the camp painting. All nine: a small boon for good.
B. **Ten shards.** Short hidden notes, marked only by a faint glint: carried by a named monster, at a dead end, or behind a cracked wall. They fill gaps and five of them contradict a main echo. Three carry the glove trail.
C. **The Ledger and "Name the truth".** A board of at most six clue chips per open question. Tap an answer, tap two clues, confirm. Two boards ship: "Who sealed the stair?" and the hidden "Who is Lucky?".
D. **Invoke.** Every named truth (and four plain facts) has one Invoke button. Two places answer in 3.11: the Bone King's lair, and the death screen when the dark has lied. Everywhere else: "Nothing answers."
E. **Who is Lucky.** Naming him starts his confession over the next camp visits, Merrow's side of it, a changed plate and changed bets, and three new clerk's pages.
F. Tests, old saves, pixel mode, play-log events.

Not in 3.11 (3.12): boards for chapters II to V, the other four invocations, endings changing the world, anything below floor 25.

## 2. Canon sheet (binding for every new line)

STAGE39 section 2 and STAGE310 section 2 hold in full and are not repeated word for word; the facts a 3.11 line can touch are restated here. Where a fact is marked NEW it is decided here and binds later releases.

Time: the Lantern Company went down **sixty years ago**. Orrin and the first Keepers are **centuries** older. The Smith-Kings older still (an age); the Vaultwrights after them; their last, the Archivist, did not die and has kept the record since.

- **The world**: hearths are going out, winters run long. The camp sits at the mouth of the Emberdeep by the Last Fire.
- **Orrin**: first down, came back without the Flame, hands burned to the bone, locked the stair, founded the Keepers. He is the Bone King (floor 5). He rises every time the stair is threatened. Nobody at camp knows the Bone King is Orrin. He saw what is under the Flame and will not say what. He remembers nine with lanterns passing him and says nothing of what became of them.
- **Keepers**: buried standing, facing down the stair; a candle for each of their dead; the bell; "turn back". One coffin is open from the inside: Orrin's.
- **Merrow**: the Keepers' bell-warden who rang the bell when the nine came down. NEW: he was nineteen. He was still at the head of the stair, days later, when one man came back up alone at dusk. He rang nothing, asked nothing, and has traded beside that man for sixty years. He knows nothing below the Crypt except what that man told him, which was nothing.
- **Dagna**: last of a Smith-King line; knows the family "sold fire"; nothing else.
- **The Hollow**: under the Flame; speaks only at death; lies sometimes; never gives advice or rules. NEW: when a lie is answered with the truth it does not argue. It concedes in one line and is not ashamed. When the hero held a truth and did not use it, it says so once, coldly, without saying what the hero should have done.
- **Bosses**: as STAGE310 section 2 ("What each boss knows"). Correction carried from the 3.10 checker: only **two** lanterns reached the Archivist's door (Ysolde and Idony), not four.
- **Ysolde ahead, her three notes, the scene canon** (nine bedrolls: slept-in count 9, 9, 6, 5, 4 on floors 6, 8, 10, 11, 13): as STAGE310.
- Below the Crypt nobody at camp knows anything. **Lucky knows nothing below floor 13**, before or after he is named.

### The Lantern Company: the full roll (NEW where marked; binding)

Nine people, nine lanterns. They broke the Keepers' seal at dawn, sixty years ago.

| # | Name | Role | One human detail | Token | Where found | How placed | How they ended (content of the one line) |
|---|---|---|---|---|---|---|---|
| 1 | **Ysolde Varn** | captain | Slept in her gloves (NEW). Counted every step down. | her lantern, still lit | floor 25 | not an object: the entry fills the first time the hero meets her | Alive. She has fed the Flame for sixty years. |
| 2 | **Pell** | clerk | Wrote everything down. Lost a week's pay to Wren on a bet (NEW). | a quill in its inkwell | the camp | not found: filled only by naming Lucky | Came back up the stair alone. He has sat at the Last Fire ever since. |
| 3 | **Tam** | shield-bearer | Sang at the camps. | his shield | floor 7 | the existing remains of "The Last Camp" | Held the mouth of the soft tunnel so the others could run. |
| 4 | **Wren** | best shot, 17, the youngest | Bet on everything. | her bowstring | floor 7 | the existing remains | Would not leave Tam and Odo. She stayed in the soft tunnels with them. |
| 5 | **Odo** | cook and chirurgeon | Cooked the bat. | his cooking knife | floor 7 | the existing remains | Went back for his kit. |
| 6 | **Corwin** (NEW) | lamp-man: carried the oil, trimmed the nine wicks | Counted the lanterns aloud every night, and said "nine" long after it was not. | an empty tin oil flask | floor 11 | **main path**, about halfway from the start to the stairs | Sat down on the cold stair to trim a wick and did not get up. The cold, nothing else. |
| 7 | **Sefa** (NEW) | pathfinder: walked first, with rope and chalk | Chalked a small bird at every turning, "so we can find the way home". Wore the same bird in brass on a cord. | the brass bird on its cord | floor 12 | **dead end**, at the foot of a frozen figure | Walking first, as always. The frost took her between one step and the next, among the old army. |
| 8 | **Brant** (NEW) | pack-man: the strongest, carried the heavy load | Could not read. Had Pell read him his sister's letter every week. | his boots, set side by side, toes to the stair up | floor 11 | **the start room** (where the hero arrives: the foot of the stair up), with a small dead fire and one laid-out place | Died on the way up, at the foot of the stair, wrapped in a cloak that was not his. |
| 9 | **Idony** (NEW) | the Captain's second: sword, twenty years at her side | The only one who called her Ysolde. Mended everyone's boots. | her sword, laid across a threshold | floor 15 | **main path**, two tiles outside the Archivist's lair | Held the Archivist's door so Ysolde could pass. She did not follow. |

The order of the fall (unchanged): Tam and Odo lost in the soft tunnels on floor 9, Wren would not leave them: six go on with five lanterns (Ysolde, Pell, Corwin, Sefa, Brant, Idony). Corwin on 11. Sefa on 12. Four reach 13. Pell leaves on 13 and Brant with him; Brant dies on 11 on the way up. Idony on 15. Ysolde alone from 16.

**Brant's remains show he was going up** (three things, all on screen or in the line): they lie in the room the hero arrives in, the top of the floor; the boots point at the way up; the cloak over him was not his and the fire beside him is one night's small fire, burned to the end. Someone sat with him and then left. No line says who.

**Tam, Wren and Odo** died on floor 9 and "have come back to the fire" on floor 7 (canon, unchanged). Their roll entries fill when the hero lays each to rest there. The omen, its text and `COMPANY` are not touched. Their new one-line fates must agree with `COMPANY`.

### What Pell confesses (NEW; binding for the confession chain, in this order)

1. Yes. He is Pell. No joke, no wager.
2. The gloves. She gave them to him on the thirteenth floor and told him to keep writing.
3. He could not go one more floor. He went up in the night, against her order.
4. Brant climbed with him. Brant asked him to read the letter one more time on the way.
5. Brant died on the eleventh, at the foot of the stair. Pell left him his cloak and kept climbing.
6. Merrow was at the top, nineteen, the bell rope still in his hands. Neither said a word about it for sixty years.
7. He bets against everyone who goes down so that he never has to hope again.
8. He stopped writing the day he came up. He has asked Merrow for ink.

**What he never says, in any line or page**: anything below floor 13 (he does not know that Idony died, that Ysolde lives, what the Flame is, who the Archivist is). He never asks the hero what they found below, and one line may say why: he does not want to be told. He never says whether she forgave him, never says he is sorry in those words, never pleads. He never says how she looked at him when he left: **he did not see her; he went while they slept**.

**What stays unsettled, for good**: whether Ysolde's "Pell is gone" (echo 16) meant dead or deserted. She woke to two empty places and did not look for tracks. No line, shard, page or boss may say what she believed. Also unsettled: whether Pell could have saved Brant; whether Tam was sacrificed (one shard says she sent him ahead on purpose; `COMPANY` says he held the tunnel so the others could run; both stand).

His humour does not return at once: beats 1 to 6 hold no joke. Beat 8 may hold half of one.

### Voice rules for every line

Plain words, short sentences, dark and warm, no modern slang, no jokes that break the world, no exclamation marks, no rules text, no stat numbers, no digits (number words). Nothing from any real business. Each line stands alone. A shard is a scrap in one person's hand, never a narrator. The Ledger's own words (labels, answers) are dry and exact, a clerk's.

## 3. How the game does it today (3.10.1)

Line numbers move: search by name.

- **Saved story state** (`storyDefaults`, 03b-story.js; `presenceDefaults`, 03e-presence.js): `e` echoes, `o` omens, `s` sparks, `b` boss answers, `nw` new marks, `ur` unread keys, `hw` whispers heard (id -> death number), `lastHw`, `cv` camp visits (`n`, `seen` id -> visit, `cur`), `since`, `bet`, `bv` boss voice by floor, `ya`, `ys` (shard id -> floor found), `tr` (trace id -> times read), `sc`. `P.v` is 5.
- **Reader** (03d-voices.js): `readDoc(k)` by first letter: `e` echo, `b` answer, `o` omen, `y` Ysolde's notes (`yaDoc`), `c` the Company at the Last Camp. `urFloor`, `urMark`, `urList`, `openRead(keys, src)`, `readHTML`, `hookToast(txt, face, key, col)` (9 s, tap opens the reader), `toast(txt, col, ms, pic, onTap)`.
- **The Hollow** (03d-voices.js): `hollowAtDeath(D, lost)` from `die()` builds the context and calls `hollowPick(c)` (milestone, then `first`, then `hc`, then the most specific unheard, then general, then least recent); sets `G.hwT`, `s.hw[id]`, `s.lastHw`. `hollowShow()` fills `#deathHollow`. `hwLastText()` feeds the Chronicle's "The dark said" and `hollowFell()` (the floor 24 Hollow says it). Four `HOLLOW` lines carry `lie`: `h_lie1` (nobody came back up; echo 5), `h_lie2` (the Keepers never asked; echo 1), `h_lie3` (the bell was never rung; echo 4; `fMin: 4`), `h_lie4` (the lantern-bearers lost no one; echo 9; `fMin: 6`).
- **Camp** (03d-voices.js): `campLines()` reads `CAMP_LINES`; `campOk(L, ctx)` (an unknown `if` key never holds); `campPick` (highest `pri` eligible unseen, `once`, `after`, not within 10 visits); `campArrive(came)`; `atFireHTML()`; `campSceneExtra()` (Lucky's plate from `LUCKY_SPOT`, the speech mark); `campName(who)` / `campPerson(who)` read `CAMP_PEOPLE`. Glove lines that exist: `l_first` (its `more`), `m_idle5`, `d_idle4`, `m_first` (its `more`). "The Captain" slips: `l_cap1`, `l_cap2`. Floor 13: `l_13`, `l_d13`, `BETS.thirteen`. Bets: `vLines(k)` reads `BETS[k]`; `betOffer`, `betRowHTML`, `betT` (never 13).
- **Boss voices** (03e-presence.js): `bossF(e)`, `bossKnown(f)` (answer read), `bossShown(e)`, `bossCtx`, `bossOk`, `bossPick(f, at, e)`, `bossMeet(e, I)`, `bossSay(e, at)` (floors 5, 15, 20), `bossVoiceTick`, `bossFell`, `bossDied`. `BOSS_AT` already holds `'named'`; `prLines()` reads `BOSS_LINES`. `bossAI(e, …)` (03-world.js): `bossVoiceTick(e)`, then the enrage branch at 30% life (`e.enrage`, banner, `bossSay(e, 'low')`; enraged moves come every 2.4 s, not 4), then dash, charge, moves, melee.
- **Shards** (03e-presence.js): prop `{ k: 'shard', id }` in `G.props`, `STORY_PROP.shard`, taken by walking into it (`yaShardTake`: `s.ys[id] = floor`, `urMark`, hook, `logEv('shardFound')`), read as `yaDoc`, listed by `yaChron(C, open)`.
- **Traces**: `s.tr['coffin.a.1']` and so on; ids are `recipe.variant.n` (`sceneTraceIds`). No scenes in pixel mode.
- **Map** (`genFloor`, 03-world.js): rooms joined as a tree to the nearest connected room, plus two random corridors; `m.start`, `m.end` (the farthest room; the boss room on boss floors), `m.stairs`, `m.torches`. A room the main path does not cross is a dead end in practice. `addVault(m)` (40% of floors from 2): a 3 x 3 pocket behind one wall tile, `m.crack = { x, y, cx, cy, open }`, a chest inside; `openVault()` when the crack is struck (`breakProps`, the projectile wall test in `updateProjs`); the crack is drawn in `render` (dark pixels and a pale blink), the wall lip is hidden round it (04-render.js, the `v` test). `tilePath(m, ax, ay, bx, by)` and `roomAt(m, x, y)` exist (03e).
- **Named monsters**: `makeMini(e)` (28% of non-boss floors from 4, in the end room; `e.mini`, `G.mini`, a name from `MINI_A` + `MINI_B`); every non-boss floor from 2 has at least one elite (`makeElite`, `e.elite` 1 or 2). `killEnemy(e, o)` calls `storyKill(e)`.
- **The Last Camp** (`OM.camp`, 03b-story.js): three `remains` props with `who`; laying one to rest sets `p.used`, `urMark('c' + who)`, a hook with `COMPANY[who][0]`. Nothing per person is saved except the unread key; `s.o[7] === 2` means all three were laid to rest at least once.
- **Chronicle** (`chronHTML`, 03b-story.js): the intro, "n unread" with Read, "The dark said", the Descent slab, the ending, then one slab per chapter (`.chead` button with `data-act="chap"`, the question `<p class="q">`, entries, the answer). It is a tab in camp and in the dungeon panel (`tabsFor`), and the dungeon panel pauses (`openPanel`).
- **Modals**: `openModal(kind, page)` pauses in the dungeon; `renderModal` switches on `M.kind` (`read` uses `readHTML`); `closeModal`. Actions are in `ACT` (05-ui.js) by `data-act`.
- **HUD**: `#tr` is a column of three buttons at the top right (`#bBag`, `#bMenu`, `#bPortal`), 84 px wide. **Death screen**: `#death` holds `h2`, `#deathHollow`, `#deathTxt`, `#bRise`; `showDeath(lost, hc)`.
- **Camp painting**: `CAMP_SPOTS` (01-data.js), `LUCKY_SPOT`, `PEOPLE_SPOT` (03d), `CAMP_HERO`, `CAMP_FOLK` (03f): all in % of the scene.
- **Art on hand**: `i_boots i_sword i_amulet i_shield i_dagger_l i_gloves i_ring i_tome`, `c_key c_shard`, `p_echo p_lamp p_lamp_lit p_bell p_statue p_grave p_stairs`, `q_coffin q_coffin_open q_candle_one q_bedroll q_bedroll_b q_fire_dead q_lectern q_oil`, `d_candles g_snow g_stain g_cracks`, the faces atlas (`f_ysolde f_orrin f_keeper f_pell f_tam f_wren f_odo f_gambler f_trader` and more), the trophies atlas. Sheet 129's last row (`sp1` tin oil flask, `sp2` burning candle stub, `sp3` parchment roll, `sp4` quill in a brass inkwell) is painted, sits in `art/raw/129-odds.png`, and is **not cut** (`art/sight11.py` skips it).
- **Log**: `logEv(k)` counts only keys present in the `logS` defaults (02b-log.js).
- **A clash to know about**: `MINI_A` holds the name `'Ysolde'`, so a mini-boss can be "Ysolde the Flayer". Not changed here (section 4, not settled).

## 4. Decisions

1. **Files.** Words: new `src/01e-company.js` (loads after `01d-presence.js`). Logic: new `src/03g-company.js` (loads after `03f-sight.js`). Small hooks elsewhere. New saved state lives in `P.story`; `P.v` stays 5.
2. **The roll** is nine fixed entries. An entry is **found** by: `token` (Corwin, Sefa, Brant, Idony), `rest` (Tam, Wren, Odo: laid to rest on floor 7), `met` (Ysolde: the first meeting on floor 25), `named` (Pell). Names the echoes already give (Ysolde, Pell, Tam, Wren, Odo) show unlit before they are found; the four new names show as a blank line until found. The roll page appears in the Chronicle once echo 6 is found ("Nine of us"), or at once for a hero who has already found anyone.
3. **Tam, Wren, Odo.** No new object on floor 9 and no change to floor 7. The moment a remains is laid to rest the entry fills (`s.co[who] = 7`), silently: the omen's own hook is the feedback. A save with `s.o[7] === 2` has all three.
4. **Tokens** are walked into, like an echo. The find shows the fate line as a hook toast (tap: a reader page with role, detail and fate). No fight, no pause, no arrow, no minimap mark; only the glint. A token is placed on every visit to its floor until found, so a hero already past floors 11 to 15 finds every one by going back.
5. **All nine found**: "The Ninth Lantern", +2% damage and +2% life for good (the size of two sparks), through `storyMult`. It needs Pell named, so it is the reward for the whole release.
6. **Ten new shards** (`k01` to `k10`), beside Ysolde's three. Kept in the same store (`s.ys`), read in the same reader, listed in the Chronicle under the chapter they were found in. One placement kind each: named monster, dead end, cracked wall (section 7). At most one new shard on a floor. A shard is placed on every allowed floor of its band until found.
7. **The glint.** Drawn by code: a four-point sparkle, 0.16 tile, `#fff3b0`, on for 0.35 s every 2.6 s, peak alpha 0.55, with a phase of its own. Nothing else marks a token or a shard: no label, no arrow, no minimap dot, no light. It draws the same in pixel mode.
8. **Clues are worked out, not saved.** A clue is held when its source is: an echo found and read; a trace seen; a shard read; a boss answer read; a roll entry found; a camp line heard. So old saves hold every clue they have earned.
9. **Boards open by themselves and say nothing.** "Who sealed the stair?" opens when the hero holds two of its clues. "Who is Lucky?" opens when the gloves have been noticed in three places: echo 13 read, one glove line heard at the fire, one glove shard read. An open board puts a small dot on the Chronicle tab and on the Ledger button; no toast, no card.
10. **Naming.** One answer and two clues. A pair is right when it is one of the answer's listed proof pairs. Wrong: the one fixed line, selections cleared, and that **answer** is locked until the hero holds a clue of that board they did not hold at the wrong try.
11. **Foreseen / Understood.** Naming a chapter's truth before its boss has ever fallen to this hero (`!s.b[f]`) is **Foreseen**: 2 Soul Embers (150 gold if the forge is not yet open). After: **Understood**: 1 Soul Ember (60 gold). "Who is Lucky?" is simply **Named**; its reward is what follows.
12. **Naming reveals the name.** `bossKnown(f)` becomes: the answer is read **or** the chapter's truth is named. A Foreseen hero meets "Orrin, First Warden, the Bone King" on the banner the first time, and his `known: 1` lines apply.
13. **Invoke** lives in the Ledger: one button beside each named truth and each plain fact. The Ledger opens from the Chronicle tab (camp and dungeon), from a fourth button `#bLedger` in the HUD column (shown only once the hero owns a truth or a fact, or has an open board), and from a button on the death screen (same rule; never for a hardcore death). In the dungeon it pauses, as every modal does.
14. **Plain facts.** Four, each owned by reading one echo: "One came back up" (echo 5), "The Keepers asked" (echo 1), "The bell was rung" (echo 4), "The Company lost its own" (echo 9). They exist so that a lie can be answered before any truth is named. They sit under the named truths in the Ledger, each with Invoke. They are not clues and open no board.
15. **Orrin's name in the lair**: he holds for 4 seconds, says two short lines, and for the rest of that fight he **does not enrage**. Not needed to win: an enraged Orrin only acts more often. Once per fight. Details in section 8.
16. **The corrected whisper**: on the death screen, when the whisper shown is one of the four lies and the hero invokes a truth or fact listed against it, the line changes to the corrected line; "The dark said" shows the corrected line from then on, and so does the floor 24 Hollow.
17. **The accusing whisper**: at most once per truth, ever (and once in all for the four facts). It is owed after a missed invocation and is paid at a later death, in place of an ordinary whisper, never in place of a milestone, `first` or hardcore line.
18. **The teaching line**: Merrow, one line, pri 9, once, at the first camp arrival after any truth is named. It says a name is a thing to be said where it belongs. It does not say where.
19. **Lucky named.** Data-driven: the confession is eight ordinary camp lines (`pri: 8`, `once`, each `after` the one before, `if: { lucky: 1 }`), so one comes per visit, in order, with no scheduler. Merrow's four are the same kind, chained off the confession beats. After beat 1 has been shown: his plate on the painting and his name in the slab read **Pell**, his role reads "the clerk", the Trade heading reads "Pell · Gambler". Dagna and Merrow's old lines still say "Lucky": that is what they have called him for sixty years. His old jokes rest until beat 8 has been heard; five old lines that the reveal makes false never come back (list in section 5). His bets keep their rules and change their words.
20. **Pell's pages.** After beat 8, each return from a descent (not from the title) adds one page, three in all. They are unread notes at the Chronicle (the plate's count shows them) and are kept in the roll section. The clerk writes what he can see from the top: the hero going down and coming back.
21. **Pixel mode.** Everything works: tokens and shards draw a plain pale mark with the glint; the Ledger shows chips without pictures; the roll shows text and a drawn candle. Scenes do not exist in pixel mode, so the board "Who sealed the stair?" has a second source for its coffin clue (shard `k01`).
22. **No sheet 131.** Section 9.

### Not settled (for Kevin; the build goes ahead on the reading given here)
- **Ten new shards or ten in all.** Read as ten new, thirteen with Ysolde's three. If Kevin meant ten in all, drop `k02`, `k05` and `k09`.
- **A fourth HUD button.** The Ledger needs a way in during play. It appears only for a hero who has something in it. If Kevin wants the HUD untouched, the way in is Hero, Chronicle, Ledger (three taps) and `#bLedger` is cut.
- **Hitting Orrin while he holds.** Allowed, and he does not answer it. Kevin may prefer the hero to be held too.
- **"Pell" on the plate.** Decided yes, after the first beat. The other two still call him Lucky.
- **Tokens from item icons.** Brant's boots, Sefa's bird and Idony's sword use inventory pictures, which also lie on the floor as loot. The glint and the small scene round them are what tell them apart. Only a phone will say if that is enough; sheet 131 (optional) fixes it.
- **The Ninth Lantern at +2%** is a guess at "small".
- **`'Ysolde'` in `MINI_A`**: a mini-boss can carry her name. Not touched; a shard is never given to a carrier with that name. Kevin may want the name out of the list.
- **Soul Embers on floor 5** mean nothing to a new hero, hence the gold fallback.

## 5. Data file: `src/01e-company.js` (writer fills, coder reads)

The coder puts a stub with these exact shapes in place first. Limits are hard (a test fails the build). Words are counted as in `test/voices.py` (split on spaces).

**Limits**: roll `detail` 20 · roll `fate` 16 · shard `t` 50 · shard `hook` 14 · shard `title` 8 · shard `by` 6 · clue `label` 4 · answer `label` 6 · truth `t` 12 · truth `say` 20 · fact `t` 8 · boss `named` line 8 · corrected whisper 15 · accusing whisper 15 · confession line 25 · Merrow's and Dagna's lines 22 (their `more` 22) · Pell on the dead 25 · page `t` 50 · page `title` 8 · teaching line 22 · bet line 14 · boon line 12.

```js
/* ============ THE COMPANY (3.11): the roll, the shards, the Ledger, Invoke, Pell ============ */

// ---- Fixed by the planner. The writer does not change these blocks. ----
// how: 'met' (first meeting on floor 25) · 'named' (Lucky named) · 'rest' (laid to rest on floor 7) · 'token' (found on floor f)
// face: a cell of the faces atlas. sym: the picture when there is no face, and on the floor for a token. alt: the picture when sym is missing.
const ROLL = [
  { id: 'ysolde', name: 'Ysolde Varn', role: 'captain',                 how: 'met',   f: 25, face: 'ysolde', sym: 'p_lamp_lit' },
  { id: 'pell',   name: 'Pell',        role: 'clerk',                   how: 'named', f: 0,  face: 'pell',   sym: 'k_quill',  alt: 'i_tome' },
  { id: 'tam',    name: 'Tam',         role: 'shield-bearer',           how: 'rest',  f: 7,  face: 'tam',    sym: 'i_shield' },
  { id: 'wren',   name: 'Wren',        role: 'best shot, the youngest', how: 'rest',  f: 7,  face: 'wren',   sym: 'k_string', alt: 'i_ring' },
  { id: 'odo',    name: 'Odo',         role: 'cook and chirurgeon',     how: 'rest',  f: 7,  face: 'odo',    sym: 'k_knife',  alt: 'i_dagger_l' },
  { id: 'corwin', name: 'Corwin',      role: 'lamp-man',                how: 'token', f: 11, sym: 'k_flask',  alt: 'q_oil',    token: 'An empty oil flask',        place: 'path' },
  { id: 'sefa',   name: 'Sefa',        role: 'pathfinder',              how: 'token', f: 12, sym: 'k_bird',   alt: 'i_amulet', token: 'A brass bird on a cord',     place: 'deadend' },
  { id: 'brant',  name: 'Brant',       role: 'pack-man',                how: 'token', f: 11, sym: 'k_boots',  alt: 'i_boots',  token: 'A pair of boots, set down',  place: 'start' },
  { id: 'idony',  name: 'Idony',       role: "the Captain's second",    how: 'token', f: 15, sym: 'k_sword',  alt: 'i_sword',  token: 'A sword across a threshold', place: 'door' },
];
const LEDGER_FIXED = { wrong: 'These traces do not establish that.', nothing: 'Nothing answers.', stale: 'Nothing new to set beside this yet.' };
// what proves what. from: any one source is enough.
//   echo: n (found and read) · trace: [ids] · shard: [ids] (read) · boss: f (answer read) · roll: id · camp: [line ids heard] · flag: a key of P.story.lg
const CLUE_FROM = {
  oath:     { from: { echo: 5 }, sym: 'c_key', src: 'An echo, floor 5' },
  coffin:   { from: { trace: ['coffin.a.1', 'coffin.a.2', 'coffin.b.1', 'coffin.b.2'], shard: ['k01'] }, sym: 'q_coffin_open', alt: 'p_grave', src: 'Seen in the Crypt' },
  standing: { from: { echo: 3 }, sym: 'q_coffin', alt: 'p_grave', src: 'An echo, floor 3' },
  warning:  { from: { echo: 1 }, sym: 'p_stairs', src: 'An echo, floor 1' },
  candle:   { from: { echo: 2, trace: ['candle.a.1', 'candle.a.2', 'candle.b.1', 'candle.b.2'] }, sym: 'q_candle_one', alt: 'd_candles', src: 'Seen in the Crypt' },
  hands:    { from: { boss: 5 }, face: 'orrin', src: "The Bone King's answer" },
  lastpage: { from: { echo: 13 }, sym: 'k_quill', alt: 'i_tome', src: 'An echo, floor 13' },
  gloves:   { from: { shard: ['k04', 'k06', 'k08'] }, sym: 'i_gloves', src: 'A torn page' },
  atfire:   { from: { flag: 'gl' }, face: 'gambler', src: 'Heard at the fire' },
  nines:    { from: { camp: ['l_d2', 'l_s_rat', 'l_s_goblin', 'l_s_skel', 'l_b5', 'l_deaths9', 'l_deaths18', 'l_idle1', 'l_idle4', 'l_idle9'] }, sym: 'p_coin', src: 'Heard at the fire' },
  thirteen: { from: { camp: ['l_13', 'l_d13'], flag: 'n13' }, sym: 'p_stairs', src: 'Heard at the fire' },
  captain:  { from: { camp: ['l_cap1', 'l_cap2'] }, face: 'ysolde', src: 'Heard at the fire' },
};
// open: 2 = any two clues held; 'gloves' = echo 13 read + flag gl + a glove shard read. boss: the floor whose name the truth reveals.
const BOARDS = [
  { id: 'orrin', ch: 0, boss: 5, q: 'Who sealed the stair?', open: 2, clues: ['oath', 'coffin', 'standing', 'warning', 'candle', 'hands'],
    answers: ['a_orrin', 'a_keepers', 'a_king', 'a_company'], right: 'a_orrin', proof: [['oath', 'coffin'], ['oath', 'hands'], ['coffin', 'hands']] },
  { id: 'pell', ch: -1, q: 'Who is Lucky?', open: 'gloves', clues: ['lastpage', 'gloves', 'atfire', 'nines', 'thirteen', 'captain'],
    answers: ['a_pell', 'a_keeper', 'a_tam', 'a_nobody'], right: 'a_pell', proof: [['lastpage', 'gloves']] },
];
const FACT_FROM = { f_back: 5, f_asked: 1, f_bell: 4, f_lost: 9 };   // fact id -> the echo that gives it
// which truths and facts answer which lie (the first one the hero owns is used)
const LIE_BY = { h_lie1: ['orrin', 'pell', 'f_back'], h_lie2: ['f_asked'], h_lie3: ['f_bell'], h_lie4: ['f_lost', 'pell'] };
// 01c lines the reveal makes false: never picked again once Lucky is named
const PELL_RETIRE = ['l_first', 'l_cap1', 'l_cap2', 'm_idle5', 'd_idle4'];
// shards: band = floors it may lie on · at: 'monster' | 'deadend' | 'wall' · glove: carries the glove trail · face: faces atlas cell or null
const SHARD_AT = {
  k01: { band: [1, 5],   at: 'wall',    face: 'keeper' },
  k02: { band: [2, 4],   at: 'monster', face: 'keeper' },
  k03: { band: [6, 10],  at: 'deadend', face: 'ysolde' },
  k04: { band: [6, 9],   at: 'monster', face: 'pell', glove: 1 },
  k05: { band: [11, 15], at: 'wall',    face: 'wright' },
  k06: { band: [11, 14], at: 'deadend', face: 'pell', glove: 1 },
  k07: { band: [13, 14], at: 'monster', face: null },
  k08: { band: [16, 19], at: 'monster', face: 'ysolde', glove: 1 },
  k09: { band: [16, 20], at: 'wall',    face: null },
  k10: { band: [21, 24], at: 'deadend', face: 'ysolde' },
};

// ---- The writer fills everything below. ----
const ROLL_TEXT = { ysolde: { detail: '…', fate: '…' }, pell: { detail: '…', fate: '…', gone: '…' }, tam: {…}, wren: {…}, odo: {…}, corwin: {…}, sefa: {…}, brant: {…}, idony: {…} };   // 9
const ROLL_BOON = { name: 'The Ninth Lantern', t: '…' };
const SHARDS = { k01: { title: '…', by: '…', hook: '…', t: '…' }, … k10: {…} };          // 10
const CLUE_LABEL = { oath: '…', coffin: '…', standing: '…', warning: '…', candle: '…', hands: '…', lastpage: '…', gloves: '…', atfire: '…', nines: '…', thirteen: '…', captain: '…' };   // 12
const ANSWERS = { a_orrin: '…', a_keepers: '…', a_king: '…', a_company: '…', a_pell: "Pell, the Company's clerk", a_keeper: '…', a_tam: '…', a_nobody: '…' };   // 8; a_pell is fixed
const TRUTHS = { orrin: { t: '…', say: '…' }, pell: { t: '…', say: '…' } };              // 2
const FACTS = { f_back: '…', f_asked: '…', f_bell: '…', f_lost: '…' };                   // 4
const BOSS_NAMED = [ { id: 'o_named1', b: 5, at: 'named', t: '…' }, { id: 'o_named2', b: 5, at: 'named', t: '…' }, { id: 'o_named3', b: 5, at: 'named', t: '…', if: { wonMin: 1 } }, { id: 'o_named4', b: 5, at: 'named', t: '…', if: { diedMin: 1 } } ];   // 4
const HOLLOW_FIX = { h_lie1: '…', h_lie2: '…', h_lie3: '…', h_lie4: '…' };               // 4
const HOLLOW_ACCUSE = { orrin: '…', pell: '…', fact: '…' };                              // 3
const COMPANY_CAMP = [ /* camp lines in the CAMP_LINES shape; ids fixed below */ ];      // 14 to 20
const PELL_PAGES = [ { id: 'p1', title: '…', t: '…' }, { id: 'p2', … }, { id: 'p3', … } ];   // 3
const BETS_PELL = { offer: ['… {f} …', …], take: […], win: […], lose: […], back: […], thirteen: […], empty: […] };   // 3, 2, 2, 2, 1, 2, 1
```

### The roll (`ROLL_TEXT`, `ROLL_BOON`)

`detail`: the human detail from the table in section 2, in one plain sentence or two. `fate`: how they ended, from the same table. The `fate` is also the hook toast when a token is found, so it must stand alone and name the person ("Corwin sat down…"). Tam, Wren and Odo: the fate must agree with `COMPANY` and not copy its words. Ysolde's fate is shown only after the hero has met her: it may say she is alive and has fed the Flame for sixty years, and nothing about a lid. Pell: `fate` is shown only once he is named; `gone` is the one line under his unlit name before that, shown only when echo 16 has been read: it quotes the Captain's three words and adds nothing ("The Captain wrote: Pell is gone."). Brant's fate must carry the cloak that was not his. Sefa's must carry "first". No fate says who was to blame. `ROLL_BOON.t`: what the full roll gives, as the Chronicle's line, no numbers (the game adds them).

### Shards (`SHARDS`)

Each is a scrap in one hand. `title` is where or what it is, in an echo's style ("Torn from the clerk's book"). `by` is the signature line under it in the Chronicle ("the clerk's hand, unsigned"). `hook` teases and never retells. No floor numbers except "the thirteenth" where given below. No shard on floors 1 to 20 says "Hollow" or "lid"; `k10` does not either.

| id | Hand | What it says (content, binding) | Against which echo |
|---|---|---|---|
| `k01` | a Keeper of the first age | He helped carry the First Warden's coffin to its place in the rank. It weighed nothing. They sealed it anyway. No name but "the First Warden". | fills a gap (gives the coffin clue where there are no scenes) |
| `k02` | the bell-warden, a loose leaf (unsigned; it is Merrow) | He rang it. He was nineteen. The ledger says the dead did not stop them; it does not say the warden did not go down after them either. | fills a gap (echo 4) |
| `k03` | Ysolde, an order slip, sixty years ago | To Tam: take the soft tunnel first and hold its mouth; if the eggs wake, the rest go round. She sent him ahead knowing. Signed Y.V. | **contradicts** `COMPANY.tam` and echo 9 ("we lost Tam") |
| `k04` | Pell, a page he tore out | Wren bet him the Captain sleeps in her gloves. She does. **Fine old work**, her mother's, cut big even for her. He lost a week's pay. Light, the old Pell. | glove trail 1 (the words "fine old work" must appear: Dagna says them of Lucky's gloves) |
| `k05` | a Vaultwright, off the record | The tablet says they watched the frost take the army. One of them did not only watch: she ran out with a brazier. The frost took her too. They left her off the tablet. | **contradicts** echo 12 ("we watched") |
| `k06` | Pell, a second torn page | Her gloves are on his hands and swallow them. The stair up is behind him and he keeps looking at it. He wrote "last page" on the other one so that it would be true. No decision stated. | glove trail 2; **contradicts** echo 13 as his last page |
| `k07` | Idony, the only thing she ever wrote | Woke on the thirteenth to two places empty. Ysolde did not look for tracks. She said one word, "gone", and they walked. Idony does not say what she herself thinks. | fills a gap; **keeps echo 16 unsettled** |
| `k08` | Ysolde, sixty years ago | She gave her clerk her gloves on the thirteenth. Her mother's, cut big. She hopes they are warm, wherever they are. Nothing on whether he lives. | glove trail 3 |
| `k09` | a forge hand, scratched on slag | The ledger says they stopped sending men to look below. They did not stop. They sent the ones who owed. | **contradicts** echo 20 |
| `k10` | Ysolde, sixty years ago, not for the record | She tells the pages she stays to feed it. Some nights the reason is smaller: she cannot climb back past nine empty places. | **contradicts** the reason given in echo 24 |

A glove shard must name the gloves as the Captain's. None of the three says where the gloves are now.

### The Ledger's words (`CLUE_LABEL`, `ANSWERS`, `TRUTHS`, `FACTS`)

- `CLUE_LABEL`: the chip's name, four words at most, a thing and not a conclusion: "The First Warden's oath", "The empty coffin", "Buried standing", "The carved warning", "The kept candle", "His burned hands"; "The clerk's last page", "The Captain's gloves", "Gloves too big", "He counts in nines", "No bet on thirteen", "\"The Captain\"". These are the planner's drafts; the writer may better them but each must still fit what the source shows. `coffin` must hold for the scene and for shard `k01`. `gloves` must read "The Captain's gloves" and `lastpage` must hold the word "last page": the board's proof is named by those two.
- `ANSWERS`: six words at most. `a_orrin` must hold the name Orrin and that he still guards it ("Orrin, who guards it still"). The decoys must each be something a player on floor 5 could believe: `a_keepers` (the Keepers, after their founder died), `a_king` (a king buried with his crown), `a_company` (the Lantern Company, behind them). For Lucky: `a_keeper` (a Keeper who left the vigil: that is Merrow's story, a fair trap), `a_tam` (Tam, who held the tunnel), `a_nobody` (a gambler and nothing more). No decoy uses a name the player cannot have met.
- `TRUTHS.orrin.t`: the truth as the Ledger keeps it, twelve words: Orrin sealed the stair and is the one who guards it. `say`: shown once on the page that confirms the naming, twenty words, the Ledger's dry voice; it may point out that a name is now in the hero's keeping. It must not say where to use it. `TRUTHS.pell.t`: Lucky is Pell, clerk of the Lantern Company. `say`: the same kind of line; it may say the fire will be quieter tonight.
- `FACTS`: eight words each, flat: one came back up; the Keepers asked; the bell was rung; the Company lost its own.

### Orrin, named (`BOSS_NAMED`)

Four lines for the reserved `named` slot, eight words each, no quotation marks. He has been called by his name for the first time in centuries. He lowers his weapon and speaks as a Keeper to someone who knows what he is: of his duty, not of hatred. Two are said each time, one after the other, so any two must work as a pair in either order. `o_named1`, `o_named2`: no conditions. `o_named3` (`wonMin: 1`): the hero has killed him before and he rose. `o_named4` (`diedMin: 1`): he has killed the hero before. He may say his own name. He does not say what is under the Flame, does not say "Hollow" or "lid", does not thank, does not yield: the last word of any pair leaves the fight standing ("The oath stands.").

### The dark, answered (`HOLLOW_FIX`, `HOLLOW_ACCUSE`)

`HOLLOW_FIX`: one line per lie, fifteen words, the Hollow conceding the fact without warmth and turning it: for `h_lie1`, one did come back, and look what it made of him; `h_lie2`, they asked, once, and it has never needed to ask twice; `h_lie3`, it was rung, and the dead got up and stopped no one; `h_lie4`, they lost theirs, one soft tunnel at a time. `h_lie1`'s line must hold whether the hero answered with Orrin, with Pell or with the plain fact, so it names nobody. No line holds `Orrin`, `Pell`, a digit, or advice.

`HOLLOW_ACCUSE`: fifteen words each. The hero held a truth where it would have mattered and kept silent. `orrin`: about a name carried past the one it belonged to. `pell`: about knowing who sits at the fire and letting the dark say otherwise. `fact`: about having read the words and let them lie. No line says what to do, uses the word "invoke", "Ledger", "name it", "tap", or names anyone.

### The camp (`COMPANY_CAMP`)

Lines in the `CAMP_LINES` shape. New `if` keys: `truthAny: 1` (any truth is named) · `truth: 'orrin'|'pell'` · `lucky: 1` (Lucky is named) / `lucky: 0` · `roll: 'corwin'|…` (that entry is found) · `rollMin: n`. Ids and structure are fixed:

- `t_teach` (Merrow, `pri: 9`, `once: 1`, `if: { truthAny: 1 }`): the teaching line, twenty-two words. A true name is a thing you can say aloud, and some places answer it. It does not say which, and it does not say "Ledger" or "Invoke".
- `c1` to `c8` (Lucky, `pri: 8`, `once: 1`, `if: { lucky: 1 }`, `c2` `after: 'c1'` and so on): the confession, one beat each from the list in section 2, in order, twenty-five words each. `more` is not used. Beats 1 to 6 hold no joke.
- `cm1` to `cm4` (Merrow, `pri: 7`, `once: 1`, `if: { lucky: 1 }`): his side, twenty-two words. `cm1` `after: 'c2'`: he has known since the dusk a clerk came up alone. `cm2` `after: 'c4'`: two men who ran, one up and one not down, sharing a fire and never saying so. `cm3` `after: 'c6'`: he does not judge it; he rang a bell and stayed where he stood. `cm4` `after: 'c8'`: Pell asked him for ink; he had some; he has had it sixty years.
- `cd1` (Dagna, `pri: 6`, `once: 1`, `if: { lucky: 1 }`, `after: 'c3'`): optional, one line: she takes it the way she takes everything; he is still Lucky to her, and he still cooks on her fire.
- `pr_corwin`, `pr_sefa`, `pr_brant`, `pr_idony` (Lucky, `pri: 6`, `once: 1`, `if: { lucky: 1, roll: '<id>' }`; `pr_brant` also `after: 'c5'`): optional, Pell on his dead, twenty-five words: one memory of the person alive, from the detail in section 2. `pr_idony`: he knows only that she stayed; he says that and stops.
- `l2_idle1` to `l2_idle4` (Lucky, `pri: 2`, `if: { lucky: 1 }`, `after: 'c8'`): four new idle lines for a named Pell: quieter, dry, a clerk again; one may be about the gloves (he wears them still; they have never fitted).

Because `pri: 8` outranks nearly every reaction, the eight beats come on eight visits running unless a `pri: 9` line or `l_13` takes one. That is intended: this is the story of those visits.

### Pell's pages (`PELL_PAGES`)

Three, fifty words each, in order. `title` in the style of his old pages: "Lantern Company, clerk's page, begun again". Signed in the text ("Pell, clerk."). He writes what he sees from the top: someone going down, the time they are gone, whether they come back, what they carry. Tokens allowed: `{cls}` (the hero's class in lower case). Page 1: the first page in sixty years; his hand has forgotten the pen. Page 2: he keeps count of the hero's descents the way he kept the Company's; he has stopped giving odds in the margin. Page 3: he does not know how the record ends and, for the first time, means to be there to write it. No page knows anything below the thirteenth floor, asks about the Captain, or says the hero will win.

### His bets, after (`BETS_PELL`)

Same keys and tokens as `BETS` (no `early`). Used once beat 1 has been shown. The rules do not change: he still stakes against the hero reaching floor `{f}`. The tone does: no gloating, no "infants", and he would like to lose ("I still say you will not see floor {f}. I would like to be wrong."). `thirteen`: he still will not bet on it, and now says the hero knows why. Fourteen words each.

### Counts
ROLL_TEXT 9 (19 strings) · ROLL_BOON 1 · SHARDS 10 · CLUE_LABEL 12 · ANSWERS 8 · TRUTHS 2 · FACTS 4 · BOSS_NAMED 4 · HOLLOW_FIX 4 · HOLLOW_ACCUSE 3 · COMPANY_CAMP 17 to 22 (1 teaching, 8 confession, 4 Merrow, 0 or 1 Dagna, 0 to 4 on the dead, 4 idle) · PELL_PAGES 3 · BETS_PELL 13. About 2,300 words in all.

## 6. The Ledger (UI, for the coder)

One modal, `openModal('ledger')`, three pages kept in `UI.led = { page: 'home' | 'board' | 'done', b: boardId, a: answerId | null, c: [clueIds], msg: '' }`. It uses `#mcard` (class `ledcard`: parchment under `body.art`, the plain dark card otherwise). At 390 x 844 the card is 358 px wide with 16 px side padding: 326 px of content. Every tap target is at least 44 px high. Nothing in it glows, pulses or animates except a 0.15 s fade between pages.

### Ways in
- **Chronicle tab** (camp and dungeon): a full-width button "The Ledger" under the "n unread" row, with the small line "n open · n named". A dot when a board is open and unnamed.
- **Chapter pages**: when that chapter's board is open, the question line `<p class="q">` becomes a button of the same look with "· name it" after the question; once named it reads "· named" and shows the truth's `t` under it. A chapter with no board in 3.11 is unchanged.
- **In play**: `#bLedger`, a fourth button in `#tr` under `#bPortal`, text "Ledger", same look. Hidden until `ledgerHas()` (a truth or fact owned, or a board open). Tapping it opens the modal, which pauses.
- **Death screen**: `#bLedgerD`, a ghost button under `#bRise`, text "The Ledger", hidden unless `ledgerHas()` and not a hardcore death. `#bRise` keeps working at once.

### Page `home`
```
The Ledger                                   [display, 22 px]
What you can prove.                          [hint, 13 px]

OPEN QUESTIONS                               [kicker]
[ Who sealed the stair?            4 of 6 > ]   326 x 56
[ Who is Lucky?                    3 of 6 > ]   326 x 56

NAMED TRUTHS
[ Orrin sealed the stair, and guards…  ][Invoke]   text 226 x 56 · button 92 x 44
    Foreseen                                       [small, under the text]

PLAIN FACTS
[ One came back up.                    ][Invoke]
[ The Keepers asked.                   ][Invoke]

[                 Close                 ]   326 x 48
```
A section with nothing in it is left out. "n of 6" is clues held. With nothing at all (cannot happen through the buttons, can through a test): the one line "Nothing is written here yet." and Close.

### Page `board`
```
[<]  Chapter I                               back 44 x 44 · kicker
Who sealed the stair?                        [display, 20 px]

THE ANSWER
[ Orrin, who guards it still            ]   326 x 48, 8 px apart, up to four
[ The Keepers, after he died            ]
[ A king, buried with his crown         ]
[ The Lantern Company, behind them      ]

THE TRACES · choose two
[sym] The First Warden's oath   [sym] The empty coffin        157 x 72 each, 12 px gap,
      An echo, floor 5                Seen in the Crypt       two columns, three rows
[sym] Buried standing           [ · · not yet found · · ]
      An echo, floor 3
[ · · not yet found · · ]       [ · · not yet found · · ]

These traces do not establish that.          [only after a wrong try; 14 px, pale, no colour change]
[               Name it                 ]   326 x 52, disabled until one answer and two traces are chosen
```
- Kicker: "Chapter I" for a chapter board, "At the fire" for the hidden one.
- Answers are in a fixed order per hero (shuffled once by a seed from the hero's creation time, so the right one is not always first and does not move between visits).
- A chip: the symbol at 32 px (`pic(sym) || pic(alt)`, or `facePic(face, 32)`; none in pixel mode), the label in bold 14 px, the source in 12 px dim. A clue not held is an empty dashed box reading "not yet found": it cannot be tapped and shows no label. Chips are in the board's `clues` order.
- Tapping an answer selects it (gold edge) and unselects the others. Tapping a held chip toggles it; a third chip replaces the one chosen first. No selection is ever marked wrong.
- A **locked** answer (wrong before, nothing new since) looks like the others at 70% opacity. Tapping it selects nothing and puts `LEDGER_FIXED.stale` in the message line. It unlocks by itself when a new clue is held.
- Height: 56 + 28 + 4 x 56 + 28 + 3 x 84 + 28 + 60 = 676 px: it fits 844 without scrolling. `#mcard` scrolls on a shorter screen and the Name it button stays inside the card (not fixed).
- Three taps and Name it: under 15 seconds.

### Name it
- **Right** (the chosen pair is one of `proof`, in either order, and the answer is `right`): `s.lg.t[id] = { how: 'foreseen' | 'understood' | 'named', f: G.floor or 0, d: P.deaths }`, the reward paid, `logEv('truthRight')`, save, page `done`.
- **Wrong** (anything else): `s.lg.try[boardId + ':' + answerId] = [clue ids of this board held now]`, `UI.led.a = null`, `UI.led.c = []`, the message line shows `LEDGER_FIXED.wrong`, `logEv('truthWrong')`, save. No sound but the plain tap, no shake, no red. Choosing the right answer with a wrong pair locks the right answer like any other.
- An answer is locked while every clue now held on that board is in its saved list.

### Page `done`
The kicker ("Foreseen" / "Understood" / "Named"), the truth's `t` in display type, the `say` line, the reward as one small line ("2 Soul Embers" / "150 gold"; nothing for Pell), and one button "Done" back to `home`. The first time any truth is named nothing else is said here: the teaching comes from Merrow at camp.

### Invoke
Tapping Invoke beside a truth or fact closes the Ledger and calls `invoke(id)` (section 8). There is no confirmation, no description of what it will do, no cooldown shown. The button looks the same whether or not anything can answer.

### Saved state (`storyDefaults`, all default-safe; `P.v` stays 5)
```
co:  {}                      roll: id -> floor found (7, 11, 12, 15, 25; 1 for Pell, shown without a floor)
lg:  { t: {},                truths: id -> { how, f, d }
       try: {},              'board:answer' -> [clue ids held at the wrong try]
       inv: {},              truth or fact id -> times invoked to effect
       miss: {},             'orrin' | 'pell' | 'fact' -> { d: death count when owed } then 2 once said
       fix: {},              lie id -> the truth or fact that answered it
       gl: 0, n13: 0,        a glove line was shown at the fire · a "not thirteen" bet line was shown
       sp: {},               shard id -> times it has been placed (for taking turns)
       seen: {} }            board id -> 1 once it has been open (for the dot)
pc:  { pg: 0 }               Pell's pages written (0 to 3)
```
Shards stay in `s.ys`. Camp lines heard stay in `s.cv.seen`. The boon is worked out from `co`. Seeds for old saves, in `companyDefaults()`: `s.o[7] === 2` gives `co.tam = co.wren = co.odo = 7`; `s.bv[25] && s.bv[25].met` or `s.fin` gives `co.ysolde = 25`; `cv.seen` holding `d_idle4`, `m_idle5`, `l_first` or `m_first` gives `lg.gl = 1`.

## 7. Placement (tokens and shards)

All placement uses its **own** random stream, `mulberry32((floor * 7919 + m.w * 31 + m.rooms.length * 131 + m.rooms[0].x * 17 + m.rooms[0].y) ^ 0xC0FFEE)`, and runs in `companyFloor(f)` at the end of `storyFloor` (after `yaSetup`, before `dressFloor`), so monsters, loot, the layout and the dressing of every floor are exactly as in 3.10.1 for a fixed seed. Never in a rift, the daily trial, the tutorial or past floor 25.

**Main path**: `tilePath` from the start room's centre to the stairs (the end room's centre on a boss floor). **Path rooms**: rooms holding a path tile. **Dead-end room**: of the rooms that are not the start, the end, a boss room or a path room, the one whose centre is farthest from the start by walking distance; if there is none, the path room other than start and end whose farthest corner is farthest from the path. **Dead-end spot**: in that room, the free tile one in from the walls that is farthest from the room's nearest path tile.

Every placed thing joins `busy` in `dressFloor` (radius 1.6 for a token and its pieces, 1.1 for a shard) and keeps one tile clear of props, hazards and Ysolde's stands (nudged up to two tiles; if nothing fits, that thing is not placed on this visit).

### Tokens
Placed whenever the hero enters that floor with `!s.co[id]`. Prop `{ k: 'token', who, x, y }`. Found within 0.8 tile, in a fight or not.

- **Corwin, floor 11, `path`**: the first path tile at or past 55% of the path that lies in a room other than the start, the end and the scene room. Dressing (standing pieces, never blocking, added in `dressFloor`): `g_snow` under it and one tile toward the stairs. He was going down: nothing else.
- **Brant, floor 11, `start`**: in the start room, the free tile farthest from the room's exit toward the stairs (the first path tile outside the room), at least two tiles from the room's centre. Dressing: `q_bedroll_b` on the token's tile (alt `g_straw`), `q_fire_dead` one tile beside it at scale 0.7 (alt `d_fire` dead, 0.7), `g_snow` on both. The token itself is drawn rotated so the toes point at the room's centre (where the hero arrived).
- **Sefa, floor 12, `deadend`**: the dead-end spot. Dressing: one `p_statue` standing on the next tile away from the door, drawn as dressing (it is not one of the omen's Keepers: it never wakes, has no label), `g_ice` under both. If the omen's own statues stand in that room, keep two tiles from them.
- **Idony, floor 15, `door`**: the path tile two tiles before the path enters the boss room (so at least eight tiles from the Archivist). Dressing: `g_cracks` under it. The sword is drawn lying across the path's direction.
- Floor 11 holds two tokens. They must be at least eight tiles apart by walking; if not, Corwin moves to 70% of the path.

Finding one: `s.co[id] = floor`, `urMark('r' + id)`, ring and motes in `#ffe9a0`, `sfx('lore')`, `hookToast(ROLL_TEXT[id].fate, null, 'r' + id, '#ffe9a0')`, `logEv('tokenFound')`, the boon check, save. The reader page for `r<id>`: kicker "The Lantern Company · floor N", picture the token, title "Name, role", text the `detail` then the `fate`. Tam, Wren and Odo get the same page from the roll (no hook: the omen's own hook stands).

### Shards
For each floor, the candidates are the unfound shards whose band holds the floor and whose kind can be placed here. Floors never used: 7, 12, 22, 25. One at most is placed: the candidate placed least often so far (`s.lg.sp[id]`, lowest id on a tie), so a shard the player keeps walking past does not hold the others back. While the board "Who is Lucky?" is not open and no glove shard has been read, a glove shard among the candidates goes first. The others wait for another floor.

- **`monster`** (not on boss floors, not below floor 2): the carrier is `G.mini` if there is one and its name does not start with "Ysolde"; else the elite of the highest tier farthest from the start by straight distance. `e.shard = id`. The glint is drawn at its feet. When it dies, the shard prop drops where it fell (`storyKill`). If the hero leaves without killing it, nothing is lost: it is placed again on the next allowed floor. Its name, stats, loot and behaviour do not change.
- **`deadend`**: the dead-end spot (when a token also wants it, floor 12 is excluded already; on any other clash the shard moves two tiles).
- **`wall`**: if the floor has a vault that is not open (`m.crack`), the shard lies inside it, one tile from the chest: the existing crack is its mark. Otherwise `nicheAdd(m, R)` carves one: the same search as `addVault` (a wall tile of a room with a 3 x 3 pocket of solid rock behind it, up to 40 tries with the placement stream) but not on a wall tile that carries a torch, and with nothing inside but the shard. `m.niche = { x, y, cx, cy, open: false }`. It breaks when struck exactly as the vault's crack does and is drawn the same way with its blink in `#ffe9a0`. Opening it: rubble, the `boom` sound, a small shake, **no banner and no gold**; it does not count in `P.cnt.vault`. If no site is found the shard waits for another floor.

A shard in the open is the prop `{ k: 'shard', id }` as in 3.10, drawn as `pic('k_scroll') || pic('p_echo', '#ffe9a0')`, **without** the `PROP_LABEL` entry ("A fresh note" stays for Ysolde's three only) and without a glow in `storyGlow`: only the glint. Taking it: as `yaShardTake` (`s.ys[id] = floor`, `urMark`, hook with `SHARD_AT[id].face`, `logEv('shardFound')`).

## 8. The two invocations, step by step

`invoke(id)` is the only entry. `id` is a named truth (`orrin`, `pell`) or a fact (`f_back`, `f_asked`, `f_bell`, `f_lost`) the hero owns. It first closes the Ledger. Then exactly one of three things happens. There is no prompt before, no glow, no hint, and the Invoke button never shows whether a place will answer.

### A. Orrin's name in the Bone King's lair

**When it answers**: `id === 'orrin'`, in the dungeon, not a rift, `b = G.boss` alive with `bossF(b) === 5`, `!b._named`, and either he is awake (`b.aggro`) or the hero stands inside the lair (`roomAt(m, pl.x, pl.y) === m.end`). Before the fight (inside the lair, not yet noticed) and during it both count. From a corridor outside, with him asleep: nothing answers.

1. `b._named = 1` (once per fight), `b.noRage = 1`, `b.enrage = false` (if he was already enraged it ends), `b.aggro = true` (he was named: he turns), `b.namedT = -1` (armed). `s.bv[5].named = (… | 0) + 1`, `s.lg.inv.orrin++`, `logEv('invokeUsed')`, save.
2. If his entrance has not played and the hero is within 9 tiles, it plays as usual (`flairIntro`), with his true name on the plate (naming reveals it). The hold waits for it.
3. `bossNamedTick(e, dt)`, the first line of `bossAI`: when `e.namedT === -1` and no entrance is running, the hold starts: `e.namedT = 4`; any dash, charge, wind-up or cast in progress is dropped (`dashT`, `chargeT`, `windT`, `castAt` to 0); a slow pale ring (`ring(e.x, e.y, 2.2, '#e6dfc8', 0.8)`), no sound beyond `sfx('lore')`, no shake.
4. While `e.namedT > 0`: `bossAI` returns at once. He does not move, strike or cast; he faces the hero; he is drawn on his idle frames with the weapon arm lowered (the idle act; no attack or cast frame). Shots already in the air still land. Anything else in the room fights on. **The hero is not held**: blows on him land and he does not answer them.
5. Words: `bossSay(e, 'named')` at 0.3 s and again at 2.3 s of the hold (the picker gives two different lines: the unheard one with the most conditions first). Toasts with Orrin's face, as every boss line.
6. At 4 s the fight goes on: `e.cd = Math.max(e.cd, 1.2)` so his first move does not land on the instant the hold ends.
7. **The echo**: for the rest of this fight he does not enrage. At 30% life there is no "is enraged" banner, no red ring, no growl, and his moves keep coming every 4 s instead of 2.4 s; his `low` line is still said, once (`e._low`). This makes the last third of the fight gentler and is not needed to win it.
8. A second Invoke of his name in the same fight: nothing answers. In the next fight it answers again.

**The miss**: when a fight with Orrin ends (he falls in `storyBoss`; the hero dies with him awake, in `hollowAtDeath` after the whisper is chosen; or the hero leaves the floor having met him, in `storyLeave`) and the hero owned the truth `orrin` when he was met (`e._owned`, set in `bossMeet`) and `!e._named` and `!s.lg.miss.orrin`: `s.lg.miss.orrin = { d: P.deaths }`. Only this first miss is ever recorded.

### B. The dark, answered on the death screen

**When it answers**: on the death screen (`G.mode === 'dead'`, not hardcore), the whisper shown at this death is one of the four lies (`G.hwLie` = its id, set by `hollowAtDeath` when the picked line has `lie` and is not already in `s.lg.fix`), and `LIE_BY[G.hwLie]` holds `id`.

1. `s.lg.fix[lie] = id`, `s.lg.inv[id]++`, `G.hwLie = null`, `logEv('invokeUsed')`, save.
2. `#deathHollow` fades out over 0.3 s, takes `HOLLOW_FIX[lie]`, fades in over 0.6 s. Nothing else on the screen moves. `#bRise` works throughout.
3. From then on `hwLastText()` returns the corrected line while `s.lastHw` is that lie, so the Chronicle's "The dark said" shows it and the first Hollow on floor 24 says it. Under "The dark said" the Chronicle adds, small: "and, answered, took it back".
4. A fixed lie leaves the pool: `hwLines()` drops any line whose id is in `s.lg.fix`. The dark does not tell that one again.

A hero who has named nothing still owns the plain facts (section 4.14), so a lie can be answered from the day its echo is read.

**The miss**: when the death screen is left (`#bRise`) with `G.hwLie` still set and the hero owns something in `LIE_BY[lie]`: the key is `orrin` or `pell` if that is the first owned entry, else `fact`; if `!s.lg.miss[key]`: `s.lg.miss[key] = { d: P.deaths }`.

### C. Anywhere else

`toast(LEDGER_FIXED.nothing, '#cfc6e8', 3000)` (on the death screen and at camp too: check that `#toasts` shows above `#death`; if it does not, raise it there) and `logEv('invokeNothing')`. Nothing is saved, nothing is spent, no cooldown starts.

### The accusing whisper

In `hollowAtDeath`, before `hollowPick`: `hollowAccuse(c)`. It speaks when all hold: not hardcore; some key in the order `orrin`, `pell`, `fact` has `s.lg.miss[key].d < c.D` (so never at the death that made the miss) and `HOLLOW_ACCUSE[key]` exists; and no **story whisper** is due at this death: no exact-count milestone eligible, no unheard `first` line eligible. Then the whisper is `HOLLOW_ACCUSE[key]`, `s.hw['acc_' + key] = c.D`, `s.lastHw = 'acc_' + key`, `s.lg.miss[key] = 2` (said; never again), and `hollowPick` is not called at this death. `hwLastText()` knows the `acc_` ids. If a story whisper is due, the accusation waits for the next death.

## 9. Art

**No new sheet.** Decided cell by cell:

| Need | Picture | Source |
|---|---|---|
| Corwin's oil flask | `k_flask` | sheet 129 spare `sp1` (tin flask); else `q_oil` |
| Roll and camp candles | `k_candle` | sheet 129 spare `sp2` (burning stub); unlit = the same picture through `sceneDark`; else a candle drawn in CSS |
| A shard on the floor; "a torn page" chip | `k_scroll` | sheet 129 spare `sp3`; else `p_echo` tinted `#ffe9a0` |
| Pell's token; "last page" chip | `k_quill` | sheet 129 spare `sp4`; else `i_tome` |
| Brant's boots | `i_boots` | existing |
| Sefa's brass bird | `i_amulet` | existing |
| Idony's sword | `i_sword` | existing |
| Tam, Wren, Odo, Ysolde, Pell on the roll | faces `f_tam f_wren f_odo f_ysolde f_pell` | existing atlas; their `sym` is the fallback |
| Clue symbols | `c_key`, `q_coffin_open`, `q_coffin`, `p_stairs`, `q_candle_one`, `i_gloves`, `p_coin`, faces `f_orrin f_gambler f_ysolde` | existing |
| The glint, the niche crack, the lowered weapon, the Ledger's frame | drawn by code; `ui_parch`, `ui_btn` | existing |

**Cutting the spares** (coder): a new `art/company11.py` in the manner of `art/sight11.py`:
```
python3 art/cells.py art/raw/129-odds.png -,-,-,-,-,-,-,-,-,-,-,-,k_flask,k_candle,k_scroll,k_quill art/out center 96
```
then webp at quality 80. Four pieces, about 15 KB embedded. Look at each: no pink fringe; the candle's flame must survive the keying (if the flame is eaten, cut `k_candle` with the `--solid` option as the frames were). The raw sheet is in `art/raw/`; if it is not, every piece has its fallback and nothing errors.

**Pixel mode and missing files**: a token or shard is a 5 px pale square with the glint; chips show label and source only; the roll shows a drawn candle (a 4 x 10 px wax bar and a 4 px flame dot in CSS, grey with no dot when unlit); the camp painting does not exist in pixel mode, so there are no camp candles there.

**Camp candles**: one per found name, in roll order, at these spots (% of the scene, the candle's foot): `[30, 82], [34.5, 83], [39, 82], [43.5, 83], [48, 82], [52.5, 83], [57, 82], [61.5, 83], [66, 82]`. Each 4% of the scene's width, `pointer-events: none`, a 2.4 s CSS flicker out of step with its neighbours. Only found ones are drawn. The coder checks at 390 px that none sits under a plate, the hero or the three people and moves the row as a whole if one does.

### Optional: sheet 131 (only on Kevin's word)

If Kevin finds on his phone that the item-icon tokens read as loot, one sheet replaces them. Nothing waits for it: every cell has the fallback above.

- `131-company-tokens.png`: object sheet, 3 x 3 = 9 objects on flat pure magenta, square 1024 x 1024. Attach `ref-props.png` and `ref-scene.png` as for sheet 128. Painter's rules: PLAN.md "Art pipeline", STAGE3101 "Painter's prompts" (one chat, clear the box by hand before every send, at most 2 tries, save to `/Users/kevin/Emberdeep Art/131-company-tokens.png`, stage into `art/raw/`, notes in `PAINT9-NOTES.md`, stop at the daily limit). Next free number after this: 132.
- Cells in reading order: `k_boots, k_bird, k_sword, k_string, k_knife, k_shield, k_gloves, k_page, k_candle_out`. Cut with `art/cells.py … art/out center 96`.

```
Paint a sheet of 9 small lost belongings for a dark-fantasy dungeon game, in the same hand-painted storybook style as the attached references: rich oil and gouache texture, warm torchlight from the upper left, dark outlines, each object solid and readable when shrunk to a fingertip. Each object lies on the ground and is seen from above at a three-quarter angle, old, worn, sixty years abandoned, a little frost or dust on it. Square image, 1024 x 1024. A 3 by 3 grid of equal cells on a flat pure magenta #FF00FF background, no shadows on the background, no floor, no text, no letters, no numbers, no borders, each object centred and fully inside its cell with clear magenta all round it, nothing touching a cell edge. No violet or pink in any object. No people, no bones.
Row 1: a pair of heavy worn leather marching boots set neatly side by side, toes pointing up the image; a small brass bird charm on a loop of dark cord; a plain soldier's sword lying flat, blade dull, leather grip worn smooth.
Row 2: a coiled bowstring tied with a scrap of red thread; a cook's knife with a wooden handle and a broad short blade; a dented round wooden shield with an iron rim, lying flat, face up.
Row 3: a pair of fine old grey leather gloves, large, lying one across the other; a torn sheet of parchment with lines of faded ink strokes that are not letters, one edge ripped; a short candle stub, burnt out, cold, in a pool of hard grey wax.
```
When the sheet is in: `ROLL[…].sym` already names `k_boots`, `k_bird`, `k_sword`, `k_string`, `k_knife`; `k_gloves` takes over the `gloves` chip, `k_page` the shard on the floor, `k_candle_out` the unlit candle. No code change beyond the cut.

## 10. Code changes (coder)

New file `src/03g-company.js` holds all new logic. Hooks elsewhere are one line each where possible. Every table in `01e-company.js` may be short, missing a key or empty: each use falls back to 3.10.1 behaviour (no token, no shard, no board, no line), never an error. A switch `window.__noCompany` turns all placement off (for the fixed-seed comparison).

### A. State and helpers
1. `companyDefaults()` from `storyDefaults()` after `presenceDefaults()`: the fields and seeds of section 6.
2. `rollFound(id)`, `rollCount()`, `rollDone()` (all nine). `truthNamed(id)`. `factOwned(id)` (`s.e[n]` set and `'e' + n` not unread). `ledgerOwned()` (ids of named truths and owned facts). `ledgerHas()` (anything owned, or a board open).
3. `clueHeld(id)`: any source in `CLUE_FROM[id].from` holds: `echo` (found and read), `trace` (any id in `s.tr`), `shard` (in `s.ys` and not unread), `boss` (`s.b[f]` and `'b' + f` not unread), `roll` (`rollFound`), `camp` (any id in `s.cv.seen`), `flag` (`s.lg[flag]`). An unknown source kind never holds.
4. `boardOpen(B)`: not named, and `open === 2` with two clues held, or `open === 'gloves'` with echo 13 read, `s.lg.gl` and a glove shard read. `boardLocked(B, a)`. `boardName(B, a, c1, c2)` (section 6, Name it). `ledgerPay(how)`.
5. `storyMult()` (03b): `n` gains 0.02 when `rollDone()`.

### B. The roll
1. `OM.camp.update` (03b), where a remains is laid to rest: one added call `rollRest(p.who)` (`s.co[who] = 7`, the boon check). Nothing else in the omen changes.
2. `bossMeet` (03e), floor 25: `rollMet()` sets `s.co.ysolde = 25` the first time.
3. `rollBoon()`: when `rollDone()` first holds: a long toast with `ROLL_BOON.name` and `.t`, `recalc()`, `s.nw.roll = 1`.
4. `rollHTML()` into `chronHTML` after the Descent slab, when echo 6 is found or `rollCount() > 0`: a slab with the head "The Lantern Company" and "n of 9", opened and closed like a chapter (`data-act="chap" data-i="roll"`). Nine rows in `ROLL` order, each 56 px: the candle (lit or not), the face or token picture at 36 px, then: found: **name**, role, the `fate`, "floor N" small, and tapping the row opens the reader on `r<id>`; known but not found (the five the echoes name): name and role, dim, and for Pell the `gone` line once echo 16 is read; unknown: a blank ruled line. Under the rows: the boon line when done, else "Nine went down. n are accounted for." Pell's pages and the confession beats already heard are listed under his row once he is named ("What he said", in order; "What he wrote").
5. `readDoc`: `r<id>` (section 7), `k<nn>` (a shard: kicker "A scrap found on floor N", face, title, text), `p<n>` (Pell's page: kicker "The Lantern Company", face `pell`, title, text with `{cls}`). `urFloor`: `r` gives `s.co[id]`, `k` gives `s.ys[id]`, `p` gives 0.
6. `campCandlesHTML()` into the camp scene beside `campFolkHTML()`.

### C. Tokens and shards
1. `companyFloor(f)` at the end of `storyFloor`: tokens, then one shard (section 7). `companyBusy(busy)` from `dressFloor` after Ysolde's stands; `companyDress(m)` adds the tokens' few pieces to `m.dressS` / `m.dressG` after the room loop (flagged so `sceneDrawS` draws the statue and the dead fire as it draws scene pieces). The scene room is never used.
2. `STORY_PROP.token`. `companyUpdate(dt)` from `presUpdate`: token pickup within 0.8 tile; the carrier's glint position. `companyDrawProp(p, …)` from `storyDrawProp`: the token's picture at 0.55 tile, rotated as section 7 says, and the glint. `glintDraw(x, y, phase)`.
3. `storyKill(e)`: `if (e.shard) shardDrop(e)`.
4. Shard props: `yaShardTake` becomes `shardTake(p)` for both families; the 3.10 label and glow stay for `y*` ids only. `yaChron` becomes `shardChron(C, open)`: Ysolde's three as before, then the `k` shards found on that chapter's floors with their `by` line.
5. The niche: `nicheAdd(m, R)`, `nicheOpen()`. Every place that reads `m.crack` to test a struck wall or to draw goes through `cracksOf(m)` (the vault and the niche): `breakProps`, the projectile wall test in `updateProjs`, the crack drawing and the lip test in `render`, `busy` in `dressFloor`. `openVault` keeps its banner, gold and counter; `nicheOpen` has none.

### D. The Ledger
1. `ledgerHTML()` for `renderModal` (`M.kind === 'ledger'`), the three pages of section 6; `ACT.ledger` (open), `ledboard`, `ledans`, `ledclue`, `ledname`, `ledback`, `ledinvoke`. Opening it logs `ledgerOpen`.
2. `chronHTML`: the Ledger button, the chapter question as a button when its board is open, the dot.
3. `index.tpl.html`: `#bLedger` in `#tr`, `#bLedgerD` in `#death`; `hudFrame` and `showDeath` set their `hidden` from `ledgerHas()`. `style.css`: `.ledcard`, `.ledans`, `.ledchip`, `.ledchip.none`, `.rollrow`, `.rcandle`, `.rcandle.out`, `#bLedgerD`.
4. `bossKnown(f)` (03e): `|| BOARDS.some(B => B.boss === f && truthNamed(B.id))`.
5. Flags: `atFireHTML` / `campMore` set `s.lg.gl = 1` when `d_idle4` or `m_idle5` is shown or the `more` of `l_first` or `m_first` is shown; `betRowHTML` sets `s.lg.n13 = 1` when a `thirteen` line is shown.

### E. Invoke and the Hollow
1. `invoke(id)`, `orrinHere()`, `bossNamedTick(e, dt)` (first line of `bossAI`), the enrage branch's `noRage` test, `prLines()` also reading `BOSS_NAMED` (so the 3.10 test "no `named` line in `BOSS_LINES`" still holds for 01d).
2. `bossMeet`: `e._owned = truthNamed('orrin')` on floor 5. `companyBossEnd(e)` from `storyBoss`, `hollowAtDeath` (after the pick) and `storyLeave`.
3. `hollowAtDeath`: `hollowAccuse(c)` before `hollowPick`; after it, `G.hwLie`. `hwLines()` drops fixed lies. `hwLastText()` returns `HOLLOW_FIX[id]` for a fixed lie and `HOLLOW_ACCUSE[key]` for an `acc_` id. `#bRise`'s handler calls `lieMissed()` first.
4. `hollowFix(lie, id)`: the cross-fade on `#deathHollow`.

### F. Pell
1. `campLines()` (03d): `CAMP_LINES` followed by `COMPANY_CAMP`. `campOk`: the new keys `truthAny`, `truth`, `lucky`, `roll`, `rollMin`. `campPick`: once Lucky is named, ids in `PELL_RETIRE` are never eligible; until `c8` is in `cv.seen`, no line of `who: 'lucky'` from `CAMP_LINES` (the 01c table) is eligible. The second-line tap follows the same rule.
2. `pellOut()`: Lucky is named and `c1` is in `cv.seen`. Then `campName('lucky')` gives "Pell" and the role "the clerk" (through `campPerson`, which returns a copy with those two fields changed; `CAMP_PEOPLE` itself is not touched); the plate and the aria-label in `campSceneExtra` follow; the Trade heading reads "Pell · Gambler"; `vLines(k)` reads `BETS_PELL[k]` when it has lines for `k`, else `BETS[k]`.
3. `pellPage()` from `campArrive(came)` when `came`, `c8` is heard and `s.pc.pg < 3`: `s.pc.pg++`, `urMark('p' + s.pc.pg)`, `s.nw.roll = 1`. The Chronicle plate's unread count then shows it with no further code.
4. Naming Pell: `s.co.pell = 0` is not enough for `rollFound` (0 is falsy): store `s.co.pell = 1` and print no floor for him.

### G. Log, guide, old saves
- `logS` defaults gain `tokenFound`, `truthRight`, `truthWrong`, `invokeUsed`, `invokeNothing`, `ledgerOpen` (additive). `shardFound` and `shardRead` exist and now count the `k` shards too.
- Guide "The descent" gains three sentences, written in 03g the way 3.9 and 3.10 did: "Some things are only marked by a glint. The Chronicle keeps a Ledger: when you hold two traces that prove an answer, you can name it. A truth you have named can be spoken aloud, and now and then something answers."
- Old saves: nothing is lost or re-run. A hero past floor 15 has an empty roll but for what the seeds give, and finds each token by going back to floors 11, 12 and 15. A hero who has killed the Bone King can still name Orrin (Understood). A hero with echo 13 read and a glove line heard needs one glove shard: bands 6 to 9, 11 to 14 and 16 to 19 each offer one on every visit. A 3.5 save must load (`test/loot36.py` shows how).

## 11. Tests: `test/company.py` (added to `test/all.sh` after `sight`)

Model on `test/presence.py` (`chk`, `boot`, the bot, screenshots to `shots/company-*.png`).

1. **Limits and shape**: every string within its limit (section 5); all 9 roll ids with `detail` and `fate`; exactly 10 shards `k01` to `k10` with four fields each; 12 clue labels, 8 answers, 2 truths, 4 facts, 4 `named` lines (ids as given, `b: 5`, `at: 'named'`), 4 fixes, 3 accusations, 3 pages, `BETS_PELL` counts; `COMPANY_CAMP` holds `t_teach`, `c1` to `c8` with the right `after` chain, `cm1` to `cm4`, at least four `l2_idle`; ids unique across `CAMP_LINES` and `COMPANY_CAMP`; every `after` names a real id; every `if` key is known. No string holds `!`, `%` or a digit. `ANSWERS.a_pell` is exactly "Pell, the Company's clerk". `CLUE_LABEL.gloves` holds "Captain" and `lastpage` holds "last page". Shards `k04`, `k06`, `k08` hold "gloves" and "Captain"; `k04` holds "fine old work"; no shard holds `Hollow` or `lid`; `k07` holds "gone" and none of `desert|dead|died|fled|ran`. Confession, pages, `BETS_PELL`, Pell on the dead and `l2_idle` hold none of `Archivist|Vaultwright|Hellforge|Smith-King|Hollow|lid|chained|called home|hammers|sixty years at`; `c1` to `c6` are checked by the checker for jokes, not by the test. Merrow's four hold none of `Vault|frost|Hellforge|Smith-King|Hollow|lid`. `HOLLOW_FIX` and `HOLLOW_ACCUSE` hold none of `Orrin|Pell|invoke|Ledger|tap|press|name it`. `BOSS_NAMED` holds none of `Hollow|lid`. The fixed blocks are as in this brief (`LEDGER_FIXED` strings exact; `BOARDS` proof pairs; `LIE_BY`).
2. **Tokens**: 30 generated floors each of 11, 12 and 15: every due token is on a floor tile, reachable, clear of props and hazards; Corwin in a path room, Brant in the start room and at least two tiles from its centre, Sefa in a room the path does not cross (when one exists), Idony outside the boss room and at least eight tiles from the boss; the two on floor 11 at least eight tiles apart. Walking into one: the fate line is the hook, `s.co[id]` is the floor, no card, no pause, the reader page shows role, detail and fate; a second visit to the floor places no token for that person. A hero with `maxFloor` 20 and an empty roll finds all four by revisiting. Nothing is placed on floor 7; laying Tam to rest fills his entry and the omen's hook and text are word for word as in 3.10.1; a save with `s.o[7] === 2` shows three filled. First meeting with Ysolde fills hers.
3. **Shards**: for each of the ten (forced with a test hook `window.__shard = 'k05'`): placed within 30 generated floors of its band, of its kind; never on 7, 12, 22, 25, in a rift or the tutorial; at most one per floor. `monster`: the carrier's name, life, damage and loot are unchanged, the shard drops where it dies, never a carrier named Ysolde. `deadend`: reachable, not in a path room when one exists. `wall`: the pocket is closed until the crack is struck, a blow and a projectile both open it, no banner, no gold, `P.cnt.vault` unchanged; with a natural vault on the floor the shard is inside it. No label, no minimap mark, no entry in `flairLights` for a shard or a token. Taking one: hook, no card; the reader shows the writer's text; the Chronicle lists it under its chapter. A found shard is not placed again.
4. **Same floors**: for a fixed seed, with and without `__noCompany`, floors 3, 8, 11, 12, 15, 18 have the same rooms, monsters (key, place, elite tier), props, hazards and loot rolls; the only differences are the token and shard props, the niche tiles and the few dressing pieces.
5. **The Ledger**: no button anywhere for a fresh hero. With echo 5 read and a coffin trace seen: the board opens, `#bLedger` shows in play and pauses when tapped, the Chronicle's question is a button. Three taps and Name it name the truth (measure: four clicks, each target at least 44 px high and on screen at 390 x 844; the board page does not scroll at 844). Before the Bone King has fallen: Foreseen, 150 gold with no forge (2 Soul Embers with it); after: Understood, the smaller reward; paid once. Wrong pair: the exact fixed line, no element gains a red or struck-through style (compare computed colours before and after), selections cleared, that answer locked; a second try without a new clue selects nothing and shows the stale line; reading echo 3 unlocks it; a different answer was never locked. Right answer with a wrong pair is refused the same way. The Lucky board is absent with two of the three noticings and present with three; proof is only last page plus gloves. An unheld clue is an untappable empty box. Pixel mode: the same flows with no pictures.
6. **Reveal**: a hero who named Orrin before ever fighting him sees "Orrin" and "First Warden, the Bone King" in the entrance and the bar at the first meeting, `G.boss.name` is still `'The Bone King'`, and an intro line with `known: 1` is eligible.
7. **Invoke, Orrin**: in the lair before he notices and during the fight: he holds 4.0 s (no move, no damage dealt by him in that time; the hero's blows still land), two different `named` toasts with his face, the fight resumes, at 30% life there is no "is enraged" banner and `e.enrage` is false, the `low` line still shows once; invoked while enraged: the enrage ends. A second Invoke in the fight: "Nothing answers." Outside the lair with him asleep, on floor 6, at camp, with the truth `pell`, in a rift on a guardian named Bone King: "Nothing answers." and nothing saved. The fight can be won without Invoke exactly as in 3.10.1 (bot run, same seed).
8. **Invoke, the death screen**: force `h_lie1` at a death with echo 5 read and nothing named: the Ledger button is on the death screen, `#bRise` works within 100 ms, Invoke on "One came back up" changes `#deathHollow` to `HOLLOW_FIX.h_lie1`, the Chronicle's "The dark said" shows the corrected line, the floor 24 Hollow says the corrected line, and 60 further deaths never pick `h_lie1` again. With a non-lie whisper, or with a fact that does not answer this lie: "Nothing answers." Hardcore death: no button.
9. **The accusing whisper**: own Orrin's truth, fight him without invoking, kill him, die on floor 6: the whisper is `HOLLOW_ACCUSE.orrin`; it never shows again over 40 deaths; it did not show at a death to Orrin in that same fight; at a death that is an exact milestone it waits one death. Leaving a fixable lie unanswered on the death screen and dying again gives the `fact` accusation once.
10. **Pell**: name him; at the next camp arrival after naming the first truth of this hero, Merrow's teaching line shows once; then eight visits give `c1` to `c8` in order (a `pri: 9` line may take a visit; the order never breaks); Merrow's four come only after their beats; before `c1` the plate reads "Lucky", after it "Pell" (plate, slab, Trade heading); no 01c Lucky line is picked between naming and `c8`; `PELL_RETIRE` ids never again over 80 visits; the bet row uses `BETS_PELL` words, T is still start + 2 and never 13, payouts unchanged; after `c8` three returns from a descent give pages `p1`, `p2`, `p3` as unread notes, a fourth gives none, arriving from the title gives none. The roll's ninth candle lights at the naming; with the other eight found the boon toast shows once and `storyMult()` is 1.02 times what it was.
11. **The roll page and the candles**: the Chronicle shows nine rows (blank lines for the four unknown names), a lit candle for each found; the camp painting shows as many candles as found names and none overlaps a plate, the hero or the people (boxes at 390 px wide).
12. **Fallbacks**: with every `k_*` picture blocked: tokens, shards, chips, the roll and the candles all show their fallbacks and nothing errors. With `01e-company.js` emptied to `{}` and `[]`: the game is 3.10.1 (no button, no token, no shard, the camp speaks as before).
13. **Saves and log**: a brand-new hero, a mid-game hero (floor 12), a post-ending hero and the 3.5.0 save all load, reach camp, open the Chronicle and go down a floor with no page errors; the log export holds the six new counters and counts a token, a right and a wrong naming, an Invoke that answered and one that did not.
14. **The acceptance run** (top of this file) by script.

Screenshots the lead will look at: each of the four tokens in its place at phone size (painted and pixel), the glint on and off, a carrier with its glint, a niche before and after it breaks, the roll page at 0, 4 and 9 found, the camp with 3 and 9 candles, the Ledger home, both boards (fresh, two chosen, after a wrong try, a locked answer), the done page for Foreseen, `#bLedger` in the HUD column, Orrin held with a `named` toast, the death screen before and after a corrected whisper, the camp slab on `c1` with the plate reading "Pell", a page in the reader.

Existing tests that must move to the new behaviour, not be deleted: `voices.py` (the camp-line ids and `if` keys it accepts; Lucky's name on the plate for an unnamed hero is unchanged), `presence.py` (`bossKnown`; the shard label and Chronicle checks; "no `named` lines" stays true of 01d), `sight.py` (the camp painting's box checks gain the candles), `place.py` (dressing counts on floors 11, 12, 15), `log.py`. The whole suite must end at the 3.10.1 baseline plus `company`.

## 12. Rules
- Workers do not commit, deploy or change `VERSION`. No sound on the Mac. Never rebuild while `test/all.sh` runs.
- Build: `cd /home/claude/game && python3 build.py` (globs `src/0*.js` in name order: `01e-company.js` after `01d-presence.js`, `03g-company.js` after `03f-sight.js`).
- The writer edits only `src/01e-company.js`, and only below the line "The writer fills everything below". The coder never edits its text; a line that breaks a test goes back to the writer through the Checker's log. Nobody edits `01b-lore.js`, `01c-voices.js` or `01d-presence.js`.
- The checker reads every line against section 2, and above all: nothing settles "Pell is gone"; Pell knows nothing below the thirteenth floor; no shard on a band says more than a hero on that band's first floor may know; the confession's first six beats hold no joke; the Hollow never advises; no line tells the player where a name will be answered.
- A painter is used only if Kevin asks for sheet 131, and then follows PLAN.md "Art pipeline": one ChatGPT tab of this session's own, every image saved to `/Users/kevin/Emberdeep Art`, stop at the daily limit, no client data in ChatGPT.
- Honest reporting: say what was tested headless and what only Kevin's iPhone can tell (whether a glint is found at all at arm's length; whether tokens read as tokens and not loot; whether the board's chips can be read and hit with a thumb; whether four seconds of Orrin standing still feels like mercy or like a bug; whether eight visits of confession are too many).
- When done, copy new and changed files into `/home/claude/emberdeep/source/` the way `deploy.sh` does, `art/company11.py` to `source/art/`, and this brief to `source/STAGE311.md`. Update PLAN.md's Status; the next free sheet number stays 131 unless the optional sheet was painted.

---

## Writer's log

- Step 1: `src/01e-company.js` created as a valid stub (fixed blocks copied from section 5 byte for byte, every writer const present in shape), `node --check` clean.
- ROLL_TEXT (9 entries, 19 strings) and ROLL_BOON filled. Each fate names its person and is seen through the token. Brant: boots and "the cloak over him was not his". Sefa carries "first". Ysolde: alive, sixty years, no word of what the Flame is. Small inventions, all within the table: Odo has "one knife for both trades"; the others "went quiet the night" Tam did not sing; Odo's knife lay "clean and put away".
- SHARDS k01 to k10 filled. Contradictions are by detail, not denial: k03 is the order itself ("Burn this"), k05 "did not only watch", k06 exists after the last page, k09 "stopped sending free men", k10 "the reason is smaller". k04 holds "fine old work" in lower case. k07 uses no name for the second empty place and none of the barred words. None of the three glove shards says where the gloves are now.
- CLUE_LABEL, ANSWERS, TRUTHS, FACTS filled. Two labels changed from the planner's drafts: `atfire` "Lucky's gloves, too big", `captain` He says "the Captain" (double quotes inside the string). `a_keepers` reads "The Keepers, after their founder died".
- BOSS_NAMED (4), HOLLOW_FIX (4), HOLLOW_ACCUSE (3) filled. Every `named` line keeps the fight standing by itself, since either may come last.
- COMPANY_CAMP: 22 lines (t_teach, c1 to c8, cm1 to cm4, cd1, four pr_, four l2_idle). No joke in c1 to c7; c8 holds the half joke (nine to one that Merrow charges for the ink). cm3 does not use "thirteen": Merrow was told nothing. pr_idony: he knows she stayed, and will not ask.
- PELL_PAGES (3) and BETS_PELL (13) filled. Pages say only what can be seen from the fire and hold whether the hero walked up or died ("back at the fire, and breathing"). No bet line mentions ink, since the bets change at beat 1 and the ink comes at beat 8.
- Checked with a script of my own: 140 strings, about 2,070 words, every limit held (l2_idle and pr_ lines kept to 25, Merrow and Dagna to 22), no `!`, `%` or digit, the section 11.1 word bans run as case-blind substring tests, ids unique against 01c, every `after` real, only the listed `if` keys. Two bet lines were one word over and were cut. Build and tests not run, as told.
- For the checker to weigh: p2 says he has ruled the odds column out of his margin while BETS_PELL still offers a stake (brief asks for both). l2_idle4 says Merrow took one coin for the ink; cm4 says only that he had kept it.

## Checker's log

(checker, 2026-12-08. Read section 2, 01b, 01c, 01d, every line of 01e, and the picker/conditions in 03g and 03d. Every string re-counted with the test's split-on-spaces rule: all within limits, no `!`, `%` or digit. Lead's rulings taken as canon: Merrow nineteen and about eighty, Ysolde slept in her gloves, Pell left while the others slept, ten new shards.)

### MUST FIX

- **M1 `c7`** "That is why I bet against everyone who goes down. A man who has money against you never has to hope for you." The beat does not stand alone. Coming a visit after `c6`, "That is why" makes his betting the result of Merrow's silence, which is wrong (beat 7 is about not hoping). Corrected (20): `I bet against everyone who goes down. A man who has money against you never has to hope for you.`
- **M2 `l2_idle4`** "Merrow took one coin for the ink. I had nine to one on two. It is good to lose." This contradicts `c8` ("Nine to one he charges me for it"): if Merrow charged a coin, Pell won that bet, so "It is good to lose" is false, and the "nine to one on two" bet appears nowhere else. It also cuts against `cm4` (Merrow bought the ink the week he came up and has kept it sixty years, which reads as a gift). Corrected (20): `Merrow would not take a coin for the ink. Nine to one, and I lost. It is good to lose.` This settles `c8`'s bet and agrees with `cm4`.
- **M3 `p2`** "My habit wants a column in the margin for the odds. I have ruled it out. The margin is clean…" Every visit, `BETS_PELL.offer` still says "{n} against you reaching floor {f}", so as written the page contradicts the bets. Corrected so that both hold (48): `I keep the count of the {cls}'s descents as I kept ours: day, hour down, hour back. I still lay a bet at the fire, from habit. I no longer write the odds in the margin. The margin is clean, and I can look at it. Pell, clerk.`
- **M4 (condition, for the coder or the lead; not text)** After `c8`, the `l2_idle*` lines are not idle to the picker. They carry `if: { lucky: 1 }`, and `campPick`'s idle pool takes only `!vKeys(L)`. So each plays once as "unheard" and then almost never again, while the 01c Lucky idles come back as his everyday talk. One of those, `l_idle3` ("Too big? They fit the day I got them. I have shrunk."), the confession has made false, and it directly contradicts `l2_idle1` ("they have never fitted"). Fix: (a) add `l_idle3` to `PELL_RETIRE` (a fixed block: lead's call); and (b) in the idle filter, treat a line whose only `if` key is `lucky` as idle (for example `!vKeys(L) || (vKeys(L) === 1 && vHas(L, 'lucky'))`).

### SHOULD

- **S1 (condition) The confession can arrive two or three beats in one visit.** `campMore` (the second-line tap) and `campLucky` (a tap on his plate) both call `campPick(…, 'lucky')`, and the next beat becomes eligible as soon as its `after` is in `cv.seen`, including when that line was seen this same visit. Section 4.19 says one beat per visit. Fix in `campBlocked`: a line in `COMPANY_CAMP` whose `after` was seen at this visit (`seen[L.after] === cv.n`) is blocked.
- **S2 `CLUE_LABEL.atfire`** "Lucky's gloves, too big". Only one of the four sources (`d_idle4`, "cut for a bigger hand") shows the size. `m_idle5`, `m_first`'s more and `l_first`'s more do not, and the brief says a label must fit what its source shows. Corrected: `Lucky's gloves`.
- **S3 `CLUE_LABEL.lastpage`** "The clerk's last page". On the Lucky board the right answer is the only one with "clerk" in it, so the answer can be matched from wording alone. Corrected: `The last page` (still holds "last page"; the source line "An echo, floor 13" says which page).
- **S4 `SHARDS.k05.hook`** "One of the watchers did not only watch." This repeats the shard's own key line word for word: it retells, it does not tease. Corrected (11): `A Vaultwright wrote on the back what the front leaves out.`
- **S5 `SHARDS.k01.hook`** "A Keeper remembers how little one coffin weighed." This gives away the shard's punchline (and the coffin clue). Corrected (9): `A Keeper of the first age remembers one burial.`
- **S6 `SHARDS.k06.by`** "the same hand, less steady". It leans on `k04`, which sits in another chapter of the Chronicle and is found later for a hero past floor 10 on an old save. Corrected: `the clerk's hand, less steady`.
- **S7 `SHARDS.k08.t`** "He would not take the Captain's gloves until I made it an order." Ysolde names herself in the third person here. Corrected (46 in all; still holds "Captain" and "gloves"): change "the Captain's gloves" to `his Captain's gloves`.
- **S8 `ROLL_TEXT.corwin.fate`** "Corwin sat down on the cold stair to trim a wick and did not get up." It is not seen through his token (the empty oil flask). Corrected (16): `Corwin sat down by his empty flask to trim a wick, and did not get up.`
- **S9 `ROLL_TEXT.sefa.fate`** "Sefa was walking first, as always. The frost took her between one step and the next." Not through the bird, and it lifts echo 12's phrase. Corrected (16; keeps "first"): `Sefa walked first, as always, her brass bird at her throat. The frost took her mid-stride.`
- **S10 `ROLL_TEXT.wren.fate`** "Wren stayed in the soft tunnels with the other two. Her bow was still strung." Her token is a loose, coiled bowstring (sheet 131), which is the opposite of a strung bow, and "the other two" copies `COMPANY.wren`. Corrected (16): `Wren stayed in the soft tunnels with Tam and Odo, her bowstring still in her hand.`
- **S11 `ROLL_TEXT.brant.fate`** "His boots point up the stair." Since sheet 131, the coder draws the boots standing toes to the viewer and does not turn them toward the room's centre (build log, step 4). On screen they no longer point at the way up. Either the coder places them so the toes face the stair up, or the line drops the direction. Corrected (16): `Brant died climbing, his boots set side by side. The cloak over him was not his.`
- **S12 `o_named3` / `o_named4`** "You felled Orrin once…" / "I struck you down once…". The conditions are `wonMin: 1` and `diedMin: 1`, so these play after five wins or deaths too, when "once" is wrong. Corrected (8 each): `You felled Orrin before. The oath got up.` · `I struck you down before. I still must.`
- **S13 `l2_idle1`** "I wear them still." As an idle line it has no referent for "them". Corrected (19): `I wear the Captain's gloves still. Sixty years, and they have never fitted. I have stopped expecting them to.`
- **S14 (bands, planner's block: lead's call)** `k03` (band 6 to 10) names the soft tunnel, the eggs and Tam holding its mouth. A hero on floor 6 or 8 meets it before echo 9, the Hatchery and (often) the Last Camp, so the contradiction cannot be caught yet. `[9, 10]` keeps it after echo 9. The same holds more mildly for `k05` on floor 11, which quotes echo 12 before it is read. `k06` on floors 11 to 12 is defensible, since a page found above the thirteenth is itself the clue that he climbed.

### Clean (one line each)
- The roll's `detail` lines, Pell's `fate` and `gone`, Ysolde's, Tam's, Odo's and Idony's fates, and `ROLL_BOON`: clean. They agree with `COMPANY` without copying it, nobody is blamed, and Ysolde gets no lid.
- Shards `k02`, `k03` (text), `k04`, `k07`, `k09`, `k10`: clean. Each contradicts by detail, not denial. `k07` and `k08` leave "Pell is gone" open. No shard says where the gloves are now, or holds Hollow or lid.
- `ANSWERS`, `TRUTHS`, `FACTS`, `LEDGER` wording: clean. The decoys are fair and nothing says where a name is answered (apart from S3).
- Nothing shown before the naming says Lucky is Pell. Every Pell-only line is gated: `c*`, `cm*`, `cd1`, `pr_*` and `l2_*` on `lucky: 1`; pages on `c8`; `BETS_PELL` on `c1`; the roll row and "What he said" on the naming; `HOLLOW_ACCUSE.pell` on owning the truth.
- `o_named1`, `o_named2`: clean. All four pairs end with the fight standing.
- `HOLLOW_FIX`, `HOLLOW_ACCUSE`: clean. They concede or accuse coldly, name nobody and never advise.
- Confession `c1` to `c6` and `c8`: clean. No joke before `c8`, no self-pity, no "sorry", nothing below the thirteenth, and he does not see her leave. `c3`'s "I did not see her face" agrees with "he went while they slept".
- `t_teach`, `cm1` to `cm4`, `cd1`: clean. Merrow knows only the top of the stair, and nobody says where a name is answered.
- `pr_corwin`, `pr_sefa`, `pr_brant`, `pr_idony`: clean. `pr_idony` stops at "she stayed". `pr_corwin` and `pr_brant` lean on the roll `detail`, which the brief asks for.
- `BETS_PELL`: clean (see M3 for the page it contradicted). No gloating, no "infants", and he never bets on thirteen.

## Painter's log

- 131-company-tokens.png: done, 2 tries (kept try 2: try 1's bird cord was plum-red; try 2 is the same picture with a dark brown cord). 1254x1254 3x3 in order, clean grid (no pixel on any cell line), flat magenta, no lettering; boots stand upright rather than lying toes-up, candle wax ivory-grey. Raw in art/raw/, notes in PAINT9-NOTES.md.

## Build log (coder)

(coder, Opus worker, 2026-12-08; entries in order)
- Step 0: read the brief, PLAN rules and code map, the 3.9, 3.10 and 3.10.1 build logs, and the code it touches (03b-story, 03d-voices, 03e-presence, 03f-sight, 03-world genFloor/addVault/dressFloor/bossAI/die, 04-render crack, 05-ui modal/HUD/death). Snapshot of src/ and test/ plus the 3.10.1 page kept outside the tree (/tmp/claude-0/snap311) for diffs and the fixed-seed comparison. The writer's `src/01e-company.js` is in place as a stub with the brief's shapes (placeholder text); my code reads it and must work with any number of lines.
- Step 1 (art, fallback first): new `art/company11.py` cuts sheet 129's four spare cells into `k_flask`, `k_candle`, `k_scroll`, `k_quill` (art/out, webp q80, 13 KB embedded) and, when it is here, sheet 131's nine cells. Looked at `shots/company-cut.png` on dark, mid and light grey: clean edges, no pink fringe, the candle's flame survived the keying (no `--solid` needed). Sheet 131 is not here.
- Step 2 (code, first pass): builds, loads with no page error, places on floors 11, 12, 15, 3, 8, 13, 16, 21 (smoke run). New `src/03g-company.js`: safe readers for every 01e table; `companyDefaults` (old-save seeds); roll (`rollFound/rollCount/rollDone/rollRest/rollMet/rollCheck`, the boon, `rollHTML`, `campCandlesHTML`); reader keys `r<id>`, `k<nn>`, `p<n>` (`compDoc`, `compFloor`); placement on its own stream (`compR`, main path, dead end, the four token rules, `nicheAdd/nicheOpen/cracksOf/crackOpen`, carrier, `companyFloor`, `companyBusy`, `companyDress`); finds (`tokenFind`, `shardTake` for both families, `shardDrop`, `shardChron`); drawing (`companyDrawProp`, `glintDraw`, `companyGlints` after the dark where the hero can see, `compCrackDraw`); the Ledger (`ledgerHTML`, three pages, ACT `ledger ledboard ledback ledans ledclue ledname ledinvoke rollopen rollread`, Chronicle button and chapter-question button, `#bLedger`, `#bLedgerD`); Invoke (`invoke`, `orrinHere`, `orrinNamed`, `bossNamedTick`, `companyBossEnd`, `companyMeet`); the Hollow (`hollowAccuse`, `hwLieOf`, `hwCompText`, `hollowFix`, `lieMissed`); Pell (`compCampLines`, `pellOut`, `campBlocked`, `campOkCo`, `compFireSeen`, `pellPage`); the Guide's three sentences. One-line hooks: 01-data (`MINI_A`: "Ysolde" -> "Mother Grue", same length so the stream is unchanged), 03b-story, 03d-voices, 03e-presence, 03-world (busy, dressing, both crack tests, bossAI hold and no-enrage), 04-render (lip mask, crack drawing, minimap skips `nomark`, glint pass), 05-ui (modal, tab dot, death button, `#bRise` -> `lieMissed`, HUD, camp candles, `companyBind` from `bindInput`: ACT and `$` are defined after 03g in the build), 02b-log (six counters), index.tpl (two buttons), style.css (Ledger, roll, candles).
- Decisions so far: (a) the Ninth Lantern adds 0.02 to the spark multiplier (section 10.A.5, "the size of two sparks"), not x1.02 (section 11.10 says "1.02 times"; the two agree only with no sparks). (b) The open-board dot (Chronicle tab, Chronicle button, `#bLedger`, the board's row) shows until that board's page has been looked at (`lg.seen`), not for as long as it stays unnamed. (c) Answer order per hero: `lg.seed` is set once from the clock (heroes have no creation time). (d) Invoking from the Ledger opened over the Chronicle panel in the dungeon also closes the panel when something answers (else the hold would wait behind a paused panel). (e) The accusing whisper is not paid in a rift (rifts hear only rift lines). (f) An unlit candle is `k_candle` through a CSS grey-and-dark filter (an `<img>` cannot use `sceneDark`'s canvas without a data URL per draw); `k_candle_out` takes over if sheet 131 comes. (g) Camp candles: each name keeps its own spot in the row (roll order), so the gaps are the names not yet found. (h) Brant's bedroll lies flat (floor piece) so the boots draw on top; Sefa's statue never stands south of the bird (it would cover it).
- Step 3: `test/company.py` written (sections lines, tokens, shards, same, ledger, reveal, invoke, death, accuse, pell, roll, fallback, saves, accept, shots; every brief 11.x item; about 75 checks, 90 s alone; `python3 test/company.py <section>` runs one). Determinism: layouts on `__seed(n)` (mulberry32 in place of Math.random, restored after), every timed check inside one evaluate with fixed 1/30 steps, screenshots on a pinned clock (`__pinT`: the frame loop advances `G.time` even while paused, which first hid every glint in the shots), a forced whisper by wrapping `hollowPick` (the wrapper statement ends in `0;`: Playwright calls a function-valued result). Writer's real text arrived meanwhile: section 1 passes on it (no limit or shape broken).
- Fixes from the checks and from looking: the dead end tried only the farthest off-path room and gave up when it was crowded (1 floor 12 in 30): it now takes the next room. Placement over 450 seeded floors: Corwin missed 4, Brant 1 (tiny start rooms, a Brant too near): Corwin now falls back to 70%, 40%, 25% of the path, then the corridor past halfway; Brant to a spot without room for the dead fire, then nearer the walls (0 of 450 missed after). The glint sat on the scrap's bright parchment and could not be seen: moved to the object's upper right edge (it reads in `company-glint-on.png`, gone in `-off`). Idony's sword drawn at 0.85 tile (at 0.62 squashed flat it read as a scratch). A chosen answer or trace on parchment now has a darker gold edge and fill (the first was too faint to see in `company-board-chosen.png`). Shots clear the elite tip and the zone card first.
- Decision: the brief's "fight won exactly as in 3.10.1 (bot run, same seed)" is checked as the branch it concerns (no Invoke: the enrage at 30% with its banner, 2.4 s moves, and the fight is won); two whole scripted fights are not reproducible run to run even on one build in this harness (seeded, clock pinned to 0: still different), so a byte-equal fight comparison would only be a flaky check.
- Looked at (390 x 844): each token in place painted and pixel (`company-token-*.png`), glint on/off, carrier with glint (`company-carrier.png`), niche closed/open, HUD with the fourth button (`company-hud.png`: four buttons 37 px tall in the 84 px column, ending at 269 px, nothing overlapped), Ledger home, board fresh / chosen / wrong / locked, Foreseen, the Pell board and its done page, the death screen with a lie / its Ledger / corrected / "Nothing answers." / the accusation, Orrin held with a named toast, roll at 0, 4, 9, the camp with 3 and 9 candles and on `c1` with the plate reading Pell, a page and a token in the reader, the Chronicle's Ledger button and "· name it" question, pixel mode Ledger. In the Frozen Vault the zone's own ambient sparkles are small white crosses too (3.10.1 has them): a glint there competes with them; only a phone can say if that matters.
- Step 4: sheet 131 arrived as `art/raw/131-company-tokens.png` (the notes explain the name; `art/company11.py` takes either name). Cut its nine cells (37 KB embedded, 47 KB with the four spares): looked at `shots/company-cut.png`: clean edges, no pink fringe, the bird's cord is brown, the burnt-out candle has no flame. Wired with no code beyond what was there: `k_boots`, `k_bird`, `k_sword`, `k_string`, `k_knife` through `ROLL[].sym`, `k_gloves` on the gloves chip, `k_page` for a scrap on the floor, `k_candle_out` for an unlit candle. One change: the painted boots stand upright toes to the viewer, so they are not turned toward the room's centre as the item icon is (a standing pair turned on its side reads wrong); they sit on the bedroll at the top of the start room. `k_shield` is cut but unused (Tam has his face; `ROLL.tam.sym` is fixed as `i_shield`). Every fallback stays (company.py's fallback section deletes all `k_` pictures and passes). Looked at the four tokens and a scrap with sheet 131 and at the Pell board with the gloves picture.
- Step 5: existing tests run on the new build (voices, presence, sight, place, log, reward, loot36, story, story2): presence, place, reward, loot36, story clean; log and story2 at their baseline Falses; voices ("the rule in one tappable line": an echo hook from the step before still on screen under load) and sight (legend card buttons at 863 of 844 under load) each one False in the parallel batch, both clean alone. None needed changing. `company` added to `test/all.sh` after `sight`. Writer's file is complete (all blocks filled per its log; section 1 passes); rebuilt once for the suite.
- Step 6: whole suite (`bash test/all.sh`, one build, 3,758,276 bytes artifact, never rebuilt while it ran) against shots/log-baseline-382 plus voices, presence, sight: run, ui, p2, p3, fuzz, tut, inv, autoeq, story, flair, flair5, codex, balance, doll, looks, v28, frame, pilot, anim, anim2, anim3, hero, elite, ally, joelle, joelle2, powers36, loot36, reward, presence, sight, company clean; p4, log, boons, cam, offhand one benign False each and story2 two (its state lines), as baseline. Second looks: p1 (P null after its reload, known; clean alone), place (zone-card timing under load, known; clean alone), voices (stopped at "the line survives a page reload": the save was missing after the reload). voices was chased: with its 300 ms between the last camp write and `page.reload()`, the save was gone after the reload in about 4 of 9 runs on this build and 0 of 8 on a 3.10.1 build made from the snapshot in the same harness; a save just before, a 1.5 s wait, then the reload: 5 of 5 clean (and 5 of 5 with an evaluate that only reads storage before the reload). So it is headless file:// storage not committed before a navigation; why this build hits it more often I did not find (nothing in 3.11 removes the key or writes it later; the save is 5.5 KB). The test now saves and waits before reloading; noted as a risk for the lead rather than hidden. No page errors anywhere.
- Files copied to /home/claude/emberdeep/source/: src/*.js (new 01e-company.js from the writer, new 03g-company.js), style.css, index.tpl.html; test/*.py (new company.py, changed voices.py), all.sh; art/company11.py and the 13 cut pieces art/out/k_*.webp into source/art/ (as deploy.sh carries art/out); PAINT9-NOTES.md; this file. Nothing committed or deployed; VERSION untouched; 01b, 01c, 01d unchanged (checked against the snapshot).
- Not tested, only a phone can tell: whether a glint is found at all at arm's length (and in the Frozen Vault, against the zone's own small white crosses); whether the tokens read as left belongings and not loot (with sheet 131 they are their own pictures; the boots, the bird and the sword still sit near loot size); whether the board's chips can be read and hit with a thumb (all targets 44 px or more, measured); whether four seconds of Orrin standing still feels like mercy or like a bug; whether eight visits of confession are too many; the camp candles are about 15 px wide at 390 px.
- Follow-up after the checker (coder, 2026-12-08; the lead's text edits in `01e-company.js` taken as they are). **M4**: `campPick`'s idle pool now also takes a line whose only `if` key is `lucky` and which passes `campOk` (`03d-voices.js`, the `idleIf` filter), so after `c8` his idle talk is the four `l2_idle*` lines plus the old Lucky idles not in `PELL_RETIRE` (`l_idle3` now retired by the lead). **S1**: `campBlocked` (`03g-company.js`) blocks a `COMPANY_CAMP` line whose `after` was heard at this same visit (`seen[after] === cv.n`), so a second-line tap or a tap on his plate cannot bring the next beat (nor Merrow's or Dagna's reply to it) in the same visit. `test/company.py`: the fixed-block check expects `l_idle3` in `PELL_RETIRE`; the two k03 searches take their floors from `SHARD_AT.k03.band` (now 9 to 10) instead of 6/8/10; five new checks in `pell` (seeded): 20 visits after the naming with his plate tapped and "more" asked three times each visit give c1 to c8 on eight different visits in order; in c1's visit four more picks never give c2; no cm/cd reply in its beat's visit; 30 visits after c8 (plate and two "more" each) give each `l2_idle` line three times and never a retired line. All five fail on the code before the fix (c1 to c7 in one visit; each `l2_idle` heard once). No check needed the old label, Brant or k03 text (they already read the data).
- Runs, in sequence on one build: company 123/123, 122/123, 123/123 (the miss: `invoke` "the fight goes on ... his low line still once", the low line was said but its quote toast was not on screen; `company.py invoke` alone 5 of 5 clean; not touched by this change); voices 66/66 twice; presence 89/89; `all.sh run ui reward sight place tut:warrior loot36`: all 0 False except place 4 (its zone-card timing under load, as before), 0 False alone.
- The save lost across a reload (voices.py, 3.11 note in step 6): not game code. Probe = voices.py's own run up to the reload, with a wrapper on `Storage.removeItem/clear/setItem` in every document, two test-only marker keys (one written about 10 s before the reload, one just before), a read of `Object.keys(localStorage)` at document start before any game script, and a second reload 1.5 s later. Lost (no save key, title without Continue) on: 3.11 reload after 100 ms 5 of 17, 300 ms 3 of 18, 1000 ms 0 of 9; 3.11 with `window.__noCompany` 300 ms 1 of 9; 3.10.1 300 ms 0 of 9, 100 ms 1 of 8. Every loss looks the same: the new document starts (before game code) with none of the old document's keys, including both markers the game never touches; no `removeItem`/`clear` was called by anything; the old page made 5 `setItem` calls (about 14 KB) since load on both builds; and on the second reload 1.5 s later everything (save, log, both markers) is back. A plain control page (no game code: a canvas loop, the same init script, a 5.5 KB value and two markers, reload 100 ms later, fresh context each time) lost them 4 of 20, 3 of those back on a second reload. So it is headless Chrome's localStorage handoff between the old and the new document on a file:// reload in a fresh context: the first document after the reload can see a store without the old document's recent writes. The game writes the save once, synchronously, never late or twice in this window apart from the unchanged `visibilitychange` save, never removes it, and the save parses (`P` is null only because the key is absent). 3.11 may lose it a little more often (3.11 3 of 18 vs 3.10.1 0 of 9 at 300 ms, and 3.10.1 does lose it at 100 ms), plausibly because its page is about 150 KB bigger, which shifts load timing; that is not a defect to fix in game code. A single page reloaded again and again (no fresh context) lost 0 of 18 at 100/300/1000 ms. voices.py's 1.5 s wait stays.
- Copied to /home/claude/emberdeep/source/: src/03d-voices.js, src/03g-company.js, src/01e-company.js (the lead's edited text, unchanged by me), test/company.py, this file. Nothing committed or deployed; VERSION untouched.
