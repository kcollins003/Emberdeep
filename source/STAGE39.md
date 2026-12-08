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

## Checker's log

## Build log (coder)
