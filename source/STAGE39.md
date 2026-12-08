# Emberdeep 3.9 "Voices": build brief

First release of the lore overhaul. Plan doc (Kevin approved, decisions settled with ChatGPT): https://claude.ai/artifact/WVctjJRopdGJbnygoewfi9. Kevin's go: "finish planning with ChatGPT, then GO on 3.9." Ships as **3.9.0**. No new art. No canon text changes: every string in `src/01b-lore.js` (CHARGE, CHAPTERS, ECHOES, OMENS, COMPANY, FINALE, ENDINGS) stays word for word.

Three workers use this file: a **writer** (fills `src/01c-voices.js`, nothing else), a **coder** (everything else; reads `01c-voices.js`, never edits its text) and a **checker** (reads the lines against section 2 and the limits). Each appends to its log at the bottom after every step.

Acceptance test for the whole release (from the ChatGPT review): **a new player's first death gives a whisper on the death screen, then one camp person reacting to how they died, then Lucky offering a bet, and the whole thing adds under 20 seconds and blocks nothing.**

---

## 1. What 3.9 delivers

A. **The Quiet Read**: no story card ever opens over a fight.
B. **The Hollow speaks at death**: one whispered line per death on the death screen.
C. **Camp people**: Dagna (smith), Merrow (trader), Lucky (gambler) with names, faces and condition-picked lines.
D. **Lucky's bets**: one small wager per descent.
E. Play-log events, tests, old saves.

Not in 3.9 (later releases): boss voices, scenes, provenance, Company roll, Ledger, Invoke, the Pell reveal. In 3.9 Lucky is only odd.

## 2. Canon sheet (binding for every new line)

Time: the Lantern Company went down **sixty years ago**. Orrin and the first Keepers are **centuries** older; the Smith-Kings and Vaultwrights older still (an age).

- **The world**: hearths are going out, winters run long. The camp sits at the mouth of the Emberdeep by the Last Fire. The tale says the First Flame fell down the pit and whoever carries it up relights the world.
- **Orrin**: first to go down, came back without the Flame, hands burned to the bone, locked the stair, founded the Keepers. He is the Bone King (floor 5). Nobody at camp knows the Bone King is Orrin.
- **Keepers**: buried standing, facing down the stair; a candle for each of their dead; hung a bell to wake the dead if the stair was threatened; "turn back" is their one request.
- **Lantern Company**: nine people, nine lanterns, Captain **Ysolde Varn**, clerk **Pell**. Broke the Keepers' seal at dawn. Roll: Ysolde, Pell, **Tam** (shield-bearer), **Wren** (youngest, 17, best shot), **Odo** (cook and chirurgeon), **Corwin**, **Sefa**, **Brant**, **Idony**. Tam and Odo lost in the soft tunnels (floor 9), Wren would not leave them: six go on with five lanterns. Corwin falls on 11, Sefa on 12 (the frost): four reach 13. On 13 Pell deserts against orders with the Captain's gloves on his hands (she gave them to him; she walked on bare-handed and warm); Brant climbs with him and dies on floor 11; Pell leaves him. Idony stays with Ysolde and dies on 15. Ysolde goes on alone and has fed the Flame for sixty years. (Corwin, Sefa, Brant, Idony and every fate after floor 9 are NEW in this overhaul and are **not to be stated in 3.9**. They are here so no 3.9 line contradicts them.)
- **Below the Crypt** (Vaultwrights, the cold is the Flame taking its fire back, Smith-Kings chaining and selling fire, the Flame is a lid over the Hollow): **nobody at camp knows any of this**. Camp people may only react to what the player has reached (gate by floor).
- **The Hollow**: under the Flame; "not a beast and not a god, only an absence that would like everything else to be absent too"; "does not hate us"; patient; keeps the emptied dead standing (floor 24: one Hollow per death you died, wearing your face). It speaks to the player only at death. It lies sometimes. It never explains game rules and never gives advice.

### The three camp people

- **Dagna**, the smith. Forties, blunt, dry, proud of her work and ashamed of her blood: last of a Smith-King line (she knows her family "sold fire" as a family shame; she does NOT know the Flame was chained or anything about the Hellforge until the player has reached floor 16+, and then only reacts to what the player brings back). Talks about steel, heat, the hero's gear and how it was abused. Her forge works from floor 8 (`UNLOCKS`); before that she is present but "the forge is cold until you bring me something worth heating."
- **Merrow**, the trader. Old (eighties), gentle, a little formal, guilty. He was the Keepers' **bell-warden** who rang the Waking Bell when the nine came down sixty years ago (echo 4 is his ledger). The dead rose and did not stop them. He left the vigil and has traded at the mouth of the stair ever since. Knows Keeper ways (standing burials, candles, the bell, "turn back"). Knows nothing below the Crypt. He knows who Lucky is and never says so in 3.9.
- **Lucky**, the gambler. About eighty, quick, sly, funny, deflects everything into a wager. Wears a woman's gloves far too big for him and never takes them off (may be noticed by others or shrugged off by him; never explained). He is Pell; **3.9 must not reveal or state it**. Allowed oddities: he knows which floors kill people; he counts things in nines; he uses "the Captain" once or twice and corrects himself; he goes quiet and humourless whenever floor 13 comes up; he will not bet on floor 13. He knows nothing below floor 13. He bets against every adventurer so he never has to hope.

Voice rules for all lines: plain words, short sentences, dark and warm, no modern slang, no jokes that break the world, no exclamation marks, no rules text, no numbers of stats. Karate terms: none. Nothing from any real business. Each line must stand alone (the player sees one at a time).

## 3. Data file: `src/01c-voices.js` (writer fills, coder reads)

A stub with the exact shapes is already in place. Limits are hard (a test fails the build): **hook 14 words, omen short 14, Hollow line 15, camp line 22 (the `more` line 22), bet line 14**.

```js
const ECHO_HOOKS = { 1: '…', … 24: '…' };          // one per echo: a teaser, never the note's content retold. 14 words.
const ANSWER_HOOKS = { 5: '…', 10: '…', 15: '…', 20: '…' };   // shown when a zone boss falls and its answer is ready to read. 14 words. Must not spoil the answer.
const OMEN_SHORT = { 2: '…', 4:…, 7:…, 9:…, 12:…, 14:…, 17:…, 19:…, 22:…, 24:… };   // the floor's RULE in 14 words, plain, so a player who never opens the card can still play it.
const HOLLOW = [ { id: 'h_first', t: '…', if: { … } }, … ];      // about 45
const CAMP_PEOPLE = { dagna: { name: 'Dagna', role: 'the smith', face: 'smith' }, merrow: { name: 'Merrow', role: 'the trader', face: 'trader' }, lucky: { name: 'Lucky', role: 'the gambler', face: 'gambler' } };
const CAMP_LINES = [ { id: 'm_first', who: 'merrow', t: '…', more: '…', pri: 9, if: { … }, once: 1, after: 'm_x' }, … ];   // about 120, roughly 40 each
const BETS = { offer: ['… {f} …', …], take: […], win: […], lose: […], back: […], thirteen: […], empty: […], early: […] };   // about 20 in all; {f} = the floor, {n} = the stake
```

### Conditions (`if`), all optional, all must hold

For **HOLLOW** (evaluated at the moment of death; `D` = deaths including this one):
`first:1` (D = 1) · `dMin`, `dMax` (D range) · `fMin`, `fMax` (floor died on) · `cls:'warrior'|'rogue'|'sorcerer'|'conjurer'` · `boss:1` (a boss was awake) · `omen:1` (an omen floor) · `again:N` (died on this same floor at least N times among the last 9 deaths) · `deeper:1` (this death is on the deepest floor ever reached) · `rift:1` · `hc:1` (hardcore: the hero is gone for good) · `ended:1` (an ending has been chosen) · `quick:1` (died within 60 s of entering the floor) · `gold:1` (lost 50+ gold).
Lines with no `if` are the general pool. Tokens allowed in `t`: `{n}` death count, `{f}` floor, `{cls}` class name in lower case. Include exact-count milestone lines with `dMin = dMax` for 10, 25, 50, 100.

For **CAMP_LINES** (evaluated on arriving at camp; "since" = since the previous camp visit):
`first:1` (first camp visit ever) · `died:1` / `alive:1` (the last descent ended in death / the hero walked back) · `diedF:[min,max]` · `slain:'rat'` (substring of what killed the hero, lower case; useful: rat, bat, skeleton, archer, spider, goblin, ogre, ooze, hound, wraith, imp, demon, lich, king, brood, pit, burn, poison, frost, trap) · `diedBoss:1` · `boss:5|10|15|20|25` (that boss fell since) · `deepMin`, `deepMax` (deepest floor ever reached) · `newDeep:1` (a new deepest floor since) · `leg:1` (found a legendary since) · `echo:N` (read echo N since) · `omen:1` (met an omen goal since) · `ended:'carry'|'keep'|'kindle'|1` · `deathsMin`, `deathsMax` · `betWon:1`, `betLost:1` · `cls` · `visitsMin` (camp visits so far) · `forge:1` / `noforge:1` (forge unlocked or not, for Dagna) .
`pri` 1 to 9: the picker takes the highest-priority eligible unseen line; ties at random. `once:1` = never again. `after:'id'` = only once that line has been seen (arc beats). `more` = an optional second line shown when the player taps the speaker. Lines with no `if` and `pri` 1 or 2 are idle talk: at least 8 idle lines per person so a quiet visit always finds something.

### What the writer must cover

- ECHO_HOOKS: 24. ANSWER_HOOKS: 4. OMEN_SHORT: 10.
- HOLLOW: about 45. A first-death line; about 12 general; 4 per class; again/deeper/boss/omen/quick/gold variants; milestones; 3 hardcore; 3 rift; 4 after an ending; 3 or 4 that are **lies** the player could catch from echoes found on floors 1 to 13 (for example claiming nobody ever came back up, when Orrin's oath on floor 5 says he did). Mark lies with `lie: 'what it contradicts'` (the coder ignores the field; 3.12 uses it). Tone: cold, patient, intimate, never jokey, never helpful.
- CAMP_LINES: about 40 per person. Each person needs: a first-meeting line (`first:1`, pri 9: Merrow speaks first); reactions to death by floor band and by at least six `slain` causes; a line for each boss kill 5 to 20 that fits what they can know (they see what the hero carries back and the hero's state, not the truth below); Merrow's arc (4 beats: welcomes you; the Keepers' ways after floor 3; "I rang a bell once" after the Bone King falls; "it did not stop them" later); Dagna's arc (4 beats: the cold forge; her pride in a tempered piece after floor 8; "my family sold fire" after floor 10; cannot look at what you bring up from 16+); Lucky's oddities (gloves, nines, floor 13 silence, "the Captain" slip) spread thin; after-ending lines (2 each, one generic and one for an ending of the writer's choice); 8+ idle lines each.
- BETS: offer 5, take 2, win 3, lose 3, back 2 (the hero walked back before reaching it), thirteen 2 (he refuses 13, offers 14, no joke), empty 1 (purse empty today), early 2 (floors 1 to 2: "come back when you've seen three").

## 4. Code changes (coder)

Survey first: `showLore`/`hideLore`, `echoFind`, `omenDone`, `storyFloor`, `storyBoss`, `finaleSetup`, `chronHTML`, `descentHTML` (03b-story.js); `showDeath`, `deathScene`, `toast`, `openModal`/`renderModal`, the camp tab and `CAMP_SPOTS`, `ACT` (05-ui.js); `die` (03-world.js); `logEv` (02b-log.js); `UNLOCKS`/`opened` (02-core.js); `facePic` (04b-flair.js). Line numbers move: search by name.

### A. The Quiet Read
1. New saved state in `storyDefaults()`: `ur: {}` (unread: keys `e5`, `b5`, `o9`), `hw: {}` (Hollow lines heard: id -> death number), `cv: { n: 0, seen: {}, last: null }` (camp visits; line id -> visit number), `bet: null`, `betDay: ''`, `betN: 0`. All default-safe for old saves. `P.v` stays 5.
2. `echoFind`: no card. Mark `ur['e'+f]`, keep `s.e`, `s.nw`, the ring, the sound, the `tale` spark. Show a **hook toast** (long, 9 s, with the writer's face small): `ECHO_HOOKS[f]` and a small "Tap to read" hint. Toasts become tappable: `toast(txt, col, ms, pic, onTap)`; `#toasts` children need `pointer-events: auto` only when they have a tap. Tapping opens the reader.
3. **Reader**: a modal `read` (`openModal('read', key)`), which pauses the game like other modals in the dungeon (verify; `G.paused`). Parchment look (reuse `--ui-parch` under `body.art`, plain dark card otherwise): kicker ("A note found on floor N" / "Answered" / "Omen · floor N"), the face (64 px), the title, the text, then buttons: **Close** and, when more are unread on this floor, **Next (n)**. Opening marks that key read (`delete ur[key]`, also clears `nw` for it). The words come from ECHOES / CHAPTERS[].a / OMENS exactly.
4. **First echo ever on this device** (`localStorage 'emberdeep.read1'`): the reader opens by itself once, to teach it.
5. **Stairs**: when `#bDescend` shows and this floor has unread keys, add a small ember count on it and a second button `#bReadFirst` "Read first (n)" above it that opens the reader on this floor's unread. Nothing opens by itself. The count is this floor only.
6. **Camp**: the Chronicle plate on the camp painting, the Chronicle button in the descent slab and the Chronicle tab's top show "n unread" with a **Read** button that walks all unread, oldest first. The Chronicle tab itself stays as it is (the Ledger is 3.11).
7. **Boss answers** (`storyBoss`): no 20 s card. Mark `ur['b'+f]`; hook toast with the boss face: `ANSWER_HOOKS[f]`. Tappable.
8. **Chapter question** on a zone's first floor (`storyFloor`): no card. Show it as the zone banner's subtitle or a long toast: "Chapter II · What became of the Lantern Company?".
9. **Omen floors**: banner with the omen's name; a long toast with `OMEN_SHORT[f]` (tappable -> reader with lore + rule + goal). The **first time a hero ever meets that omen** (`!s.o[f]` before this visit) the reader opens by itself on arrival, paused, because the rule must be known; later visits never auto-open. The existing omen chip stays; make it tappable to open the rule if that is cheap (the chip is drawn on canvas; a DOM hit area or skip it and say so).
10. `omenDone`: its one-sentence `done` line becomes a long toast, not a card.
11. The finale's short guidance cards (`finaleSetup`, "She kneels") may stay on `showLore`: they are instructions at a quiet moment. Everything else must stop calling `showLore`. `body.loreon` handling stays for those.
12. "Classic pixel sprites": all of the above works without art (no faces, plain cards).

### B. The Hollow at death
1. `hollowPick(ctx)`: build the context at `die()` (death number, floor, class, boss awake, omen, repeats from `s.dl`, deepest, rift, hc, ended, seconds on floor, gold lost), filter HOLLOW by `if`, prefer in this order: exact milestone, `first`, `hc`, then the most specific eligible **unheard** line (more keys in `if` = more specific), then any unheard general line, then the least recently heard eligible line. Record in `s.hw`. Hardcore deaths: the hero is deleted; pick before deletion and do not save.
2. Show it on the death screen under "You have fallen": `<p id="deathHollow">`, thin, pale (`#cfc6e8`, italic body face, letter-spacing .02em), in quotes are NOT used (it is a whisper, not speech): fades in over 0.8 s starting 0.5 s after the screen shows. **The Wake at camp button works at once**; nothing waits on the fade. Works on the painted scene and on the red fallback.
3. Keep the last whisper: `s.lastHw = id`. Chronicle: a small "The dark said" line at the top of the Chronicle tab with the last whisper (cheap; one line).
4. Floor 24 ("Those Who Fell"): the first Hollow to notice the hero says, as one toast, the text of a line from `s.hw` (the most recent heard one), prefixed with nothing. Once per visit.
5. Rifts and the daily trial use `rift:1` lines or general ones.

### C. Camp people
1. `campArrive()` hooked where the hero arrives at camp from a descent or from the title (`enterCamp`): increments `cv.n`, builds the event context from what happened since the last visit (track during play in a small `G.since`/`P.story.since` object that survives a save: `died`, `slain`, `diedF`, `diedBoss`, `bosses[]`, `newDeep`, `leg`, `echoes[]`, `omen`, `betWon/betLost`), picks **one speaker and one line** with `campPick(ctx)`, stores it as `cv.cur = { who, id, more: 0 }`, then clears `since`. Reloading the page at camp must show the same line (it is saved).
2. Priority: highest `pri` eligible unseen; `once` respected; `after` respected; a line is not repeated within 10 visits; if nothing eligible, any idle line least recently seen. Never empty. The first camp visit ever is Merrow's `first` line.
3. **Where it shows**: a slab "At the fire" directly under the camp painting (or at the top of the camp tab in pixel mode / before the painting loads): face 56 px, **name** and role, the line. Tap the slab (or a "…" button) for the `more` line or, if none, the next eligible line from the **same** speaker (max 2 extra per visit). Plus, when the painted camp is in, a small speech mark (a pulsing dot or "…" plate) at that person's spot on the painting; tapping it scrolls to/opens the slab. Lucky gets a new spot near the trader's cart (about 67%, 46% on the painting; check it does not cover another plate at 390 px wide) named "Lucky"; before gambling is unlocked (`opened('gamble')`) tapping it shows his line and the bet only; after, it also offers "To his table" (the Trade tab).
4. Forge and Trade tab headings gain the names: "Dagna · The Forge", "Merrow · Merchant", "Lucky · Gambler" (keep faces).
5. The camp's first-visit help text must not be pushed off screen at 390 x 844: check the camp tab at a fresh hero.

### D. Lucky's bets
1. Offered in the "At the fire" slab as its own row under the line (face 36 px, one `BETS.offer` line with the floor) whenever no bet is open and the hero's deepest floor is 3 or more (`BETS.early` before that).
2. The bet: "you will not reach floor T on your next descent", T = the floor the descent starts on (`UI.floor` at Descend) + 2, capped at 25; if the start floor is 25 there is no bet. T is fixed when the hero taps **Take the bet** then descends; if they change the start floor after taking it, T follows the start floor. **T is never 13**: use 14 and a `BETS.thirteen` line instead of an offer line.
3. Stake: nothing from the player. Win (the hero sets foot on floor T in that descent, by stairs): a toast with a `BETS.win` line and the payout at once: Arcane Dust `1 + floor(T / 8)` if `opened('forge')`, else gold `20 + 6 * T`. Lose (died first): `BETS.lose` at the next camp visit. Walked back to camp first: `BETS.back`, no payout.
4. At most **3 paid bets per calendar day** (`betDay`, `betN`); after that `BETS.empty` and no offer. Rifts and the daily trial: no bets.
5. All of it lives in `P.story.bet = { t, taken, state }`.

### E. Play log and guide
- `logEv` (or the log's own counters; follow its pattern, keep the export shape additive): `noteRead`, `noteLater` (closed a hook's reader in under 1.5 s or never opened before leaving the floor), `campTap` (tapped for a second line), `betTaken`, `betWon`.
- Update the Guide page "The descent" and the Chronicle's opening hint so they describe the new way (hooks, Read first, the people at the fire). Keep them short.

### Old saves
Nothing is lost or re-run. A save with echoes already found has `ur` empty (they were read the old way). `cv.n = 0` gives Merrow's first line once, which is right for a returning player too. A 3.5 save must load (see `test/loot36.py` for how one is loaded).

## 5. Tests: `test/voices.py` (added to `test/all.sh` after `reward`)

Model on `test/reward.py` (`chk(name, ok, detail)`, screenshots to `shots/voices-*.png`). Checks:
1. **Limits and shape**: every line in `01c-voices.js` within its word limit; ids unique; every `after` names a real id; every `who` is a real person; every `if` key is a known key; 24 echo hooks, 4 answer hooks, 10 omen shorts; at least 8 idle lines per person; no line contains "Pell" spoken by or about Lucky; no camp line by Merrow or Lucky mentions Vault, Hellforge, Smith-King, Hollow, lid, chains (canon gate); HOLLOW lines never contain "tap", "press", "skill", "%" (no rules talk).
2. **Quiet Read**: finding an echo in a fight shows no `#lore` card and does not pause; a hook toast appears; tapping it pauses and opens the reader with the exact ECHOES text; closing clears the unread; `#bReadFirst` shows a count at the stairs and opens the reader; descending without reading leaves it unread at camp; the camp Read button walks them; first-echo-ever auto-open happens once only; first visit to an omen opens the rule paused, second visit does not; a boss kill shows a hook and no card.
3. **Hollow**: a first death shows the `first` line; `#bRise` is tappable within 100 ms of the death screen; 60 deaths in a row at varied floors and classes always produce a line, never the same line twice in a row, and all eligible lines get heard before repeats; milestone 10 shows its line; hardcore death shows an `hc` line; the floor 24 Hollow toast.
4. **Camp**: first visit = Merrow's first line; 80 simulated visits with random event contexts always produce a line, never repeat one within 10 visits, respect `once` and `after`; a death to a rat picks a `slain:'rat'` line if one is unseen; the line survives a page reload; the second-line tap works; Lucky's spot appears and does not overlap another plate (compare boxes at 390 px wide); pixel mode shows the slab with no faces.
5. **Bets**: no offer below floor 3; offer shows T = start + 2; never 13; taking, reaching T pays once; dying loses; walking back voids; the fourth paid bet in a day is refused; nothing in a rift.
6. **Saves**: a brand-new hero, a mid-game hero (floor 12, some echoes read the old way), a post-ending hero and the 3.5.0 save all load, reach camp and show a line, with no page errors.
7. **The first-death acceptance run**: new warrior, die on floor 1 by script, tap Wake at camp, and check within the DOM: a whisper was shown, a camp line is shown with a face, the bet row or the `early` line is shown; total added taps to get back to Descend: zero beyond what 3.8.2 needs.
Screenshots the lead will look at: hook toast in a fight, the reader (echo, omen, answer), stairs with Read first, death screen with whisper (painted and fallback), camp with the slab and Lucky's spot, a bet offer, a bet win toast, pixel mode camp.

Existing tests that assert on the lore card (`story.py`, `story2.py`, `reward.py`, `joelle*.py`, `tut.py`, others: grep for `lore`) must be updated to the new behaviour, not deleted. The whole suite must end at the 3.8.2 baseline plus `voices` (baseline logs: `shots/log-baseline/`, taken on 3.7.0; 3.8.1 fixed p1, pilot, codex).

## 6. Rules
- Workers do not commit, deploy or change `VERSION`. No sound. Never rebuild while `test/all.sh` runs.
- Build: `cd /home/claude/game && python3 build.py` (globs `src/0*.js` in name order, so `01c-voices.js` loads after `01b-lore.js`).
- When done, copy new and changed files into `/home/claude/emberdeep/source/` the way `deploy.sh` does (it copies `src/*.js`, `style.css`, `index.tpl.html`, `test/*.py`, `test/all.sh`), and this brief to `source/STAGE39.md`.

---

## Writer's log

- Blocks 1 to 3 done: ECHO_HOOKS 24, ANSWER_HOOKS 4, OMEN_SHORT 10. All within 14 words.
- Block 4 done: HOLLOW 59 (1 first, 12 general, 16 class, 12 again/deeper/boss/omen/quick/gold, 4 milestones using {n}, 3 hc, 3 rift, 4 ended, 4 lies marked `lie`). No digits, no rules words.
- Block 5 done: CAMP_LINES 148 (Merrow 47, Dagna 54, Lucky 47; idle 10/10/11).
- Block 6 done: BETS 20 (5/2/3/3/2/2/1/2).
- `node --check` passes; own check script finds nothing over a limit, no duplicate ids, every `after` real, only listed keys.
- Notes for the coder and checker:
  - Only Merrow has a `first:1` line (pri 9). A `first:1` line for Dagna or Lucky could never show, since visit 1 is always Merrow. Their meeting lines are `d_arc1` (`noforge`, `visitsMin:3`, pri 6) and `l_first` (`visitsMin:4`, pri 6), so the visit after a first death is still a death reaction.
  - `d_arc2` has no `after` on purpose: a returning hero whose forge is already open never sees `d_arc1` (noforge), and the arc must not be blocked for them.
  - `slain` values follow the real `G.slain` strings: fire deaths read "the flames" and the Bellows reads "the breath of the forge", so Dagna uses `slain:'flames'` and `slain:'breath'` (nothing matches 'burn'). `slain:'frost'` matches only "a frost wolf"; `slain:'king'` the Bone King.
  - Camp lines use no tokens. BETS use {f} and {n}; the `thirteen` lines say "Fourteen" in words, not {f}.
  - Lucky's hints stay inside the allowed list (gloves, nines, floors that kill, two "the Captain" slips `l_cap1`/`l_cap2`, silence at 13: `l_d13`, `l_13`).

## Checker's log

(checker, 2026-12-08. Read sections 2 and 3, all of 01b-lore.js and every line of 01c-voices.js. Checked the `if` keys against the evaluators in 03d-voices.js (`hwOk`, `hollowPick`, `campOk`, `campPick`, `betOffer`/`betFloor`) and the `slain` keys against the real monster names and zone pools in 01-data.js. 01c-voices.js not edited.)

**MUST FIX (canon or logic)**
1. `d_s_frost` (Dagna): `slain:'frost'` also matches "the frost lich" (boss names keep "The", and campArrive lowercases them), so dying to the floor 15 boss gives "A frost wolf. The bite froze the mail…". The writer's note that 'frost' matches only the wolf is wrong. Fix: `if: { died: 1, slain: 'wolf' }` (no other monster has "wolf" in its name).
2. `m_s_skel`, `m_s_archer` (Merrow): Skeletons and Bone Archers are also in the Frozen Vault pool (floors 11 to 15). There Merrow would be saying that "a Keeper put you down" and that "the vigil's best" did it, about floors he knows nothing of. Fix: add `diedF: [1, 5]` to both.
3. `m_s_trap` (Merrow): spike traps appear on every floor, but the line says "The traps are Keeper work", which is a claim about floors below the Crypt. Fix: add `diedF: [1, 5]`.
4. `l_s_spider` (Lucky): Cave Spiders are also in the Abyss pool (21 to 25). "Soft walls mean eggs" on floor 22 has Lucky knowing about, and getting wrong, a floor far below 13. Fix: add `diedF: [6, 10]`.
5. `l_deaths18` (Lucky): "Twice nine times dead" has only `deathsMin: 18` and no `once`, so it can come back at 30 or 60 deaths. Fix: `if: { died: 1, deathsMin: 18, deathsMax: 18 }`.
6. `h_hc1..h_hc3` can never be heard. A hardcore hero dies once (it is then deleted), so D is always 1, and `hollowPick` takes the `first` line before the `hc` lines. Fix: `h_first` `if: { first: 1, hc: 0 }` (`hc` is a known key; `hwOk` compares truthiness).
7. `h_deep1` "Deeper than you have ever been…" and `h_deep2` "A new floor to fall on…": `deeper:1` is `f >= P.maxFloor`, which is the deepest floor reached, not a new one. It is true on a second death on that floor, and even on a second death on floor 1. Fix the text: `h_deep1` "The deepest you have come. Closer to me. I feel every step." (12); `h_deep2` "This far down, the stair keeps more of you. You are filling it." (13).
8. ANSWER_HOOKS 5 "The Bone King is down. Look at his hands before you go." Echo 5 is "Ask me why, and I will show you my hands", so this hook gives away the answer (burned hands, so he is Orrin) before the answer is read. Fix: "The Bone King is down. Now you can ask who sealed the stair." (12)
9. ECHO_HOOKS 14 "Something was stolen for the Flame…A kindness.": the hour was stolen *from* the Flame, and "a kindness" retells the note's last lines. Fix: "Something was stolen from the dying Flame and locked in this hall." (12)
10. ECHO_HOOKS 8 "The clerk saw where the goblins carry their kills. He did not follow.": the clerk did not see where; he only says they carry it lower, and it was Odo who followed. Fix: "The goblins carry their kills somewhere. One of the Company went to look." (13)

**SHOULD (tone, spoilers, near-duplicates, soft canon)**
11. Lucky is Pell, and the hints are piling up past "spread thin". A reader of echo 13 meets gloves and warm hands in 8 places: `l_d4` "You want good gloves for those. No. Not these." (cold floors + gloves), `l_13` "Mind your hands down there", `l_rog` "Now I only have warm ones", `l_idle2` "They are warm", `l_idle6` "Sixty years of betting" (this pins him to the Company's date), plus ECHO_HOOKS 13 "Something about a pair of gloves.", `d_idle4` and `m_idle5`. Keep the gloves lines (`l_idle2/3`, `l_first`, `d_idle4`, `m_idle5`) and trim these five:
    - `l_d4` "The cold floors. They take you slowly, then all at once. Sit near the fire." (15)
    - `l_13` "You reached the thirteenth. I have nothing clever to say about it. Sit." (13)
    - `l_rog` "Quick hands. I had quick hands once. Now I only have careful ones." (13)
    - `l_idle6` "A lifetime of betting against the brave. They mostly die poor. It is a thin living." (16)
    - ECHO_HOOKS 13 "The clerk's last page. His ink is freezing as he writes." (11)
12. `m_e6` "So they had a clerk. I only saw lanterns going down…": Merrow knows who Lucky is, so acting surprised at a clerk will read as a lie once the Pell reveal lands. Fix: "So you found their pages. Nine lanterns went down past me that dawn. I remember the light." (17)
13. `m_e4` "A careful hand, that warden.": the ledger is Merrow's own. With the Quiet Read, echo 4 can be read at camp after `m_arc3` ("I was bell-warden"), and then the third person sounds wrong. Fix, which works before or after the confession: "The bell ledger. I know every line of it. Please do not read it to me." (15)
14. `l_dboss` "I never give odds on those" contradicts `l_b5` "I gave nine to one against" the Bone King. Fix: "You woke one of the big ones. I give long odds on those, and never lose." (15)
15. `m_s_bat`: Crypt Bats are also in the Caverns, so "The vigil netted them off the candles" ties a floor 6 to 10 death to the vigil. Fix: add `diedF: [1, 5]`.
16. `m_betwon` "Lucky paid you…seen it twice": `betWon` is also set when a win comes after the day's three paid bets, which pays nothing (the `empty` line). It has no `once`, so "twice" goes stale. Fix: add `once: 1`, and use "Lucky lost a bet to you. Mark the day. I have known him a long while and seen it twice." (20)
17. `h_s1` "Borrowed fire. It all gets called back." gives a sorcerer on floor 1 the Chapter III answer (fire being called home). Fix: "You burn so brightly, {cls}. And then, all at once, you do not." (13), or add `fMin: 11`.
18. BETS `win[2]` "{n} to you.": `betFloor` already adds "· +{payout}" to the toast, so the amount shows twice. Fix: "There it is, floor {f}. Yours. I am almost not sorry." (10)
19. OMEN_SHORT 4 "A waking blow hits double…" is ambiguous (whose blow?) and leaves out that everything sleeps. Fix: "Everything sleeps. Your waking blow hits double. The bell wakes every sleeper at once." (13)
20. OMEN_SHORT 7 leaves out the cost (laying one to rest ends its help). Fix: "Three ghosts fight for you. Lay one to rest at its remains: it leaves." (14)
21. OMEN_SHORT 9 says "from range" only; the rule also allows a hard blow. Fix: "Linger and clutches hatch. Break them first, from range or with a hard blow." (14)
22. ECHO_HOOKS 2 "The Keepers knew their vigil would fail." states the note's point. Fix: "The ninth line of the Keepers' rule. It is about candles." (11)
23. Near-duplicates: `m_d1` and `m_s_king` both end "No shame in it." (fix `m_s_king`: "…since before my grandmother's time. He does not tire."); `l_b5` and `l_end` both say "I had nine to one against" (fix `l_end`: "All the way down and back. I had good money against it. I have never been so glad to pay." 20); `m_alive2` "Back on your own feet" against `l_alive` "Back on your own legs" (fix `l_alive`: "You walked up. Nobody pays out on that. A pity, because nobody expects it." 14).

**Clean**: ANSWER_HOOKS 10, 15, 20. OMEN_SHORT 2, 12, 14, 17, 19, 22, 24. ECHO_HOOKS other than 2, 8, 13 and 14. The four Hollow lies are each contradicted by echoes 5, 1, 4 and 9. The Hollow lines give no advice and no rules. Every `after` chain can fire: `m_arc3` deepMin 6 does imply the Bone King fell, because a boss floor's stairs appear only on the kill. Merrow and Lucky never know anything below the Crypt or below 13. No names or fates for Corwin, Sefa, Brant or Idony appear (`l_idle9` "Nine. Eleven. Twelve." is the allowed "floors that kill"). The timeline is consistent (sixty years, Orrin before the grandmother's time). BETS, apart from `win[2]`, match the rules. No slang and no exclamation marks.

## Build log (coder)

(coder, Opus worker, 2026-12-08/09; entries in order)
- Step 0: read the brief, PLAN rules, STAGE7 build log, the code (03b-story, 05-ui, 03-world die/startFloor, 02b-log, 04b-flair facePic) and the tests touching the lore card. 01c-voices.js is still the stub. Plan: all new logic in a new file `src/03d-voices.js` (reader, hooks, Hollow, camp people, bets, guide text), small hooks in 03b-story, 03-world, 05-ui, 02b-log, index.tpl, style.css. The game's auto-opened readers go through one function `readAuto()` so the test bot (run.py BOT) can play on as a player who closes them at once.
- Step 1 (code, first pass) done, builds, smoke-tested in Chrome. New `src/03d-voices.js`: `readDoc/openRead/readAuto/readHTML` (modal `read`, keys e/b/o and c<who> for the floor 7 Company), `urMark/urList`, `hookToast` (toasts take a 5th `onTap`; tappable ones get `pointer-events:auto`, a "Tap to read" line, and are never the toast pushed out when a fifth arrives), `hollowPick/hollowAtDeath/hollowShow/hollowFell`, `campOk/campPick/campArrive/campMore/campLucky/atFireHTML/campSceneExtra`, `betOffer/betRowHTML/betTake/betDescend/betFloor`, Guide "The descent" and the "echoes found" tip rewritten from here (01b-lore.js untouched). Hooks: storyDefaults (ur, hw, lastHw, cv, since, bet, betDay, betN), storyFloor (chapter question = long toast; omen = one-line hook toast after the banner, reader opens itself on a hero's first visit; newDeep; bet win on reaching T), storyUpdate (floor clock, first-echo-ever opens only when no awake enemy is within 9 tiles, floor 24 Hollow toast), echoFind, omenDone, Company remains, storyBoss (hooks, no cards), descentHTML/chronHTML (Read button, "n unread", "The dark said"), die (whisper picked before save/delete), enterCamp (campArrive), Descend (bet goes live, `cv.away`), hudFrame (#bReadFirst + count on #bDescend), Forge/Trade headings with names, the log's five new counters. Only the finale's cards still use showLore.
- Decisions: `first:1` in CAMP_LINES means "the first time this person speaks" (Merrow's is visit 1, forced); harmless with the writer's data (only Merrow has one). A camp line with an event key (died, slain, diedF, diedBoss, boss, newDeep, leg, echo, omen, betWon, betLost) and pri >= 3 may come back after 10 visits when its event happens again (otherwise a death reaction would be heard once ever); idle talk is the last resort, least recently heard. Rifts hear only `rift:1` or plain Hollow lines. A bet won after the day's three paid bets says the `empty` line and pays nothing. The camp slab sits under the painting as asked; made compact (face beside the words, bet button beside Lucky's line) so Descend stays on screen at 390x844.
- Test harness: run.py BOT replaces `readAuto` with a no-op (a player who closes the auto-opened card at once), keeping `window.__readAuto` for voices.py.
- Step 2: `test/voices.py` written (sections 1 to 7 of the brief, 60 checks) and added after `reward` in test/all.sh. With the writer's file as it stands (59 Hollow, 148 camp, 20 bet lines) the limits/shape checks all pass. Fixes from looking at shots: the slab was pushing Descend off a 390x844 screen (now compact: face in its own column, the bet button beside Lucky's line); Lucky's plate at the brief's 67%/46% covered the Trader's plate once the trader is open, so it sits on the near side of the fire at 55%/60% (checked against every plate's box at 390 px, hero with everything open); the omen's one-line hook waits 2.6 s so it does not sit under the floor's banner; when Lucky is the speaker his bet row drops the second name and face, and "To his table" comes after the bet. The omen chip is tappable (a hit box kept from the canvas draw) and opens the rule. The floor picker said "echo unread" for an echo not found yet; with "unread" now meaning something else it says "echo not found".
- Existing tests moved to the new behaviour: reward.py (the floor 6 face is checked on the hook and the reader; the blocked-files and icons-blocked checks look at the hook's face), story.py (prints the hook and photographs the reader for f1-echo and o2-rule), story2.py (prints the answer hook instead of the card), loot36.py (its two loot contexts replace readAuto like the bot: floor 2's omen card would otherwise hold the unlock card). story, story2, tut, loot36 rerun: as baseline.
- Step 3: whole suite on one build (3,378,875 bytes artifact), writer's file final as of its log (12:23). Against shots/log-baseline-382: run, ui, p2, p3, fuzz, tut, autoeq, inv, story, flair, flair5, codex, balance, doll, looks, v28, frame, pilot, anim, anim2, anim3, hero, elite, ally, joelle, joelle2, powers36, loot36 clean; p4, log, boons, cam, offhand one benign False each and story2 two (its info lines), all as baseline; voices 61 checks, 0 False, ERRORS []. Three needed a second look: p1 (P null 400 ms after its reload, under load; passed twice alone), place ("plain banner within 0.4 s" took 544 ms under load; 139 ms alone, clean), reward (two real fails: "no emblems on Camp at floors 1 and 9" counted the at-the-fire faces as emblems; its `__apics` now counts `.apic:not(.face)`, i.e. emblems, as the check means). After the suite: a second line from the same person never picks one heard in the last 10 visits (it could fall back to any idle line). Rebuilt (3,379,015) and reran voices, reward, loot36: clean.
- Step 4: pixel mode looked at (shots/voices-pixel-hook.png, voices-pixel-read.png, voices-pixel-camp.png): hooks without faces, plain dark reader, slab without faces. Files copied to /home/claude/emberdeep/source/ (src/*.js including the writer's 01c-voices.js and the new 03d-voices.js, style.css, index.tpl.html; test/*.py with the new voices.py, all.sh; this file). Nothing committed or deployed, VERSION untouched.
- Left for the lead: VERSION 3.9.0, deploy. Not done: nothing from section 4 is skipped. Writer-text problems found by voices.py: none (all limits, ids, keys, canon gate, no "!" pass). Watch on a phone: the hook toast's tap target while running (it sits at the top left, 9 s), the camp slab height with long lines, Lucky's plate placement (moved from the brief's spot, see step 2).
