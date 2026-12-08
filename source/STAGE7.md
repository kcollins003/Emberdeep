# Emberdeep Stage 7 "Reward": build brief

Progress (planner, Fable, 2026-12-08): all sections written (1 to 10). The plan is complete; the build log at the bottom is for the coder. Sections 4 to 10 follow below as they are finished. If this line does not say "all sections written", the planner was cut off: start a fresh planner on the same brief and continue from the last finished section.

Ships as 3.8.0, after 3.7.0 "Place". Nine painted images that must be made, numbered 116 to 124, and three optional ones, 125 to 127.
This file is the brief for two workers: a painter (ChatGPT sheets) and a coder (cutting, game code, tests). The lead checks and ships.
Written from a read-only survey of the 3.7.0 code in `/home/claude/game/src`. Line numbers move: search by function name.

Contents: 1 What was approved. 2 How the game does it today. 3 Decisions. 4 The sheets with prompts. 5 Priorities and cutting. 6 Code changes. 7 Size and memory. 8 Tests and acceptance. 9 Order of work. 10 Open risks. Build log at the bottom (empty, for the coder).

---

## 1. What the two planning documents say about Stage 7

Both documents were read in full through the Claude Docs connector on 2026-12-08. Quotes are verbatim.

### Approved plan ("Emberdeep art overhaul: implementation plan")

Stage table row, verbatim: **7 | 3.5 Reward | Boon and relic icons, portraits, death and victory scenes, trophy hall | 8 | Ends when: "Done"**. (Release numbers have slipped: this ships as 3.8.0.)

Scope table rows, verbatim: "Boon and relic icons: In, Stage 7", "Portraits: In, Stage 7", "Death and victory scenes: In, Stage 7", "Trophy hall: In, Stage 7".

Budget table rows (one sheet is one ChatGPT image), verbatim: "Boon and relic icons (36) 3", "Character portraits 1", "Death and victory scenes 2", "Trophy hall 2". That is the 8.

Rules from the plan that bind this stage:
- "Add about 30% for retries": "The 30% is my allowance, not a measured rate".
- "Fallbacks stay in. Any creature without finished frames keeps its current four poses, so partial progress never ships looking broken." The same holds for every picture here: no picture, the game looks as it does in 3.7.0.
- "Textured menus hurt readability: Built behind the existing toggle until you approve it on your phone." The toggle is "Classic pixel sprites".
- Size: "art moves into separate files loaded per zone ... On the web app the files are cached for offline play. Memory is released when you leave a zone."
- "I cannot test on a real iPhone: Each stage ends with a check only you can do."

### Art direction review ("Emberdeep 2.8: art direction review")

Criticisms, verbatim from the "What is not working" table:
- **Boons and Codex**: "Text cards only" / "12 boons and 24 relic powers with no pictures".
- **Death and victory**: "Plain text screens" / "The two most emotional moments have no art".
- **Camp** (done in Stage 6, but its "why" reaches into this stage): "Home becomes a place; relics and trophies can appear in it as you earn them".

What it asks for, verbatim from "Additions, including large ones":
- "Boon and relic icons": "12 boon icons and 24 relic-power emblems on cards, Codex and HUD". Why: "Choices become recognisable at a glance, not paragraphs".
- "Portraits": "Ysolde, the trader, the smith, companions and summons as bust portraits beside their lines". Why: "Gives the story faces".
- "Death and victory scenes": "A painted fallen-hero screen showing your actual gear; a painted finale". Why: "The two moments you remember get the art they deserve".
- "Trophy hall (unconventional)": "The title screen becomes your hero standing in a hall that fills with the heads, banners and relics you have actually won". Why: "The art itself becomes the long-term reward and a reason to open the app".

Style rules (the target is "a painted storybook lit by one torch": dark, warm, hand-made, with colour saved for magic and loot). The ones that apply here:
1. "Nothing on screen is a flat rectangle or a square pixel."
2. "Two typefaces only." (No lettering inside any picture. The game writes every word.)
3. "Colour means something. Stone and cloth stay muted. Saturated colour is reserved for four things: fire (orange), arcane (blue-violet), poison and rot (green), loot rarity."
4. "Light does the storytelling. ... Unlit areas fall to near black."
7. "Every named thing has a picture. Skills, boons, relic powers, zones, bosses and companions each get an icon or portrait."
- "The 'Classic pixel sprites' toggle stays as an option but stops being a design target."

Consequence for the painter: emblems are dark metal, stone, bone and leather, with one glowing element each in a meaning colour (orange fire, blue-violet arcane, green poison, pale blue frost, pale gold for holy or lightning). Faces are lit from one warm side. Scenes fall to near black at the edges and wherever the game lays text.

### What has changed since the plan was approved

The plan counted "36" icons (12 boons, 24 relic powers). The loot rework (3.6.0) raised the legendary powers to **57**. The 12 boons are unchanged. Six sets and the three Codex slots are also named things with no picture. That is 75 or more emblems, not 36, so the icons need four sheets, not three. Section 3 says how the count is held near the budget.

---

## 2. How the game does it today (3.7.0)

### Painted art lookup (unchanged since Stage 6)
- `build.py` embeds every `art/out/*.webp` as base64 in `ART_SRC`. `artLoad(src)` in `04b-flair.js` fills `ART[key]`; an embedded image must be square or a strip of squares. `pic(key)` gives a canvas, `artURL(key)` a data URL; both give `null` when the key is missing, loading, or `S.pixel` is on.
- Scenes are separate files: `art/scene/manifest.json` is embedded as `SCENE_SRC = {name: {src, w, h}}`; `build.py` copies **every file the manifest lists** to `dist/scene` and `web/scene`, so a new entry needs no build change. `sceneLoad(name, cb)` loads once with `new Image()`, calls `cb(sc)` or `cb(null)`, refuses when `S.pixel`. `sceneDrop(name)` lets go. `SCENES[name] = {ok, url, w, h}`. Nothing reads pixels.
- Existing icon families (all embedded): `s_<skill>` 32 skill icons (96 px, rounded dark squares, about 3.9 KB each), `i_<item>` item icons with `_l` and `_h` looks, `m_<mod>` nine round elite badges (64 px), `p_*` props, `ui_*` interface pieces, `bg_title`.
- Known flaw in the cutter: `key()` in `art/slice.py` judges every pixel by how magenta it is, so **violet paint inside an icon goes partly see-through** (`s_pact` is 19% half-transparent, `m_tele` 34%). PAINT6-NOTES warns of the same for the violet crystal. Stage 7 has many violet things (pacts, arcane relics). Section 5 fixes this in the new cutter.

### Ember boons: `src/03c-boons.js`
- `BOONS`: **12 entries**. Nine embers: `fury vigor haste focus edge ward thirst fortune well`. Three pacts (`pact: 1`): `glass reckless hunger`.
- A draft (`boonDraft()`) offers up to three choices of three kinds: `{t: 'stat', id}` (one of the 12), `{t: 'skill', id}` (two more ranks of a skill on the bar: its picture already exists as `s_<id>`), `{t: 'power', id}` ("Echo of" a legendary power: one of the 57).
- `boonInfo(o)` gives `{kind, name, desc, col}`. Colours: ember `#e2622b`, pact `#b46cff`, relic echo `#ff8b2b`, skill by school.
- Shown in two places only, both text: `boonModalHTML()` (the "Choose an ember" modal: one `.boon` button per choice, `<small>` kind, `<b>` name, `<span>` text) and `boonListHTML()` (the "Embers this descent" slab on the Hero tab, `.boonrow` lines). Nothing on the fight HUD.
- `boonGate(next)` opens the modal before each floor. Boons open at **floor 19** (`UNLOCKS` row `boons`) and are skipped under test automation unless `window.__boons` is set.

### Legendary powers and the Codex: `LEGENDS` in `01-data.js`, `codexHTML()` in `05-ui.js`
- "Relic" in this game means a **legendary power kept in the Codex of Embers**. There is no separate relic item. `P.codex = {power: 1}` holds what has been learned by salvaging; `P.relics = [w, a, j]` holds the three bound powers; `relicClass(power)` gives the slot (`W`, `A`, `J`); `CODEX_SLOTS` names the slots and their floors (10, 15, 25); `cxOpen(i)`, `codexCount()`.
- `LEGENDS`: **57 entries**, each `{name, base, power, desc}` plus `sch`, `sch2`, `sk`, `ask`, `old`. Four are retired (`old: 1`: `crown thirst leechking avarice`); they still work and still show in the Codex if owned.
- By Codex slot (counted with a script, not by eye): **Weapon 22** (`ember widow storm grave skull reach briar echo reaper cyclone frenzy assassin split arcloop legion sacrifice emberpact echoroll shatterfang splitfire gravecleaver stormlash`), **Armor 18** (`frostheart wind crown thirst gravity juggernaut recall caltrops icebound starfall soulbond overseer rimequake bonefall cinderwhirl starwolf emberstep thornhide`), **Jewel 17** (`second leechking avarice banner bloodprice orbit deathmark spellblade manashield alpha souls warhorn conductor lastbreath collar cinderflask glassember`).
- Where a power is named today, all text: the Codex modal (`.cxs` slot buttons, `.cxp` rows: name, tag, description, Bind button; unknown ones listed as "Still out there: a dagger that bends ..."), the item card (`renderSheet()`: `<p class="pow">` holds the power's sentence), the boon modal and list ("Echo of ..."), and the camp button from `codexSlab()`.
- Sets: `SETS`, **6 entries** (`pyre grave fool blood night archon`), shown in the item card's `.setbox`. Open at `SET_FLOOR` (row `sets`).

### Story characters: `01b-lore.js`, `03b-story.js`
Nobody has a face today. Who speaks or is named, and where:
- **Ysolde Varn** (final boss "Ysolde, the Last Lantern"): three shouted lines in the fight (`FINALE.lines`, shown with `toast()` from `finaleUpdate`), the truth on page 0 of the finale modal (`finModalHTML`, heading "Ysolde Varn"), and the echoes of floors 16, 18, 19, 21 to 24.
- **Orrin, the First Warden** (the Bone King): echo 5, chapter I's answer.
- **The Keepers**: echoes 1 to 4.
- **Pell, clerk of the Lantern Company**: echoes 6 to 10 and 13.
- **Tam, Wren, Odo** (`COMPANY`): they walk with the hero on floor 7 and each has a line when laid to rest (`showLore('The Lantern Company', COMPANY[who][0], COMPANY[who][1])`).
- **The Vaultwrights**: echoes 11, 12, 14. **The Archivist** (the Frost Lich): echo 15. **The Smith-Kings**: echoes 17, 20.
- **Bosses**: The Bone King, Broodmother, The Frost Lich, The Pit Lord (`BOSSES`), Ysolde (`FINAL_BOSS`). Each has a full painted body (`boneking broodmother lich pitlord ysolde`, 800 x 200 strips) and a title line in `BOSS_TITLE`. When a zone boss falls, `storyBoss()` shows the chapter's answer with `showLore('Chapter N · answered', C.q, C.a)`.
- **The smith, the trader, the gambler**: no lines and no names. They exist only as tab headings (`TABS.forge` "The Forge", `TABS.trade` "Trader" or "Merchant", "Gambler").
- **Companions and summons**: the hound (`i_pal` icon), skeleton, spirit wolves, bone golem (skill icons `s_raise s_wolf s_golem`), the spark wisp. None of them speak.
- All story text goes through three doors: `showLore(kick, title, text, ms, next)` (the lore card over the dungeon), `chronHTML()` (the Chronicle tab: `.entry` blocks, echoes signed `<p class="sig">written by ...`), and `finModalHTML(M)` / `chargeModalHTML(M)`.

### Death: `die()` in `03-world.js`, `showDeath(lost, hc)` in `05-ui.js`
- `die()` sets `G.mode = 'dead'`, takes a tenth of the gold (or ends a hardcore hero), calls `showDeath`.
- `#death` in `index.tpl.html` is `<section id="death"><div class="tbox"><h2>You have fallen</h2><p id="deathTxt"></p><button class="big" id="bRise">Wake at camp</button></div></section>`. CSS: a see-through red wash, `background: rgba(60, 8, 6, .55)`, over the still-drawn dungeon. The hero's six painted death frames play in the world under it (Stage 4).
- The text names the killer (`G.slain`, a phrase such as "a plague rat") and the place. Tests tap `#bRise` (`test/p3.py`, `test/story2.py`): **keep the ids `death`, `deathTxt`, `bRise`**.
- The hero with their real gear can already be drawn two ways: `heroDollURL()` (the standing portrait used on the Bag and Hero tabs) and `heroFrame(A, i)` in `04c-anim.js` (any painted frame with helm, chest, gloves and boots mixed in; frames 20 to 25 are the death).

### Victory: `finModalHTML(M)` in `03b-story.js`
- Standing in the First Flame's light after the fight opens the modal `fin`. Page 0: Ysolde's truth. Page 1: "What will you do with it?" with three `.choice` buttons (`ENDINGS`: `carry` "Fire-Bringer", `keep` "Warden of the Flame", `kindle` "Kindler", the last needs all 15 sparks). Page 2: "The descent is complete": the ending's title and text, six record lines, the boon, and "Return to the Last Fire".
- `finChoose(id)` stores `P.story.end`, counts `P.story.won`. The ending can be chosen again on a later visit. All of it is text on the standard modal card.

### Feats and records
- `FEATS`: **28 entries** (23 in `01-data.js`, 5 pushed in `01b-lore.js`): `first k1000 k5000 boss f10 f21 f30 l20 l40 pg10 leg set plus gem hoard vault curse mini rift rift10 dread daily3 hc10 echo1 omens echoes won kindle`. Each is `[id, name, how, test()]`. `checkFeats()` in `02-core.js` runs the tests, stores `P.feats[id] = 1` and toasts "Feat earned: ...". It runs on entering camp, so **an old save earns everything it already deserves the first time it opens**.
- Shown as a plain list in the modal `feats` (`renderModal`, `.feat` rows, "Earned" or "Locked"), opened from the System tab's Records slab ("View feats").
- Records kept in the save: `P.kills`, `P.bossKills`, `P.maxFloor`, `P.deaths`, `P.riftMax`, `P.dreadMax`, `P.cnt.hoard`, `P.cnt.vault`, `P.cnt.curse`, `P.cnt.mini`, `P.daily.streak`, `P.level`, `P.pg.lvl`. Story: `P.story.b[5|10|15|20]` (zone boss answered; `storyDefaults()` fills these for an old save that is already past a boss), `P.story.fin` (Ysolde beaten), `P.story.end`, `P.story.won`, `P.story.e` (echoes), `P.story.o` (omens), `P.story.s` (sparks, 15 in all).
- Fallen hardcore heroes: `localStorage['emberdeep.graves']`, the last five, listed as one line on the title screen.
- The Chronicle (`chronHTML`) is the story record, not a record of deeds.

### Camp and title
- Camp painting: `TABS.camp()` draws `.campscene` with tap stations from `CAMP_SPOTS` (`forge trade bag stash chron`; each `[tab, label, x%, y%, w%, h%, unlock key]`). A station shows only when its tab exists and its unlock is open. The fire has no button.
- Title: `#title.painted` uses `bg_title`. The review counts the title painting among the things that work.

### Unlock schedule: `UNLOCKS` in `02-core.js`
Rows that matter here: `codex` floor 10, `sock` 11, `sets` `SET_FLOOR`, `cx2` 15, `rifts` 18, `boons` 19, `daily` 20, `cx3` 25, `forge` and `trade` 8. `opened(key)` answers for the current hero. Old saves were opened silently up to their floor.

### Saves
`applySave()` in `02-core.js`: `P.v = 5`. Stage 6 added `P.zc` with no migration (missing means 0).

---

## 3. Decisions

1. **Every boon and every legendary power gets its own emblem: 12 + 57.** The six sets and the three Codex slots get one each, and two spare cells go to a spark and a plain ember. 80 emblems on four sheets of 20. The four retired powers are painted too, because the cells are there and owners still see them in the Codex.
2. **Emblems are not embedded. They live in one picture file, an "atlas", under `scene/`, loaded when needed.** 80 emblems at 96 px would add about 0.4 MB to the page for things most players first meet on floor 10 or 19. Stage 6 said to revisit embedding if the page would pass 3.5 MB; this would. An atlas is one webp holding a grid of cells; the game shows a cell with a CSS background position, so it never reads pixels and the existing `sceneLoad` carries it. Faces and trophies are atlases too.
3. **Boon shape and relic shape differ, so the kind is clear before the picture is read.** Skills are rounded dark squares (Stage 5). Boons are round ember medallions (orange rim for embers, violet rim for pacts). Relic powers are eight-sided iron plaques. Sets are heater-shield crests.
4. **No boon icons on the fight HUD.** The review says "on cards, Codex and HUD", but its own rule 5 says the hero is the largest readable thing on screen, and a phone has no room for a row of up to 12 small pictures. Emblems go on the boon modal, the Hero tab's list, the Codex, and the item card. This departs from one word of the review; Kevin can ask for a HUD row later at no image cost.
5. **Sixteen faces on one sheet**: Ysolde, Orrin, a Keeper, Pell, Tam, Wren, Odo, a Vaultwright, the Frost Lich, a Smith-King, the Broodmother, the Pit Lord, the Bone King, the smith, the trader, the gambler. They show beside the words those people wrote or said: the lore card in the dungeon, the Chronicle's echoes and chapter answers, the finale, Ysolde's shouts, and the headings of the Forge and Trade tabs. Summons and the hound get no bust: they never speak, and each already has a picture (`s_raise`, `s_wolf`, `s_golem`, `i_pal`).
6. **No new lines are written for the smith, trader or gambler.** Their face sits beside the tab's existing heading and hint. "Reactive camp lines" is a separate, unbuilt gameplay item in PLAN.md.
7. **The death scene is a painted place with the hero's own last painted frame laid into it.** The painting has no figure: a dark landing on the stair, a dropped torch lighting an empty patch of floor, and the Last Fire small and far above. The game draws the hero's lying frame (`heroFrame`, with the real helm, chest, gloves and boots) onto that lit patch. This gives "your actual gear" without asking ChatGPT to paint the hero, which it cannot match to four classes and three armour tiers.
8. **One victory painting that every ending uses, and three optional ones, one per ending.** The must-have (122) shows the First Flame and a small figure before it, and serves the choice page and all three endings. If the image allowance holds, 125 to 127 give each ending its own picture.
9. **Death, victory and hall paintings are lazy files under `scene/`** like the camp. Death is portrait (it fills the screen). Victory is landscape 3:2 like the zone cards (it heads a modal card). The hall is portrait.
10. **The trophy hall replaces the feats list, and is reached from the camp painting.** It is the modal `feats` given a painting: a reliquary wall with twenty places, and a trophy standing in each place the hero has earned. Reasons:
    - The feats list already is the record of deeds, already opens from System, and already fills itself for old saves through `checkFeats()`. The hall is that list made into a place, so nothing new has to be stored or earned.
    - It is not the title screen (the review's idea), because the title painting is one of the things the review says works, the title is on screen for one tap, and a new player's hall would be an empty wall as the game's first picture.
    - It is not painted into the camp picture, because the camp picture is cropped to a 720 x 680 band with five stations and a heading already on it; twenty trophies will not fit or be tappable. The camp gets one new station, "Trophies", that opens the hall, with the count on its plate. That is the review's "relics and trophies can appear in it as you earn them", in a form a thumb can use.
    - It is not a Chronicle section, because the Chronicle is the optional story and says so in its first line; deeds are a different thing.
    - It is a modal, not an eleventh tab: the tab bar already holds ten.
11. **Twenty trophies, each earned from data the save already has. No new grind, no new counters.** Every one of the 28 feats belongs to exactly one trophy; several trophies have levels (for example the heap of skulls: 1, 1,000, 5,000 kills). The full table is in section 6.6. Five are the bosses' relics (crown, fang, phylactery, horn, lantern): no severed heads, which ChatGPT may refuse and which would not read at 60 px anyway.
12. **Old saves fill the hall the first time they open it.** `checkFeats()` runs on `enterCamp()`; `storyDefaults()` already grants boss answers to a hero past a boss floor. No migration, `P.v` stays 5. One new optional field, `P.th` (how many trophies the player has seen, for a "new" dot); missing means 0.
13. **Nothing shows before its system is open.** A trophy whose system is still locked for this hero (`opened()` false) is an empty niche with no name. Relic emblems appear only where the Codex or the item already shows the power's name. Boss faces in the Chronicle appear only with the answer they belong to.
14. **Everything sits behind "Classic pixel sprites" and every picture is optional.** With the toggle on, or a file missing, or offline before a file was ever fetched: text-only boon cards, text Codex, no faces, the red death wash, the text finale, and the plain feats list, exactly as 3.7.0.
15. **Sheet count: nine must-have images, three optional** (plan: 8). With the 30% margin, plan for up to 12 generations for the nine. The extra sheet is the price of 57 powers against the 24 the plan counted.

---

## 4. The sheets

Numbers follow the painting order, so a run cut short by the image limit leaves no gaps. Nine must-have images (116 to 124), three optional (125 to 127).

| No. | File | What | Kind | Cells |
| --- | --- | --- | --- | --- |
| 116 | `116-boons.png` | 12 boons, spark, ember, 6 set crests | emblem sheet, 4 rows x 5 columns | 20 |
| 117 | `117-death.png` | where the hero fell | full-bleed scene, portrait | - |
| 118 | `118-relics-w.png` | Weapon powers 1 to 20 | emblem sheet, 4 x 5 | 20 |
| 119 | `119-relics-a.png` | Weapon powers 21 and 22, the 18 Armor powers | emblem sheet, 4 x 5 | 20 |
| 120 | `120-relics-j.png` | the 17 Jewel powers, 3 Codex slot emblems | emblem sheet, 4 x 5 | 20 |
| 121 | `121-faces.png` | 16 bust portraits | portrait sheet, 4 x 4 | 16 |
| 122 | `122-victory.png` | the First Flame (every ending) | full-bleed scene, landscape | - |
| 123 | `123-hall.png` | the trophy hall's reliquary wall | full-bleed scene, portrait | - |
| 124 | `124-trophies.png` | 20 trophies | object sheet, 4 x 5 | 20 |
| 125 | `125-end-kindle.png` | optional: ending "Kindler" | scene, landscape | - |
| 126 | `126-end-carry.png` | optional: ending "Fire-Bringer" | scene, landscape | - |
| 127 | `127-end-keep.png` | optional: ending "Warden of the Flame" | scene, landscape | - |

### General rules for the painter

From PLAN.md "Art pipeline", "Rules that must hold" and PAINT6-NOTES, which all still hold:
- One ChatGPT chat, the existing one: https://chatgpt.com/c/6b118d38-d4b4-83e8-a3b4-463efd1267d2. A tab you open yourself, one prompt at a time, never two at once. Close the tab when done. Another Claude session (Bellfall) shares the account and the daily image allowance.
- Clear any leftover draft in the composer first (select all, delete). The send button is `button[aria-label=Send]`; a synthetic paste event fills the composer.
- Save each image as `emberdeep-NN-name.png`, move it to `/Users/kevin/Emberdeep Art/NN-name.png` (names in the table above), stage it into `/home/claude/game/art/raw/`.
- **At most 2 attempts per sheet.** If the second is still wrong, keep the better one, note what is wrong, and move on: every picture has a fallback.
- If ChatGPT returns two images and asks which is better, the save helper takes the newest: look at both and keep the one whose grid is cleaner.
- If a prompt is refused on content grounds, reword the subject once (the Sapper lesson) and say so in the notes. If the **daily limit** is hit, stop, note the reset time ChatGPT states, and report it to the lead at once. Do not work around it.
- Look at every image yourself (Read the PNG) before moving on: count the cells, check the order against the list, check nothing is cut by a cell edge, check there is no lettering.
- Never put anything about Heart & Ledger or any client into ChatGPT. These prompts contain only game art.
- No sound on the Mac.
- Write your notes for the cutter in `/home/claude/game/PAINT7-NOTES.md` after **each** image (file name, size in pixels, tries, anything off, positions the coder will need), so a cut-off loses little.

### Reference images to attach

The upload tool refuses paths under `/home/claude` and accepts `/mnt/user-data/outputs/` (PAINT6-NOTES). `art/out` holds webp only, so build each reference as a PNG first, with a few lines of Python (PIL), and save it to `/mnt/user-data/outputs/`. Keep each under 3.8 MB. All source files below were checked to exist on 2026-12-08.

| Reference | Built from | Used for |
| --- | --- | --- |
| `ref-icons.png` | one row on a flat dark grey `#282828` ground, each at 192 px: `/home/claude/game/art/out/s_fireball.webp`, `s_pact.webp`, `s_chain.webp`, `s_wolf.webp`, `m_swift.webp`, `m_tele.webp`, `i_amulet.webp`, `i_ring.webp` | 116, 118, 119, 120 |
| `ref-title.png` | `/home/claude/game/art/out/bg_title.webp` as it is (720 x 1080) | 117, 122, 125 to 127 |
| `ref-camp.png` | `/home/claude/game/art/scene/camp.dcf7f5d6.webp` as it is (720 x 680) | 117, 123 |
| `ref-faces.png` | one row on dark grey, each 256 px: the first frame (left square) of `/home/claude/game/art/out/ysolde.webp`, `lich.webp`, `broodmother.webp`, `pitlord.webp`, `boneking.webp` (each strip is 800 x 200, four frames), then the first frame of `hero_warrior.webp` (480 x 120, four frames) | 121, 122 |
| `ref-props.png` | one row on magenta, each 224 px: `/home/claude/game/art/out/p_chest.webp`, `p_brazier_lit.webp`, `p_grave.webp`, `p_shrine.webp`, `p_statue.webp`, `d_altar.webp`, `d_candles.webp` | 124 |

After 116 is accepted, attach **116 itself** as a second reference to 118, 119 and 120 ("same style as this sheet"), so the four emblem sheets match each other. After 118, attach 118 to 119 and 120 instead.

### Shared rules for the four emblem sheets (116, 118, 119, 120)

- Ask for: landscape, 1536 x 1024 (3:2). Grid: 4 rows and 5 columns, 20 cells of about 307 x 256.
- Background: flat pure magenta `#FF00FF`.
- Every emblem is one solid shape with a **dark iron outer edge**, so the cutter can find the outline even when the inside is violet. No glow spilling past the edge.
- No lettering of any kind.

Shared opening for 118, 119 and 120 (paste first, then the numbered list):
```
Make an icon sheet for my dark fantasy dungeon game Emberdeep, in exactly the same hand-painted style as the attached icons: gritty oil-paint texture, dark backgrounds, dramatic single-source light, muted metal, bone and leather, with one glowing element per icon.

Landscape image, 1536 x 1024. Flat pure magenta (#FF00FF) background with nothing on it: no shadows, no glow, no texture. An even grid of 4 rows and 5 columns: 20 separate emblems, one per cell, all the same size, each centred in its cell with a clear band of magenta all round it. Nothing may cross from one cell into the next.

Every emblem is an EIGHT-SIDED PLAQUE (an octagon with flat top and bottom): a thick dark iron rim with small rivets, and inside it a near-black painted ground with one bold, simple picture that fills most of the plaque and reads clearly at thumbnail size. The outermost edge of every plaque is dark iron. No glow, sparks or smoke may pass outside the rim. Do not use magenta or pink anywhere on the emblems.

Colour rule: metal, bone, wood and leather stay muted. Each emblem has ONE glowing element in ONE of these colours only: fire orange, pale frost blue, poison green, deep blue-violet arcane, pale gold lightning, pale teal ghost-light, or blood red.

No text, no letters, no numbers, no runes that look like writing, no labels, no border around the sheet, no watermark.

The 20 emblems, in reading order (left to right, top row first):
```

### 116-boons.png: ember boons, pacts, set crests

- Attach: `ref-icons.png`.
- Cells in order, with art keys: `b_fury b_vigor b_haste b_focus b_edge` / `b_ward b_thirst b_fortune b_well b_spark` / `b_glass b_reckless b_hunger b_ember st_pyre` / `st_grave st_fool st_blood st_night st_archon`.

Prompt:
```
Make an icon sheet for my dark fantasy dungeon game Emberdeep, in exactly the same hand-painted style as the attached icons: gritty oil-paint texture, dark backgrounds, dramatic single-source light, muted metal, bone and leather, with one glowing element per icon.

Landscape image, 1536 x 1024. Flat pure magenta (#FF00FF) background with nothing on it: no shadows, no glow, no texture. An even grid of 4 rows and 5 columns: 20 separate emblems, one per cell, all the same size, each centred in its cell with a clear band of magenta all round it. Nothing may cross from one cell into the next.

There are three shapes of emblem. Each is a solid object with a thick dark iron outer edge and a near-black painted ground inside, holding one bold, simple picture that fills most of it and reads clearly at thumbnail size. No glow, sparks or smoke may pass outside the iron edge. Do not use magenta or pink anywhere on the emblems.
- ROUND MEDALLION, ember kind: a round disc with a dark iron rim, and just inside the rim a thin ring of glowing orange embers.
- ROUND MEDALLION, pact kind: the same disc, but the thin inner ring glows deep blue-violet (indigo), and the iron rim is cracked.
- SHIELD CREST: a heater shield shape (flat top, pointed bottom) with a dark iron rim.

No text, no letters, no numbers, no labels, no border around the sheet, no watermark.

Row 1, five ember medallions:
1. A clenched fist wrapped in orange flame.
2. A strong red heart glowing like a hot coal.
3. A running boot trailing streaks of orange flame.
4. A single open eye with a small flame for its pupil.
5. The edge of a sword blade seen close, with one bright white glint on its edge.

Row 2, five ember medallions:
6. A round shield with a small flame burning at its centre.
7. A dark goblet catching one falling drop of red blood.
8. A gold coin and a cut green gem lying together, glinting.
9. A round glass flask filled to the brim with glowing orange liquid.
10. One tiny bright golden spark resting in an open cupped hand.

Row 3, three pact medallions, one ember medallion, one shield crest:
11. Pact medallion: a heart made of cracked glass, splinters breaking away from it.
12. Pact medallion: a broken shield split in two by a burning sword.
13. Pact medallion: a wide fanged mouth biting down on a gold coin.
14. Ember medallion: one plain glowing ember, a single hot coal, nothing else.
15. Shield crest: an iron gauntlet holding a ball of orange fire.

Row 4, five shield crests:
16. A skull above a curved war horn, in pale bone on dark iron.
17. A light dancing slipper struck through by a pale gold lightning bolt.
18. A blood-red crescent moon crossed by three claw marks.
19. A wolf's head in profile above a dagger, under a thin dark moon, with a pale teal glow in its eye.
20. A slim circlet crown above an open book, with three small motes of light over the pages: one orange, one pale blue, one pale gold.
```

### 117-death.png: where the hero fell

- Kind: full-bleed painting, no grid, no magenta. **No figure in it**: the game lays the hero's own last frame onto the lit patch.
- Ask for: portrait, 1024 x 1536 (2:3).
- Attach: `ref-title.png` and `ref-camp.png`.
- Layout the game needs: top fifth dark (the words "You have fallen" sit there). A small warm fire far away in the upper middle. An **empty, lit patch of floor in the middle of the picture** (centre about 50% across, 52% down, at least a third of the width) with a dropped torch at its edge. Lower third near black and plain (the text and the button sit there).
- Painter's note for the coder: write down where the lit patch really is (x%, y%, width%) and where the torch lies.

Prompt:
```
Paint one full-bleed portrait illustration (2:3, 1024 x 1536) for my dark fantasy dungeon game Emberdeep, in exactly the same hand-painted style as the attached title painting and camp painting: gritty oil-paint texture, muted earthy stone colours, deep near-black shadows, light used very sparingly, a painted storybook lit by one torch.

Subject: a lonely landing on a great stone stair deep underground, seen from slightly above, where an adventurer has just fallen. But nobody is in the picture: no people, no body, no bones, no monsters, no blood. Only the place.

Composition, top to bottom:
- Top fifth: darkness and the faint shapes of broken arches. Nothing important here.
- Upper middle: the wide worn stair climbs away from the viewer into the dark. Far up at its top, very small and far away, the warm orange glow of a campfire: the only comfort in the picture.
- Centre of the picture: a broad flat landing of cracked flagstones. In the middle of the landing is an EMPTY patch of bare floor, lit in a soft warm pool of light by a dropped torch that lies burning low at the right-hand edge of the patch. The lit patch must stay completely empty: bare stone only, nothing lying on it. It is about a third of the picture's width.
- Around the lit patch, in shadow: a few small signs of a lost fight, kept dim and at the edges: scattered pebbles, a snapped arrow, a dented bucket helm lying on its side at the far left.
- Lower third: the stair continues downward toward the viewer and falls away into near-black. This part must be very dark, calm and uncluttered.

Colour: stone muted grey-brown. The only saturated colour is the orange of the dropped torch and of the tiny distant campfire. All four edges fall to near black. The mood is quiet and sad, not gory.

No text, no letters, no numbers, no logo, no border, no frame, no watermark, no user interface.
```

### 118-relics-w.png: Weapon powers 1 to 20

- Attach: `ref-icons.png` and the accepted `116-boons.png`.
- Cells in order, with art keys: `r_ember r_widow r_storm r_grave r_skull` / `r_reach r_briar r_echo r_reaper r_cyclone` / `r_frenzy r_assassin r_split r_arcloop r_legion` / `r_sacrifice r_emberpact r_echoroll r_shatterfang r_splitfire`.

Prompt: the shared opening, then:
```
Row 1:
1. A sword blade standing upright inside a ring of orange fire.
2. A dagger dripping green venom, with a small black spider sitting on the blade.
3. The head of a wizard's staff throwing three forked bolts of pale gold lightning.
4. An axe sunk into a cracked skull, orange light bursting out of the cracks.
5. A flanged mace striking downward, with a white burst and shock rings where it lands.

Row 2:
6. One very long spear crossing the whole plaque from corner to corner, leaving a pale streak.
7. A round shield ringed all the way round with sharp dark green thorns.
8. An open book with two identical blue-violet flames above it, the second one a fainter copy of the first.
9. A broad axe blade with a blood-red crescent sweep behind it that curls round into a full circle.
10. A sword at the centre of a spiral whirlwind of pale grey wind.

Row 3:
11. A polished mirror-bright dagger with three fading copies of itself fanned out behind it.
12. A spear point seen close, with one single drop of red blood at its tip.
13. One large orange fireball with three small fireballs set around it in a triangle.
14. Pale gold lightning tied into a closed loop, like a glowing knot.
15. A bronze hand bell, and below it a skeleton's hand reaching up out of the ground, in pale teal light.

Row 4:
16. A curved ritual knife held point-down above a small skull, with a burst of deep blue-violet light.
17. A glass orb with a burning orange heart inside it.
18. A closed leather book with a blue-violet streak of light circling round it.
19. A fang-shaped dagger of ice breaking into pale blue shards.
20. The tip of a staff with one orange fireball splitting into three streaks that fan outward.
```

### 119-relics-a.png: Weapon powers 21 and 22, the 18 Armor powers

- Attach: `ref-icons.png` and the accepted `118-relics-w.png` (or 116 if 118 is not usable).
- Cells in order, with art keys: `r_gravecleaver r_stormlash r_frostheart r_wind r_crown` / `r_thirst r_gravity r_juggernaut r_recall r_caltrops` / `r_icebound r_starfall r_soulbond r_overseer r_rimequake` / `r_bonefall r_cinderwhirl r_starwolf r_emberstep r_thornhide`.

Prompt: the shared opening, then:
```
Row 1:
1. A heavy axe, and behind it a skeleton's skull and shoulders rising out of the ground in pale teal light.
2. A spear wrapped from end to end in a coil of pale gold lightning.
3. A steel breastplate with a heart-shaped crystal of pale blue ice set in its centre.
4. A leather boot with a small pale feathered wing at its heel and streaks of wind behind it.
5. A dark, empty iron crown with a faint blue-violet glow inside its ring.

Row 2:
6. A clawed iron gauntlet clenched into a fist, with drops of red blood falling from it.
7. An armoured boot stamping down, with small stones flying inward toward it from every side.
8. A thick breastplate with a pair of great curled ram's horns mounted on its chest.
9. A boot, and beside it a blue-violet shadow copy of the same boot facing the opposite way.
10. A gloved hand scattering small iron spikes whose tips glow poison green.

Row 3:
11. A deep hood made of cracked pale blue ice-glass, with one orange spark inside it.
12. A long sorcerer's robe on a stand, with a burning orange meteor falling toward it from the top corner.
13. A heart carved of grey stone, held inside a cage of rib bones, with a pale teal glow.
14. A blank iron mask with two glowing blue-violet eye slits and thin threads hanging down from it like puppet strings.
15. An armoured boot landing in the middle of a ring of sharp pale blue ice spikes.

Row 4:
16. An iron helm with a small skull on either side of it, in pale teal light.
17. A breastplate with a spiral of orange fire winding all the way round it.
18. An armoured glove with a wolf's head of pale teal ghost-light above it and one small orange falling star.
19. A boot leaving two burning orange footprints behind it.
20. A breastplate covered all over in long sharp iron spikes.
```

### 120-relics-j.png: the 17 Jewel powers and 3 Codex slot emblems

- Attach: `ref-icons.png` and the accepted `118-relics-w.png` (or 116).
- Cells in order, with art keys: `r_second r_leechking r_avarice r_banner r_bloodprice` / `r_orbit r_deathmark r_spellblade r_manashield r_alpha` / `r_souls r_warhorn r_conductor r_lastbreath r_collar` / `r_cinderflask r_glassember cx_W cx_A cx_J`.

Prompt: the shared opening, then:
```
Row 1:
1. An amulet on a chain holding a small heart that is bursting back into pale gold light.
2. A ring made of a dark leech curled into a circle, biting its own tail, with a blood-red stone.
3. A gold ring with a small stack of gold coins rising through it.
4. A curved war horn with pale shock rings spreading from its mouth.
5. A heavy signet ring with one drop of red blood falling onto it.

Row 2:
6. A ring of six small knife blades flying in a circle, points outward, round an empty centre.
7. A dark pendant on a chain bearing a skull marked with a blood-red slash.
8. A ring with a tiny glowing blue-violet sword passing through it.
9. An amulet inside a clear blue-violet bubble of light shaped like a round shield.
10. A wolf's fang hanging from a leather cord, with a pale teal glow.

Row 3:
11. A plain dark ring with five small pale teal wisps of light circling it.
12. A war horn with two wolf heads of pale teal ghost-light howling out of its mouth.
13. A ring with pale gold lightning arcing between three small metal studs on its band.
14. An amulet carved of bone breathing out a small cloud of pale blue frost.
15. A spiked leather collar with a single red tooth hanging from it.

Row 4:
16. A round corked flask with orange fire swirling inside the glass.
17. A ring set with a cracked clear glass gem that has one orange ember glowing inside it.
18. Plain and unlit, no glow at all: a sword and a staff crossed, in dull iron.
19. Plain and unlit, no glow at all: a helm above a breastplate, in dull iron.
20. Plain and unlit, no glow at all: a ring beside an amulet on a chain, in dull iron.
```

### 121-faces.png: sixteen portraits

- Kind: portrait sheet. 4 x 4 = 16 round portrait medallions on flat pure magenta.
- Ask for: square, 1024 x 1024 (ChatGPT gave 1254 x 1254 for the Stage 6 squares: fine).
- Attach: `ref-faces.png` and `ref-title.png`.
- Cells in order, with art keys: `f_ysolde f_orrin f_keeper f_pell` / `f_tam f_wren f_odo f_wright` / `f_lich f_smithking f_brood f_pitlord` / `f_boneking f_smith f_trader f_gambler`.

Prompt:
```
Make a sheet of character portraits for my dark fantasy dungeon game Emberdeep, in the same hand-painted style as the attached title painting and the attached game characters: gritty oil-paint texture, muted earthy colours, deep shadows, each face lit from the left by warm firelight. A painted storybook lit by one torch.

Square image. Flat pure magenta (#FF00FF) background with nothing on it: no shadows, no glow. An even grid of 4 rows and 4 columns: 16 separate portraits, one per cell, all the same size, each centred in its cell with a clear band of magenta all round it.

Every portrait is a ROUND MEDALLION: a circle with a thick dark iron rim, and inside it a head-and-shoulders bust on a near-black ground. The head fills most of the circle and looks slightly toward the viewer's right. Nothing passes outside the rim. Do not use magenta or pink anywhere inside the medallions. Faces are weathered and serious, not pretty, not cartoonish.

The first, ninth, eleventh, twelfth and thirteenth portraits are the same characters as in the attached reference row (in that row, from left to right: the old woman with the lantern, the frost lich, the giant spider, the horned demon, the skeleton king). Match their look.

No text, no letters, no numbers, no labels, no border around the sheet, no watermark.

Row 1:
1. A very old, gaunt woman with long grey-white hair, a soot-stained officer's coat, hollow tired eyes, and the pale gold glow of a lantern held just below her face.
2. A stern old warden in a grey hood with a heavy brow and a short grey beard; one hand, wrapped in old bandages, grips the clasp of his cloak.
3. A hooded monk-like guardian in a plain grey robe, the face half lost in the hood's shadow, holding one small lit candle.
4. A thin young clerk with ink-stained fingers, a quill tucked behind one ear, a worn scarf and a leather satchel strap, looking worried.

Row 2:
5. A big broad-shouldered bearded man with kind eyes, the rim of a large shield showing over his shoulder.
6. A girl of seventeen with short dark hair, freckles and a bold half-grin, a bow slung over her shoulder.
7. A stout, bald, middle-aged cook with a tired smile, an apron and the strap of a surgeon's kit across his chest.
8. A tall grave scholar-mason in a fur-trimmed blue-grey robe, frost on the eyebrows and beard, lit by cold pale blue light.

Row 3:
9. The frost lich: a crowned skull with pale blue lights in its eye sockets and ice on its robe collar.
10. A heavy-jawed king in a crown of black iron, his beard blackened with soot, a smith's leather apron over mail, lit from below by orange forge-light.
11. The giant spider's head seen from the front: many small eyes, green-wet fangs.
12. The horned demon: a red-black face with great curved horns and ember-orange eyes.

Row 4:
13. The skeleton king: a skull wearing a tarnished gold crown, a tattered royal collar.
14. A broad, strong camp smith with a soot-streaked face, cropped grey hair, a leather apron and a hammer resting on one shoulder.
15. A lean travelling trader in a patched hooded cloak with a shrewd smile, a gold earring, pack straps and a small hanging lantern.
16. A hooded figure whose face is hidden in shadow except for a crooked grin, holding up a closed fist with a little glowing blue dust leaking between the fingers.
```

### 122-victory.png: the First Flame

- Kind: full-bleed painting, landscape. Used on the finale's choice page and on every ending that has no picture of its own.
- Ask for: landscape, 1536 x 1024 (3:2).
- Attach: `ref-title.png` and `ref-faces.png` (for the lantern).
- Layout the game needs: the Flame in the upper middle. The lower third dark and simple (the heading is laid over it). Left and right edges fade to black.

Prompt:
```
Paint one full-bleed landscape illustration (3:2, 1536 x 1024) for my dark fantasy dungeon game Emberdeep, in exactly the same hand-painted style as the attached title painting: gritty oil-paint texture, muted colours, deep near-black shadows, light used sparingly, a painted storybook.

Subject: THE FIRST FLAME, at the very bottom of the world. A vast dark cavern of indigo-black stone. In the upper middle of the picture, on a round stone dais, burns a single flame no taller than a person: golden-white at its heart, warm orange at its edges, the brightest thing in the picture, throwing long warm light across the floor. Thick ancient iron chains run from the dais out into the dark; some are broken and lie slack.

In front of the flame, seen from behind and small in the picture, stands one lone adventurer in a plain travelling cloak, a dark silhouette against the light, weapon lowered. No face is visible. On the floor a few steps to the side sits an old brass lantern, its own small light almost out.

The lower third of the picture must be dark and simple: foreground floor in shadow, because a title will be laid over it. The far left and far right edges fade to black. Deep indigo and violet darkness everywhere except the warm light of the flame.

Mood: the end of a very long descent. Stillness, awe, a choice about to be made.

No text, no letters, no numbers, no logo, no border, no frame, no watermark.
```

### 123-hall.png: the trophy hall

- Kind: full-bleed painting, portrait, no magenta. A flat, front-on wall of **empty** places; the game stands a trophy in each place the hero has earned.
- Ask for: portrait, 1024 x 1536 (2:3).
- Attach: `ref-camp.png` (same stone, same light) and `ref-title.png`.
- Layout the game needs (centres as a share of the picture; the coder corrects them by eye from the real painting):
  - Row A: 4 arched niches, centres 18% down, at 20, 40, 60, 80% across.
  - Row B: 5 niches, 33% down, at 14, 32, 50, 68, 86% across.
  - Row C: 5 niches, 48% down, same five positions.
  - A wide, low, empty stone dais in the centre, 64% down.
  - A row of 5 low stone plinths on the floor, 81% down, at 14, 32, 50, 68, 86% across.
  - Top 8% and bottom 8% dark.
- Painter's note for the coder: count the niches and plinths ChatGPT really painted and write down each one's centre (x%, y%).

Prompt:
```
Paint one full-bleed portrait illustration (2:3, 1024 x 1536) for my dark fantasy dungeon game Emberdeep, in exactly the same hand-painted style, stone and warm firelight as the attached camp painting: gritty oil-paint texture, muted grey-brown stone, deep near-black shadows, a painted storybook lit by torches.

Subject: a trophy hall, a small stone side-chamber of the ruined hall where the camp is. We look STRAIGHT at its end wall, flat and front-on, like looking at a great stone bookcase: no perspective lines running away, no side walls. Everything in it is EMPTY and waiting: the trophies will be added later. Nobody is there: no people, no animals, no objects on display at all.

Composition, top to bottom, all perfectly symmetrical and evenly spaced:
- Top: a dark vaulted arch fading to black.
- Upper row: FOUR empty arched niches cut into the wall, side by side, evenly spaced.
- Second row: FIVE empty arched niches, side by side, evenly spaced.
- Third row: FIVE more empty arched niches, directly below the second row.
- Every niche is the same size, about as wide as one sixth of the picture, with a plain stone sill and a dark empty inside.
- Below the niches, in the centre: one wide, low, round stone dais, empty, raised two steps above the floor.
- Along the floor at the front: a row of FIVE low square stone plinths, evenly spaced across the full width, each with a bare flat top.
- Bottom: flagstone floor falling to shadow.

Light: two iron wall torches, one at the far left and one at the far right between the second and third rows, give warm orange light that rakes softly across the stone, so every niche and plinth can be seen but stays dim. Edges of the picture fall to near black.

Colour: stone only, muted grey-brown. The only saturated colour is the orange of the two torches.

No text, no letters, no numbers, no carvings that look like writing, no banners, no logo, no border, no frame, no watermark.
```

### 124-trophies.png: twenty trophies

- Kind: object sheet. 4 rows x 5 columns = 20 objects on flat pure magenta.
- Ask for: landscape, 1536 x 1024.
- Attach: `ref-props.png`.
- Cells in order, with art keys: `tr_crown tr_fang tr_phylactery tr_horn tr_lantern` / `tr_flame tr_pages tr_candles tr_sparks tr_skulls` / `tr_depth tr_laurel tr_legend tr_regalia tr_hammer` / `tr_gem tr_hunt tr_vault tr_rift tr_hc`.
- Nothing on this sheet may be purple or violet: the cutter keys on magenta and eats violet at edges. The rift shard is deep blue.

Prompt:
```
Make a sprite sheet of trophies for my dark fantasy dungeon game Emberdeep, in exactly the same hand-painted style, lighting and slightly-from-above viewing angle as the attached props (the chest, brazier, gravestone and shrine). Landscape image, 1536 x 1024. Flat pure magenta (#FF00FF) background, no shadows on the background, no floor under the objects. An even grid of 4 rows and 5 columns: 20 separate objects, one per cell, each centred and fully inside its cell with clear magenta all round it, each resting on the same base line in its cell. Each object is compact, about as tall as it is wide, and reads clearly when small.

Muted, worn colours: old metal, bone, stone, wood, leather. Saturated colour only where stated. Do not use magenta, pink, purple or violet anywhere. No text, no letters, no numbers, no labels.

Row 1, things taken from great enemies:
1. A tarnished crown of gold and bone resting on a small block of stone.
2. One huge curved spider fang mounted upright on a small iron stand, its tip wet with glowing green venom.
3. A cracked crystal vessel of pale blue ice bound in silver bands, with a cold blue light inside.
4. A great curved demon's horn, black and dark red, its cut end capped in iron, with a faint orange glow in its cracks.
5. An old battered brass lantern with a small pale gold flame still burning inside.

Row 2, things from the story:
6. A wide stone brazier bowl on a short foot, holding a tall golden-white flame with orange edges.
7. A stack of old handwritten pages and two scrolls tied with cord, a quill lying on top (the writing is only faint scribble, no readable letters).
8. A low iron rack holding ten small lit candles in a row.
9. A sealed glass jar with several tiny bright golden sparks floating inside it.
10. A heap of monster skulls: horned, fanged and beaked, piled in a small pyramid.

Row 3, things from deeds:
11. A coil of climbing rope with an iron spike and a small stone waymarker cut with plain notches.
12. A battered steel helm wearing a wreath of gold laurel leaves.
13. A small wooden weapon rack holding a single sword whose blade glows orange.
14. A wooden armour stand wearing a matching helm and breastplate trimmed in bright green.
15. A smith's hammer resting on a small anvil, the hammer's head glowing orange-hot.

Row 4:
16. One large flawless cut red gem resting on a small dark cushion.
17. A bulging goblin loot sack split open and spilling gold coins and a few small gems.
18. A heavy iron key lying across a broken padlock and a short length of chain.
19. A jagged shard of deep blue crystal standing in a small ring of stone, glowing deep blue.
20. A black iron helm with a skull-faced visor and a blood-red plume.
```

### 125 to 127: optional endings

Only if the nine above are done and the allowance holds. Landscape, 1536 x 1024, attach `ref-title.png` and the accepted `122-victory.png` ("same place, same style, same flame"). Each ends with the same three closing paragraphs as 122: the lower third dark and simple, edges fade to black, no text.

`125-end-kindle.png` (ending `kindle`, "Kindler"):
```
Paint one full-bleed landscape illustration (3:2, 1536 x 1024), the same place and the same hand-painted style as the attached painting of the First Flame.

Subject: the flame made whole. The First Flame now burns three times as tall on its dais, steady and golden-white, and every chain has fallen away and lies broken on the floor. Small sparks of gold light drift into it from the air like fireflies going home. The whole cavern is lit warm for the first time. At the right, small and seen from behind, a very old woman with long grey hair and a soot-stained coat has picked up her brass lantern and set her foot on the first step of a great stair leading up. No other figure.

The lower third of the picture must be dark and simple, because a title will be laid over it. The far left and far right edges fade to black.

No text, no letters, no numbers, no logo, no border, no frame, no watermark.
```

`126-end-carry.png` (ending `carry`, "Fire-Bringer"):
```
Paint one full-bleed landscape illustration (3:2, 1536 x 1024), in the same hand-painted style as the attached painting of the First Flame.

Subject: carrying the flame home. A lone adventurer in a plain travelling cloak, seen from behind and small in the picture, climbs a vast worn stone stair, holding a small golden-white flame in two bare cupped hands. Along the stair, cold dead braziers and wall torches are catching alight one by one as the flame passes. Far above, at the very top of the stair, a thin line of pale dawn light. Far below and behind, in the deep, a round stone dais stands empty and dark.

The lower third of the picture must be dark and simple, because a title will be laid over it. The far left and far right edges fade to black.

No text, no letters, no numbers, no logo, no border, no frame, no watermark.
```

`127-end-keep.png` (ending `keep`, "Warden of the Flame"):
```
Paint one full-bleed landscape illustration (3:2, 1536 x 1024), the same place and the same hand-painted style as the attached painting of the First Flame.

Subject: keeping the watch. The First Flame burns small and steady on its dais, its chains still in place. Beside it, seen from behind and small in the picture, a lone adventurer in a plain travelling cloak sits on the dais steps with weapon laid down, tending the flame. An old brass lantern stands lit at their side, and an open journal lies on the step. The cavern around is dark and still. Far away at the left, a great stair leads up into blackness, empty.

The lower third of the picture must be dark and simple, because a title will be laid over it. The far left and far right edges fade to black.

No text, no letters, no numbers, no logo, no border, no frame, no watermark.
```

---

## 5. Priorities and cutting

### 5.1 If the image limit cuts the run short

Paint in number order. The order puts first what the most players see soonest, and last what needs the most pictures to be worth anything.

| Stop after | What ships | What the game shows for the rest |
| --- | --- | --- |
| nothing painted | code only, all fallbacks | 3.7.0's look everywhere. Do not ship; wait for the reset. |
| 116 | boon and set emblems | Relic echoes in the boon modal and all Codex rows stay text. |
| 117 | + death scene | as above |
| 118, 119, 120 | + relic emblems, sheet by sheet | A power on a sheet not yet painted shows its slot's plain emblem (`cx_W`, `cx_A`, `cx_J`) once 120 exists, else no picture. Each key falls back alone. |
| 121 | + faces | no faces: lore cards, Chronicle, finale and tab headings as today |
| 122 | + victory | the finale modal stays text |
| 123 and 124 | + trophy hall | **the hall needs both.** With only one of them, the feats list stays as it is today. |
| 125 to 127 | + one picture per ending | every ending uses 122 |

Drop first, in this order: 127, 126, 125, then 124 and 123 together, then 122, then 121. Sheets 116 to 120 are the core of the stage ("every named thing has a picture"); a release with only those and the death scene is still worth shipping as 3.8.0, with the rest following as 3.8.1 after the reset.

If the limit hits: the painter reports the reset time; the lead writes the state into PLAN.md and schedules one follow-up run just after the reset (Kevin's rule: only once the limit is really hit, and for as soon as possible, not nightly). The coder carries on meanwhile: every picture is optional, so all code and tests can be finished against whatever exists.

### 5.2 Where cut pictures go

**Nothing from this stage goes into `art/out/`** (everything there is embedded in the page). Cut cells go to a new working folder `art/cut7/` as PNG. Atlases and scenes go to `art/scene/` and into `art/scene/manifest.json`, which `build.py`, `setup.sh` and `deploy.sh` already carry. `deploy.sh` already copies `art/*.py` and `test/*.py` to the repo.

### 5.3 New script `art/cells7.py` (copy `cells.py`, change three things)

`python3 art/cells7.py sheet.png ROWSxCOLS name1,name2,... outdir center|bottom CELL [--solid]`
1. Grid as `ROWSxCOLS` (`figures(rgba, rows, cols)` in `slice.py` already takes both).
2. Writes PNG only, to `outdir` (no webp).
3. `--solid` (for emblems and faces, which are one closed shape): after `key()`, for each cell take the mask, close it by 2 px and fill its holes (`scipy.ndimage.binary_closing`, `binary_fill_holes`). Inside that filled shape, **more than 2 px from its edge, take colour straight from the original sheet and set alpha to 255.** Only the 2 px edge ring keeps `key()`'s soft alpha and pink-spill repair. This is what stops violet paint inside an emblem going see-through (section 2).
4. Prints per cell: `EMPTY name` when nothing was found, and the share of half-transparent pixels inside the shape. **Pass mark with `--solid`: under 4%.**
5. Prints the count of cells found against the count asked for. A sheet with a wrong count is a wrong grid: look at it before going on.

### 5.4 New script `art/atlas7.py`

`python3 art/atlas7.py name CELL COLS key1,key2,... [--src art/cut7] [--q 80]`
- Lays `art/cut7/<key>.png` (each resized to CELL x CELL, LANCZOS) into a grid of COLS columns on a transparent canvas, in the order given. A key with no PNG leaves its cell empty and is **left out of the key list**.
- Saves `art/scene/<name>.<sha1 first 8>.webp` (quality 80, method 6, with alpha), removes older `<name>.*.webp`, and writes the manifest entry `{"src": "scene/<file>", "w": W, "h": H, "cell": CELL, "cols": COLS, "keys": {"b_fury": 0, "b_vigor": 1, ...}}` (key to cell index).
- Writes a check picture `shots/atlas-<name>.png`: the atlas on a mid-grey ground with each key's name under its cell. **Look at it.** Prints the byte size.

### 5.5 Commands (collect them in a driver, `art/reward7.py`, modelled on `art/place6.py`, that skips any sheet whose raw file is missing)

| Sheet | Command | Result |
| --- | --- | --- |
| 116 | `python3 art/cells7.py art/raw/116-boons.png 4x5 b_fury,b_vigor,b_haste,b_focus,b_edge,b_ward,b_thirst,b_fortune,b_well,b_spark,b_glass,b_reckless,b_hunger,b_ember,st_pyre,st_grave,st_fool,st_blood,st_night,st_archon art/cut7 center 128 --solid` | 20 PNG |
| 118 | `python3 art/cells7.py art/raw/118-relics-w.png 4x5 r_ember,r_widow,r_storm,r_grave,r_skull,r_reach,r_briar,r_echo,r_reaper,r_cyclone,r_frenzy,r_assassin,r_split,r_arcloop,r_legion,r_sacrifice,r_emberpact,r_echoroll,r_shatterfang,r_splitfire art/cut7 center 128 --solid` | 20 PNG |
| 119 | `python3 art/cells7.py art/raw/119-relics-a.png 4x5 r_gravecleaver,r_stormlash,r_frostheart,r_wind,r_crown,r_thirst,r_gravity,r_juggernaut,r_recall,r_caltrops,r_icebound,r_starfall,r_soulbond,r_overseer,r_rimequake,r_bonefall,r_cinderwhirl,r_starwolf,r_emberstep,r_thornhide art/cut7 center 128 --solid` | 20 PNG |
| 120 | `python3 art/cells7.py art/raw/120-relics-j.png 4x5 r_second,r_leechking,r_avarice,r_banner,r_bloodprice,r_orbit,r_deathmark,r_spellblade,r_manashield,r_alpha,r_souls,r_warhorn,r_conductor,r_lastbreath,r_collar,r_cinderflask,r_glassember,cx_W,cx_A,cx_J art/cut7 center 128 --solid` | 20 PNG |
| atlas `icons` | `python3 art/atlas7.py icons 96 10 <all 80 keys: the 116 list, then 118, 119, 120>` | `art/scene/icons.<hash>.webp`, 960 x 768 |
| 121 | `python3 art/cells7.py art/raw/121-faces.png 4x4 f_ysolde,f_orrin,f_keeper,f_pell,f_tam,f_wren,f_odo,f_wright,f_lich,f_smithking,f_brood,f_pitlord,f_boneking,f_smith,f_trader,f_gambler art/cut7 center 192 --solid` | 16 PNG |
| atlas `faces` | `python3 art/atlas7.py faces 144 4 <the 16 f_ keys>` | `art/scene/faces.<hash>.webp`, 576 x 576 |
| 124 | `python3 art/cells7.py art/raw/124-trophies.png 4x5 tr_crown,tr_fang,tr_phylactery,tr_horn,tr_lantern,tr_flame,tr_pages,tr_candles,tr_sparks,tr_skulls,tr_depth,tr_laurel,tr_legend,tr_regalia,tr_hammer,tr_gem,tr_hunt,tr_vault,tr_rift,tr_hc art/cut7 bottom 160` (no `--solid`: these are open shapes) | 20 PNG |
| atlas `trophies` | `python3 art/atlas7.py trophies 128 5 <the 20 tr_ keys>` | `art/scene/trophies.<hash>.webp`, 640 x 512 |
| 117 | `python3 art/scene.py art/raw/117-death.png death 720 --q 76` | `art/scene/death.<hash>.webp`, 720 x 1080 |
| 122 | `python3 art/scene.py art/raw/122-victory.png end 800 --card --dark 0.5` | `art/scene/end.<hash>.webp`, 800 x 533 |
| 123 | `python3 art/scene.py art/raw/123-hall.png hall 720 --q 76` | `art/scene/hall.<hash>.webp`, 720 x 1080 |
| 125 to 127 | `python3 art/scene.py art/raw/125-end-kindle.png end_kindle 800 --card --dark 0.5`, then `end_carry` (126), `end_keep` (127) | 800 x 533 each |

Scene names are fixed: `icons faces trophies death end hall end_kindle end_carry end_keep`. The code looks for exactly these.

### 5.6 Checks after cutting (the coder looks at each)

- `shots/atlas-icons.png`: 80 emblems, each in the right named cell, none clipped, no pink fringe, violet insides solid. Compare ten of them against their descriptions in section 4: a swapped pair is easy to miss and puts the wrong picture on a power.
- At 28 px (the smallest size used) can the twelve boons be told apart? Shrink the atlas and look. If two read the same, say which in the build log; do not repaint for it.
- `shots/atlas-faces.png`: 16 faces, rims whole. The five boss faces must be recognisably the in-game bosses.
- `shots/atlas-trophies.png`: 20 objects, base lines level, nothing violet eaten (check `tr_rift`, `tr_phylactery`).
- `shots/scene-death.jpg`: is the lit patch empty, and where is it? Enter `DEATH_SPOT` (section 6.7) from the painter's note and your own eye.
- `shots/scene-hall.jpg`: count niches and plinths. Enter `HALL_SPOTS` (section 6.6).
- If the hall's lower part or the death scene's lower third is too bright for text, darken with a gradient in CSS, not by repainting.

---

## 6. Code changes (coder)

Everything sits behind the existing switch: nothing painted shows when `S.pixel` is on, and every picture is optional. No change to `build.py` is needed. Do not change `VERSION`, commit or deploy.

### 6.1 Atlas pictures: `04b-flair.js`

```
// one cell of a lazy atlas as an inline picture, or '' (pixel mode, no such atlas or key, or the file is not in yet: then it is asked for and the open screen is drawn again when it lands)
function atlasHas(a, k) { const M = typeof SCENE_SRC !== 'undefined' && SCENE_SRC[a]; return !!(M && M.keys && k in M.keys); }
function atlasPic(a, k, px, cls) {
  if (S.pixel || !atlasHas(a, k)) return '';
  const sc = SCENES[a]; if (!sc || !sc.ok) { atlasAsk(a); return ''; }
  const M = SCENE_SRC[a], i = M.keys[k], cols = M.cols, rows = Math.round(M.h / M.cell), c = i % cols, r = Math.floor(i / cols);
  return `<i class="apic ${cls || ''}" style="width:${px}px;height:${px}px;background-image:url(${sc.url});background-size:${cols * 100}% ${rows * 100}%;background-position:${cols > 1 ? c / (cols - 1) * 100 : 0}% ${rows > 1 ? r / (rows - 1) * 100 : 0}%"></i>`;
}
```
- `atlasAsk(a)`: calls `sceneLoad(a, cb)` at most once every 20 s per atlas (keep a time stamp; an offline phone must not start a new request on every redraw). `cb(sc)` with a picture: after 30 ms redraw whatever is open, once: `renderModal()` if `UI.modal`, `renderPanel()` if the panel is open, `renderSheet()` if an item card is open. Do **not** redraw the boon modal if a choice has been tapped (`UI.boon.took`). `cb(null)`: do nothing.
- CSS: `.apic { display: inline-block; flex: none; background-repeat: no-repeat; vertical-align: middle; image-rendering: auto; }`.
- `rewardPreload()`: `if (S.pixel) return; sceneLoad('icons'); sceneLoad('faces');` Call it from `enterCamp()` and from `startFloor()` (not for the tutorial). In `startFloor()` also `sceneLoad('death')`. The service worker caches each file on first fetch, so after one online visit they are there offline.
- In `enterCamp()`: `sceneDrop` for `death`, `end`, `end_kindle`, `end_carry`, `end_keep`. `hall` and `trophies` are dropped when the hall modal closes. `icons` and `faces` stay loaded.
- Helpers:
  - `relicPic(power, px, cls)`: `atlasPic('icons', 'r_' + power, px, cls) || atlasPic('icons', 'cx_' + relicClass(power), px, cls)`.
  - `boonPic(o, px)`: for `o.t === 'skill'` the existing `skillPic(o.id, 'bpic')`; for `'power'` `relicPic(o.id, px, 'bpic')`; for `'stat'` `atlasPic('icons', 'b_' + o.id, px, 'bpic') || atlasPic('icons', 'b_ember', px, 'bpic')`.
  - `setPic(id, px)`: `atlasPic('icons', 'st_' + id, px, 'spic')`.
  - `facePic(id, px, cls)`: `id ? atlasPic('faces', 'f_' + id, px, 'face ' + (cls || '')) : ''`. CSS `.face { border-radius: 50%; }`.

### 6.2 Boons: `03c-boons.js`, `style.css`

- `boonModalHTML()`: each `.boon` button becomes `<button class="boon${p ? ' haspic' : ''}" ...>${p}<small>..</small><b>..</b><span>..</span></button>` with `p = boonPic(o, 56)`. CSS: `.boon.haspic { display: grid; grid-template-columns: 56px 1fr; column-gap: 12px; align-items: center; } .boon.haspic > .bpic, .boon.haspic > .sic { grid-row: 1 / 4; width: 56px; height: 56px; } .boon.haspic > small, .boon.haspic > b, .boon.haspic > span { grid-column: 2; }`. With no picture the markup is byte for byte today's.
- `boonListHTML()` (Hero tab): each `.boonrow` starts with a 28 px picture: `atlasPic('icons', 'b_' + id, 28)` for stats, `skillPic(id)` sized 28 for skills, `relicPic(p, 28)` for echoes. CSS `.boonrow .apic, .boonrow .sic { margin-right: 8px; }`.
- `boonTake1()`'s toast and the slab's heading: unchanged.
- Fallback for a boon id added later with no emblem: `b_ember`.
- Unlocks: nothing to do. The modal only opens when `opened('boons')` (floor 19); the list only shows when boons are carried.

### 6.3 Codex, item card, sets: `05-ui.js`

- `codexHTML()`:
  - Slot buttons `.cxs`: a 40 px picture above the `<small>`: the bound power's `relicPic(k, 40)` when the slot is open and bound; else the slot's plain emblem `atlasPic('icons', 'cx_' + c[0], 40, 'dim')` (CSS `.apic.dim { opacity: .35; filter: grayscale(1); }`). A slot not yet open keeps its "Floor N" text and the dim emblem.
  - Known rows `.cxp`: `relicPic(L.power, 48)` as the row's first child (the row is already `display: flex`).
  - "Still out there": **stays text, no pictures.** An emblem would show a power the hero has not found.
- `codexSlab()` (the camp button): after the `<small>`, up to three 24 px emblems of the bound powers, right-aligned. Skip if it crowds the button at 390 px wide.
- `renderSheet()`: the power line becomes `<p class="pow${e ? ' haspic' : ''}">${e}${desc}</p>` with `e = relicPic(it.power, 40)`; CSS `.pow.haspic { display: flex; gap: 10px; align-items: center; }`. In the `.setbox`, `setPic(it.set, 36)` before the set's name.
- `sparkGain()`'s toast and the "Sparks" lines (`descentHTML`, `chronHTML`, Hero tab) may carry `atlasPic('icons', 'b_spark', 20)`: do it only where it costs one line.
- Unlocks: the Codex modal and `codexSlab()` are already gated by `opened('codex')` and `cxOpen(i)`. A legendary's item card shows its power from floor 5 on, as today; the emblem rides with the sentence that is already there. Set crests show only on a set item's card (sets drop from `SET_FLOOR`).

### 6.4 Faces: `01b-lore.js`, `03b-story.js`, `05-ui.js`

Data, in `01b-lore.js`:
```
// whose face goes beside each echo, and each zone's boss
const ECHO_FACE = { 1: 'keeper', 2: 'keeper', 3: 'keeper', 4: 'keeper', 5: 'orrin', 6: 'pell', 7: 'pell', 8: 'pell', 9: 'pell', 10: 'pell', 11: 'wright', 12: 'wright', 13: 'pell', 14: 'wright', 15: 'lich', 16: 'ysolde', 17: 'smithking', 18: 'ysolde', 19: 'ysolde', 20: 'smithking', 21: 'ysolde', 22: 'ysolde', 23: 'ysolde', 24: 'ysolde' };
const BOSS_FACE = ['boneking', 'brood', 'lich', 'pitlord', 'ysolde'];
```
Where they show:
1. **Lore card.** `showLore(kick, title, text, ms, next, face)`: a sixth, optional argument. When `facePic(face, 64)` gives a picture, put it first in `#lore` and add class `hasface` (CSS: `#lore.hasface { display: grid; grid-template-columns: 64px 1fr; column-gap: 12px; } #lore.hasface > .face { grid-row: 1 / 4; align-self: start; }`); remove the class otherwise. The card never waits for the atlas: no picture yet means no face this time. Callers: `echoFind` passes `ECHO_FACE[f]`; `storyBoss` passes `BOSS_FACE[ch]` on the chapter answer and `'ysolde'` on "She kneels"; the Last Camp's lay-to-rest line (`COMPANY[p.who]`) passes `p.who`; `finaleSetup` passes `'ysolde'`. Omen cards pass nothing.
2. **Ysolde's shouts.** `toast(txt, col, ms, pic)`: a fourth, optional argument, an HTML string put before the text (`d.insertAdjacentHTML('afterbegin', pic)`; the text itself still goes in as text, never as HTML). `finaleUpdate`'s `say()` passes `facePic('ysolde', 32)`.
3. **Finale modal.** `finModalHTML` page 0: `facePic('ysolde', 96)` centred above the kicker.
4. **Chronicle.** In `chronHTML`: each found echo's signature becomes `<p class="sig">${facePic(ECHO_FACE[f], 36)}written by ...</p>`; each answered chapter's `.entry.answer` starts with `facePic(BOSS_FACE[i], 56, 'fl')` (CSS `.face.fl { float: left; margin: 2px 10px 4px 0; }`). Unanswered chapters and unfound echoes get no face.
5. **Camp people.** `TABS.forge`: `<h3>${facePic('smith', 56)}The Forge</h3>`. `TABS.trade`: `facePic('trader', 56)` in both headings ("Merchant" and "Trader"), `facePic('gambler', 44)` in the Gambler heading. CSS `h3 > .face { margin-right: 10px; }`. No new lines of text.
6. Not done: the boss entrance banner (Stage 5) keeps its look. Putting the bust on it is a one-line follow-up if Kevin wants it.

Unlocks: the Forge and Trade tabs exist only when opened; the gambler heading is already behind `lootGate('gamble')`.

### 6.5 Trophies: data in `01-data.js` (after `FEATS`; the five story feats are pushed later in `01b-lore.js`, which is fine because the table only names ids)

```
// The trophy hall: twenty places, each earned from records the save already keeps. f: the feats it stands for, in level order (every feat is listed exactly once).
// has(): earned at all (default: any of its feats). un: the system that must be open before the place is even named. n(): the count line.
const TROPHIES = [
  { k: 'crown', name: 'The Hollow Crown', f: ['boss'], zone: 0, has: () => !!P.story.b[5], say: 'Taken from the Bone King on floor 5.' },
  { k: 'fang', name: "The Broodmother's Fang", f: [], zone: 1, has: () => !!P.story.b[10], say: 'Cut from the Broodmother on floor 10.' },
  { k: 'phylactery', name: "The Lich's Phylactery", f: [], zone: 2, has: () => !!P.story.b[15], say: 'Cracked on floor 15. The cold inside has not gone out.' },
  { k: 'horn', name: "The Pit Lord's Horn", f: [], zone: 3, has: () => !!P.story.b[20], say: 'Broken from the Pit Lord on floor 20.' },
  { k: 'lantern', name: 'The Last Lantern', f: [], zone: 4, has: () => !!P.story.fin, say: 'She kept it lit for sixty years.' },
  { k: 'flame', name: 'The First Flame', f: ['won', 'kindle'], zone: 4, say: 'You reached the bottom of the stair and chose.', n: () => P.story.end ? ENDINGS[P.story.end].title : '' },
  { k: 'pages', name: 'Found Pages', f: ['echo1', 'echoes'], n: () => Object.keys(P.story.e).length + ' of ' + ECHO_COUNT + ' echoes' },
  { k: 'candles', name: 'The Omen Candles', f: ['omens'], has: () => Object.keys(P.story.o).length > 0, n: () => Object.keys(P.story.o).length + ' of ' + OMEN_FLOORS.length + ' omens seen' },
  { k: 'sparks', name: 'Jar of Sparks', f: [], has: () => sparkCount() > 0, n: () => sparkCount() + ' of ' + SPARK_MAX + ' sparks' },
  { k: 'skulls', name: 'The Tally', f: ['first', 'k1000', 'k5000'], n: () => fmt(P.kills) + ' monsters slain' },
  { k: 'depth', name: 'The Waymarker', f: ['f10', 'f21', 'f30'], n: () => 'deepest floor ' + P.maxFloor },
  { k: 'laurel', name: "The Veteran's Helm", f: ['l20', 'l40', 'pg10'], n: () => 'level ' + P.level + (P.pg.lvl ? ' · paragon ' + P.pg.lvl : '') },
  { k: 'legend', name: 'The Legend Rack', f: ['leg'], n: () => opened('codex') ? codexCount() + ' powers in the Codex' : '' },
  { k: 'regalia', name: 'Full Regalia', f: ['set'], un: 'sets' },
  { k: 'hammer', name: "The Master's Hammer", f: ['plus'], un: 'forge' },
  { k: 'gem', name: 'The Perfect Stone', f: ['gem'], un: 'sock' },
  { k: 'hunt', name: "The Hunter's Sack", f: ['hoard', 'mini'], n: () => P.cnt.hoard + ' hoarders · ' + P.cnt.mini + ' named foes' },
  { k: 'vault', name: 'The Broken Lock', f: ['vault', 'curse'], n: () => P.cnt.vault + ' vaults · ' + P.cnt.curse + ' curses broken' },
  { k: 'rift', name: 'The Rift Shard', f: ['rift', 'rift10', 'dread', 'daily3'], un: 'rifts', n: () => 'highest rift ' + (P.riftMax || 0) },
  { k: 'hc', name: 'The Fearless Helm', f: ['hc10'], hc: 1 },
];
// where each trophy stands on the hall painting: [x%, y%, width%]. ENTER BY EYE from the real painting (shots/scene-hall.jpg); these are the positions the prompt asked for.
const HALL_SPOTS = { pages: [20, 18, 15], candles: [40, 18, 15], sparks: [60, 18, 15], laurel: [80, 18, 15],
  skulls: [14, 33, 15], depth: [32, 33, 15], legend: [50, 33, 15], regalia: [68, 33, 15], hammer: [86, 33, 15],
  gem: [14, 48, 15], hunt: [32, 48, 15], vault: [50, 48, 15], rift: [68, 48, 15], hc: [86, 48, 15],
  flame: [50, 63, 24], crown: [14, 80, 16], fang: [32, 80, 16], phylactery: [50, 80, 16], horn: [68, 80, 16], lantern: [86, 80, 16] };
```
Check when writing it: the 28 feat ids each appear in exactly one `f` (the test asserts this). The names and `say` lines above are new text: plain words, no em dashes; the lead may edit them.

Helpers (in `02-core.js` beside `checkFeats`):
- `trophyLvl(T)`: number of `T.f` feats earned in `P.feats`. `trophyHas(T)`: `T.has ? !!T.has() : trophyLvl(T) > 0`. `trophyCount()`: how many of the 20 `trophyHas`.
- `trophyKnown(T)`: may the place be named for this hero? False when `T.un && !opened(T.un)`; false when `T.hc && !P.hc`; false when `T.zone !== undefined && P.maxFloor < T.zone * 5 + 1` (a boss the hero has not yet come near). Otherwise true.
- Wrap each in try/catch like `checkFeats` does: an old save with a missing field must give "not earned", never an error.

### 6.6 The trophy hall: the `feats` modal in `renderModal()` (`05-ui.js`), `style.css`

- **When is it a hall?** Painted mode, and `SCENE_SRC.hall` and `SCENE_SRC.trophies` both exist. On `openModal('feats')` call `sceneLoad('hall', cb)` and `sceneLoad('trophies', cb)`; draw the plain list at once, and redraw as the hall when **both** are in (`SCENES.hall.ok && SCENES.trophies.ok`). Anything else (pixel mode, a file missing, offline): the list exactly as today.
- **Markup** (inside `#mcard`, with class `hallcard` on the card for this modal only: no side padding):
  ```
  <h4>Trophy Hall <small>7 of 20</small></h4>
  <div class="hall" style="background-image:url(hall)">
    <button class="tro got lv2" data-act="tro" data-k="skulls" aria-label="The Tally" style="left:..%;top:..%;width:..%">[atlasPic('trophies','tr_skulls', ...)]<i class="pips"></i></button>
    <button class="tro none" data-act="tro" data-k="gem" aria-label="An empty place" style="..."></button>
    ...
  </div>
  <div class="troinfo"> name · what it is · its count line · one .feat row per feat it stands for </div>
  <details class="featall"><summary>All 28 feats</summary> today's .feat list, unchanged </details>
  <button class="btn" data-act="mclose">Close</button>
  ```
  `.hall { position: relative; width: 100%; aspect-ratio: 720 / 1080; background: #130e0c center / cover no-repeat; }`, capped so the Close button stays on screen at 390 x 844: `max-height: 62vh` with the width following (`aspect-ratio` does this when width is `auto` and the box is centred). `.tro { position: absolute; transform: translate(-50%, -100%); min-width: 44px; min-height: 44px; padding: 0; background: none; border: 0; }` (the spot's y is where the trophy **stands**, its base). The trophy picture inside is `width: 100%` of the button; use a variant of `atlasPic` sized in percent or set the `<i>` to `width: 100%; aspect-ratio: 1`.
- **Three looks for a place.**
  - Earned (`trophyHas`): the trophy at full colour with a soft warm glow under it (`filter: drop-shadow(0 0 6px rgba(255, 150, 60, .55))`). Levels show as 1 to 4 small gold pips under it (`trophyLvl` of `T.f.length`), only for trophies with more than one feat.
  - Known but not earned (`trophyKnown`, not `trophyHas`): nothing stands there; the empty niche is the picture. The button is still there (44 px) so a tap tells what belongs in it.
  - Not known: the same empty niche. A tap says only "Nothing stands here yet." (or, for `hc`, "A place kept for a hardcore hero."). **No name, no hint.** This is how the unlock schedule is respected.
- **Tap** (`data-act="tro"`): `UI.tro = key`, redraw the info box only. Earned: name, `say` (if any), the count line `n()`, then one `.feat` row per feat in `T.f` (name, how, Earned or Locked): the same words the list uses today. Known but not earned: the name, and the feat rows (all Locked), so the player learns how to earn it, as the list tells them today. For the four boss places with no feat (`fang phylactery horn lantern`) the not-earned line is "Held by whatever guards floor N." and for `sparks` "Pieces of the First Flame. None yet."
- First open with no tap: the info box says "Tap a trophy, or an empty place, to see what it is."
- **The Flame's colour.** `tr_flame` earned with `P.story.end === 'kindle'`: add class `whole` (`filter: brightness(1.25) saturate(1.2) drop-shadow(0 0 14px rgba(255, 220, 140, .8))`).
- **The three bound relics** (the review's "relics you have actually won"): if `opened('codex')`, show the up to three bound powers' emblems (`relicPic`, 28 px) in a row on the hall's heading line, right-aligned, after the count. Cheap, and it ties the Codex to the hall.
- **"New" dot.** `P.th` = `trophyCount()` when the hall was last opened (set on open, then `saveLocal()`). Missing on old saves: 0, so their first visit shows the dot once.
- **Ways in.**
  1. System tab, Records slab: the existing button, relabelled "Trophy hall" when the hall is available, "View feats" otherwise.
  2. `descentHTML()` (camp tab and Chronicle head): a second button in the row beside Chronicle: `Trophy hall<small>7 of 20 trophies</small>` with the `ndot` when `trophyCount() > (P.th | 0)`. In pixel mode or with no hall files it reads `Feats<small>9 of 28</small>`. Both open `modal` / `feats`.
  3. The camp painting: one more station. `CAMP_SPOTS` gets `['hall', 'Trophies', x, y, w, h, '', 'feats']`; the eighth item names a modal. In `TABS.camp()` a spot with an eighth item is drawn with `data-act="modal" data-k="feats"` and is exempt from the `tabsFor()` test; it shows only when the hall is available **and** `trophyCount() > 0`. Place it by eye on the dark archway behind the fire, clear of the heading and of the other five plates (PAINT6-NOTES gives the fire at 51%, 35% of the uncropped painting; the crop keeps 7% to 70% of its height). **If no clear place exists, leave the station out**: way 2 is right below the painting.
- Tests tap `[data-k="feats"]` today only through System; keep that button's `data-act` and `data-k`.

### 6.7 Death scene: `index.tpl.html`, `05-ui.js`, `style.css`

- Markup: inside `#death`, before `.tbox`: `<div class="dscene" hidden><canvas id="deathHero" width="320" height="320"></canvas></div>`. Keep `#death`, `.tbox`, `h2`, `#deathTxt`, `#bRise` as they are.
- `showDeath(lost, hc)`: do everything it does today first (the button must be tappable at once: `test/p3.py` and `test/story2.py` tap `#bRise` 200 ms after dying). Then, if `!S.pixel && SCENES.death && SCENES.death.ok`: set the painting as `.dscene`'s background, draw the hero (below), and after 700 ms (so the in-world death frames are seen first) add class `scene` to `#death`; the scene fades in over 0.6 s (`opacity` transition; none under `prefers-reduced-motion`). If the file is not in yet, call `sceneLoad('death', ...)` and do the same when it lands, provided `G.mode` is still `'dead'`. `enterCamp()` and `showTitle()` remove the class and hide `.dscene`.
- `.dscene`: one box that has the painting's aspect ratio and **covers** the screen: `position: absolute; left: 50%; top: 50%; width: max(100vw, 100vh * 720 / 1080); aspect-ratio: 720 / 1080; transform: translate(-50%, -50%); background: center / 100% 100% no-repeat; opacity: 0; transition: opacity .6s;` and `#death.scene .dscene { opacity: 1; }`. The hero canvas is a child placed in percent of that box, so it stays on the lit patch at any screen shape: `const DEATH_SPOT = [50, 52, 40]` (centre x%, centre y%, width%), **entered by eye** from the painting.
- `#death.scene`: `background: #080606`; `.tbox` becomes see-through and sits in two parts like `#title.painted`: the `h2` at the top (`margin-top: max(7vh, 20px)`), `#deathTxt` and the button at the bottom over a dark gradient (`linear-gradient(180deg, transparent, rgba(8, 6, 6, .85) 40%)`). Text shadow on both. Check at 390 x 844 that the hero is not covered by either.
- Drawing the hero onto `#deathHero` (never read pixels back; draw only):
  1. Clear. If `heroAnim()` gives `A` and `A.M.death` exists: the last death frame, `heroFrame(A, D[0][D[0].length - 1])` where `D = A.M.death` (see `heroPick`, which reads the same table; check the exact field names there). Draw it to fill the canvas width. This frame already wears the hero's helm, chest, gloves and boots.
  2. Otherwise (frames not loaded, or "Four-pose monsters" is on): `heroArt(0)` turned 82 degrees so the hero lies on their side.
  3. Beside the body, lying flat: the weapon (`pic(itemKey(P.equip.weapon))`, turned about 100 degrees, at the hand side) and the off-hand if any (`pic(itemKey(P.equip.offhand))`, half under the body's edge). Legendary or set pieces keep a faint glow in their rarity colour (`shadowColor`, as `heroDollURL` does).
  4. A soft dark ellipse under everything first, so the body sits on the stone.
- Hardcore death uses the same scene; only the words differ, as today.
- Fallbacks: no file, pixel mode, or the load fails: `scene` is never set and the screen is today's red wash over the dungeon.

### 6.8 Victory: `03b-story.js`, `style.css`

- A helper `finPic(name)`: returns `<div class="finpic" style="background-image:url(...)"></div>` when `!S.pixel` and `SCENES[name]` is loaded; otherwise asks for it (`sceneLoad(name, sc => { if (sc && UI.modal && UI.modal.kind === 'fin') renderModal(); })`) and returns `''`.
- `finModalHTML`:
  - Page 1 ("What will you do with it?"): `finPic('end')` first.
  - Page 2 ("The descent is complete"): `finPic(SCENE_SRC['end_' + s.end] ? 'end_' + s.end : 'end')` first.
  - Page 0 is Ysolde's face (6.4), no scene.
- CSS: `.finpic { margin: -16px -18px 0; aspect-ratio: 3 / 2; background: center / cover no-repeat; -webkit-mask-image: linear-gradient(180deg, #000 0, #000 62%, transparent 100%); mask-image: (same); }` with the kicker and `h4` that follow pulled up over its lower third (`margin-top: -22%`, `position: relative`, text shadow). Match the negative margins to `#mcard`'s real padding under `body.art`.
- Preload: `finaleSetup(m)` calls `sceneLoad('end')`; `finChoose(id)` calls `sceneLoad('end_' + id)` if the manifest has it.
- Chronicle: the ending slab in `chronHTML` gets the same picture as a band above its text when it is already loaded (do not hold the tab for it; ask and redraw).
- Camp painting and title: unchanged.
- Fallback: no picture, the modal is today's text.

### 6.9 The "Classic pixel sprites" toggle

- Every new picture is reached through `atlasPic` (returns `''` when `S.pixel`), `sceneLoad` (refuses when `S.pixel`), or a class that is only set when a scene is loaded. So the toggle gives 3.7.0's pixel-mode screens: text boons, text Codex, no faces, red death wash, text finale, feats list ("View feats", "Feats 9 of 28").
- `toggle()` already calls `artReady()`, which redraws the title; add: if a panel or modal is open, redraw it, so emblems and faces go and come back with the switch. Remove `#death.scene` when pixel is turned on.
- "Four-pose monsters" (`S.still`) affects only the death scene's hero (step 2 of 6.7).

### 6.10 Old saves and the unlock schedule

- **No migration. `P.v` stays 5.** New optional field: `P.th` (number; missing means 0). Nothing else is stored: trophies are worked out from `P.feats`, `P.story`, `P.cnt`, `P.kills`, `P.maxFloor`, `P.level`, `P.pg`.
- An old save: `applySave()` then `enterCamp()` runs `checkFeats()`, which grants every feat the hero already deserves (as it has since feats were added), and `storyDefaults()` has already granted boss answers up to the hero's floor. So Kevin's warrior opens the hall and finds it part filled.
- One known gap, by design: a hero who beat a boss only in a rift, or who earned a feat's condition and then lost it (for example sold the +10 item before feats existed), gets what the records can prove and no more.
- `UNLOCKS` is not changed: no new row, no new card, no floor moved. What respects it: `trophyKnown()` (6.5), the Codex gates already in `codexHTML`, the boon gate already in `boonGate`, the tab gates for the smith and trader.
- Test harnesses: the death scene and the hall are DOM only and hold nothing still, so the bots in `test/run.py` need no swap (unlike the zone card). The boon modal is already skipped for bots.

### 6.11 Text to update

- `GUIDE` in `01-data.js`: one line in the page that mentions feats or the camp: "Your deeds stand in the trophy hall. Open it from the camp, or from System." Plain words, no em dashes.
- The Credits modal in `renderModal()` still says "Every sprite is 8 by 8 pixels". It has been wrong since the painted art; fix it in passing only if the lead agrees (it is Kevin-facing text).
- `checkFeats()`'s toast: leave as "Feat earned: ...".

---

## 7. Size and memory

Today (measured): `web/index.html` 3,283,159 bytes, `dist/index.html` 3,282,275. `art/out` 1,947,346 bytes of webp before base64. `art/scene` 247,684 bytes in six files.

**Nothing in this stage is embedded.** The page grows only by code, CSS and the manifest's key lists.

| New file under `scene/` | Size in pixels | Estimate | Based on | Decoded in memory |
| --- | --- | --- | --- | --- |
| `icons` atlas (80 emblems) | 960 x 768 | 190 to 250 KB | skill icons are 3.9 KB each at 96 px alone; an atlas shares its header | 2.9 MB, kept |
| `faces` atlas (16) | 576 x 576 | 70 to 100 KB | painted busts at 144 px | 1.3 MB, kept |
| `trophies` atlas (20) | 640 x 512 | 60 to 90 KB | props are 4.5 to 5.4 KB each at 112 px | 1.3 MB, hall open only |
| `hall` | 720 x 1080 | 70 to 100 KB | `bg_title` is 56 KB at the same size, the camp 48 KB at 720 x 680 | 3.1 MB, hall open only |
| `death` | 720 x 1080 | 50 to 80 KB | mostly dark | 3.1 MB, in the dungeon only |
| `end` | 800 x 533 | 35 to 50 KB | zone cards are 31 to 46 KB | 1.7 MB, finale only |
| `end_kindle`, `end_carry`, `end_keep` (optional) | 800 x 533 | 35 to 50 KB each | as above | one at a time |
| **Total new, must-have** | | **about 0.5 to 0.7 MB in six files** | | |

- Page (`index.html`): about +14 KB of JavaScript and CSS and about +2 KB of manifest keys (116 keys). **The web app stays at about 3.30 MB**, under the 3.5 MB line Stage 6 set for rethinking what is embedded.
- Scene files go from 0.25 MB to about 0.8 to 0.95 MB. They load one by one when wanted and are cached by the service worker on first fetch.
- If `icons` comes out over 260 KB: lower quality to 74, then cut the cell to 88 px. If `hall` or `death` is over 110 KB: quality 72.
- Offline shell: **do not add these to the service worker's `shell` list.** The camp is there because a first-time offline player needs it; these are met later, after the phone has been online at camp at least once (`rewardPreload`). A file never fetched simply falls back.
- Memory at worst (hall open at camp): icons 2.9 + faces 1.3 + trophies 1.3 + hall 3.1 + camp 2.0 = about 10.6 MB. In the dungeon: icons, faces and death = 7.3 MB on top of the floor's frames (10 to 19 MB measured in Stage 2). Small beside the animation frames.
- Draw cost: none in the fight. Everything new is DOM in menus, plus one small canvas drawn once at death.
- The artifact build: whether the artifact viewer serves side files is still unverified (PLAN.md). If it does not, the artifact shows 3.7.0's text screens; the web app is the one that matters for these pictures.

---

## 8. Tests and acceptance

New `test/reward.py`, modelled on `test/place.py`: Playwright, headless `/usr/bin/google-chrome`, 390 x 844 at scale 2, loads `file:///home/claude/game/web/index.html`, reuses `BOT` from `test/run.py` and `H` from `test/story.py`, prints one line per check ending `True` or `False`, then `ERRORS [...]`. Add `reward` to the `ALL` list in `test/all.sh` (after `place`). No sound. Screenshots go to `shots/reward-*.png` and **every one is to be looked at**.

Set-up helpers the test will need (in a `ST` block evaluated in the page, as place.py does): a hero at a chosen floor (`__hero(f, 'warrior')` from `H`), `window.__boons = 1` so the boon gate opens under automation, and a function that waits until named scenes are loaded (`SCENES[n] && SCENES[n].ok`).

Checks and shots:

1. **Manifest.** `SCENE_SRC` has `icons`, `faces`, `trophies`, `hall`, `death`, `end` (report which are missing rather than failing the run: a sheet may not be painted yet). Every one of the 12 `BOONS` ids has `b_<id>`, every one of the 57 `LEGENDS` powers has `r_<power>`, every `SETS` id has `st_<id>`, `cx_W cx_A cx_J`, `b_spark`, `b_ember`; 16 `f_` keys; 20 `tr_` keys matching `TROPHIES`. Print the missing keys.
2. **Trophy table.** Each of the 28 `FEATS` ids appears in exactly one `TROPHIES[i].f`. Every `TROPHIES` key has a `HALL_SPOTS` entry. No two spots are closer than 44 px at 390 wide.
3. **Boon modal.** Floor 20 hero, a draft forced to hold one stat boon, one pact, one relic echo and (second shot) a skill boon: every `.boon` has a picture (`.apic` or `.sic`) of 56 px; shot `reward-boon.png`. Take a choice: the Hero tab's list shows a 28 px picture per row; shot `reward-boonlist.png`.
4. **Codex.** Floor 26 hero with twelve powers in `P.codex` across the three slots and three bound: each `.cxs` has an emblem; each `.cxp` has an emblem; the "Still out there" paragraph has **no** `.apic`; shots `reward-codex-w.png`, `-a.png`, `-j.png`. A floor 12 hero: slots two and three show the dim slot emblem and "Floor 15", "Floor 25".
5. **Item card.** A legendary's card has an emblem in `.pow`; a set piece's card has a crest in `.setbox`; shot `reward-card.png`.
6. **Emblem sheet for the eye.** A page-made grid of all 80 emblems at 56 px and again at 28 px, each with its name under it (`reward-emblems.png`), and the 16 faces at 96 px with names (`reward-faces.png`). This is where a swapped or unreadable emblem is caught.
7. **Faces.** `echoFind` on floor 6: `#lore` has class `hasface` and a `.face`; shot `reward-echo.png`. Chronicle with echoes 1, 5, 6, 16 found and chapter I answered: four signatures carry faces, the chapter I answer carries the Bone King, chapter II's unanswered block carries none; shot `reward-chron.png`. Forge and Trade tab headings carry a face (floor 17 hero, so the gambler shows); shots `reward-forge.png`, `reward-trade.png`. Finale page 0 carries Ysolde; shot `reward-fin0.png`.
8. **Death.** A warrior in mixed gear killed on floor 3 (`G.pl.hp = 0; hurtPlayer(...)` or `die()`): `#bRise` is visible and tappable within 200 ms (before the scene fades in); after 1.6 s `#death` has class `scene`, `.dscene` covers the viewport, `#deathHero` has been drawn on (compare `toDataURL` length with a blank canvas inside a try: on `file://` this may throw, in which case only take the shot); the hero's box lies inside the visible screen and is not overlapped by the `h2` or the button (`getBoundingClientRect`); shot `reward-death.png`. Again at 844 x 390 (landscape) and at 768 x 1024: the hero is still on the lit patch; shots `reward-death-wide.png`, `reward-death-pad.png`. A hardcore hero: same scene, "Return to the title"; shot. Tap `#bRise`: camp opens, `scene` class gone.
9. **Victory.** `openModal('fin', 1)` on floor 25 after `P.story.fin = 1`: `.finpic` present, three `.choice` buttons visible without scrolling past the picture; shot `reward-fin1.png`. `finChoose('carry')`, page 2: `.finpic` present, "Return to the Last Fire" reachable; shot `reward-fin2.png`. If `end_kindle` exists, the same for `kindle` with 15 sparks.
10. **Trophy hall.**
    - New hero (no kills): `trophyCount() === 0`; the camp has no Trophies station; the hall opens from System and shows 20 places, none earned; a tap on the `gem` place says only "Nothing stands here yet." and does not contain the word "gem" or "Perfect"; shot `reward-hall-empty.png`.
    - Mid hero (floor 12, 1,200 kills, `P.story.b[5] = P.story.b[10] = 1`, a legendary worn, two echoes): after `enterCamp()` the expected trophies are earned (`crown fang skulls depth legend pages` and whatever else the data proves: print the list); `skulls` shows 2 pips; `rift` is not known (rifts open at 18), `gem` is known (gems open at 11); the Trophies station is on the camp painting and the descent slab's button reads "n of 20"; shot `reward-hall-mid.png` and `reward-camp-hall.png`.
    - Full hero (every feat set, `P.story.end = 'kindle'`, hardcore): 20 of 20, the Flame has class `whole`; shot `reward-hall-full.png`. Tap three trophies: the info box names each and lists its feats; shot `reward-hall-tap.png`.
    - Every `.tro` button is at least 44 x 44 px and inside `.hall`; Close is reachable at 390 x 844.
    - `P.th` is set on open; the `ndot` shows before and not after.
11. **Old save.** Load the real 3.5.0 save that `test/loot36.py` uses (see how it gets `shots/old-3.5.0.html` and its save), let 3.8 open it: no page error, `P.v === 5`, `P.th` undefined before the hall is opened, the hall opens and `trophyCount()` equals the count worked out from that save's own `feats` and `story` in the test. A save with `P.story`, `P.cnt` or `P.feats` fields deleted by hand: the hall still opens, with those trophies not earned.
12. **Fallbacks.**
    - `page.route('**/scene/**', abort)` (as place.py's `boot(b, block=True)`): boon modal, Codex, item card, lore card, Chronicle, Forge, death, finale and feats all draw as 3.7.0 (no `.apic`, no `.dscene` shown, `.feat` list, button says "View feats"), no page error, and no more than one request per atlas in 20 s (count the routed requests while redrawing the Codex ten times).
    - Block only `**/scene/trophies.*`: the hall stays a list. Block only `**/scene/icons.*`: faces still show.
    - Delete three keys from `SCENE_SRC.icons.keys` at runtime (`r_ember`, `b_fury`, `st_pyre`): the Emberbrand row shows the plain Weapon slot emblem, the Fury boon shows the plain ember, the set box shows no crest, no error.
    - "Classic pixel sprites" on: all of the above text-only; off again: pictures back without a reload.
    - "Four-pose monsters" on: the death scene shows the turned standing hero, no error.
13. **Nothing early.** A floor 1 hero and a floor 9 hero: no `.apic` anywhere on Camp, Bag, Hero, Skills, System except on a legendary's item card (floor 9) and faces in the Chronicle for echoes found. Guide page "What opens when" is unchanged (compare its text with the 3.7.0 text).
14. **Whole suite** `bash test/all.sh` (never rebuild while it runs). Expected as the 3.7.0 baseline in `shots/log-baseline`: p1 exits 1, pilot has no page, tut, story2, codex and loot36's ember check can fail under load and pass alone. `balance.py` within noise (nothing in this stage touches a fight). `story.py`, `story2.py`, `p3.py` (they die and tap `#bRise`), `codex.py`, `boons.py`, `joelle*.py` (Chronicle wording) are the ones this stage can break: rerun each alone.

Acceptance, in the plan's words the stage "Ends when: Done". Made concrete:
- Every boon, every legendary power and every set shows a picture wherever its name is shown (check 1 and shot 6), or its named fallback.
- The death screen shows the hero in the gear they wore, on a painted place.
- The finale has a painting.
- The hall opens from the camp and holds what the hero's records prove.
- With the toggle on, or the files blocked, the game is 3.7.0.

Only Kevin's iPhone can tell: whether emblems read at arm's length at 28 and 56 px; whether the boon choice is quicker to make with pictures; whether faces beside echoes feel right or crowd the card; whether the death scene is welcome on the tenth death or slows the tap back to camp; whether the hall's trophies are big enough to recognise and tap; whether his own warrior's hall looks fairly filled; whether the artifact viewer serves `scene/` files at all.

---

## 9. Order of work

### Lead
1. Hand this file to the painter and the coder. They can start at the same time: every picture is optional.
2. When the painter reports a daily-limit refusal: write the state and the reset time into PLAN.md, push, schedule one follow-up run just after the reset.
3. Before shipping: look at `shots/atlas-*.png`, `reward-emblems.png`, `reward-faces.png`, `reward-death.png`, `reward-hall-mid.png`, `reward-fin2.png` yourself. Rerun flaky tests alone.
4. Shipping (from the stored brief): bump `VERSION` to 3.8.0, deploy, compare the live page and **every new `scene/*.webp`** byte for byte, publish the artifact with `thumb.jpg` and every new or changed `dist/scene` file (pass `null` for old hashed names that changed), update PLAN.md (Status, next free sheet number, painter's notes moved to `source/wip-3.8/PAINT7-NOTES.md`, this file to `source/STAGE7.md`).
5. `build.py`, `setup.sh` and `deploy.sh` need **no change**: atlases and scenes are ordinary entries in `art/scene/manifest.json`, and the new scripts and test are picked up by `deploy.sh`'s `art/*.py` and `test/*.py`. Confirm after the first deploy that `source/art/scene/` in the repo holds the new files and that a fresh `setup.sh` build matches.

### Painter (Opus worker; 9 images, up to 12 generations with retries, then 3 optional)
1. Build the five reference PNGs into `/mnt/user-data/outputs/`. Look at each.
2. Paint in number order: 116, 117, 118, 119, 120, 121, 122, 123, 124. Save, move, stage, **look**, note in `PAINT7-NOTES.md`, then the next.
3. For 117 and 123 write the positions the coder needs (lit patch; each niche and plinth).
4. If all nine are done and no limit was hit: 125, 126, 127.
5. Close the ChatGPT tab. Final report: images made, tries, anything off, the limit and reset time if met, the count of images made today.

### Coder (Opus worker; can begin before any art arrives)
1. `art/cells7.py`, `art/atlas7.py`, `art/reward7.py`. Test them on an existing sheet if no Stage 7 sheet is in yet (for example cut `art/raw` sheet 86 or 113 if staged; otherwise a made-up grid).
2. `atlasPic` and friends, `rewardPreload` (6.1). With an empty manifest everything returns `''`: run the whole suite once here to prove the fallbacks before any picture exists.
3. Boons (6.2), Codex and item card (6.3) as soon as 116 or 118 is cut.
4. Faces (6.4) when 121 is cut.
5. Death (6.7) when 117 is cut; enter `DEATH_SPOT` by eye.
6. Victory (6.8) when 122 is cut.
7. `TROPHIES`, helpers, the hall (6.5, 6.6) when 123 and 124 are cut; enter `HALL_SPOTS` by eye; place the camp station or leave it out.
8. Toggle and text (6.9, 6.11).
9. `test/reward.py`, add to `test/all.sh`, look at every shot, whole suite, rerun the flaky ones alone.
10. After each step, add a line to the Build log below. Do not change `VERSION`, commit, deploy or publish: the lead ships.

---

## 10. Open risks

- **Grid drift on the emblem sheets.** 4 x 5 on a 3:2 image is new (4 x 4, 3 x 3 and 5 x 3 are proven). ChatGPT may paint 5 x 5, merge two cells, or repeat an emblem. `cells7.py` prints the count; the painter counts by eye. If a sheet has the right emblems in the wrong layout, cut by hand-given names rather than repaint. If one emblem is missing or wrong, that key falls back to the slot emblem: note it, do not spend a second generation on one cell unless it is a boon.
- **Emblems that do not read at 28 px.** Twenty pictures a sheet leaves each about 250 px; fine detail (the spider on the dagger, the puppet threads) will vanish when small. The silhouettes were chosen to differ, but several boots and several breastplates are alike by nature. The name is always beside the picture, so a weak emblem costs nothing but polish.
- **Violet eaten by the magenta key.** Handled by `--solid` and the iron outer edge, and by keeping violet off the trophy sheet. Check `b_glass b_reckless b_hunger r_crown r_recall r_overseer r_echo r_sacrifice r_manashield` first: they carry the most violet.
- **Faces drift from the game's characters.** The five boss faces are asked to match the attached bodies; ChatGPT holds a look loosely. If a boss face is not recognisable, drop that key from the atlas (its Chronicle entry then has no face) rather than show a stranger.
- **Refusals.** "Fallen hero" scenes and skull heaps are the likeliest to be refused. The death prompt has no body and no blood on purpose. If the skull heap (124, cell 10) is refused, ask for "a heap of old horned helmets and broken monster masks" and keep the key.
- **The death scene's lit patch.** If ChatGPT puts things on the patch or paints it off-centre, the hero is placed where the patch really is (`DEATH_SPOT`), and a soft dark ellipse under the body hides small clutter. If the patch is unusable, darken the whole middle with a radial gradient and let the hero's own glow carry it.
- **The hall's niches.** ChatGPT rarely counts exactly. If the painting has other numbers of niches, place trophies on the niches that exist and put the rest on a regular grid over a 35% dark wash of the wall. If the painting is not front-on at all, use the grid for everything; the wall is then only a backdrop.
- **The hall on a short screen.** 2:3 at full width is 585 px tall on a 390 x 844 phone, under a heading and above an info box and a button. Section 6.6 caps it at 62% of the height; trophies then shrink to about 48 px pitch for five across, which is at the 44 px floor. If the test shows overlap, crop the painting's top and bottom 8% in `scene.py` (`--crop 0.08,0.92`) and recompute the spots.
- **Redraw on atlas arrival.** `atlasAsk` redraws the open screen when a file lands. A redraw under a finger can lose a tap or restart the boon cards' entrance animation. It happens once per atlas per session, and `rewardPreload` makes it rare; the boon modal is guarded after a choice. Watch for it in `test/boons.py`.
- **Tests that die.** `p3.py` and `story2.py` tap `#bRise` 200 ms after death. The scene must never cover or delay the button. Check 8 pins this.
- **A trophy that cannot be earned back.** Trophies are worked out live from feats and story flags, which never un-set, so none can be lost. `sparks` and `candles` read live counts that only grow.
- **New words.** Twenty trophy names and a few lines are new Kevin-facing text written by the planner. They are plain, but the lead should read them once in `reward-hall-tap.png`.
- **Not verified in this survey:** the exact field names of the hero's death frames in `ANIM_SRC` (read `heroPick` in `04c-anim.js`); `#mcard`'s padding under `body.art` (needed for `.finpic`'s negative margins); how `test/loot36.py` loads its 3.5.0 save; whether ChatGPT returns 1536 x 1024 for a 3:2 emblem sheet (Stage 6 cards did). Every byte size in section 7 is an estimate. Nobody has seen any of this on a phone.
- **Not in this stage, on purpose:** boon icons on the fight HUD (decision 4); busts for summons and the hound (decision 5); new lines for the smith and trader (decision 6); a trophy-filled title screen (decision 10); trophies painted into the camp picture itself (decision 10); a bust on the boss entrance banner.

---

## Build log (coder)

(coder, Opus worker, 2026-12-08, about 01:10 to 02:30 UTC; entries in order)
- Step 1 done: `art/cells7.py` (ROWSxCOLS, PNG only, `--solid` fills the shape and takes colour straight from the sheet more than 2 px inside its edge, keeps only each cell's largest shape, prints half-transparent share and cells found), `art/atlas7.py` (lazy atlas under art/scene/, keys of missing cells left out, check picture shots/atlas-<name>.png, writes nothing when no cell is cut), `art/reward7.py` (driver, skips missing raw sheets; `GRID` dict for a sheet that came out with another grid). Tested on a made-up 4x5 sheet of octagons with violet and magenta insides: 20 of 20 found, 1.8% half-transparent (edge ring only), violet and magenta inside kept solid. No Stage 7 sheet in art/raw yet.
- Step 2 (code, all with fallbacks) first pass done: 6.1 `atlasPic/atlasHas/atlasAsk` (one request per atlas per 20 s), `rewardRedraw`, `rewardPreload` (camp and every non-tutorial floor; death painting in the dungeon only), `rewardDropCamp`, `relicPic/boonPic/setPic/facePic` at the end of 04b-flair.js. 6.2 boon modal (56 px, `.haspic` grid) and Hero-tab list (28 px). 6.3 Codex slot buttons (bound power or dim slot emblem), known rows (48 px), "Still out there" stays text, item card power line (40 px) and set crest (36 px). Decision: the 24 px emblems on the camp Codex button left out (the button already carries a two-part label; brief said skip if it crowds). 6.4 `ECHO_FACE/BOSS_FACE` in 01b-lore.js; `showLore(..., face)` sixth argument (callers: echoes, Lantern Company, chapter answers, "She kneels", finale arrival); `toast(txt, col, ms, pic)`; Ysolde's shouts; finale page 0; Chronicle signatures and chapter answers; Forge, Merchant/Trader, Gambler headings. 6.5 `TROPHIES`, `HALL_SPOTS` in 01-data.js (spots still the prompt's positions), `trophyLvl/Has/Count/Known` in 02-core.js. 6.6 `hallReady/hallOn/hallAsk/hallHTML/troInfo/featsHTML/featRows` in 05-ui.js, ACT `tro`, `P.th` set on open, hall files dropped on close, System button "Trophy hall"/"View feats", descent slab second button ("Trophy hall n of 20" with ndot, or "Feats n of 28"), camp station `['hall','Trophies',51,24,18,16,'','feats']` (provisional place). 6.7 `#death .dscene` + `#deathHero`, `deathScene/deathSceneOff/deathDraw`, `DEATH_SPOT` provisional [50,52,40]. 6.8 `finPic(name, cls)` on finale pages 1 and 2 and the Chronicle ending slab; `finaleSetup` and `finChoose` preload. 6.9 toggle redraws an open modal and drops the death scene. 6.11 one guide line on "The dungeon" page. Credits text not touched (lead's call). Build 3.30 MB, syntax ok. Not yet run in a browser.
- Step 3: `test/reward.py` written (sections 1 to 13 of section 8; a painting not cut yet is reported and its checks skipped), `reward` added after `place` in test/all.sh. Fix on the way: a ST script ending in a function is called by Playwright, so ST ends in `0;`. Added `hallFail`: a hall file that will not load (offline) turns the hall and its buttons back to the feats list and "View feats" until one loads.
- Step 4, sheets 116, 117, 118, 119 cut. 116: the last two crests (cells 15 and 20) touch across the grid line and were cut as one; `cells7.py` now splits any shape taller or wider than 1.4 cells (erode until it falls apart, give each pixel to the nearest piece): 20 of 20. 118 and 119: 20 of 20 each, all in the named order (checked against the prompts, all 40). Half-transparent 1.6 to 2.0% everywhere (edge ring only); violet pacts, r_crown, r_overseer, r_echo, r_recall, r_sacrifice solid; no pink fringe on dark or light. icons atlas 60 of 80 keys, 185 KB. Death painting: 720x1080, 37 KB; lit pool at about 55%, 55%: `DEATH_SPOT = [54, 55, 46]`.
- Death scene drawing tuned by eye: the last death frame lies in the bottom third of its cell, so it is lifted 15% onto the shadow; off-hand lies by the head squashed to 60% height (reads as flat on the stone), weapon below the body at 75%. Looked at warrior (sword and shield) and sorcerer (staff and tome): both read as fallen on the lit patch.
- Sheet 120 cut: 20 of 20, order checked cell by cell; r_manashield's violet disc solid. icons atlas complete: 80 of 80 keys, 960x768, 248 KB (under the 260 KB line).
- Layout fixes after looking at shots: Codex rows float the 48 px emblem inside the text (the text column was squeezed beside it and the Bind button); boon list and set crest pictures float left so wrapped lines stay beside them. 28 px check: the twelve boons can be told apart; b_edge (a blade on dark) is the weakest.
- Sheet 121 cut: 16 of 16 in order, 1.4% half-transparent, rims whole; the five boss faces match the bosses; spider (f_brood) violet solid. faces atlas 576x576, 107 KB.
- Faces wired and looked at (reward-echo, -chron, -forge, -trade, -fin0): the lore card's face first sat in a grid column and squeezed the words to a narrow strip (card twice as tall); now the 56 px face floats beside kicker and title and the words run full width under it. Chapter answers float the boss face via an `.entry.hasface` class (not `:has()`, for older iPhones). reward.py: everything that the cut art allows passes, ERRORS [].
- Sheets 122, 123, 124 cut. end 800x533, 23 KB (flame high, lower third dark). hall 720x1080, 63 KB: 4+5+5 niches, dais, 5 plinths exactly as asked; `HALL_SPOTS` entered from the painter's measured sills and checked on shots/scene-hall.jpg (rows at 26.5, 42.5, 58; plinth tops 76.5; centres within 1%). The Flame moved to the dais's front edge (68.5%, 14% wide): at 66%/20% its picture reached up into row C's centre niche (spots 41 px apart). trophies 640x512, 117 KB, 20 of 20 in order, base lines level, phylactery and rift shard whole, no pink fringe (the plum chain and pink lantern glass are painted so).
- Sheets 125, 126, 127 cut (painter finished all 12 sheets, one try each, no limit hit): end_kindle 34 KB, end_carry 29 KB, end_keep 17 KB, 800x533; each keeps the lower third dark. Layout fixes from the shots: the hall's info box was squeezed by the card's flex layout and overlapped "All 28 feats" and Close (now it keeps its height and the card scrolls); on a landscape phone the death painting is shifted up (translate -60%) so the hero lies between the heading and the words, not under the button. reward.py: 57 checks True, 0 False, ERRORS [] (plus the Kindler page now).
- First whole suite (build 3,307,127 bytes): as baseline except four things. ui and p3 timed out at start-up under load (both pass alone; ui passed alone twice: its reload step is the known file:// localStorage flake). place crashed: it counts every camp station and the new Trophies plate has no tab, so place.py now counts `.spot[data-t]` (tab stations) only. loot36 "card: order is name, kind, verdict, deltas, power" failed: it reads class names in order and my `pow haspic` class broke it; the power line keeps class `pow` and the emblem floats in it (no extra class). reward.py prints yes/no inside its details so the suite's False count is only failed checks. Rerun alone: p3, place, loot36, reward (58 True) clean, story2 as baseline (its second "False" is the info line "paused False").
- Files copied to the repo: source/art/{cells7,atlas7,reward7}.py, source/test/{reward,place}.py and all.sh, source/src/*, source/art/scene/* (9 new hashed webp + manifest). A scratch copy of source/ built with source/build.py gives a page and scene files byte-identical to the workspace web build: build.py, setup.sh and deploy.sh need no change (they already carry art/*.py, test/*.py and every file the scene manifest lists). art/cut7/ is derived (python3 art/reward7.py rebuilds it from art/raw); raw sheets live on the Mac as before.
- Final whole suite on the final build (web 3,307,948 bytes, artifact 3,307,064; scene files 0.93 MB in 15 files, 0.68 MB of it new): every test as the 3.7.0 baseline. p1 rc=1 and pilot (no page) as always; one benign False each in p4 (attack hold), log (setting saved), codex (cyclone), boons (info line), cam (body.art after toggle), offhand (kept before care), the same lines as shots/log-baseline; story2's two are its info lines. ui, p3, place, loot36, reward (58 checks True, ERRORS []) clean. Balance: warrior 16.0, rogue 19.3, sorcerer 15.3, conjurer 13.7 (two conjurer runs stuck on floor 12, the known sticking floor; baseline 14.3, 17.0, 16.3, 17.7; nothing here touches a fight). VERSION untouched (3.7.0). Nothing committed or deployed.
- Left for the lead: VERSION bump, deploy, artifact publish (dist/scene has 9 new files: icons, faces, trophies, hall, death, end, end_kindle, end_carry, end_keep). Not done on purpose: the 24 px emblems on the camp Codex button (would crowd it), the Credits text "Every sprite is 8 by 8 pixels" (Kevin-facing, lead's call). New Kevin-facing words to read once: the 20 trophy names and lines in TROPHIES (01-data.js), the guide line on "The dungeon" page, "Nothing stands here yet.", "A place kept for a hardcore hero.", "Held by whatever guards floor N.", "Pieces of the First Flame. None yet.", "Tap a trophy, or an empty place, to see what it is." Pixel mode shows one new button on the descent slab ("Feats n of 28") as the brief asked. Nobody has seen any of this on a phone.
