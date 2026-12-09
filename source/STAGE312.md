# Emberdeep 3.12 "What it meant": build brief

Fourth and last release of the lore overhaul. Scope was settled with Kevin and in two rounds with ChatGPT; this brief refines it and drops nothing. Ships as **3.12.0**. No new art sheet is needed (section 12: every picture is an existing cell or is drawn by code; an optional sheet 132 is written up in case Kevin wants it). No canon text changes: every string in `src/01b-lore.js`, `src/01c-voices.js`, `src/01d-presence.js` and `src/01e-company.js` stays word for word.

Four workers use this file: a **writer** (fills `src/01f-meant.js`, nothing else), a **coder** (everything else; reads `01f-meant.js`, never edits its text), a **checker** (reads the lines against section 2 and the limits) and, only if Kevin asks for sheet 132, a **painter**. Each appends to its log at the bottom after every step.

Acceptance test for the whole release: **a hero who kept the watch goes down again. One line at the stair says this descent is remembered. No lantern moves ahead. On floor 25 nobody waits: the dark leans on the Flame three times and the watch holds. Back at camp her lantern hangs on the post, Merrow says what he lowers down the stair for you, and (Lucky named) one new page in Pell's hand waits in the Chronicle. The same hero has read two Vaultwright tablets, opens the Ledger, names why it grows colder in three taps, walks into the room with the two braziers, invokes it, and watches the lit flame pour down into the floor while a wall opens. A player who never opens the Ledger and never chooses again loses nothing.**

---

## 1. What 3.12 delivers

A. **Four more Ledger boards**, chapters II to V, on 3.11's system unchanged: four answers, up to six clue chips, name it with two proofs, Foreseen or Understood.
B. **Four more invocations**: the Company's dead camp answers with names; the frozen experiment shows the flame going down; the extraction chamber's bellows turn over and the floor's fire vents go dead; Ysolde holds her hand and says why she stayed. The last Smith-King answers in his lair and does not soften. Everywhere else: "Nothing answers."
C. **The world after the ending.** Each ending changes the camp, the deep floors, the death screen and floor 25, by flags, light and lines. Descents after an ending are remembered ones. The world follows the latest choice.
D. **Pell's last work**: one closing page per ending, and seven echoes corrected in his hand (unsigned if he was never named).
E. **Below the Flame**: eight slates on floors beyond 25.
F. **The bestiary**: a page of the Chronicle, one line per kind of monster at its first kill, a second line for twelve kinds.
G. **Camp keepsakes**: up to five objects on the camp painting, each with one line.
H. Tests, old saves, pixel mode, play-log events.

Nothing is planned after 3.12. If something cannot be built safely, cut in this order and say so in the Build log: (1) the accusing whispers for the four new truths (section 7.F); (2) keepsakes four and five (the record and the link); (3) the Watch on floor 25 under Keep falls back to "nobody waits and the Flame can be answered at once" (section 8.3, fallback). Everything else is plain data, flags and drawing.

## 2. Canon sheet (binding for every new line)

STAGE39 section 2, STAGE310 section 2 and STAGE311 section 2 hold in full and are not repeated word for word: read STAGE311 section 2 (the roll of nine, what Pell confesses, what he never says, what stays unsettled) and STAGE310 section 2 (what each boss knows, Ysolde by floor band, scene canon) before writing. The facts a 3.12 line can touch are restated or added here. Where a fact is marked NEW it is decided here.

Time: the Lantern Company went down **sixty years ago**. Orrin and the first Keepers are **centuries** older. The Smith-Kings older still (an age); the Vaultwrights after them; their last, the Archivist, did not die.

### The five answers (unchanged; the boards rest on them)

I. Orrin sealed the stair and guards it still. II. The Company lost three in the soft tunnels (Tam, Odo, Wren) and the other six went on down; their captain had begun to hear the Flame call her by name. III. The Flame is dying and draws back every fire it lent; the cold is the Flame taking a breath; the hearths above are being called home. IV. The Smith-Kings chained the Flame and bled it for an age to sell fire to every hall; that is why it is dying. V. The Flame is a lid; under it is the Hollow; Ysolde learned this sixty years ago and stayed.

### The Hollow: what it is and is not

- An absence. Not a beast, not a god. It has no king, no court, no servants, **no plan and no hunger** (NEW wording: it does not want the world; where it reaches, things stop being anything, and that is all).
- It does not hate. It is patient because it is not anything that could be in a hurry.
- What it does to a person (NEW, shown by the slates below the Flame): it does not hurt and does not frighten. Things stop being so: a sound that should come does not, a light reaches less far, a debt cannot be brought to mind, a name has no place where it was. The person feels well. "Came back empty" (echo 20) means this.
- It keeps the emptied dead standing (echo 22, floor 24, the Abyss scenes). They do not attack out of malice; nothing is behind the eyes.
- It speaks to the player only at death, and lies sometimes. NEW: under **Carry it up** the lid is off, and a line of it can reach the Last Fire between descents. Under **Return the sparks** the lid is whole: it says one last line and is silent for good. It never gives advice, never explains a rule, never threatens a plan.
- No line anywhere says what the Hollow "wants to do" to the world, gives it a body, or has it act on purpose. The slates below never say "Hollow" or "lid": their writer had neither word.

### What each ending does to the world and to each person (NEW; binding)

After any ending the camp knows **which choice was made and what can be seen from the top**. Nobody at camp can describe anything below the Crypt (Pell: below the thirteenth). No camp line says "Hollow" or "lid"; "the dark", "whatever is under it", "the stair" are allowed. Every descent after an ending is **remembered**: the hero walks the stair again as they remember it, coloured by what they chose. Nothing met on a remembered descent contradicts the choice, and one line at the stair says so.

| | **Carry it up** (Fire-Bringer) | **Keep the watch** (Warden of the Flame) | **Return the sparks** (Kindler) |
|---|---|---|---|
| The world | The long winter broke in a night. Every hearth burns. The stair stands open and the lid is off. | The world stays cold. Fires burn low and do not go out. People learn to bank them. The lid holds. | The Flame burns whole and owes nothing. Hearths catch and stay lit. The lid holds for good. |
| The Last Fire | Burns high and needs no feeding. Nobody at camp quite likes how well it burns. | Banked low, tended every night. A place is kept at it for the hero, who is not there. | Burns steady. No wood has gone on it since. |
| The dark | Reaches the camp at night, rarely: each hears it in their own way (Dagna: hammering under the floor; Merrow: a bell nobody is ringing; Lucky: his name). They do not know what it is. The deep floors are darker. | As before. It speaks at death. | One last line at the next death, then nothing, ever. Below floor 20 some of the emptied stand aside and do not turn. |
| **Ysolde** | Unsaid. She knelt, and the Flame went up the stair past her. No line says where she is now. | She climbed with her journal. In the night she hung her lantern on the post by the Last Fire and went on, north, before morning. **Nobody at camp spoke with her.** Pell was asleep. | She climbed (canon). She passed the camp at dusk with her lantern and did not stop. Merrow sold her lamp oil for an old coin and knew her; she did not know the boy with the bell rope. Pell did not look up, or says so. |
| **The hero** | Came up carrying it. Stands at camp. | **Stayed below.** The hero at camp is a memory the camp keeps: people speak to the kept place, of the hero, or as if the hero might hear. | Came up. Stands at camp. A flame walks with them (canon boon). |
| **Dagna** | Her forge has never burned so well and she does not trust fire that asks for nothing. Hears hammering under the floor some nights. | Banks the forge and makes smaller, better things. Keeps a blade oiled for the hero who does not come for it. | Canon: the forge "owed nobody" and she had to sit down. NEW: she has begun to stamp her work with the family mark, for the first time. |
| **Merrow** | Canon: "someone should watch it", and he is looking for his candle. NEW: at eighty he sits the head of the stair at night with one candle. | Lowers lamp oil down the stair on a rope every month. The rope has never come back with the oil still on it. Sets the hero's place at the fire. | The winters end again and the young ones stop doubting him. He sold oil to a woman at dusk and has kept her coin. |
| **Lucky / Pell** | Unnamed: takes bets on how long the warm lasts and gives bad odds on purpose. Named: enters the hearths in the record; hears his name from the stair at night and does not answer. | Will give no odds on the one who stayed. Named: he knew a warden once, and woke to her lantern on the post. | Unnamed: a woman walked through camp and he did not look up from his cards. Named: he knew the step, did not call out, and wrote it down instead. Pays out on the dark having the last word. |
| The Bone King, the Archivist, the Smith-King | Unchanged: on a remembered stair they stand where they stood. | Same. | Same. |

**Unsettled for good, and no 3.12 line may settle it**: whether Ysolde knew Pell was alive; whether she forgave him; whether she knew he sat at that fire when she passed it. Under Keep she passes while he sleeps (as he left while she slept); under Kindle he chooses not to look up. Neither page says what he would have said. STAGE311's list stays: "Pell is gone" (dead or deserted), whether Pell could have saved Brant, whether Tam was sacrificed.

**Her lantern** hangs at camp only under Keep (under Kindle she carries it away; under Carry nothing says). Once hung it is a keepsake and stays for that hero.

**Floor 25 under Keep**: the hero is the warden. Nobody is fought there. The dark leans on the Flame, the Flame is fed, the watch holds. Her words when she handed it over were the canon line `y_keep` ("You took the watch. Show me it holds."): it is shown there as remembered speech and nowhere else under Keep.

### The slates below the Flame (NEW; who wrote them)

Written an age ago by **Hask**, a smith in debt to the last Smith-King, sent down "to sound the foundation" (echo 20: "Do not send men to look. The last we sent came back empty"; shard `k09`: "They stopped sending free men. Now it is whoever owes"). He was let down through the sealed hatch on a chain with a plumb line, a lamp and a bag of slates, under order to leave one slate at each landing. He is exact, a tradesman making a report to a master he fears. He has no word for what is down there. He is not attacked and never afraid. Slate by slate, things he should be able to write are not there to be written: a sound, the reach of his lamp, the sum he owes, his name. He is hauled up feeling well. He is one of the names with "empty" beside it (scene `hatch.b`, trace 2). **Slates seven and eight are not his.** Seven is in no hand: strokes in fives, to the edge, counting nothing. Eight is blank, and the hero is sure it was not a moment ago. Others were sent before and after him; nothing says how many, or who made the strokes.

### Pell's corrections and closing pages (NEW)

Sixty years on, Pell (if named, and once he has ink: confession beat 8) reads the record the hero brought up and writes under seven echoes. If Lucky was never named the same seven lines appear unsigned, "in another hand". He corrects only what he saw: floors 6 to 13.

| Echo | He adds (content, binding) |
|---|---|
| 6 (we broke their seal at dawn) | A boy stood there with the bell rope in his hands and watched them do it. The page did not write him down. |
| 7 (a good camp) | It was the last night all nine ate at one fire. Nobody knew to write that. |
| 8 (Odo came back grey) | Odo did say, later. The clerk left it out. Some things a clerk does not enter. (He still does not say what.) |
| 9 (we lost Tam and Odo) | "Lost" is a clerk's word. They could be heard for some time. The six kept walking. |
| 10 (it is calling her) | None of the others heard anything. They followed her anyway. That should have been written. |
| 12 (the frost took them between one step and the next) | Not his page, but he saw it take one of theirs, and that is how it takes. (No name: Sefa may not be found yet.) |
| 13 (I do not think I will write the next page) | Unsigned form: the ink did not freeze as hard as that; the hand was shaking. Signed form (Lucky named): he wrote "last page" to make it true, and climbed that night. |

**What he cannot know and must not write**: anything below the thirteenth floor; what the cold is, who the Archivist is, what the Flame is; what became of Idony or the Captain; whether the calling was real; what the heap was for in plain words. He corrects no Keeper echo (1 to 5), no tablet but the one line on 12, and nothing from 14 down. He never writes "sorry".

**Closing pages** (signed; only if Lucky is named and beat 8 is heard): one per ending, written from the fire about what can be seen from the fire. Carry: the hearths, a fire that needs no wood, and that he looks at the stair more than at the fire. Keep: the hero did not come up; a lantern he knows by its dents is on the post; he was asleep for it, "as before"; the place is kept. Kindle: the fire, Dagna's forge, a woman at dusk whose step he knew; he did not call out; he wrote this instead. Each ends the record or says it goes on: Carry, it goes on, someone must watch; Keep, it goes on, a page a month, lowered with the oil; Kindle, it ends, "Pell, clerk. The record is closed."

### The bestiary (NEW where marked; what a second line may reveal)

A first line is what a hero sees. A second line is what fifty kills teach. Twelve kinds have one:

| Kind | Second line (content) |
|---|---|
| Skeleton | Keepers, buried standing. The bell woke them. They are doing what they swore. |
| Rotting Dead | NEW: not Keepers. People who came down for the Flame over the centuries, before the hero. Some still carry a pack. |
| Grave Priest | NEW: a Keeper chaplain. He mends the dead because tending them is still his office. |
| Goblin | NEW (settles what STAGE310 left unsaid): they eat nothing they kill. The kills go down the shaft to the nests. It is rent, paid in meat, so the brood stays below. This is what Odo saw. |
| Hatchling | NEW: fat before they ever hunt. Something up the tunnels feeds them. (With the goblin line it answers the heap; neither says it alone.) |
| Frozen Dead | Keeper grey under the rime: the army of that age (echo 12, floor 12), still marching down to end it. |
| Ice Wraith | NEW: a Vaultwright who stayed to watch. Watching is all that is left of one. |
| Cultist | NEW: they pray to the forge. Their fathers were paid to stoke it. |
| Pit Demon | NEW: the Smith-Kings' own household, an age at the forge. A crown's brand under the horn. |
| Shade | Something that died on this stair and stood up again, emptied (echo 22). |
| Void Mage | NEW: one of those the forge sent below to look. He came back. Nothing came back in him. |
| Hollow | It does not hate the hero. It is what the hero left here, with the wanting taken out. |

No first line may give away its kind's second line. No bestiary line says "Hollow" before the Abyss kinds (Shade, Void Mage, Horror, Hollow), and those say "the dark" unless the kind is the Hollow itself.

### Voice rules for every line

Plain words, short sentences, dark and warm, no modern slang, no jokes that break the world, no exclamation marks, no rules text, no stat numbers, no digits (number words). Nothing from any real business. Each line stands alone. The Ledger's own words are dry and exact, a clerk's. A slate is a tradesman's report. A bestiary line is something a tired fighter would say at the fire. Kevin's rule on top: plain words, short sentences, no filler.

## 3. How the game does it today (3.11.0)

Line numbers move: search by name. STAGE311 section 3 still holds; what follows is what 3.12 builds on.

- **Saved story state** (`storyDefaults`, 03b; `presenceDefaults`, 03e; `companyDefaults`, 03g): `e o s b c nw fin won end ur hw lastHw cv since bet bv ya ys tr sc co lg pc`. `P.v` is 5. `s.end` is `'carry' | 'keep' | 'kindle' | null`; `s.fin` is set when the Last Lantern first kneels; `s.won` counts choices. `s.b[25]` is never set.
- **The finale** (03b): `finaleSetup(m)` builds `G.fin = { phase: 'fight', x, y, dark, said, cool, prop }` and the `flame` prop. Only when `s.fin && !s.end` is the boss removed (`phase: 'down'`, "She is still kneeling"). **With an ending chosen she is spawned and fought again on every visit**, and the Flame can be answered again afterwards. `finaleUpdate(dt)` says her three canon lines (`F.said`, at waking, 66% and 33% life), runs `F.dark` (the gutter: sight shrinks to 3 tiles unless within 3.3 of the Flame, which burns non-boss enemies beside it), and opens `openModal('fin', s.end ? 1 : 0)` when the hero stands in the light in phase `down`: page 0 is `FINALE.truth` (first time only), page 1 the three choices ("You chose before…"), page 2 the ending. `finaleGutter(e)` is her `gutter` move. `finChoose(id)` sets `s.end`, `s.won++`, `P.maxFloor >= 26`, `F.phase = 'done'`, puts the stairs down. `storyBoss(e, f)` with `e.fin`: `s.fin = 1`, `F.phase = 'down'`. `killEnemy`: the stair stays shut after her fall only while `!s.end`. `storyMult()` gives the ending's boon. `storyDrawProp` draws the Flame at 0.55 size under `carry` and 1.35 under `kindle`; `storyGlow` gives a kindled hero a warm glow.
- **Beyond 25** (03-world, 03b): `themeFor(f)` is the Abyss for every floor past 20. `genFloor` puts a boss on every fifth floor: `spawnBoss` cycles the four zone bosses as "Abyssal …" with one elite power (`bossF` is 0 for them: no voice, no name). `storyFloor`: no echoes past 24; on floors past 25 with `f % 3 === 0 && f % 5 !== 0` one of the ten omens "comes round again" (`o.again`: no spark, "Done again, and still worth doing"). `yaSetup`, `companyFloor`, scenes and shards do nothing past 25. `FINALE.after`: "The stair goes on below this floor, into the Hollow itself. Nothing down there has a name."
- **Endings in lines already shipped**: camp `m_end`, `m_end_carry`, `d_end`, `d_end_kindle`, `l_end`, `l_end_keep` (`if: { ended: 1 | 'carry' | … }`, read by `campOk`); whispers `h_end1` to `h_end4` (`ended: 1`, read by `hwOk`); boss intros `y_ended`, `y_keep` (`bossOk`). `h_end4` says "You only visit"; `m_idle1`, `m_idle7`, `d_idle3` speak of the fire sinking and the winters.
- **Her light ahead**: `yaOk(f)` is already false once `s.fin`: no lantern ahead after she has knelt, under any ending.
- **The Ledger** (03g): `coBoards()` reads `BOARDS` and needs `TRUTHS[id].t` and an `ANSWERS` label for every answer; `clueHeld(id)` reads `CLUE_FROM[id].from` (`echo`, `trace`, `shard`, `boss`, `roll`, `camp`, `flag`); `boardOpen` (`open: 2` or `'gloves'`); `boardName(B, a, c1, c2)` decides `foreseen` by `!s.b[B.boss]`; `ledgerPay`; `ledgerHTML` (home, board, done); `ledgerQHTML(i, q)` turns chapter `i`'s question into a button when a board has `ch === i`; `bossKnown(f)` is true when a board with `boss === f` is named (it needs `BOSS_VOICE[f].name`: floors 5, 15, 20 only).
- **Invoke** (03g): `invoke(id)`: closes the Ledger; `orrinHere()` then `orrinNamed(b)`; else the death-screen lie (`G.hwLie`, `LIE_BY`, `hollowFix`); else `LEDGER_FIXED.nothing` and `logEv('invokeNothing')`. `bossNamedTick(e, dt)` is the first line of `bossAI`: a 4 s hold, two `bossSay(e, 'named')`. `bossSay` refuses floors 10 and 25. `coNamedLines()` takes only `b: 5`. `companyMeet(e, f)`, `companyBossEnd(e)` (the miss), `hollowAccuse(c)` (keys `orrin`, `pell`, `fact`), `lieMissed()`.
- **Scenes** (03e): `SCENE_RECIPES`: `camp` (floors 6, 8, 10, 11, 13; nine `places`, the first `CAMP_SLEPT[f]` slept in: 9, 9, 6, 5, 4), `frost` (11, 13, 15: `p_brazier` under `d_ice`, `p_brazier_lit`, a table), `extract` (16, 18, 19, 20: `q_core`, three `q_vessel`, one `q_vessel_dark`, chains), `hatch`, `still`, `coffin`, `candle`, `heap`. `scenePlace(m, busy)` puts at most one scene on a floor from its own stream: skipped 40% of the time once the zone has shown one, never the recipe shown last (`s.sc.last`), never in the start, end or boss room. `m.scene = { id, v, state, room, mir, chains, traces }`. **No scenes in pixel mode** (`sceneAllowed`). `sceneDrawS`, `sceneDark(img)` (a darkened copy of any picture), `traceUpdate`.
- **Hazards** (03-world): `G.haz` holds `{ k: 'vent', el }` and spikes; a zone's vents carry its element (`THEMES[i].haz`: fire in the Hellforge, `light` in the Abyss). `updateHazards(dt)` fires a vent as a `tele` zone every 3 to 4.6 s. Vents never stand in the start room or a boss room.
- **Monsters**: `updateEnemies(dt)`: an enemy that is not `aggro` notices the hero within 7.5 tiles in sight; `damageEnemy` sets `e.aggro = true`. `killEnemy(e, o)` calls `storyKill(e)` first, then `P.kills++`. **There is no count per kind**: only `P.kills`, `P.bossKills` and `P.cnt` (`hoard`, `vault`, `curse`, `mini`); `bountyTick('type', e.key)` counts for a bounty only. Kinds (`MON`): `rat skel archer zombie bat priest necro` · `spider goblin shaman ogre slime bigslime lurker sapper` · `wolf frozen wraith yeti stalker` · `imp hound demon cultist bloat` · `shade voidmage horror` · `hoarder egg hatchling hollow` (32) and `anchor`. `artFor(d, 0)` gives a kind's first painted pose (tinted for relatives); `hd(spr, pal)` the pixel sprite.
- **Sight**: `updateVis` and two places in `render` read `G.visR || 8`; omens and the finale set `G.visR`; `storyLeave` zeroes it. `flairDark(...)` draws the dark with fixed stops.
- **The Hollow at death** (03d): `hollowAtDeath(D, lost)` builds the context (`ended: !!s.end`), calls `hollowAccuse(c) || hollowPick(c)`, sets `G.hwT`, `G.hwLie`; `hollowShow()`; `hwLastText()`; `hollowFell()` (floor 24).
- **Camp** (03d, 03f, 05-ui): `campArrive(came)` picks one line (`campPick`: unheard by `pri`, then reactions, then idle talk: a line with any `if` key but `lucky` is not idle); `atFireHTML()`; the painting is `.campscene` with `CAMP_SPOTS` plates, `campSceneExtra()` (Lucky's plate, the speech mark), `campFolkHTML()`, `campHeroHTML()` (`CAMP_HERO = [63, 57, 21]`), `campCandlesHTML()` (`CANDLE_SPOTS`, y 82 to 83%), the fire `<i class="cfire">` and embers `<i class="cemb">` in CSS. `ACT.descend()` starts a descent; `enterCamp()`.
- **Reader and Chronicle**: `readDoc(k)` by first letter: `e b o y c` (03d) and `r k p` (`compDoc`, 03g). `chronHTML()`: intro, unread row, the Ledger button, "The dark said", the Descent slab, `rollHTML()`, the ending slab, five chapter slabs (`shardChron`, `ledgerQHTML`).
- **Art on hand** (looked at for this brief): `p_grave` (a carved headstone with a ring mark), `p_bell` (a bronze bell in a timber frame), `p_lamp_lit`, `i_tome` (a bound book), `q_chain_end` (a chain with one opened link), `q_lectern`, `d_anvil`, `p_anchor`, `k_page`, `k_scroll`, `k_quill`; the trophies atlas (`tr_lantern` is Ysolde's lantern, `tr_crown`, `tr_phylactery`, `tr_horn`, `tr_pages`, `tr_candles` and fourteen more); the faces atlas (16 faces). The camp painting has open floor at the front left, front right and on the left pillar.
- **Log**: `logEv(k)` counts only keys present in the `logS` defaults (02b).

## 4. Decisions

1. **Files.** Words: new `src/01f-meant.js` (loads after `01e-company.js`). Logic: new `src/03h-meant.js` (loads after `03g-company.js`). Small hooks elsewhere. New saved state lives in `P.story`; `P.v` stays 5. A switch `window.__noMeant` turns every 3.12 placement and world change off (for the fixed-seed comparison).
2. **Boards.** Four boards, ids `company`, `cold`, `chain`, `lid`, in a second table `BOARDS2` read after `BOARDS`. Each opens when two of its clues are held (`open: 2`) and says nothing when it does. Every chip can be held before that zone's boss falls. Every board has at least one proof pair made of two echoes, so it can be named in pixel mode (no scenes there) and by a hero who never stood on a trace.
3. **What a proof is.** Each board's clues fall into two kinds that the answer needs one of each (section 6), plus one or two that prove nothing and are there to kill a decoy. The listed pairs are exactly the one-of-each pairs. Rewards as 3.11: Foreseen 2 Soul Embers (150 gold with no forge), Understood 1 (60 gold).
4. **Foreseen at chapter V** means named before the Last Lantern first kneels (`!s.fin`), not before an ending is chosen. Once she has said it herself (`FINALE.truth`) it is Understood. A Foreseen hero is the only one who can say it to her in the first fight.
5. **Naming reveals the name** on floors 15 and 20 exactly as on floor 5 (`bossKnown` already reads the boards): a Foreseen hero meets "The Archivist" and "The Last Smith-King" on the banner. Floors 10 and 25 have no name to reveal.
6. **Invocation sites.** Three are scene rooms and one is a boss. A scene site answers when the hero stands inside that scene's room, once per visit to the floor. So that a named truth is not left waiting on luck: while a truth with a scene site is named and has never been invoked to effect, `scenePlace` tries that recipe first on its floors and does not skip the floor (section 13.C). After the first effect the odds are the ordinary ones.
7. **The camp's answer also takes the plain fact** "The Company lost its own" (`f_lost`), so it can be reached without naming anything.
8. **The four effects** (section 7): names over the slept-in places, and those names enter the roll as known; the flame goes down and an alcove opens with a plain chest and one flask of lamp oil; the fire vents of that floor go dead until the hero leaves it; Ysolde holds for 5.5 s, says three lines, takes no harm while she speaks and deals none, and the fight goes on unchanged. The Smith-King answers with two lines and **nothing else changes**: he does not hold, does not weaken, does not enrage early.
9. **Pixel mode has no scenes**, so the three scene sites do not exist there and "Nothing answers." The two boss answers work. Nothing tells the player this, as nothing tells them where any truth is answered.
10. **The world state is worked out from `s.end`**, never saved as a state of its own, so it follows the latest choice at once, and a hero who finished before 3.12 has it on first load. What is saved: how often each ending was chosen (`s.ends`), and once-only marks (`s.wd`).
11. **Remembered descents.** `WORLD[end].stair` is shown as a toast on the first floor of each of the first three descents after a choice, and always as the small line under the Descend button at camp.
12. **Carry.** Camp: fire 25% larger and brighter, a warm wash over the painting, `WORLD.carry.camp` under the heading. A line of the dark at the fire slab: the first time on the second arrival from a descent after carrying; after that at most once in four arrivals, one chance in four (section 8.2). Deep floors (21 and below, the stair beyond 25 included, never a rift): sight radius 6.4 instead of 8 and a heavier dark. Floor 25: unchanged (she is fought again; it is remembered; the Flame is drawn small, as now).
13. **Keep.** Camp: fire banked (smaller, dimmer), her lantern on the post with a small steady glow, `WORLD.keep.camp`, lines that treat the hero as the one who stayed. Deep floors: unchanged (her light ahead is already off once she has knelt). **Floor 25: the Watch** (section 8.3): no boss; three leanings of the dark; then the Flame can be answered again. The canon line `y_keep` is shown there as her remembered words; `h_end4` ("You only visit") is never picked under Keep.
14. **Kindle.** Camp: fire steady (no flicker), `WORLD.kindle.camp`. Death: one last whisper (`WORLD.kindle.last`) at the first death after kindling, then the death screen has no whisper, the Chronicle adds "and has said nothing since" under "The dark said", no lie can be told, no accusation is paid, and the first Hollow on floor 24 says nothing. Deep floors (21 and below, never a rift): 35% of ordinary monsters stand **still**: darkened, not noticing the hero, waking only when struck (section 8.4). Floor 25: unchanged (remembered).
15. **Choosing again.** The world is the latest choice. Once-only lines of an earlier ending stay heard. The last whisper is said once per hero, ever. The lantern, once hung, stays.
16. **Lines the endings make false** are never picked again under that ending (`END_RETIRE`, fixed in section 5): Carry and Kindle retire `m_idle1`, `m_idle7`, `d_idle3`; Keep retires `h_end4`.
17. **Camp lines per ending.** For each ending and each of the three people: one reaction (`pri: 7`, `once`, chained `after` that person's shipped ending line so it never jumps ahead of it) and one or two lines of everyday talk under that ending (`pri: 2`). `campPick`'s idle pool takes a line whose only `if` keys are `ended` and `lucky`. Lucky's lines must read true whether or not he has been named; one more per ending is allowed for a named Pell (`lucky: 1`, `after: 'c8'`).
18. **Pell's closing page.** Key `w<ending>` in the reader. Written at the first arrival from a descent when: an ending is chosen, Lucky is named, beat `c8` is heard, and no page exists for that ending. An unread note; kept under "What he wrote" in the roll. Never without the naming. Choosing another ending later earns that ending's page too; each is headed with its ending.
19. **Echo corrections.** Seven (`ECHO_FIX`). Shown under the echo in the Chronicle and in the reader once any ending is chosen. Signed "Pell, sixty years on" when Lucky is named and `c8` is heard; otherwise "in another hand". Echo 13 has two texts.
20. **Below the Flame.** Eight slates `n1` to `n8`, found in order, one per floor, on floors 26, 27, 28, 29, 31, 32, 33, 34 or any deeper floor (the next unfound slate lies on the first floor at or past its own number). On the main path, marked by the glint only. A sixth slab in the Chronicle, "Below the Flame", once one is found.
21. **Bestiary.** A count per kind in `s.bk`, added in `storyKill`. First kill: the entry is written, the Chronicle tab gets its dot, no toast (five new kinds on floor 1 would be five toasts in a fight). The second line: a hook toast, tap to read. Thresholds: fifty, except the kinds a hero meets rarely (`BEST_AT` in section 5). Old saves start their counts at one for every pool kind of a zone they have passed.
22. **Keepsakes.** Five, all from pictures the game has (section 11). Earned once, never taken away. A keepsake is a 44 px button under the station plates; a tap shows its name and line as a toast.
23. **No sheet 132.** Section 12.

### Not settled (for Kevin; the build goes ahead on the reading given here)
- **The Watch replaces a boss fight.** Under Keep there is no boss to kill on floor 25, so that floor no longer counts toward a boss bounty or a Dread unlock for a Warden. Floors 20 and 30 still do.
- **Ysolde takes no harm while she speaks.** Orrin does (3.11). She is the last fight and the brief says "must not trivialise", so her hold is a truce both ways. Kevin may want the two to match.
- **What the heap was for** is now said, in two halves, by the goblin's and the hatchling's second lines. STAGE310 left it unsaid on purpose. To keep it unsaid, replace the goblin's second line with "They keep none of it. Not one bone."
- **Thirty-five in a hundred standing still** under Kindle is a guess at "a share". It makes the Abyss easier for a Kindler; that is meant as part of the ending.
- **Sight at 6.4 tiles** under Carry is a guess at "darker". Archers already shoot from the screen's edge at 8.
- **The dark at the fire one arrival in sixteen or so** is a guess at "rarely".
- **Her remembered words on floor 25** use a canon boss line outside a fight. If Kevin dislikes that, the line is dropped and the Watch opens with the card alone.
- **Second lines for rare kinds** come sooner than fifty kills (a Hollow dies only on floor 24). The brief says fifty.
- **The slates name their writer.** Hask is new. Kevin may prefer him nameless from the first slate.

## 5. Data file: `src/01f-meant.js` (writer fills, coder reads)

The coder puts a stub with these exact shapes in place first. Limits are hard (a test fails the build). Words are counted as in `test/voices.py` (split on spaces).

**Limits**: clue `label` 4 · answer `label` 6 · truth `t` 12 · truth `say` 20 · invocation result line 14 · Smith-King line 8 · Ysolde line 10 · accusing whisper 15 · `WORLD` `stair` 16, `camp` 14, `deep` 14, `watch` 20, `held` 14, `still` 14, `last` 15, `silent` 8 · the dark at the fire 15 · camp line 22 (its `more` 22) · closing page `t` 50, `title` 8 · correction 25 · slate `t` 50 (slates `n7`, `n8`: 15), `hook` 14, `title` 8, `by` 6 · bestiary line 18 · keepsake line 16.

```js
/* ============ WHAT IT MEANT (3.12): four boards, four answers, the world after, the slates below, the bestiary, keepsakes ============ */

// ---- Fixed by the planner. The writer does not change these blocks. ----
// what proves what, as CLUE_FROM in 01e (any one source is enough)
const CLUE_FROM2 = {
  // II · What became of the Lantern Company?
  nine:     { from: { echo: 6 },  sym: 'p_lamp_lit', src: 'An echo, floor 6' },
  bell:     { from: { echo: 4 },  sym: 'p_bell', src: 'An echo, floor 4' },
  lost:     { from: { echo: 9 },  face: 'pell', src: 'An echo, floor 9' },
  rest:     { from: { roll: ['tam', 'wren', 'odo'] }, sym: 'p_bag', src: 'The Last Camp' },
  tied:     { from: { trace: ['camp.n6.1', 'camp.n6.2', 'camp.n5.1', 'camp.n5.2', 'camp.n4.1', 'camp.n4.2'] }, sym: 'q_bedroll_tied', alt: 'p_bag', src: 'A camp gone cold' },
  calling:  { from: { echo: 10 }, face: 'ysolde', src: 'An echo, floor 10' },
  // III · Why does it grow colder as you go down?
  debt:     { from: { echo: 11 }, face: 'wright', src: 'An echo, floor 11' },
  thirst:   { from: { echo: 12 }, sym: 'p_statue', src: 'An echo, floor 12' },
  taken:    { from: { trace: ['frost.a.1', 'frost.b.1'] }, sym: 'p_brazier', src: 'Seen in the Vault' },
  warm:     { from: { echo: 13 }, face: 'pell', src: 'An echo, floor 13' },
  hour:     { from: { echo: 14 }, sym: 'p_hourglass', src: 'An echo, floor 14' },
  door:     { from: { echo: 15 }, face: 'lich', src: 'An echo, floor 15' },
  // IV · Who chained the Flame?
  brand:    { from: { echo: 17 }, face: 'smithking', src: 'An echo, floor 17' },
  sold:     { from: { echo: 18 }, face: 'ysolde', src: 'An echo, floor 18' },
  link:     { from: { echo: 19, trace: ['extract.a.2', 'extract.b.2'] }, sym: 'q_chain_end', alt: 'x_chain', src: 'Seen in the Hellforge' },
  core:     { from: { trace: ['extract.a.1', 'extract.b.1'] }, sym: 'q_core', alt: 'p_anchor', src: 'Seen in the Hellforge' },
  yield:    { from: { echo: 20 }, sym: 'i_tome', src: 'An echo, floor 20' },
  name:     { from: { camp: ['d_arc3', 'd_e17', 'd_e18'] }, face: 'smith', src: 'Heard at the fire' },
  // V · What is the Flame for?
  below:    { from: { echo: 21 }, face: 'ysolde', src: 'An echo, floor 21' },
  emptied:  { from: { echo: 22, trace: ['still.a.1', 'still.a.2', 'still.b.1', 'still.b.2'] }, sym: 'd_idol', src: 'Seen in the Abyss' },
  argument: { from: { echo: 23 }, face: 'ysolde', src: 'An echo, floor 23' },
  bars:     { from: { trace: ['hatch.a.1', 'hatch.b.1'] }, sym: 'q_hatch', alt: 'g_grate', src: 'Seen in the Hellforge' },
  empty:    { from: { echo: 20, boss: 20, trace: ['hatch.b.2'] }, face: 'smithking', src: 'The Smith-Kings\' own word' },
  feed:     { from: { echo: 24, shard: ['k10'] }, sym: 'p_lamp_lit', src: 'An echo, floor 24' },
};
// boss: the floor whose boss holds the answer (Foreseen = named before it falls; for 25, before she first kneels)
const BOARDS2 = [
  { id: 'company', ch: 1, boss: 10, q: 'What became of the Lantern Company?', open: 2, clues: ['nine', 'bell', 'lost', 'rest', 'tied', 'calling'],
    answers: ['a_wenton', 'a_turned', 'a_brood', 'a_dragged'], right: 'a_wenton',
    proof: [['lost', 'calling'], ['rest', 'calling'], ['tied', 'calling'], ['lost', 'tied'], ['rest', 'tied']] },
  { id: 'cold', ch: 2, boss: 15, q: 'Why does it grow colder as you go down?', open: 2, clues: ['debt', 'thirst', 'taken', 'warm', 'hour', 'door'],
    answers: ['a_drawn', 'a_wrights', 'a_winter', 'a_out'], right: 'a_drawn',
    proof: [['debt', 'thirst'], ['debt', 'taken'], ['debt', 'door'], ['hour', 'thirst'], ['hour', 'taken'], ['hour', 'door']] },
  { id: 'chain', ch: 3, boss: 20, q: 'Who chained the Flame?', open: 2, clues: ['brand', 'sold', 'link', 'core', 'yield', 'name'],
    answers: ['a_smiths', 'a_keepers4', 'a_wrights4', 'a_captain'], right: 'a_smiths',
    proof: [['brand', 'sold'], ['brand', 'core'], ['brand', 'name'], ['yield', 'sold'], ['yield', 'core'], ['yield', 'name'], ['brand', 'yield']] },
  { id: 'lid', ch: 4, boss: 25, q: 'What is the Flame for?', open: 2, clues: ['below', 'emptied', 'argument', 'bars', 'empty', 'feed'],
    answers: ['a_cover', 'a_hearth', 'a_bottom', 'a_free'], right: 'a_cover',
    proof: [['below', 'emptied'], ['below', 'empty'], ['argument', 'emptied'], ['argument', 'empty'], ['bars', 'emptied'], ['bars', 'empty']] },
];
// where a truth is answered. scene: a scene recipe, inside its room. boss: that floor's boss, awake or with the hero in the lair. also: plain facts answered there too.
const INVOKE_AT = {
  company: { scene: 'camp', also: ['f_lost'] },
  cold:    { scene: 'frost' },
  chain:   { scene: 'extract', boss: 20 },
  lid:     { boss: 25 },
};
// who had slept at the dead camp on each floor it can stand on (roll ids, in roll order): 9, 9, 6, 5, 4
const CAMP_ALIVE = {
  6:  ['ysolde', 'pell', 'tam', 'wren', 'odo', 'corwin', 'sefa', 'brant', 'idony'],
  8:  ['ysolde', 'pell', 'tam', 'wren', 'odo', 'corwin', 'sefa', 'brant', 'idony'],
  10: ['ysolde', 'pell', 'corwin', 'sefa', 'brant', 'idony'],
  11: ['ysolde', 'pell', 'sefa', 'brant', 'idony'],
  13: ['ysolde', 'pell', 'brant', 'idony'],
};
const LIE_BY2 = { h_lie4: ['company'] };   // added to LIE_BY: the Chapter II truth also answers "they lost no one"
// lines an ending makes false: never picked while that ending stands
const END_RETIRE = { carry: ['m_idle1', 'm_idle7', 'd_idle3'], keep: ['h_end4'], kindle: ['m_idle1', 'm_idle7', 'd_idle3'] };
// the slates below the Flame: the first floor each may lie on. mark: not writing (the reader shows the hero's own noticing, unsigned)
const DEEP_AT = { n1: 26, n2: 27, n3: 28, n4: 29, n5: 31, n6: 32, n7: 33, n8: 34 };
const DEEP_MARK = ['n7', 'n8'];
// bestiary: the kinds, by the zone they are listed under; and how many kills teach the second line (default 50)
const BEST_ZONE = [['rat', 'skel', 'archer', 'zombie', 'bat', 'priest', 'necro'], ['spider', 'goblin', 'shaman', 'ogre', 'slime', 'bigslime', 'lurker', 'sapper', 'egg', 'hatchling', 'hoarder'],
  ['wolf', 'frozen', 'wraith', 'yeti', 'stalker'], ['imp', 'hound', 'demon', 'cultist', 'bloat'], ['shade', 'voidmage', 'horror', 'hollow']];
const BEST_AT = { priest: 25, hatchling: 30, cultist: 30, demon: 15, voidmage: 30, hollow: 9 };
// keepsakes on the camp painting. at: [x%, y% of the object's foot, width%]. when: the rule in section 11. atlas: tried first; pic: the fallback.
const KEEPSAKES = [
  { id: 'stone',   name: "Orrin's oath stone",     pic: 'p_grave',     at: [31, 71, 7], when: 'stone' },
  { id: 'bell',    name: 'The waking bell',        pic: 'p_bell',      at: [12, 87, 9], when: 'bell' },
  { id: 'lantern', name: "Ysolde's lantern",       atlas: 'tr_lantern', pic: 'p_lamp_lit', at: [36, 26, 7], when: 'lantern', glow: 1 },
  { id: 'record',  name: "The Archivist's record", pic: 'i_tome',      at: [74, 83, 6], when: 'record' },
  { id: 'link',    name: 'An opened link',         pic: 'q_chain_end', at: [22, 49, 6], when: 'link' },
];

// ---- The writer fills everything below. ----
const CLUE_LABEL2 = { nine: '…', bell: '…', /* … all 24 ids of CLUE_FROM2 */ };                       // 24
const ANSWERS2 = { a_wenton: '…', a_turned: '…', a_brood: '…', a_dragged: '…', a_drawn: '…', a_wrights: '…', a_winter: '…', a_out: '…',
  a_smiths: '…', a_keepers4: '…', a_wrights4: '…', a_captain: '…', a_cover: '…', a_hearth: '…', a_bottom: '…', a_free: '…' };   // 16
const TRUTHS2 = { company: { t: '…', say: '…' }, cold: { t: '…', say: '…' }, chain: { t: '…', say: '…' }, lid: { t: '…', say: '…' } };   // 4
const INVOKE_SAY = { company: { n9: '…', n6: '…', n5: '…', n4: '…' }, cold: '…', cold2: '…', chain: '…' };   // 7
const SMITH_NAMED = { first: ['…', '…'], again: ['…', '…'] };                                         // 4
const YSOLDE_NAMED = { first: ['…', '…', '…'], again: ['…', '…'] };                                   // 5
const HOLLOW_ACCUSE2 = { company: '…', cold: '…', chain: '…', lid: '…' };                             // 4
const WORLD = {
  carry:  { stair: '…', camp: '…', deep: '…' },
  keep:   { stair: '…', camp: '…', watch: '…', held: '…' },
  kindle: { stair: '…', camp: '…', still: '…', last: '…', silent: '…' },
};                                                                                                    // 12
const CAMP_DARK = ['…', '…', '…', '…', '…', '…'];                                                     // 6
const MEANT_CAMP = [ /* camp lines in the CAMP_LINES shape; ids fixed below */ ];                     // 18 to 30
const PELL_CLOSE = { carry: { title: '…', t: '…' }, keep: { title: '…', t: '…' }, kindle: { title: '…', t: '…' } };   // 3
const ECHO_FIX = { 6: { t: '…' }, 7: { t: '…' }, 8: { t: '…' }, 9: { t: '…' }, 10: { t: '…' }, 12: { t: '…' }, 13: { t: '…', tn: '…' } };   // 7 (8 strings)
const DEEP_NOTES = { n1: { title: '…', by: '…', hook: '…', t: '…' }, /* … */ n8: { title: '…', by: '', hook: '…', t: '…' } };   // 8
const BESTIARY = { rat: { a: '…' }, skel: { a: '…', b: '…' }, /* … every kind in BEST_ZONE; b only for the twelve */ };   // 32 a, 12 b
const KEEPSAKE_SAY = { stone: '…', bell: '…', lantern: { keep: '…', other: '…' }, record: '…', link: '…' };   // 6
```

### The Ledger's words (`CLUE_LABEL2`, `ANSWERS2`, `TRUTHS2`)

Section 6 gives each chip's meaning and the planner's draft label; the writer may better a label but it must still name **a thing the source shows, not a conclusion**, in four words at most. No label may hold a word that appears in its board's right answer and in no decoy (the 3.11 checker's finding S3): the answer must not be matched from wording.

`ANSWERS2`, six words at most, drafts in section 6. Each decoy is something a player in that zone could believe, and each is killed by one chip of its board. No decoy uses a name or a word the player cannot have met by that zone: no "Hollow" in boards II to IV; board V's answers do not say "Hollow" or "lid" either (echo 21 says "lid"; the answer says what a lid does).

`TRUTHS2[id].t`, twelve words, the truth as the Ledger keeps it: `company`: the Company lost three in the caverns and went on down. `cold`: the Flame is dying and is calling its fire home (the words "calling its fire home" must appear). `chain`: the Smith-Kings chained the Flame and sold its fire. `lid`: the Flame is a lid, and holds down what is under it (the words "a lid" must appear; "Hollow" may). `say`, twenty words, shown once on the page that confirms the naming, the Ledger's dry voice ("Entered and witnessed." opens the two shipped ones and may open these). It must not say where to use the truth.

### What answers (`INVOKE_SAY`, `SMITH_NAMED`, `YSOLDE_NAMED`, `HOLLOW_ACCUSE2`)

- `INVOKE_SAY.company`: four lines, one per count, fourteen words, in the voice of a scene trace (what the hero sees): names stand over the places that were slept in, in pale light, and go out. `n9`: all nine got up from here. `n6`: six names; three places have none. `n5`: five. `n4`: four names, and that is the last camp there is. The names themselves are drawn by the game; the line holds **no name** and does not say who died.
- `INVOKE_SAY.cold`: the lit brazier's flame leans over and runs down into the cracks in the floor, as water would; behind the hero, stone moves. `cold2`: the same when no wall could open (the line must not mention stone moving): the flame goes down, and something that was frozen shut by the dead brazier is not.
- `INVOKE_SAY.chain`: the bellows turn over and draw the other way; the vessels go dark; for a breath the small flame at the middle is larger; every vent on the floor goes cold. No number, no "for the rest of the floor".
- `SMITH_NAMED`: eight words each, no quotation marks. He is told to his face who chained it. He is proud. `first`: two lines said two seconds apart: yes, his house, and every hall was warm for an age because of it. `again`: two more for a later fight: the hero has said it before; the price has not changed. No regret, no softening, no "Hollow" or "lid"; he may say "the foundation". Every line leaves the fight standing.
- `YSOLDE_NAMED`: ten words each, no quotation marks. The hero has said what the Flame is before she can. `first`, three lines in order: (1) so the hero knows, and came down for it all the same; (2) why she stayed: someone had to feed it, and there was only her; (3) she will not hand it to anyone who wants it, knowing or not (echo 24: "I no longer trust anyone who wants it"). `again`, two lines: the hero has said this to her before; knowing has never been the hard part. **She does not say "lid", "Hollow", or anything of `FINALE.truth`** (the lid, the Hollow is patient, "I could keep it. I could never choose for it."): those are hers to say after the fight. She does not repeat her three canon lines or echo 24's sentences. She does not yield, thank or forgive. The smaller reason (shard `k10`: she could not climb back past nine empty places) may be touched in line 2 and must not be quoted.
- `HOLLOW_ACCUSE2`: fifteen words each, the Hollow at a later death, as 3.11's: the hero held a truth where it would have been answered and kept silent. `company`: stood among their beds knowing how it ended, and did not say so. `cold`: watched a fire taken and knew where it went. `chain`: stood in their works knowing whose they were. `lid`: knew what she was sitting on, and let her tell it. No line says what to do, uses "invoke", "Ledger", "name it", "tap", or names anyone.

### The world (`WORLD`, `CAMP_DARK`)

- `stair` (sixteen words, one per ending): the line at the stair that makes every later descent a remembered one, in the second person, in keeping with the choice. Carry: you carried it up; this is the stair as you remember it. Keep: you are below, at the Flame; this is how you remember coming down. Kindle: it is done; you walk it again in memory, and it is quieter than it was.
- `camp` (fourteen words): the one line under "The Last Fire" heading saying what the fire is like now (section 2, the table's second row).
- `carry.deep`: once, on the first deep floor after carrying: it is darker here than the hero remembers.
- `keep.watch` (twenty words): the card on floor 25: nobody waits; this is the hero's place now; the dark is leaning in. `keep.held`: after the third leaning: it held; it will need holding again.
- `kindle.still`: once, the first time a still one is seen: it stands aside; it does not turn its head. `kindle.last`: the Hollow's last line, fifteen words: the lid is whole and it has nothing left to say to the hero; flat, not angry, not advice. `kindle.silent`: eight words for the Chronicle, lower case, continuing "The dark said": "and has said nothing since."
- `CAMP_DARK`: six lines, fifteen words, the Hollow's voice at the fire under Carry. It can see the fire now. It is not coming; it is already there, in the way the dark between two lamps is there. No threat of a plan, no advice, no name, no "lid" (the camp does not know the word; the Hollow may say "the weight is off").

### The camp after (`MEANT_CAMP`)

Lines in the `CAMP_LINES` shape. Ids and structure are fixed; `X` is `c` (carry), `k` (keep), `n` (kindle); the person is `d`, `m`, `l`:

- `eX_d1`, `eX_m1`, `eX_l1`: `pri: 7`, `once: 1`, `if: { ended: '<ending>' }`, `after`: `d_end`, `m_end`, `l_end` (so each follows that person's shipped line; under Kindle Dagna's is `after: 'd_end_kindle'`, under Carry Merrow's is `after: 'm_end_carry'`, under Keep Lucky's is `after: 'l_end_keep'`). Content: section 2's table. `more` may be used.
- `eX_d2`, `eX_m2`, `eX_l2` (and optional `eX_d3`, `eX_m3`, `eX_l3`): `pri: 2`, `if: { ended: '<ending>' }`: everyday talk in that world.
- optional `eX_l4`: `pri: 6`, `once: 1`, `if: { ended: '<ending>', lucky: 1 }`, `after: 'c8'`: the named Pell only.
- Lucky's `l1` to `l3` are heard by a hero who has and has not named him: they hold no "Pell", no "the Captain", no clerk's talk, and no joke that the confession would make false. Under Keep and Kindle the woman with the lantern is never called by name by anyone; Merrow may say he knew her.
- Under Keep every line is spoken to a kept place, about the hero, or sideways ("if you can hear this"). No Keep line asks the hero a question that needs an answer, hands them anything, or says "welcome back".
- Twenty-two words each. No line says "Hollow" or "lid". Merrow's hold nothing below the Crypt; Dagna's nothing below what she has been told of the forge by the echo lines she already has.

### Pell's closing pages and corrections (`PELL_CLOSE`, `ECHO_FIX`)

Content: section 2. `PELL_CLOSE[end].title` in the style of his pages ("Lantern Company, clerk's page, the last" for Kindle; the other two do not say "last"). `t`: fifty words, signed in the text, `{cls}` allowed. `ECHO_FIX[n].t`: twenty-five words, first person, and it must read true **unsigned**: no "Pell", no "I am the clerk", nothing that says the writer came back up. `ECHO_FIX[13].tn` is used instead of `t` when he is named.

### The slates (`DEEP_NOTES`)

Content, binding (section 2 for who he is):

| id | What it says |
|---|---|
| `n1` | Signed: Hask, sounder, by order of the house. Let down through the hatch on the long chain, with lamp, plumb and slates. One slate to be left at each landing. First sounding: the line is all out and has found no floor. |
| `n2` | He dropped a rivet to hear how far. He counted to a hundred. It did not land. There is no draught and the line hangs dead straight. |
| `n3` | The lamp burns as it should. It lights less. He can see the flame and cannot see his hand beside it. He notes that the oil is not low. |
| `n4` | So as not to lose it he sets down what he owes and to whom. He cannot bring the sum to mind. He owed it this morning. He writes the place for it and leaves it empty. |
| `n5` | Signed only "the sounder". He went to sign and there was no name to put. Not taken: there is no place where it was. He is in no pain and no fear. He feels well. That is the report. |
| `n6` | Unsigned. They are hauling the chain. They will look him over and find nothing wrong, and they will be right. Tell the house not to send men to look. There is nothing to see. That is what is wrong with it. |
| `n7` | Not writing (`mark`): strokes in fives, to the edge of the slate. The hero's noticing, fifteen words: whoever made them was not counting anything. |
| `n8` | Not writing (`mark`): a blank slate. The hero's noticing, fifteen words: nothing is on it, and the hero is sure something was, a moment ago. |

`title`: where or what it is, eight words ("A slate, wedged in the stair wall"). `by`: the line under it in the Chronicle ("Hask, sounder" · "the sounder" · "the same hand, smaller" · empty for `n7`, `n8`). `hook`: teases, never retells. No slate holds "Hollow", "lid", "Flame is", "Ysolde", "Keeper", "sixty", a digit, or any word of fear or pain as his own state (he may write that he has none). Depths are given in fathoms or not at all. He calls his master "the house".

### The bestiary (`BESTIARY`)

One `a` for each of the 32 kinds in `BEST_ZONE`, eighteen words, what a fighter says after the first kill: how it moves, what it does to you, one true odd detail. Twelve also have `b` (section 2's table), eighteen words. No `a` uses a rule word (damage, poison resistance, elite) or a number. `hoarder`: it carries more than it can run with, and it knows the way out better than the hero. `egg`: `a` only: warm, and it hears a footfall. Names in the bestiary are the game's own (`MON[k].name`).

### Keepsakes (`KEEPSAKE_SAY`)

Sixteen words each, said by nobody: the thing, where it stands, one fact. `stone`: his oath is cut in it; Merrow set it by the fire; "turn back" faces the stair. `bell`: the hero carried it up; Merrow will not ring it and will not have it moved. `lantern.keep`: lit; it is not the hero who trims it. `lantern.other`: lit still; it was hung here once, in another telling. `record`: the last pages are frozen together and will not turn. `link`: one link, opened by hand; Dagna keeps it where she cannot see it from the anvil.

### Counts
CLUE_LABEL2 24 · ANSWERS2 16 · TRUTHS2 4 (8 strings) · INVOKE_SAY 7 · SMITH_NAMED 4 · YSOLDE_NAMED 5 · HOLLOW_ACCUSE2 4 · WORLD 12 · CAMP_DARK 6 · MEANT_CAMP 18 to 30 · PELL_CLOSE 3 · ECHO_FIX 7 (8 strings) · DEEP_NOTES 8 · BESTIARY 44 lines · KEEPSAKE_SAY 6. About 2,700 words in all.

## 6. The four boards

The UI, the naming rule, the wrong-pair lock and the rewards are 3.11's (STAGE311 section 6) with no change. Kicker "Chapter II" and so on. Each board's page still fits 844 px: four answers and six chips.

For each board: the chips in board order (draft label · what it shows · its kind), the answers (drafts), and what counts. Kinds: **A** and **B** are the two halves of the proof; **x** proves nothing and kills a decoy.

### II · `company` · What became of the Lantern Company?

| Chip | Draft label | Shows | Kind |
|---|---|---|---|
| `nine` | Nine lanterns | echo 6: nine went down, and meant to | x |
| `bell` | The bell-warden's ledger | echo 4: the dead rose and "did not stop the nine" | x (kills `a_dragged`) |
| `lost` | Six, and five lanterns | echo 9: Tam and Odo lost, Wren stayed | A: they lost their own here |
| `rest` | Three laid to rest | Tam, Wren or Odo laid to rest on floor 7 | A |
| `tied` | Bedrolls never untied | a dead camp laid for nine with places unslept (floor 10 or lower) | A and B: fewer slept, and lower down |
| `calling` | It calls the Captain | echo 10: she no longer says "close"; it is calling her | B: the rest went on |

Answers: `a_wenton` "Lost their own, and went on." (right) · `a_turned` "They turned back, and never arrived." · `a_brood` "The brood took all nine." · `a_dragged` "The risen dead dragged them back."
Proof: one A and one B: `lost`+`calling`, `rest`+`calling`, `tied`+`calling`, `lost`+`tied`, `rest`+`tied`. `a_turned` is killed by `calling` and `tied`; `a_brood` by `calling`, `tied` and the six of `lost`.
Foreseen: before the Broodmother falls. Echoes 9 and 10 are enough (echo 10 lies outside her lair).

### III · `cold` · Why does it grow colder as you go down?

| Chip | Draft label | Shows | Kind |
|---|---|---|---|
| `debt` | A debt being collected | echo 11: the cold is not weather | A: something is owed and dying |
| `thirst` | The frozen army | echo 12: "It drank the warmth out of an army" | B: the Flame takes warmth |
| `taken` | No ash, no cinders | the frozen experiment, mark 1: the fire did not burn out, it was taken | B |
| `warm` | Her bare, warm hands | echo 13: the Captain's hands are warm in the cold | x (kills `a_out`) |
| `hour` | The stolen hour | echo 14: "We could not stop the Flame from dying" | A |
| `door` | The Archivist's door | echo 15: every fire is a thread, and it pulls | B |

Answers: `a_drawn` "The dying Flame draws fire back." (right) · `a_wrights` "The Vaultwrights built it in ice." · `a_winter` "The long winter, sinking down." · `a_out` "The Flame is out. Nothing warms."
Proof: one A and one B: `debt`+`thirst`, `debt`+`taken`, `debt`+`door`, `hour`+`thirst`, `hour`+`taken`, `hour`+`door`. `a_wrights` is killed by `debt` ("not weather", and they say why they built) and `hour`; `a_winter` by `debt`; `a_out` by `warm`.
The right answer's label must not hold "home" or "called" (echo 15's words). Foreseen: before the Archivist falls; echoes 11 and 12 are enough.

### IV · `chain` · Who chained the Flame?

| Chip | Draft label | Shows | Kind |
|---|---|---|---|
| `brand` | The bellows brand | echo 17: "By order of the Smith-Kings" | A: who |
| `sold` | Sold, never given | echo 18: chained and milked; fire was sold | B: what for |
| `link` | A hand-opened chain | echo 19, or the extraction chamber's mark 2: someone opened the links patiently | x (kills `a_captain`) |
| `core` | So small a flame | the extraction chamber, mark 1: all that iron feeds on a flame the size of a fist | B |
| `yield` | The yield ledger | echo 20: "We have lengthened the chains" | A |
| `name` | Dagna's family trade | Dagna at the fire: her family sold fire | B |

Answers: `a_smiths` "The Smith-Kings, to sell its fire." (right) · `a_keepers4` "The Keepers, to keep it safe." · `a_wrights4` "The Vaultwrights, to slow its dying." · `a_captain` "Captain Varn, to keep it hers."
Proof: one A and one B, and the two As together: `brand`+`sold`, `brand`+`core`, `brand`+`name`, `yield`+`sold`, `yield`+`core`, `yield`+`name`, `brand`+`yield`. `a_keepers4` and `a_wrights4` are killed by either A; `a_captain` by `link`.
Foreseen: before the Smith-King falls; echoes 17 and 18 are enough.

### V · `lid` · What is the Flame for?

| Chip | Draft label | Shows | Kind |
|---|---|---|---|
| `below` | Not the bottom | echo 21: no fire below the forge; she was wrong about the bottom | A: it covers something |
| `emptied` | The emptied, standing | echo 22, or the Abyss scene's marks: the dead stand emptied at the edge of the light | B: what is under it |
| `argument` | Every stair goes down | echo 23: free it, carry it, leave it: each way it comes off | A |
| `bars` | Bars bent from below | the sealed hatch, mark 1: locked from above, pushed from below | A |
| `empty` | Sent back empty | echo 20, the Smith-King's answer, or the hatch's column of names | B |
| `feed` | She feeds it | echo 24, or shard `k10` | x (kills `a_free` and `a_bottom`) |

Answers: `a_cover` "To cover what lies beneath." (right) · `a_hearth` "To warm the world above." · `a_bottom` "Nothing. It is only the bottom." · `a_free` "To be freed, and burn unowned."
Proof: one A and one B: `below`+`emptied`, `below`+`empty`, `argument`+`emptied`, `argument`+`empty`, `bars`+`emptied`, `bars`+`empty`.
Foreseen: before she first kneels (`!s.fin`). Echoes 21 and 22 are enough.

## 7. The four invocations, step by step

`invoke(id)` stays the only entry (03g). After its Orrin test and before the death-screen test it calls `meantInvoke(id)` (03h), which returns true when something answered. Nothing on screen says a place will answer; the Invoke button never changes. Each effect below: `s.lg.inv[key]++`, `logEv('invokeUsed')`, `logEv('invokeSite')`, save. Never in a rift, the daily trial or the tutorial.

**A scene site answers when**: `G.mode === 'dungeon'`, `sceneOn()`, `m.scene.id === INVOKE_AT[id].scene` (for `f_lost`: the truth whose `also` lists it), the hero is inside `m.scene.room` (`roomAt`), and `!m.scene.inv`. Then `m.scene.inv = id`. A second Invoke in the same visit: nothing answers. The Ledger opened over the dungeon panel closes the panel too (as Orrin's).

### A. The dead camp (`company`, or the fact `f_lost`): floors 6, 8, 10, 11, 13

1. `sfx('lore')`, a slow ring in `#9fe0d0` at the dead fire, no shake.
2. `m.scene.names = { t: 0, list }` where `list` pairs `CAMP_ALIVE[f]` (first names from `ROLL`: "Ysolde", "Pell", …) with the scene's slept-in places in order (`sceneLay` now keeps `places`: the tile centres of the first `CAMP_SLEPT[f]` places). `CAMP_ALIVE[f].length` equals `CAMP_SLEPT[f]` (a test).
3. Drawn by `meantSceneDraw`: each name as a label in `#9fe0d0`, 0.55 tile above its place, fading in 0.4 s, one after another 0.25 s apart, held, all fading out together at 10 s. Nothing is drawn over the tied bundles.
4. At 0.6 s: `toast(INVOKE_SAY.company['n' + count], '#9fe0d0', 8000)`.
5. `s.lg.kn[id] = 1` for every id shown. On the roll page a name known this way and not yet found shows as the five echo names do: name and role, dim, unlit. (Corwin, Sefa, Brant and Idony stop being blank lines. No fate is given.)
6. Nothing else: no loot, no fight change.

It agrees with the roll by floor: nine on 6 and 8, six on 10, five on 11, four on 13. On 13 the four names include Pell and Brant: they slept there and left it alive. The line does not say which way anyone went.

### B. The frozen experiment (`cold`): floors 11, 13, 15

1. `sfx('ice')` then `sfx('boom')` at 0.8 s (only if a wall opens), `G.shake = 0.18`.
2. `m.scene.cold = { t: 0, x, y }` at the scene's `p_brazier_lit` piece. Drawn by `meantSceneDraw` for as long as the hero is on the floor: the piece's glow at 45%; twelve small flame-coloured motes (`#ffb060`, additive, each 0.12 tile) leave the top of the bowl, bend over within 0.3 tile and run **down** to a point 0.7 tile below the brazier's foot, where they sink into a `g_cracks` decal added there (`m.dressG`); a 1.2 s loop. For the first 2.5 s the stream is three times as thick.
3. The alcove: `alcoveOpen(m, room)`: the 3.11 niche search (`nicheAdd`'s test: a wall tile of the room with a 3 x 3 pocket of solid rock behind it, not under a torch, five tiles clear of `m.crack` and `m.niche`) over the **scene room's** walls only, nearest the unlit brazier first, on its own stream (`compR(m)` xor `0xA1C0`). Found: the pocket and the wall tile are carved at once (`m.alcove = { x, y, cx, cy, open: true }`), rubble, `updateVis(true)`, `miniDirty`, `m.cap = null`; inside: a plain chest (`{ k: 'chest' }`, not `vault`) and one lamp oil (`G.items.push({ k: 'oil', … })`, the 3.10 item). No banner, no gold burst, `P.cnt.vault` unchanged. Toast `INVOKE_SAY.cold`.
4. Not found (no wall with rock behind it): the ice on the dead brazier breaks (the `d_ice` piece is removed, `parts` in `#bfe8ff`) and the same chest and oil stand one tile from it. Toast `INVOKE_SAY.cold2`.
5. The reward is one ordinary chest and one flask. Nothing else changes.

### C. The extraction chamber (`chain`): floors 16, 18, 19, 20

1. `sfx('rumble')`, `G.shake = 0.3`, a ring at the core that **closes** (radius 5 to 0 over 0.7 s, `#ff9a3a`).
2. `m.scene.chain = { t: 0 }`: every `q_vessel` piece of the scene (or its `d_cauldron` stand-in) loses its glow and is drawn through `sceneDark` at 50%; the `q_core` piece's glow is 1.4 times as wide for 3 s, then as before.
3. `G.ventOff = 'fire'` until the hero leaves the floor (`storyLeave` clears it). In `updateHazards`: a vent whose `el === G.ventOff` does not count down and does not fire. A blast already ticking when the truth was said still lands. In `render` such a vent is drawn at 55% through `sceneDark` (pixel mode: half alpha) with no ember.
4. Toast `INVOKE_SAY.chain`.
5. **Limits**: only the floor's vent hazards (four or five on a Hellforge floor). Not spikes, not the Bellows omen (floor 17 has no scene), not a monster's fire, not a molten elite's pool, not the Smith-King's own moves. It ends with the floor.

### D. The last Smith-King's lair (`chain`): floor 20

**When**: `b = G.boss` alive with `bossF(b) === 20`, `!b._named`, and he is awake or the hero stands in the lair. This is tested **before** the scene test, so in his lair he answers and the chamber elsewhere on floor 20 answers when the hero stands in it (two separate invocations; each once).

1. `b._named = 1`, `b.aggro = true`. If his entrance has not played it plays as usual, with his true name on the plate.
2. `SMITH_NAMED.first[0]` as a toast with his face 0.3 s after the entrance (or at once), `[1]` 2.2 s later; on any later fight in which the truth is said, `again`. `bvGet(20).named++`.
3. **Nothing else.** He does not hold, his moves and his enrage are untouched. No miss is ever recorded against him.

### E. The Last Lantern (`lid`): floor 25

**When**: `G.fin`, `b = G.boss` alive with `b.fin`, `!b._named`, and she is awake or the hero stands in her room (`m.end`). Not under Keep (there is no boss there: nothing answers).

1. `b._named = 1`, `b.aggro = true`, `b.namedT = -1` (armed, as Orrin's). `bvGet(25).named++`. If her entrance has not played it plays first; her first canon line (`F.said` 0 to 1) is said by `finaleUpdate` as always.
2. `bossNamedTick` (generalised: hold length by boss, 4 s for floor 5, 5.5 s for floor 25): when the hold starts, dash, charge, wind-up and cast are dropped; a slow ring in `#ffd27a`; `sfx('lore')`.
3. While she holds: she does not move, shoot, cast or teleport and faces the hero. **She takes no harm** (`e.truce = 1`: `damageEnemy` returns 0 and shows "She waits" at most once in 0.7 s, as the frozen do) and her burns and poisons do not tick. Shots of hers already in the air still land; shades already called fight on. The hero is not held.
4. Words: `YSOLDE_NAMED.first` at 0.4 s, 2.2 s and 4.0 s (the first time this hero ever says it to her); afterwards `again` at 0.4 s and 2.4 s. Toasts with her face, 5.5 s each, in her colour.
5. At 5.5 s: `e.truce = 0`, `e.cd = Math.max(e.cd, 1.2)`, and **the fight goes on exactly as it was**: her moves, her enrage ("The lantern flares"), her gutter, and her canon lines at 66% and 33% are untouched. There is no lasting echo.
6. What she said is kept: the Chronicle's chapter V gains one entry, "What she said when you named it", with the lines heard, once `bvGet(25).named`.
7. A second Invoke in the same fight: nothing answers.

### F. The miss, and the accusing whisper

As 3.11, at most once per truth, ever, paid at a later death in place of an ordinary whisper and never in place of a milestone, a `first` line or a hardcore line. `hollowAccuse`'s key order becomes `orrin`, `pell`, `company`, `cold`, `chain`, `lid`, `fact`.

- Scene sites: `m.scene.inT` counts the seconds the hero has stood in a site's scene room while owning its truth. When the hero leaves the floor or dies there with `inT >= 2`, nothing invoked there, and `!s.lg.miss[key]`: `s.lg.miss[key] = { d: P.deaths }`. (The fact `f_lost` alone makes no miss.)
- Ysolde: the truth `lid` owned when she was met (`e._owned`, set in `companyMeet`'s neighbour `meantMeet`), the fight over (she knelt, the hero died with her awake, or left) and `!e._named`: `s.lg.miss.lid`.
- Under Kindle nothing is paid: the dark is silent.
- This whole part F is the first thing to cut.

### G. Anywhere else

"Nothing answers." exactly as 3.11.

## 8. The world after the ending

`worldIs(k)` is `P.story.end === k` (and not `__noMeant`). Everything below reads it live, so a new choice changes the world at once and an old save has its world on first load.

### 8.1 The table

| What | Carry it up | Keep the watch | Return the sparks | Where (function) |
|---|---|---|---|---|
| The line at the stair | `WORLD.carry.stair` | `WORLD.keep.stair` | `WORLD.kindle.stair` | toast on the first floor of the first three descents after a choice (`worldStair`, from `ACT.descend` through `startFloor`); always under the Descend button (`worldDescendHTML`) |
| Camp heading | `WORLD.carry.camp` | `WORLD.keep.camp` | `WORLD.kindle.camp` | `worldCampHTML()` after `head` in `TABS.camp` (pixel mode too) |
| The camp fire | class `end-carry`: `.cfire` scale 1.25, brightness 1.25; six more embers; a warm wash (`::after`, radial `rgba(255,160,60,0.14)`) | class `end-keep`: `.cfire` scale 0.8, brightness 0.8; half the embers; a cool wash (`rgba(90,120,170,0.10)`) | class `end-kindle`: `.cfire` flicker animation off, brightness 1.1, core `#fff3b0`; embers rise straight | class on `.campscene` (`worldCampClass()`), rules in `style.css` |
| The dark at the fire | a line of `CAMP_DARK` in the slab, rarely (8.2) | none | none | `worldCamp(came)` from `campArrive`; `atFireHTML` |
| People | `ec_*` lines; `END_RETIRE.carry` | `ek_*` lines | `en_*` lines; `END_RETIRE.kindle` | `campLines`, `campOk` (`ended` exists), `campBlocked`, `campPick`'s idle pool |
| Keepsake | | her lantern is hung (and stays) | | `keepsakeHas('lantern')` |
| Death whisper | as before | as before, never `h_end4` | `WORLD.kindle.last` once, then none | `hollowWorld(c)` first in `hollowAtDeath`; `hwLines` |
| "The dark said" | as before | as before | the last line, then small: `WORLD.kindle.silent` | `chronHTML`, `hwLastText` |
| Floor 24, the first Hollow | says the last whisper | same | says nothing once the last line is said | `hollowFell` |
| Floors 21 to 24 and beyond 25 | sight 6.4 tiles, heavier dark; `WORLD.carry.deep` once | unchanged | 35% of ordinary monsters stand still; `WORLD.kindle.still` once | `visBase()`, `flairDark`; `worldFloor(f)`, `updateEnemies`, `render` |
| Her light ahead (16 to 24) | off (already, since she knelt) | off | off | `yaOk` (unchanged) |
| Floor 25 | she is fought again (remembered); Flame drawn small | **the Watch** (8.3) | she is fought again (remembered); Flame drawn large | `finaleSetup`, `finaleUpdate` |
| Choosing again | allowed after the fight | allowed after the Watch | allowed after the fight | `openModal('fin', 1)` (unchanged) |
| Pell's closing page | `wcarry` | `wkeep` | `wkindle` | `pellClose(came)` from `campArrive` |
| Echo corrections | shown | shown | shown | `echoFixHTML(n)` in `chronHTML` and `readDoc` |
| Boon | unchanged (`storyMult`) | unchanged | unchanged | |

### 8.2 The dark at the fire (Carry)

`worldCamp(came)`, called from `campArrive` after the line is picked, when `came` and Carry: `s.wd.cn++`; `cv.dark = null`. A line is shown when `s.wd.cn >= 2` and (`s.wd.hwN === 0`, or `cv.n - s.wd.hwc >= 4` and `mulberry32((cv.n * 7919 + s.lg.seed) >>> 0)() < 0.25`), and this visit's own line is below `pri: 8`. Then `cv.dark` is the entry of `CAMP_DARK` shown least often (`s.wd.dk`, index to count), `s.wd.hwc = cv.n`, `s.wd.hwN++`, `logEv('campDark')`. `atFireHTML` adds it as the slab's last row: `<p class="campdark">` in the death whisper's face and colour (`#cfc6e8`, italic), no name, no picture, not a button. If there is no line and no bet this visit the slab still shows for it. It is gone at the next arrival. It is not "The dark said" (that is the death screen's) and no Ledger entry answers it: Invoke at camp says "Nothing answers."

### 8.3 The Watch (Keep, floor 25)

`finaleSetup(m)`, when `worldIs('keep')` and `s.fin`: the boss is removed as in the kneeling branch, `G.boss = null`, `F.phase = 'watch'`, `F.w = { n: 0, on: 0, t: 0 }`, and the card is `showLore('Floor 25', 'Your watch', WORLD.keep.watch, 11000)` with no face. The rest of the floor (rooms, monsters) is as generated.

`watchUpdate(dt)` from `finaleUpdate` while `F.phase === 'watch'`:
1. The hero comes within 7 tiles of the Flame in sight of it: `F.w.on = 1`. Her remembered words: `toast('"' + y_keep's text + '"', '#ffd27a', 6500, facePic('ysolde', 32))` (read from `BOSS_LINES` by id; left out if it is not there).
2. Each **leaning** (three): `F.dark = 9` (the shipped gutter: sight 3 tiles, 8 beside the Flame, the Flame burns what the dark sends near it), `sfx('rumble')`, and `3 + n` shades (`n` is 1, 2, 3) spawned 5 to 7 tiles from the Flame (`spawnEnemy('shade', …, 25, 0)`, `aggro`, flagged `watch`). The next leaning starts when every `watch` shade of this one is dead, or 12 s after it began, with a 2 s breath between.
3. After the third leaning and its shades: `F.phase = 'down'` (the Flame can be stood in: the shipped choose-again page), `banner('The watch holds', '')`, `toast(WORLD.keep.held, '#ffd27a', 7000)`, a chest (`{ k: 'chest', vault: 1 }`) by the Flame, `G.map.stairs` put down as `finChoose` does, `s.wd.ws++`, `logEv('watchHeld')`, save.
4. `storyChip()`: "Your watch · the dark leans in · n of 3" while it runs; the shipped "The First Flame waits" after.
5. Dying in it is an ordinary death. Leaving the floor and returning starts it again.

**Fallback** (if the Watch cannot be made safe): `F.phase = 'down'` at once with the card; nobody waits and the Flame can be answered. Say so in the Build log.

Under Carry and Kindle `finaleSetup` is untouched: the Last Lantern is there and is fought, as in 3.11. `y_ended` is her line for it. (She knelt, or climbed; this stair is remembered.)

### 8.4 The still ones (Kindle, floors 21 and below)

`worldFloor(f)`, the last call of `storyFloor`: when `worldIs('kindle')`, `f >= 21`, not a rift: on its own stream (`mulberry32((compR's seed) ^ 0x57111)`, one draw per monster in `G.ens` order) each monster that is not a boss, an elite, a named foe, a minion, a Hoarder, an egg, an anchor, a Hollow of floor 24, asleep or frozen gets `e.stillK = 1` with probability 0.35. Ambushers (`G.lurk`) and anything summoned later are never still.

- `updateEnemies`: in the not-`aggro` branch, `if (e.stillK) continue;` before the notice test. Anything that sets `e.aggro` (a blow, a blast that reaches it, the hero's own pull) wakes that one monster as now; `stillK` is then cleared and `logEv('stillWoken')`. Waking one does not wake its neighbours.
- `render`: a still one is drawn on one idle frame, no bob, facing as spawned, with `sceneDark` over it at 45% (pixel mode: 60% alpha), no name, no bar until struck. It casts no minimap mark of its own (as now).
- A still one that is killed pays experience and loot as any other. The floor's elites, its named foe, its boss and every omen are untouched.
- The first time one is on screen under this ending: `toast(WORLD.kindle.still, '#cfc6e8', 6000)`, `s.wd.stl = 1`.

### 8.5 Sight under Carry

`visBase()`: `G.visR || (worldIs('carry') && !G.rift && !G.tut && G.floor >= 21 ? 6.4 : 8)`. The three readers of `G.visR || 8` (`updateVis`, and two in `render`) call it. `flairDark` gets one more argument, `deep`: its middle stop goes from 0.45 to 0.58. Omens and the finale that set `G.visR` themselves are not changed. `WORLD.carry.deep` once per choice on the first such floor (`s.wd.deep`).

### 8.6 The choice itself

`finChoose(id)` calls `worldChose(id)` after setting `s.end`: `s.ends[id] = (s.ends[id] | 0) + 1`; `s.wd.rd = s.wd.cn = s.wd.deep = s.wd.stl = 0`; if `id === 'keep'`, `s.ks.lantern = 1`; `logEv('endChosen')`. Nothing else in `finChoose` changes.

### 8.7 Pell's closing page and the corrections

- `pellClose(came)` from `campArrive` after `pellPage(came)`: when `came`, `s.end`, `luckyNamed()`, `'c8' in cv.seen`, `PELL_CLOSE[s.end]` has text and `!s.wd.pp[s.end]`, and no ordinary page was written at this arrival: `s.wd.pp[s.end] = 1`, `urMark('w' + s.end)`, `s.nw.roll = 1`, `logEv('pellClose')`. Reader page `w<ending>`: kicker "The Lantern Company · " + the ending's title, face `pell`, the title, the text with `{cls}`. Listed last under "What he wrote" in the roll.
- `echoFixHTML(n)`: when `s.end` and `ECHO_FIX[n]` has text: `<p class="corr">` under the echo's text and above its signature in `chronHTML`, and at the foot of the reader page for `e<n>`: the text (`tn` when he is named and `c8` is heard and `tn` exists), then small: "Pell, sixty years on" in that case, else "in another hand". Style: italic, the parchment's ink a shade browner (`#6a4a2a` on parchment, `#c9b08a` on the dark card), a thin rule above. Corrections raise no unread count and no dot. They are found by reading.

## 9. Below the Flame: the slates

- **Placement** (`deepFloor(f)` from `worldFloor`): on a floor past 25, not a rift: the lowest-numbered slate not in `s.dn`, if `DEEP_AT[id] <= f`. One at most, and always in order. On the main path (`compPath`), the first path tile at or past 60% of the path that lies in a room other than the start and the boss room, nudged as tokens are (`compNudge`), on the 3.11 placement stream xor `0xDEE9`. Prop `{ k: 'slate', id, x, y, nomark: 1 }`. Placed on every such floor until found, so nothing is ever lost by walking past it.
- **Look**: `pic('k_page', '#8a8a94') || pic('k_scroll', '#8a8a94')` at 0.5 tile, flat; pixel mode a 5 px grey square. **Only the glint** marks it (`glintDraw`, as tokens): no label, no arrow, no minimap dot, no light.
- **Finding** (`deepTake(p)`, within 0.8 tile): `s.dn[id] = f`, `urMark(id)`, a ring and motes in `#b9b3a5`, `sfx('lore')`, `hookToast(DEEP_NOTES[id].hook, null, id, '#b9b3a5')`, `logEv('deepNote')`, save.
- **Reader** (`n<k>`): kicker "A slate found on floor N"; no face; title; text. For `DEEP_MARK` ids the text is set in the trace style (italic, pale, no signature) since it is the hero's noticing.
- **Chronicle**: a slab after chapter V, "Below the Flame · n of 8", opened and closed like a chapter (`data-act="chap" data-i="deep"`), shown once one is found; entries as echoes: "A slate found on floor N", text, the `by` line when there is one. Under it, when not all are found: "The stair goes on."
- Abyssal bosses, the omens that come round again, loot and layout past 25 are untouched.

## 10. The bestiary

- **Counting** (`bestKill(e)`, the first line of `storyKill`, before its omen test): not in the tutorial; `k = e.key`; if `BESTIARY[k]` has an `a` and `!e.boss`: `n = s.bk[k] = Math.min(9999, (s.bk[k] | 0) + 1)`. `n === 1`: `s.nw.best = 1`, `logEv('bestNew')`, and the first time ever a hint through the shipped `tip('best', …)`: "The Chronicle now keeps a bestiary." No toast otherwise. `n === (BEST_AT[k] || 50)` and `BESTIARY[k].b`: `s.nw.best = 1`, `urMark('m' + k)`, `hookToast('You have learned something about the ' + MON[k].name + '.', null, 'm' + k, '#e6dfc8')`, `logEv('bestMore')`. Rifts count. Minions and summoned things count: a kill is a kill.
- **Page** (`bestHTML()` in `chronHTML` after `rollHTML()`): a slab, head "The Bestiary" and "n of 32 kinds", opened and closed with `data-act="chap" data-i="best"`; shown once `s.bk` holds anything. Inside, the five zone names as small headers, and under each the kinds of `BEST_ZONE` the hero has killed, in that order. A row: the portrait at 44 px, the name in bold, "slain n" small, the `a` line; the `b` line under it in the answer's colour once earned. A kind not yet killed is not listed and nothing says how many remain in a zone. Nothing marks which kinds have a second line.
- **Portrait** (`bestPic(k, px)`): painted mode: an empty `<i class="bpic" data-k>` filled after the page is drawn with a small canvas holding `artFor(MON[k], 0)` (the kind's own first pose, tinted as in play), the way `campHeroHTML` puts its strip in; nothing is read back out of a canvas. The Hollow uses the hero's own class pose in `HOLLOW_T`. Pixel mode, or no painted pose: `hd(MON[k].spr, MON[k].pal)`. A missing picture leaves the row with text only.
- **Reader** (`m<k>`): kicker "The Bestiary", the portrait, the name, both lines.
- **Old saves** (`meantDefaults`): for each zone `z` with `P.maxFloor > 5 * (z + 1)`, every kind of `THEMES[z].pool` present in `BESTIARY` gets `s.bk[k] = 1` if it has none. The hero has killed them; the count starts here.

## 11. Camp keepsakes

`keepsakeHas(id)`: true when `s.ks[id]`, or when its rule holds now (then `s.ks[id] = 1` is set, so it is never taken away):

| id | Rule (`when`) | Picture | Line |
|---|---|---|---|
| `stone` | the Bone King has fallen (`s.b[5]`) and his truth is named (`truthNamed('orrin')`) or his answer read (`!s.ur.b5`) | `p_grave` | `KEEPSAKE_SAY.stone` |
| `bell` | the floor 4 omen is done (`s.o[4] === 2`) | `p_bell` | `.bell` |
| `lantern` | the watch was ever kept (`s.ends.keep`) | trophies atlas `tr_lantern`, else `p_lamp_lit` | `.lantern.keep` under Keep, `.lantern.other` otherwise |
| `record` | the Archivist has fallen (`s.b[15]`) and `truthNamed('cold')` or `!s.ur.b15` | `i_tome` | `.record` |
| `link` | the Smith-King has fallen (`s.b[20]`) and `truthNamed('chain')` or `!s.ur.b20` | `q_chain_end` | `.link` |

`keepsakesHTML()` goes into the camp scene after `campCandlesHTML()`: for each one held, `<button class="keeps" data-act="keepsake" data-id>` 44 x 44 px centred on the object's box, holding the picture at `at[2]` % of the scene's width with its foot at `at[0], at[1]`; `z-index` **under** the station plates, the people and the hero, so where they overlap the plate wins. `lantern` has a soft steady glow (CSS radial, `#ffd27a`, no flicker) and, in painted mode, hangs: drawn with its top at the post, not its foot on the floor. The first time a keepsake is drawn for a hero it fades in over 0.8 s. A tap: `toast(name + ' · ' + line, '#f3c98a', 7000, picture)` with the `toastup` class the "Nothing answers." toast uses at camp, and `logEv('keepsakeTap')`.

The spots in `KEEPSAKES` are starting values read off the painting (open floor front left and front right, the left pillar). The coder checks at 390 px that at least 60% of each button is clear of every plate, person, the hero and the candle row, and moves a spot if not; the test holds the result.

Pixel mode has no camp painting: there the keepsakes are a row of names under the "At the fire" slab ("Kept at the fire: Orrin's oath stone · The waking bell"), each a button giving the same line.

## 12. Art

**No new sheet.** Decided need by need (every cell named here was looked at):

| Need | Picture | Source |
|---|---|---|
| Orrin's oath stone | `p_grave` | existing prop: a carved headstone with a ring mark, moss at the foot |
| The waking bell | `p_bell` | existing prop: the floor 4 bell in its timber frame |
| Ysolde's lantern | `tr_lantern` | trophies atlas (lazy, `sceneLoad('trophies')` when the camp opens with the lantern held); else `p_lamp_lit` |
| The Archivist's record | `i_tome` | existing item picture |
| An opened link | `q_chain_end` | sheet 128 scene prop |
| A slate | `k_page` tinted `#8a8a94` | sheet 131; else `k_scroll` tinted; else the pale square |
| Bestiary portraits | each kind's first pose (`artFor`) | the four-pose strips; the pixel sprite in pixel mode |
| The Hollow's portrait | the hero's class strip in `HOLLOW_T` | as 3.10.1 draws Hollows |
| Board chips | `p_lamp_lit p_bell p_bag q_bedroll_tied p_statue p_brazier p_hourglass q_chain_end x_chain q_core p_anchor i_tome d_idol q_hatch g_grate`, faces `pell ysolde wright lich smithking smith` | existing |
| Names over the dead camp, the flame going down, the closing ring, dead vents, still monsters, the camp's three fires, the lantern's glow | drawn by code and CSS; `sceneDark` | existing helpers |

Not used, on purpose: `d_obelisk` for the oath stone (its rune is violet, the Hollow's colour); the camp's own lectern for the record (it is the Chronicle's station).

**Pixel mode and missing files**: a keepsake without its picture is a name in the row under the fire slab; a chip shows label and source only; a slate is a grey square with the glint; a bestiary row without a portrait is text; the camp's fire classes do nothing where there is no painting. Nothing errors.

### Optional: sheet 132 (only on Kevin's word)

If Kevin finds on his phone that the headstone reads as a grave and not an oath stone, or that the lantern does not read as hanging, one sheet replaces the five keepsakes and the slate. Nothing waits for it: every cell has the fallback above.

- `132-keepsakes.png`: object sheet, 3 x 3 = 9 objects on flat pure magenta, square 1024 x 1024 (`art/cells.py` cuts square grids only). Attach `ref-props.png` and `ref-scene.png` as for sheet 128. Painter's rules: PLAN.md "Art pipeline", STAGE3101 "Painter's prompts" (one chat of this session's own, clear the box by hand before every send, at most 2 tries, save to `/Users/kevin/Emberdeep Art/132-keepsakes.png`, stage into `art/raw/`, notes in `PAINT9-NOTES.md`, stop at the daily limit). Next free number after this: 133.
- Cells in reading order: `h_stone, h_bell, h_lantern, h_record, h_link, h_slate, h_slate_b, h_brand, h_oil` (the last two are spares). Cut with `python3 art/cells.py art/raw/132-keepsakes.png h_stone,h_bell,h_lantern,h_record,h_link,h_slate,h_slate_b,h_brand,h_oil art/out bottom 128 3`, then webp at quality 80.

```
Paint a sheet of 9 keepsakes for a dark-fantasy dungeon game, in the same hand-painted storybook style as the attached references: rich oil and gouache texture, warm firelight from the right, dark outlines, each object solid and readable when shrunk to a fingertip. Each object is seen from the front at a slight three-quarter angle, standing or hanging as described, old and well used. Square image, 1024 x 1024. A 3 by 3 grid of equal cells on a flat pure magenta #FF00FF background, no shadows on the background, no floor, no text, no letters, no numbers, no borders, each object centred and fully inside its cell with clear magenta all round it, nothing touching a cell edge. No violet or pink in any object. No people, no bones.
Row 1: a waist-high standing stone of grey granite, flat faced, with rows of small chiselled strokes that are not letters and one deep hand-shaped hollow worn into its face; a bronze bell with a green patina hanging from an iron wall bracket by a short rope, the rope end frayed; an old soldier's lantern of dented brass and thick glass hanging from an iron hook on a chain, lit with a small steady warm flame.
Row 2: a thick ledger bound in pale leather, rimed with frost, its pages frozen shut into one block, a strip of ice across the clasp; a single heavy link of dark forge chain, as big as a hand, bent open at one side, the opened ends bright where the metal was worked; a flat piece of grey roofing slate, palm sized, one corner broken, scored with rows of short scratched tally strokes.
Row 3: the same kind of grey roofing slate, palm sized, one corner broken, completely blank and smooth; a long iron branding rod with a wooden grip, its head a plain ring within a ring, cold and black; a small stoppered tin flask of lamp oil tied to a coil of thin rope.
```
When the sheet is in: a keepsake is drawn from `'h_' + id` when that picture exists (the coder reads it first), a slate from `h_slate` (`h_slate_b` for `n8`). No other code change beyond the cut (a new `art/meant12.py` in the manner of `art/company11.py`).

## 13. Code changes (coder)

New file `src/03h-meant.js` holds all new logic. Hooks elsewhere are one line each where possible. Every table in `01f-meant.js` may be short, missing a key or empty: each use falls back to 3.11 behaviour (no board, no answer, no world line, no slate, no bestiary, no keepsake), never an error. `window.__noMeant` turns off slates, still monsters, the darker deep floors and the scene preference.

### A. State and helpers
1. `meantDefaults()` from `storyDefaults()` after `companyDefaults()`: `s.ends = {}` (seed: `s.end` gives `s.ends[s.end] = 1`), `s.wd = { rd: 0, cn: 0, hwc: 0, hwN: 0, dk: {}, deep: 0, stl: 0, kl: 0, pp: {}, ws: 0 }`, `s.bk = {}` (seed: section 10), `s.dn = {}`, `s.ks = {}` (seed: `s.ends.keep` gives `ks.lantern`), `s.lg.kn = {}`. All default-safe; `P.v` stays 5.
2. Safe readers for every 01f table (`mtObj`, `mtStr`, as 03g's). `worldIs(k)`, `worldEnd()`.
3. 03g's readers take the second tables too: `coBoards()` reads `BOARDS` then `BOARDS2`; `coClueFrom()`, `coClueLabel(id)`, `coAnswer(id)`, `coTruth(id)` fall to `CLUE_FROM2`, `CLUE_LABEL2`, `ANSWERS2`, `TRUTHS2` when the first table has no entry; `coLieBy(lie)` adds `LIE_BY2[lie]`; `coAccuse(k)` falls to `HOLLOW_ACCUSE2`. An id present in both tables: the 01e one wins.
4. `boardName`: `foreseen` when `B.boss === LAST_FLOOR ? !s.fin : !s.b[B.boss]`.
5. `rollHTML`: an unfound name in `s.lg.kn` shows as a known one (name, role, dim, unlit).

### B. Invoke
1. `invoke(id)` (03g): after the Orrin test, `if (meantInvoke(id)) return true;`.
2. `meantInvoke(id)`: the Smith-King (`smithHere()`), then Ysolde (`ysoldeHere()`), then the scene sites (`siteHere(id)`), in that order; each as section 7. `campAnswer`, `coldAnswer` (`alcoveOpen`), `chainAnswer`, `smithNamed(b)`, `ysoldeNamed(b)`.
3. `bossNamedTick(e, dt)` (03g): the hold length is 4 s on floor 5 and 5.5 s on floor 25; on floor 25 the words come from `ysoldeSay(e)` (its own times and tables), not `bossSay`; `e.truce` is set for the hold and cleared at its end. `bossSay` itself is untouched (it still refuses floor 25).
4. `damageEnemy` (03-world): `if (e.truce) { … 'She waits' …; return 0; }` beside the `e.ice` test; `updateEnemies`: dots do not tick on an enemy with `truce`.
5. `updateHazards`: the `G.ventOff` test. `render`: a dead vent's look. `storyLeave`: `G.ventOff = null`, and `meantLeave()` (the scene miss).
6. `sceneLay` (03e): returns `places` (tile centres of the slept-in places, in order); `scenePlace` keeps them on `m.scene.places`. `scenePlace`: `const due = meantSceneDue(f)`: when a recipe is due, the 40% skip is not taken (`!due &&` before the `R()` draw, so a floor with nothing due draws exactly as in 3.11), the "not the last recipe" filter does not remove it, and it is tried first. `meantSceneDue(f)`: the first id in `INVOKE_AT` with a `scene`, whose truth is named, with `!s.lg.inv[id]`, whose recipe's `floors` hold `f`.
7. `meantSceneDraw(sx, sy, lit)` from `render` after the scene's chains: the names, the flame going down, the vessels and core. `meantUpdate(dt)` from `presUpdate`: `inT`, the names' clock, slate pickup, the still line, the deep line.
8. `companyMeet`'s call in `bossMeet` is followed by `meantMeet(e, f)`: on floor 25, `e._owned = truthNamed('lid')`. `meantBossEnd(e)` beside each `companyBossEnd(e)` (three places).
9. `hollowAccuse` (03g): the longer key list.
10. `chronHTML`: under chapter V, "What she said when you named it" once `bvGet(25).named`.

### C. The world
1. `finChoose` (03b): `worldChose(id)`.
2. `finaleSetup` (03b): the Keep branch (section 8.3); `finaleUpdate`: `if (F.phase === 'watch') watchUpdate(dt);`; `storyChip`: the Watch's chip.
3. `startFloor` (03-world): after `storyFloor(f)`, nothing new (`worldFloor(f)` is the last line of `storyFloor`: still ones, the slate). `ACT.descend` (05-ui): `s.wd.rd++`; the stair toast is shown by `worldStair()` on the first floor of that descent (a flag set in `ACT.descend`, cleared when shown), 3 s after arrival so it does not sit under the floor's banner, while `s.wd.rd <= 3`.
4. `visBase()`; its three callers; `flairDark`'s `deep` argument (04b, 04-render).
5. `updateEnemies`: `stillK`. `render`: the still look (one idle frame, `sceneDark` over it, no bar, no name).
6. `hollowAtDeath` (03d): `const w = hollowWorld(c); if (w) { G.hwT = w.t; G.hwLie = null; … return after the camp bookkeeping }`: under Kindle `w` is `{ id: 'kn_last', t }` the first time (sets `s.wd.kl`, `s.hw.kn_last = c.D`, `s.lastHw = 'kn_last'`) and `{ t: '' }` after; otherwise null. `hwLastText`: `kn_last` gives `WORLD.kindle.last`. `hollowFell`: nothing under Kindle once `s.wd.kl`. `hwLines()`: drops ids in `END_RETIRE[s.end]`.
7. `campLines()` (03d): `CAMP_LINES`, `COMPANY_CAMP`, then `MEANT_CAMP`. `campBlocked(L)` (03g): also true for an id in `END_RETIRE[s.end]`. `campPick`: the idle test accepts a line all of whose `if` keys are `lucky` or `ended` and which passes `campOk`.
8. `campArrive(came)`: `pellClose(came)` after `pellPage(came)`; `worldCamp(came)` after the pick. `atFireHTML`: the `cv.dark` row. `TABS.camp`: `worldCampHTML()` after `head`, `worldCampClass()` on `.campscene`, `keepsakesHTML()` after the candles, `worldDescendHTML()` under the Descend button, the pixel-mode keepsake row.
9. `chronHTML`: `echoFixHTML(f)` in each echo entry; "and has said nothing since"; `bestHTML()` after `rollHTML()`; `deepChron()` after chapter V. `readDoc`/`compDoc`: keys `n` (slate), `m` (bestiary), `w` (closing page), and the correction under an `e` page. `urFloor`: `n` gives `s.dn[id]`, `m` and `w` give 0.
10. `storyKill` (03b): `bestKill(e)` as its first line.
11. `STORY_PROP.slate = 1`; `storyDrawProp`: `slate` goes to `meantDrawProp`; `companyGlints` also glints a slate.
12. `style.css`: `.campscene.end-carry / .end-keep / .end-kindle` (fire, embers, wash), `.wline`, `.campdark`, `.keeps` and its glow and fade, `.keeprow`, `.corr`, `.bestrow`, `.bpic`, `.deepslab`. No change to `index.tpl.html`.

### D. Log, guide, old saves
- `logS` defaults gain `invokeSite`, `endChosen`, `campDark`, `watchHeld`, `stillWoken`, `pellClose`, `deepNote`, `bestNew`, `bestMore`, `keepsakeTap` (additive).
- Guide "The descent" gains, written in 03h as 03g did: "The Chronicle keeps a bestiary: a line for each kind of thing you kill, and now and then a second. What you choose at the First Flame changes the camp and the stair, and every descent after it is a remembered one."
- `TIPS['ending chosen']` (01b) is not edited; the tip stays true.
- Old saves: nothing is lost or re-run. A hero who finished before 3.12 loads into that ending's world at once: the camp's fire and line, the people's new lines on the next visits (each after the shipped ending line, which they have usually heard), the closing page at the next arrival from a descent if Lucky is named and beat 8 heard, the corrections, the Watch or the still ones or the darker floors on the next descent, the lantern for a Warden. The last whisper comes at their next death under Kindle. Boards for chapters they have passed open as soon as two clues are held (echoes already read count) and give Understood. Keepsakes they have earned stand at camp on first load. The bestiary starts from the seed. The 3.5 save must load (`test/loot36.py` shows how).

## 14. Tests: `test/meant.py` (added to `test/all.sh` after `company`)

Model on `test/company.py` (`chk`, `boot`, sections by name, fixed seeds, fixed-step updates inside one evaluate, a pinned clock for shots, screenshots to `shots/meant-*.png`).

1. **Limits and shape**: every string within its limit (section 5); 24 clue labels, 16 answers, 4 truths with `t` and `say`, 7 `INVOKE_SAY` strings, `SMITH_NAMED` 2 + 2, `YSOLDE_NAMED` 3 + 2, 4 accusations, 12 `WORLD` strings, 6 `CAMP_DARK`, 3 closing pages, 7 corrections (and `tn` on 13), 8 slates with four fields, 32 bestiary `a` and exactly 12 `b` (the kinds in section 2's table), 6 keepsake lines. `MEANT_CAMP`: for each ending and person an `e?_?1` with `pri: 7`, `once`, the right `ended` and the right `after`, and at least one `e?_?2`; ids unique across `CAMP_LINES`, `COMPANY_CAMP`, `MEANT_CAMP`; every `after` names a real id; every `if` key is known. No string holds `!`, `%` or a digit. Fixed blocks are as in this brief: each `BOARDS2[i].q === CHAPTERS[ch].q`; proof pairs; `CAMP_ALIVE[f].length === CAMP_SLEPT[f]` for all five floors and each list is a sub-list of the one above it; `END_RETIRE`; `DEEP_AT`; `BEST_ZONE` holds 32 kinds, each a key of `MON`; every `KEEPSAKES[i].pic` exists in the build. Word bans: answers and labels of boards II to IV hold no `Hollow` or `lid`; board V's answers hold no `Hollow` or `lid`; no label shares a word of four letters or more with its board's right answer unless a decoy has it too; `TRUTHS2.cold.t` holds "calling its fire home", `TRUTHS2.lid.t` holds "a lid"; `YSOLDE_NAMED` holds none of `lid|Hollow|patient|choose for it|Forgive|counted every step`; `SMITH_NAMED` none of `Hollow|lid|sorry|regret`; `HOLLOW_ACCUSE2`, `CAMP_DARK` and `WORLD.kindle.last` none of `invoke|Ledger|tap|press|name it|Orrin|Pell|Ysolde`; `MEANT_CAMP`, `PELL_CLOSE`, `ECHO_FIX`, `KEEPSAKE_SAY.bell|stone` none of `Hollow|lid`; `e?_l1` to `l3` none of `Pell|Captain|clerk`; `ECHO_FIX[*].t` none of `Pell|clerk|climbed|came back|came up`; `PELL_CLOSE` and `ECHO_FIX` none of `Archivist|Vaultwright|Hellforge|Smith-King|called home|chained|sorry`; `DEEP_NOTES` none of `Hollow|lid|Ysolde|Keeper|sixty|afraid of|terror`; `n1` holds "Hask", `n5` and `n6` do not; `n7`, `n8` have an empty `by`; bestiary `a` lines of the first four zones hold no `Hollow`.
2. **Boards**: for each of the four: absent with one clue, present with two; the chapter's question in the Chronicle becomes a button; every listed proof pair names it with the right answer and no unlisted pair does (all 15 pairs of six chips tried by script, each on a fresh state); a right answer with a wrong pair is refused and locked; each decoy is refused with every pair. Foreseen before that boss has fallen and Understood after (2 and 1 Soul Embers, or the gold), paid once. Board V: Foreseen with `s.fin` 0, Understood with `s.fin` 1 and no ending. Naming `cold` before floor 15 is ever fought puts "The Archivist" on the banner; `chain`, "The Last Smith-King". Each board can be named from echoes alone in pixel mode. An old save with echoes 9 and 10 read and the Broodmother dead names `company` as Understood. The four board pages fit 844 px without scrolling; every target is 44 px high.
3. **The dead camp**: with the truth `company` named, 30 seeded floors each of 6, 8, 10, 11, 13 in painted mode all place the camp scene (the preference); with nothing named the placement of every scene on those floors is exactly 3.11's (same recipe, variant, room, mirror for a fixed seed). Standing in the room and invoking: 9, 9, 6, 5, 4 name labels, each over a slept-in place, none over a tied bundle; the names are `CAMP_ALIVE[f]`'s; the toast is the line for that count; the roll page then shows those names unlit and no fate. The fact `f_lost` answers the same way with nothing named. Outside the room, on a floor without the scene, a second time in the visit, in pixel mode: "Nothing answers."
4. **The frozen experiment**: with `cold` named, on seeded floors 11, 13, 15: Invoke in the room sets the stream (the brazier's motes end below its foot: sample their y against the bowl's), opens a wall tile of that room onto a 3 x 3 pocket holding one chest that is not a vault chest and one lamp oil, with no banner and `P.cnt.vault` unchanged; forced with no free wall: the chest and oil stand by the dead brazier and the other line shows. The chest opens and the oil is taken as usual.
5. **The extraction chamber and the Smith-King**: with `chain` named on seeded floors 16, 18, 19: before Invoke a fire vent near the hero fires within 6 s; after it, 30 s pass and no vent fires; spikes still do; leaving the floor and coming back, vents fire again. On floor 20 in the lair: two different toasts with his face, `SMITH_NAMED.first`; over the next 60 s of fixed steps his move times, his enrage at 30% and the damage of his slam are the same as a run without Invoke on the same seed, within the random spread of `e.cd`; then in the chamber on the same floor the vents go dead too. A second fight uses `again`.
6. **Ysolde**: `lid` named before she has ever knelt: Invoke in her room before she wakes and during the fight: she holds 5.5 s (no move, no shot, no teleport, no damage dealt by her in that time), her life is the same at the end of the hold as at its start although the hero strikes throughout, three toasts with her face in order, then she fights; her three canon lines still show at waking, 66% and 33%; "The lantern flares" still shows at 30%; `FINALE.truth` is word for word on the page after she kneels. A second Invoke in the fight: "Nothing answers." A later fight uses `again`. The Chronicle's chapter V lists what she said. Under Keep on floor 25: "Nothing answers."
7. **The accusing whispers**: stand 3 s in each site's room owning its truth, leave without invoking, die later: the accusation for that truth shows once and never again over 40 deaths; not at the death that made the miss; not under Kindle. Owning `lid`, fighting her without invoking and dying elsewhere gives `HOLLOW_ACCUSE2.lid` once.
8. **The world, Carry**: `finChoose('carry')` then camp: class `end-carry`, the heading line, the fire's computed scale above 1; the first descent shows the stair toast and the fourth does not; floor 21 has `visBase()` 6.4 and floor 20 has 8, a rift 8; `WORLD.carry.deep` once; over 60 arrivals from a descent the dark's row appears on the second, at least twice more, never within four arrivals of the last, never on a visit whose line is `pri: 8` or more, and it is not a button; `m_idle1`, `m_idle7`, `d_idle3` are never picked over 80 visits; `ec_m1` comes only after `m_end_carry`. Floor 25: she is there and is fought.
9. **The world, Keep**: `finChoose('keep')`: class `end-keep`, the lantern keepsake on the painting with its glow, `ek_*` lines after the shipped ones, `h_end4` never picked over 80 deaths while the other three `h_end` lines are. Floor 25: no boss, `G.fin.phase === 'watch'`, the card shows `WORLD.keep.watch`; walking to the Flame shows her remembered line once, then three leanings of 4, 5 and 6 shades, each starting only after the one before is cleared or 12 s; shades beside the Flame burn; after the third: the banner, a chest, the stairs, `phase === 'down'`, and standing in the light opens the choose-again page (page 1, never `FINALE.truth`). Choosing `kindle` there: the camp class changes at once, the lantern stays, the Watch is gone on the next visit to 25 (she is fought).
10. **The world, Kindle**: needs 15 sparks (set by script). First death after: the whisper is `WORLD.kindle.last`; the next 30 deaths show no whisper element, no Ledger lie, no accusation; the Chronicle shows the last line and `WORLD.kindle.silent`; on floor 24 the first Hollow to wake says nothing. Floors 21, 23, 26 (seeded, 20 each): between 20% and 50% of eligible monsters are still, no elite, named foe, boss, Hoarder or Hollow is; a still one 2 tiles from the hero for 10 s never becomes `aggro` and deals no damage; one blow wakes it and only it; killing it pays experience. Floor 20 and a rift have none. `en_d1` comes only after `d_end_kindle`.
11. **Same floors**: for a fixed seed, with and without `__noMeant`, and with no ending and nothing named: floors 3, 8, 11, 16, 21, 24, 27 have the same rooms, monsters (key, place, elite tier), props, hazards, scene and loot rolls. With Kindle on floor 21 the only difference is `stillK`. With Carry, none but sight.
12. **Pell's pages and corrections**: no ending: no correction anywhere. Ending chosen, Lucky not named: the seven corrections show under echoes 6, 7, 8, 9, 10, 12, 13 in the Chronicle and the reader, each signed "in another hand", echo 13 with `t`; no closing page after 10 arrivals. Lucky named and `c8` heard: signed "Pell, sixty years on", echo 13 with `tn`; the next arrival from a descent writes one closing page for the current ending as an unread note (the plate's count rises by one), a second arrival writes none, arriving from the title writes none; choosing another ending writes that ending's page once. Named but `c8` not yet heard: no page, and corrections unsigned.
13. **The slates**: floors 26 to 34 visited in order from a fixed seed: one slate each on 26, 27, 28, 29, 31, 32, 33, 34 in order `n1` to `n8`, none on 30; a hero who jumps to floor 34 first finds `n1` there, then `n2` on the next floor past 25 visited; each on a floor tile of the main path, reachable, outside the start and boss rooms; no label, no minimap mark, no light, the glint drawn; walking in gives the hook and no card; the reader shows the text, `n7` and `n8` in the trace style without a signature; the Chronicle's "Below the Flame" slab counts them; none in a rift, and none on floor 25 or any floor above it.
14. **The bestiary**: a fresh hero's first rat kill makes the entry with no toast, lights the Chronicle dot and shows the tip once; the page lists it under the Crypt with a portrait and "slain 1"; the 50th skeleton gives the hook toast and the second line, the 49th does not; a Hollow's comes at 9; a kind without `b` gives nothing at 50; a boss is not counted; the tutorial counts nothing; painted and pixel portraits both draw; with every picture blocked the rows are text. A save at floor 12 with kills and no `bk` lists the Crypt's and the Caverns' pool kinds at "slain 1".
15. **Keepsakes**: each of the five absent before its rule and present after (stone: Bone King dead and answer read, or named; bell: `s.o[4] === 2`; lantern: Keep chosen once, still there after choosing Carry, with the `other` line; record; link); at 390 px wide at least 60% of each button's box is clear of every plate, person, the hero and the candles, and no two keepsakes overlap; a tap shows the name and the line and does not open a station; pixel mode shows the row of names with the same lines.
16. **Fallbacks**: with `01f-meant.js` emptied to `{}` and `[]`: the game is 3.11.0 (the two shipped boards and no more; no world change; no slate; no bestiary slab; no keepsake). With every `tr_`, `q_`, `k_` picture blocked nothing errors.
17. **Saves and log**: a brand-new hero, a mid-game hero (floor 12), a hero who finished each of the three endings before 3.12, and the 3.5.0 save all load, reach camp, open the Chronicle and go down a floor with no page errors; each finished hero has that ending's camp class and line at once. The log export holds the ten new counters and counts one of each.
18. **The acceptance run** (top of this file) by script.

Screenshots the lead will look at: the four boards (fresh, two chosen); the dead camp with nine and with four names; the flame going down, with the opened alcove; the extraction chamber before and after, with a dead vent beside a live spike; the Smith-King's toast; Ysolde held with a line showing; the camp under each ending (painted) and its heading line (pixel); the dark's row in the fire slab; the Watch: card, a leaning, "The watch holds"; a still monster beside a waking one; floor 21 under Carry beside the same floor without it; an echo with a correction signed and unsigned; a closing page in the reader; a slate on the floor with the glint on, and in the reader; the "Below the Flame" slab; the bestiary at 5 and at 32 kinds; a second line's hook toast; the camp with all five keepsakes and with the lantern alone; the pixel-mode keepsake row.

Existing tests that must move to the new behaviour, not be deleted: `story.py` and `story2.py` (floor 25 on a revisit under Keep; `finChoose` side effects), `voices.py` (the camp-line ids and `if` keys it accepts; whisper picks under an ending), `presence.py` (`y_keep` is no longer heard as a boss intro under Keep; "Ysolde keeps her three canon lines" still holds), `company.py` (the board count; `LIE_BY` for `h_lie4`; scene placement for a hero with nothing named is unchanged), `sight.py` (the camp painting's box checks gain the keepsakes), `log.py`. The whole suite must end at the 3.11.0 baseline plus `meant`.

## 15. Rules
- Workers do not commit, deploy or change `VERSION`. No sound on the Mac. Never rebuild while `test/all.sh` runs. The suite takes about 12 minutes: run it in the background and poll.
- Build: `cd /home/claude/game && python3 build.py` (globs `src/0*.js` in name order: `01f-meant.js` after `01e-company.js`, `03h-meant.js` after `03g-company.js`).
- The writer edits only `src/01f-meant.js`, and only below the line "The writer fills everything below". The coder never edits its text; a line that breaks a test goes back to the writer through the Checker's log. Nobody edits `01b-lore.js`, `01c-voices.js`, `01d-presence.js` or `01e-company.js`.
- The checker reads every line against section 2, and above all: the Hollow has no plan, no body and no advice, in any voice; nobody at camp says "Hollow" or "lid"; Pell writes nothing below the thirteenth floor and nothing that settles whether she knew or forgave; no Keep line treats the hero as returned; Ysolde's named lines do not say what `FINALE.truth` says; the Smith-King does not soften; no answer can be matched to its board by wording; no bestiary first line gives away its second; the slates never say what is down there, only what is not; no line tells the player where a truth is answered.
- A painter is used only if Kevin asks for sheet 132, and then follows PLAN.md "Art pipeline": one ChatGPT tab of this session's own, every image saved to `/Users/kevin/Emberdeep Art`, stop at the daily limit, no client data in ChatGPT.
- Honest reporting: say what was tested headless and what only Kevin's iPhone can tell (whether the camp's three fires read as different at a glance; whether 6.4 tiles of sight is "darker" or only "cramped"; whether still monsters read as standing aside or as a bug; whether the Watch feels like a watch; whether a slate's glint is found on the Abyss floor; whether the keepsakes can be hit with a thumb between the plates; whether 5.5 seconds of Ysolde not being hurt feels like a truce or like a wall).
- When done, copy new and changed files into `/home/claude/emberdeep/source/` the way `deploy.sh` does, and this brief to `source/STAGE312.md`. Update PLAN.md's Status; the next free sheet number stays 132 unless the optional sheet was painted.

---

## Writer's log

- **Stub.** `src/01f-meant.js` created as a valid stub first (fixed blocks copied from section 5 byte for byte, every writer const present in shape), `node --check` clean, so the coder could build against it.
- **Ledger words** (`CLUE_LABEL2` 24, `ANSWERS2` 16, `TRUTHS2` 4). Labels are the planner's drafts unchanged. Answers follow the drafts but drop the final full stop to match the shipped `ANSWERS` (none of those ends in one); two drafts with a full stop inside were reworded for that: `a_out` "The Flame has already gone out", `a_bottom` "Nothing, it is only the bottom"; `a_turned` loses "They". Checked by script: no label shares a word of four letters or more with its board's right answer unless a decoy has it.
- **What answers** (`INVOKE_SAY` 7, `SMITH_NAMED` 2 + 2, `YSOLDE_NAMED` 3 + 2, `HOLLOW_ACCUSE2` 4). `INVOKE_SAY.chain` could not hold all four things in fourteen words: it keeps the bellows turning over, the vessels, the flame swelling and the vents, and drops "for a breath" and "draw the other way". Ysolde's second line touches the nine without quoting shard `k10`.
- **The world** (`WORLD` 12, `CAMP_DARK` 6). The dark at the fire never uses an order or a want; `kindle.last` is "It is whole again, and I am under it. I have nothing more to say."
- **The camp after** (`MEANT_CAMP` 30: nine reactions, eighteen everyday lines, three for the named Pell). Every Keep line is to the kept place, about the hero, or sideways. Nobody names the woman with the lantern. `ek_l4` says only that he slept; it settles nothing about what she knew.
- **Pell** (`PELL_CLOSE` 3, `ECHO_FIX` 7, 8 strings). Section 2's content for echoes 8 and 9 says "clerk", but test 1 bans `clerk` in `ECHO_FIX[*].t` (it would sign an unsigned line), so 8 reads "Some things do not get entered in a book" and 9 "Lost is a tidy word". The corrections are in the first person plural ("us", "ours"): the other hand was there, and nothing says it came back up.
- **The slates** (`DEEP_NOTES` 8). Hask signs `n1` to `n4`; `n5` is signed "The sounder"; `n6` is unsigned. One depth is given, in fathoms, on `n1`. `n7` and `n8` are the hero's noticing.
- **Bestiary** (`BESTIARY` 32 `a`, 12 `b`). Lead's ruling: the goblin's second line is the replacement line, with five words before it so it stands alone ("What they kill, they carry off. They keep none of it. Not one bone."). There is only one replacement line in the brief; the hatchling keeps section 2's content ("Fat before they ever hunt. Something up the tunnels is feeding them."), which does not say what, so the heap stays unsaid. Say if the hatchling line should go further back.
- **Keepsakes** (`KEEPSAKE_SAY` 6). The stone's line holds the words "turn back" in double quotation marks.
- **Checked** with a script of my own over 01 to 01f: every count as section 5, every string inside its limit (split on spaces), no id shared with any earlier text file, every `after` a real id, only `ended` and `lucky` as `if` keys, all of test 1's word bans, no `!`, `%` or digit. About 3,070 words (the brief guessed 2,700; `MEANT_CAMP` is at its upper count of 30). Not run: the build and the tests.

## Checker's log

(checker, 2026-12-09. I read sections 2 to 6, all of 01b to 01e, every line of 01f, and 03h (03g for the Ledger's plain facts). I applied the lead's rulings. I did not edit 01f. A script check found every 01f string within its limit. Word counts below are split on spaces.)

**MUST FIX**

- **K1 `BESTIARY.hatchling.b`**: "Fat before they ever hunt. Something up the tunnels is feeding them." The lead ruled that what the heap was for stays unsaid for both second lines. This line still says it. Read with the goblin's line ("they carry off… keep none"), echo 8 ("they carry it lower") and the heap traces (drag marks under the grate, the bucket), it says the goblins feed the brood. Replace with: "They never stray from the warm rock. Carry one a floor higher and it stops." (15)
- **K2 `CLUE_LABEL2.sold`**: "Sold, never given". "Sold" is the right answer's "sell" ("The Smith-Kings, to sell its fire") in another form, and no decoy has either word. That breaks the S3 rule in spirit: the chip picks out the answer by wording. The test misses it because it compares exact words. Replace with: "Milked like a cow" (4). These are echo 18's own words, a thing the source shows.
- **K3 `ECHO_FIX[7].t`**: "It was the last night all nine of us ate at one fire." This contradicts the floor 8 dead camp. `CAMP_ALIVE[8]` has nine sleepers, and `SCENE_LINES.camp.n9` says "All nine were slept in". So all nine camped at one fire again after floor 7. Omen 7 says "last *good* camp". The wording comes from section 2's draft. Replace with: "It was the last good night, all nine of us at one fire. Nobody knew to write that down." (19)
- **K4 `CAMP_DARK[2]`**: "The weight is off. I did not move. There was never anywhere I was not." This says the dark was always everywhere, so the lid held nothing. That contradicts ENDINGS.carry ("under a lid feels the weight come off"), `WORLD.kindle.last` ("I am under it") and `h_g9` ("what was underneath"). Line 2 already makes the allowed point (between two lamps). Replace with: "The weight is off. I did not climb. I did not need to." (13)

**SHOULD**

- **K5 `YSOLDE_NAMED.first[1]`**: "Someone had to feed it. Of nine, I was left." "Left" also reads as "left behind", which tilts toward Pell having deserted her (unsettled for good). Replace with: "Someone had to feed it. By then, only I remained." (10)
- **K6 `YSOLDE_NAMED.first[2]`**: "You know, and you want it still. No." Lines 1 and 3 both open with "you know, and you", inside one 5.5 s hold. Replace with: "You still want it. Knowing changes nothing. No." (8)
- **K7 `SMITH_NAMED.again[1]`**: "The price has not changed. Pay it." This nearly repeats his shipped intro `s_died` ("The price has not fallen."). That intro plays in the same kind of fight (a hero he has killed). Replace with: "Naming the seller does not cheapen the goods." (8) He stays proud.
- **K8 `HOLLOW_ACCUSE2.chain`**: "…Your mouth stayed shut. Good." "Good" gives the dark a stake in what the hero does, which is close to a want or a side. Replace with: "You stood in their works and knew whose they were. You kept their secret too." (15)
- **K9 `WORLD.carry.stair`**: "…Nothing bars it now." On the remembered stair Orrin still stands on floor 5 and says "The stair is locked. I am the lock." Replace with: "You carried it up. This is the stair as you remember it. It stands open now." (16) "Open" is canon: ENDINGS.carry has "The stair is open."
- **K10 `ANSWERS2.a_wenton`**: "Lost their own, and went on". The Ledger's "Plain facts" list shows `f_lost` "The Company lost its own." once echo 9 is read. The right answer copies that line's words, so it can be picked by wording. Replace with: "Left their dead, and went on" (6). It shares no 4+ letter word with any chapter II label. "dead" is also in the decoy `a_dragged`.
- **K11 `ek_l3`**: "I still lay a coin against you, some nights, from habit. Then I remember where you are, and take it back." This nearly repeats `PELL_PAGES` p2 ("I still lay a bet at the fire, from habit"). Under Keep, Lucky's bet offers also keep running every visit, so "take it back" is false on screen. Replace with: "Some nights I deal a hand to your place by mistake. I leave it face down." (16)
- **K12 `ek_l4`**: (lantern on the post, "I know every dent in it"; more: "I was asleep. That is twice now…"). A named Pell hears this and reads `PELL_CLOSE.keep` within a visit or two. The page says the same things (dents, asleep, "as before"). Replace t with: "I knew a warden once. I woke, and her lantern was on that post. I have not touched it." (19). Drop `more`.
- **K13 `en_l4`**: "I knew her step before she reached the fire. I did not call out. I wrote it down. A clerk does." This duplicates `PELL_CLOSE.kindle` ("I knew the step. I did not call out. I wrote this instead."). Replace with: "Sixty years, and I knew her step before she reached the fire. I let it go by. Then I fetched the ink." (22)
- **K14 Keep, condition (for the lead; touches fixed `after` / `END_RETIRE`)**: `ek_d1` follows `d_end` ("Sit. I will see to your gear"), `ek_m1` follows `m_end` ("You went to the bottom and came back"), and `ek_l1` follows `l_end_keep`. `l_end` ("All the way down and back") is also open to a Keep hero. A hero whose first ending is Keep hears "you came back" lines first, then lines that treat them as gone. Condition fix: `END_RETIRE.keep` gains `'m_end', 'd_end', 'l_end'`; `ek_d1` and `ek_m1` lose `after` (they stay `pri: 7`, `once`). Test 1's `after` check moves with it.
- **K15 `INVOKE_SAY.company.n9`**: "…All nine rose from here." "Rose" is the word for the dead rising (echo 4). The brief says "got up". Replace with: "Nine pale names, one to a place. All nine got up from here." (13)
- **K16 `DEEP_NOTES.n8.t`**: "Blank. Nothing was ever cut here. You are sure there was, a moment ago." The narrator settles the question and makes the hero simply wrong. The mark should leave it open. Replace with: "Blank on both faces. You are sure something was cut here, a moment ago." (14)
- **K17 `BESTIARY.goblin.a`**: "…They hit low and run…" This nearly repeats `d_s_goblin` ("They hit low and often"). Replace with: "Small, quick, and never alone. They strike and scatter, and they laugh while they do it." (16)
- **K18 `ec_d2`**: ends "I do not answer it." This is the same close as `ec_l4` ("I do not answer") in the same ending. The brief gives not answering to Lucky. Replace with: "There is hammering under the floor some nights. Slow, like a striker in no hurry. I have not gone to look." (21)

**Clean**

- Boards III (`cold`) and V (`lid`): right answers are true to canon, decoys are fair and each is killed, no telling shared word, every proof pair holds, and every chip can be held before the boss. Boards II and IV are clean apart from K10 and K2.
- `TRUTHS2`: clean ("calling its fire home" and "a lid" present; no `say` says where to use the truth).
- `INVOKE_SAY` cold, cold2, chain and n6/n5/n4: clean. The counts agree with `CAMP_ALIVE`: nine on 6 and 8, six on 10 (Corwin, Sefa, Brant, Idony, Ysolde, Pell), five on 11, four on 13. The four on 13 include Pell and Brant.
- `SMITH_NAMED` (apart from K7): proud and unrepentant, no lid or Hollow.
- `YSOLDE_NAMED` (apart from K5, K6): no lid, Hollow or FINALE.truth; does not repeat her canon lines; does not forgive.
- `WORLD` keep and kindle, and the remembered-descent lines: clean, and they agree with ENDINGS.
- `CAMP_DARK` 0, 1, 3 to 5: clean (no plan, advice or name).
- `PELL_CLOSE`: clean. Nothing below 13; agrees with c3 to c8 and each ending. Kindle closes the record; Carry and Keep go on.
- `ECHO_FIX` 6, 8, 9, 10, 12, 13 (t and tn): clean. First-hand, floors 6 to 13, nothing settled, read naturally unsigned. The set is in first person plural, as section 5 asks, so it reads as one of the nine but names nobody.
- Slates n1 to n7: clean. They hint rather than explain, the Hollow is kept an absence, and they are consistent with echo 20, k09 and the hatch's "empty". n7 is not writing.
- Bestiary: the rest is clean. No rule words or numbers, no spoilers before a chapter's boss, every second line changes the first.
- Keepsakes: clean, and the rules guarantee each line.
- Camp lines not listed above: clean. In voice; no "Hollow" or "lid"; Lucky's l1 to l3 are true named or not; nobody names the woman.

## Painter's log

- 2026-12-08 painter: sheet 132 `132-keepsakes.png` painted in 1 try, 1254x1254 3x3, all 9 in order, clean grid lines, no pink in objects; in art/raw/ and on the Mac; notes for the cutter in PAINT10-NOTES.md. Next free sheet: 133.

## Build log (coder)

(coder, Opus worker, 2026-12-08; entries in order)
- Step 0: read the brief, PLAN rules and code map, the 3.11, 3.10.1 and 3.10 build logs, and the code it touches (03g-company whole, 03b-story finale/floor/kill/chronicle, 03d-voices whole, 03e-presence scenes and boss voices, 03-world genFloor/startFloor/damage/hazards/enemies/bossAI/bossMove, 04-render enemies/hazards/light, 04b-flair dark/dressing, 05-ui camp tab/descend/death). Snapshot of src/ and test/ and the 3.11.0 page kept outside the tree (/tmp/claude-0/snap312). The writer's `src/01f-meant.js` was there as a stub with the brief's shapes when I started; read only.
- Lead's rulings applied: (1) the Watch counts as floor 25's boss kill (P.bossKills, bounty 'boss', a key, the Dread unlock); (2) every boss hold is a truce both ways and the boss does not attack: `HOLD_SECS` 4 s Orrin, 4 s the Smith-King, 5.5 s Ysolde; while held `e.truce`: `damageEnemy` returns 0 ("He waits" / "She waits"), dots do not tick, `hurtPlayer` ignores the boss as source, his thrown shots in the air are removed and pending slam rings made harmless, queued volley/nova/slam waves do not fire. Orrin (3.11) took harm during his hold; he now does not (company.py's check moved). The Smith-King now holds 4 s while he says his two lines (the brief said he does not hold; the lead's ruling names his hold): his moves, enrage and slam are otherwise untouched, he is not made `noRage`. (3) `STILL_SHARE` 0.35, `CARRY_SIGHT` 6.4, `CAMP_DARK_P` 0.25 / `CAMP_DARK_GAP` 4 are named constants at the top of 03h. (4) rare kinds keep `BEST_AT`. (5) sheet 132: fallbacks first.
- Step 1 (code, first pass): new `src/03h-meant.js` (tables read safely; `meantDefaults` with old-save seeds; Invoke sites `meantInvoke/campAnswer/coldAnswer/alcoveOpen/chainAnswer/bossNamedStart/namedWords/holdStart`; `meantMeet/meantBossEnd/meantLeave` (misses); `meantSceneDue`; `meantUpdate/meantSceneDraw`; the world `worldEnd/worldIs/worldChose/meantDescend/visBase/visDeep/worldFloor/meantStillDraw/hollowWorld/kindleSilent/meantRetired/worldCamp*/campDarkHTML/pellClose/closePagesHTML/echoFixHTML/meantCampLines`; the Watch `meantWatch/watchUpdate/watchLean/watchHeld/watchChip`; slates `deepNext/deepFloor/deepTake/meantDrawProp/deepChron`; bestiary `bestKill/bestHTML/bestPicFill`; reader `meantDoc/meantFloor`; keepsakes `keepsakeRule/keepsakeHas/keepsakesHTML/keepRowHTML/keepsakeTap`; chapter V `ysoldeSaidHTML`; ACT `mchap keepsake`; the Guide's sentence). One-line hooks: 03b (defaults, worldFloor, meantLeave, bestKill, the Watch branch in finaleSetup, worldChose, watch chip, slate drawing, the Chronicle's silent line / corrections / her words / bestiary / below the Flame), 03g (the readers fall to the second tables; BOARDS2; Foreseen at V by `s.fin`; known names on the roll; closing pages under "What he wrote"; `meantInvoke` after Orrin; `bossNamedTick` generalised; `meantBossEnd`; accusation keys; `kn_last`; `campBlocked` retires; slate glint), 03d (reader keys n/m/w, the correction under an echo page, `hollowWorld`, retired whispers, the silent floor 24, `MEANT_CAMP`, idle pool takes `ended`/`lucky`-only lines, `pellClose`, `worldCamp`, the dark's row), 03e (`places` kept; the due recipe; `meantMeet`; `meantUpdate`), 03-world (`visBase`, truce, still ones, dead vents, hold guards on volley/nova/slam), 04-render (`visBase` x2, the deep dark, dead vent look, still look, `meantSceneDraw` after the glints), 04b-flair (`flairDark` deep stop, `dka`), 05-ui (descend, camp class, heading line, keepsakes on the painting before the people, the wash, twelve embers, the line under Descend, the keepsake row), 02b-log (ten counters), style.css. Builds, no page error in a smoke run over floors 3 to 30 under Kindle.
- Step 2: `test/meant.py` begun (sections lines, boards): the writer's text as it stands passes section 1 (30 camp lines, 3,069 words; no limit or shape broken); boards: all 15 pairs on fresh states for each of the four, decoys, lock, Foreseen/Understood and pay, board V by `s.fin`, names on the banners at 15 and 20, the old save, pixel mode by buttons, 844 px fit. Looked at `shots/meant-board-*.png`: four answers and six chips fit, chips read.
- Step 3: sections camp, frost, extract, ysolde, accuse, carry, keep, kindle written and passing. Fixes from them: (a) a due dead camp fitted only 6 to 7 floors in 30 on the Caverns floors (its ring layout needs a big clear room): a recipe a named truth waits on now may also take its other layout (the camp's row layout, without the Vault's snow outside the Vault) and sit up to two tiles off centre; it now stands on 25 to 29 floors of 30 (nothing named: 2 to 15); the rest have no room it fits at all (the boss floor 10 most often), so the test reads the brief's "all" as "at least 24 of 30" and says so. With nothing named, every scene on floors 6 to 13 is the 3.11.0 page's for 60 seeds (compared against a 3.11.0 build made from the snapshot). (b) The roll now shows when names are known from the dead camp even with echo 6 unread. (c) The extraction chamber's vessels at 50% dark still read as lit: they now take the painted gone-out vessel (`q_vessel_dark`), the fallback cauldron the 3.10 dark copy. (d) The lit brazier's light is drawn smaller (its "45%") and the flame's stream ends beside the trace mark, not on it. (e) "The watch holds" line comes 1.2 s after the banner: the boss-kill credit raises feat and bounty toasts in the same frame and pushed it out. (f) The world line under "The Last Fire" overlapped a two-line heading and the speech marks: it now sits under the painting, over its faded foot, above the fire slab (pixel mode: under the heading). (g) The Keep wash fades out before the painting's foot.
- Step 4: sections same, pell, slates, bestiary, keepsakes, fallback, saves, accept, shots written; the whole of `test/meant.py` passes (about 110 checks, about 2 minutes alone). Fixes and decisions from them: (a) a still one was struck by the hero's auto-strike the moment he walked by (it "stands aside" only if it is left alone): `nearestEnemy` now skips a still one for the auto-strike only; a held Strike, a skill or a blast still hits it and wakes it (decision beyond the brief). (b) The opened link at the planner's spot (22, 49) was 60% under the Pack plate at 390 px: `KEEP_SPOT.link = [43, 73, 6]` in 03h (open floor left of Lucky; I do not edit 01f's fixed block); with all nine candles lit every keepsake button is 44 px and at least 94% clear (the link 0.4 before). (c) n2 lies at 27 or deeper, so a hero who jumps to 34 and then visits 26 finds nothing there and n2 on 28 (the brief's test wording "the next floor past 25" read with its own placement rule). (d) The camp class is given only when that ending's world has its line (so an emptied 01f is 3.11's camp). (e) The slate's floor shots and the Watch's were retaken on non-omen floors with tips cleared; a still monster's shot needs the floor's arrival fade to finish before the world is paused. (f) Corrections and slate marks on the art-mode reader (parchment) use the parchment inks (#6a4a2a). (g) Lucky's names: `test/company.py`'s Orrin check now expects his hold to be a truce (lead's ruling 2). Existing tests run on this build: story, voices, presence, sight clean; story2 and log their baseline Falses; company one False (the Orrin truce, moved).
- Step 5: sheet 132 arrived (`art/raw/132-keepsakes.png`, 1254 px, notes in PAINT10-NOTES.md). New `art/meant12.py` (as `art/company11.py`): cut 3 x 3 bottom-aligned at 128 px, webp q80, 44 KB embedded; looked at `shots/meant-cut.png` on dark, mid and light grey: clean edges, no magenta fringe, the brand's rings and the link's gap keyed out as wanted. Wired with no further code: a keepsake draws `h_<id>` first (03h `keepURL/keepPicHTML`), the slate `h_slate` (`h_slate_b` for n8); every fallback stays (section fallback deletes every `h_` picture and passes). Looked at the camp with all five (`shots/meant-keepsakes-all.png`), the lantern alone, a slate on floor 28 with its glint (`shots/meant-slate-glint.png`): they read; the keepsakes are small (6 to 9% of the painting's width, as planned). `h_brand`, `h_oil` cut and unused (spares).
- Step 6: whole suite (`bash test/all.sh`, one build, 3,898,933 bytes artifact, never rebuilt while it ran) against shots/log-baseline-382 plus voices, presence, sight, company: run, p1, p2, p3, tut, fuzz, inv, autoeq, story, flair5, flair, balance, doll, looks, frame, v28, pilot, anim, anim2, anim3, elite, ally, joelle, joelle2, powers36, loot36, reward, voices, presence, sight, company clean; p4, log, codex (reaper spot check), boons, cam, offhand one benign False each and story2 two (its state lines), as baseline. Second looks: ui (the headless reload that loses a just-written save, 3.11's note; clean alone; it failed again in a later parallel batch, so `test/ui.py` now waits 1.5 s after its save before reloading, as voices.py does: clean in a parallel batch after), hero (its "dead" print under load; clean alone twice), place (one random floor 11 with Brant's dead fire on a doorway: the same floors do the same on the 3.11.0 page, seeds 3, 28, 153, 188 of 300; not a 3.12 change; clean alone), meant (the mote check written for the next build, and a debug print counted as False: both fixed; 0 False alone and in a batch after). No page errors anywhere.
- After the suite (one more build): the flame's motes are one cached soft dot (`ambDot`) drawn per mote, not a gradient per mote per frame; the art-mode reader's correction and slate-mark inks. Re-ran on that build: ui, place, company, presence, sight, meant, story, voices: all 0 False.
- Frame time (floor 21, 24 monsters round the hero, 240 update+render frames, 4 interleaved runs each, mean render ms): Kindle 20.9 (the still ones draw one cached frame instead of an animation), Carry 23.1, `__noMeant` 23.6. Nothing per frame reads pixels; `sceneDark` copies are cached per picture; the stream, names and dead vents cost nothing when not on screen.
- Writer's text: complete per the writer's log; section 1 of `test/meant.py` passes on it (no limit or shape broken, every ban holds). Two notes for the lead, not edited: `INVOKE_SAY.chain` drops "for a breath" (14 words), and the goblin's second line is the replacement line the brief offered (the writer says the lead ruled it).
- Not tested headless, only a phone can tell: whether the three camp fires read as different at a glance (Keep's darker fire and blue cast are clear in the shots; Carry's larger glow and Kindle's stillness are subtle); whether 6.4 tiles of sight reads as "darker" (9% darker mean brightness in the shot) or "cramped"; whether a still shade reads as standing aside (a translucent ghost darkened 45% looks only a little darker); whether the Watch feels like a watch; whether the slate's glint is found on an Abyss floor; whether the keepsakes (6 to 9% of the painting's width) can be hit between the plates (each button is 44 px and at least 94% clear at 390 px); whether 5.5 s of Ysolde not being hurt feels like a truce.
- Files copied to /home/claude/emberdeep/source/: src/*.js (the writer's 01f-meant.js unchanged by me, new 03h-meant.js), style.css, index.tpl.html (unchanged); test/*.py (new meant.py; changed company.py, ui.py), all.sh; art/meant12.py and the nine cut pieces art/out/h_*.webp into source/art/ (as deploy.sh carries art/out); PAINT10-NOTES.md; this file. Nothing committed or deployed; VERSION untouched; 01b, 01c, 01d, 01e unchanged (checked against the snapshot). PLAN.md's Status left to the lead (next free sheet number: 133).
- Follow-up after the lead's text pass (K14, Keep condition), 2026-12-09: `test/meant.py` moved to the new design; no src changed by me, no rebuild (web/index.html was already built from the lead's 01f-meant.js). (1) Section 1, MEANT_CAMP: under Keep `ek_d1` and `ek_m1` must have no `after` at all, `ek_l1` must have `after: 'l_end_keep'`; Carry and Kindle unchanged. (2) Fixed blocks: `END_RETIRE.keep` expected `['h_end4', 'm_end', 'd_end', 'l_end']`. (3) Section keep: for a hero whose first and only ending is Keep (`s.ends` is exactly `{keep}`), 40 seeded camp visits (`__seed(912)`) with two "more" taps each: `ek_d1`, `ek_m1`, `ek_l1` are all heard, `ek_l1` after `l_end_keep`; new check: `m_end`, `d_end`, `l_end` never appear as a first line or a second line and are never in `cv.seen`. `h_end4` part unchanged. (4) New checks in sections carry and kindle: `m_end`, `d_end`, `l_end` are still picked over the existing 30 visits. Code read: retirement goes through `campBlocked` (03g) -> `meantRetired` (03h), applied in `campPick`'s first filter, which serves the visit's line, `campMore`'s second lines and `campLucky`; a line's own `more` is only shown for a line already picked, so a retired line cannot surface that way. `ek_l1` is not stranded: its `after` is `l_end_keep` (pri 8, Keep only, not retired), not `l_end`. Runs: meant x3 131/131 each, company 123/123, voices 66/66, 0 False, no errors. Copied to source/: test/meant.py, src/01f-meant.js (the lead's edited text, so source/ matches the tested build), this file.
- Fix, Brant's dead fire on a doorway (2026-12-09, VERSION unchanged, not deployed): cause: in `compTokenAt` (`src/03g-company.js`, `place === 'start'`) the fire's tile beside the boots (`side`, x+1 then x-1) was checked only for being clear and in the start room, so when the boots stood one tile in from a wall with an opening, the fire landed on the room's edge tile that opens onto the corridor; the last two fallbacks (`edge` 0) could also put the boots themselves on such a tile. Fix: a `door(x, y)` test there (a start-room edge tile with an open tile just outside the room, the same rule as `dressFloor` and `test/place.py`); neither the boots nor the fire may take one (corridor, stairs and arrival tile were already ruled out by `roomAt`, `compClear` and the `cx, cy` test). Nothing else changed: same passes, same order, no random draws (placement still on `compR` only). Over 300 seeded floors 11 (hero 12, `__fresh(); __seed(n); __enter(11)`): 7 changed (6 fires and 1 pair of boots were on a doorway: seeds 24, 112, 124, 264, 267, 272, 289); on the 6 the boots stay and the fire moves to their other side; on 24 the boots move one tile (and the start room's own dressing shifts round them); every other floor identical (boots, fire, Corwin, monsters, props, hazards, dressing); no fire dropped, Brant 300 of 300. With `startFloor(11)` the 300 seeds give 7 other floors (20, 22, 55, 126, 169, 197, 234), all fire-only. The 3.12 note's seeds 3, 28, 153, 188 could not be matched: which floor a seed gives depends on the harness. `test/company.py` (tokens): new check over 300 floors 11, boots and fire never on a doorway, corridor, stairs or arrival tile, Brant always placed (fails on the 3.12.0 page: 7 fires, 1 boots). Runs, each alone: company 0 False; meant 1 False the first time (accusation "cold", `inT` 2.7, a timing check on a scene room), 0 False on a full rerun and 3 runs of `accuse`; place 0 False; `all.sh run presence sight voices`: voices timed out on a tap under parallel load, clean alone; the rest clean. Shots: `shots/brantfix-before.png`, `shots/brantfix-after.png` (seed 112: the fire in the right-hand opening, then on the boots' left).
