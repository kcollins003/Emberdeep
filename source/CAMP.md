# The camp: what makes one good, and where Emberdeep's stands

Written 2026-12-09 for Kevin. Game version audited: 3.12.0.

## What I checked and what I did not

- **Pages.** I opened 49 web pages with a fetch tool. 43 had something to use; 6 said nothing about hubs. Two more failed to load. The tool hands back extracted text, so every quote below is as the tool returned it. I did not watch any video talk or listen to any audio interview. Pages I only saw in search results are marked "seen only" in the Sources list.
- **Code.** I read the camp tab, the tab list, the Descend action and the end-game slabs in `src/05-ui.js`; the fire, the people and the bets in `src/03d-voices.js`; the hero and people on the painting in `src/03f-sight.js`; candles and Pell in `src/03g-company.js`; keepsakes and the per-ending camp in `src/03h-meant.js`; the opens-when table in `src/02-core.js`; the camp rules in `src/style.css`; the play log in `src/02b-log.js`; and the Status entries for 3.7 to 3.12 in `source/PLAN.md`.
- **Screenshots.** I viewed 11 existing shots (`sight-camp`, `sight-ba-camp`, `company-camp-candles9`, `meant-camp-carry`, `meant-camp-kindle`, `meant-keepsakes-all`, `voices-first-death-camp`, `voices-camp-plates`, `gfx-camp`, `gfx-tab-trade`, `gfx-tab-forge`). I did not view `meant-camp-keep` or the other `gfx-tab-*` shots. I took 14 new shots at 390 x 844 with the test harness (new hero, floor-12 hero, hero after an ending, death screen, camp after a death) and viewed 6. They are in the session scratchpad and are not part of the project. The harness skips the tutorial and sets hero levels its own way, so levels in my shots are not what a real player would have at those floors.
- **Not checked.** Nothing on a real phone. No sound was heard: I read the audio code only. `PLAN.md` says nobody has played 3.9 to 3.12 yet, so every claim here about how the camp feels is a reading of code and pictures, with no player behind it.
- **Gaps in the research.** I found no opened source in which the Diablo I or II designers explain the town, the town portal, Cain or gambling. I found no developer source on Slay the Spire's rest sites, on Monster Hunter's canteen, or on Hades' gifts, contractor and mirror (critics cover them; Supergiant's own words that I read are about death and reactivity). I did not research Stardew Valley or Animal Crossing. Where a point rests on my own memory of a game, I say so.

---

## Part 1. What the sources say

### Hades: the House of Hades

- Supergiant set out to change what death feels like. Greg Kasavin: "It was an explicit goal of our early development, to take the pain out of dying and having to restart," and the team "had to make sure the moment of death isn't about rage-quitting." ([Game Developer](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death), read)
- The mantra was "every run counts." The team worked on "the moment of death, and sequencing the events that followed." Funny characters (Hypnos, Skelly) "help take the sting out of dying"; Achilles and Nyx are "reassuring characters" who send you back out. The Mirror makes the hero "meaningfully more powerful from one playthrough to a next." The team also "avoided keeping players glued, with techniques like daily login bonuses." ([Tom's Guide](https://www.tomsguide.com/features/hades-exclusive-interview-supergiant), read)
- The people in the House react. Kasavin: "Reactivity has always been a goal of our narrative design, to have those moments where you feel the game is paying attention." The game checks what just happened and picks from prewritten events. (Game Developer, same page)
- A critic's example: a boss the player had just beaten was waiting in the lounge and said, "The next time we fight, you better finish me off." Story moves forward on a loss as well as a win. ([GameSpot](https://gamespot.com/articles/hades-changes-what-it-means-to-be-a-roguelike/1100-6483420/), read)
- "You almost want to lose so that you can get back to the House of Hades." Lasting upgrades are bought "with the hall's contractor or at Zagreus' bedroom mirror." ([AV Club](https://www.avclub.com/hades-and-failure), read)
- People "come and go into the hub, sometimes randomly and others in response to the plot." Some talk opens only after a gift of Nectar. The contractor changes future runs. ([Source Gaming](https://sourcegaming.info/2025/11/05/holism-why-hades-mattered/), read)
- Kasavin on the tone of death: games say "'You died,' like something horrible happened"; Hades aimed to "take the sting out of failure." ([Inlander](https://inlander.com/culture/hades-writer-greg-kasavin-on-how-he-made-video-game-deaths-drive-a-feel-good-story-22725237), read)

### Darkest Dungeon: the Hamlet

- Red Hook describe town as part of the stress game: "the meta-strategy of persistent stress, which dovetails into where you're putting your guys." The narrator's tone is set on purpose: "defeats are talked about almost as if they're inevitable." ([Game Developer](https://gamedeveloper.com/business/-i-darkest-dungeon-i-designing-for-despair-and-kicking-you-when-you-re-down), read)
- The Hamlet's graveyard keeps a record of the dead, which raises the stakes of each choice to press on or retreat. ([Subpixel on Medium](https://medium.com/subpixelfilms-com/finding-peace-in-darkest-dungeon-a4af3c28568e), read)
- Where it failed: late in the game, stress treatment can lock a hero away for weeks, upgrades need "a massive amount of repetitive farming," and the town produces "boredom and disinterest" in place of dread. The reviewer points to XCOM, where soldiers are rarely out "for more than two consecutive missions." ([The Gemsbok](https://thegemsbok.com/darkest-dungeon), read)
- The GDC design postmortem exists; I did not watch it. ([GDC Vault](https://gdcvault.com/play/1023089/Darkest-Dungeon-A-Design), seen only)

### Diablo: Tristram, the Rogue Encampment, later towns

- Facts I could source: Diablo II towns are "safe havens"; they hold the stash, a waypoint, and people who "buy, sell, or gamble items." ([PureDiablo wiki](https://purediablo.com/d2wiki/Town), read) Cain's lore is optional: "if you follow Deckard Cain's advice and spend some time listening, you'll be treated to plenty of engaging lore." ([GameBanshee](https://gamebanshee.com/ax464), read)
- From my own memory of the games, not from a page: the town portal lets the player choose when to breathe, and Tristram's guitar theme is the sound of that breath. I found no designer saying so on a page I opened. Two Diablo history pages I read ([Game Developer](https://gamedeveloper.com/design/7-design-lessons-from-the-history-of-diablo), [USgamer](https://www.usgamer.net/articles/in-their-own-words-an-oral-history-of-diablo-ii-with-david-brevik-max-schaefer-and-erich-schaefer)) say nothing about towns.
- Diablo IV shows the failure. In Season 12 the hub spread its vendors out. Players: "I just want to dismantle trash closer than running around town for a minute." Many went to a different town with a tighter layout. ([Icy Veins](https://www.icy-veins.com/d4/news/diablo-4-season-12-vendors-too-far-apart/), read) At launch the stash stood in one town only, and going there "just to use the stash was a waste of time." ([VideoGamer](https://www.videogamer.com/news/diablo-4-players-tired-of-having-to-teleport-just-to-access-storage-system/), read)
- Diablo Immortal shows a second failure. A popular guide lists a 10-task daily routine; at least 4 of the 10 start in Westmarch, the hub. The hub is where the day's errands are handed out. ([Icy Veins](https://icy-veins.com/diablo-immortal/1-hour-daily-to-do-list), read)

### Monster Hunter: the village and the meal

- The best source is a complaint about its loss. In Wilds, cooking moved to a menu you can open anywhere. PC Gamer's Morgan Park: "the magic of the Meowscular Chef was the ritual." The chef was the last stop before a hunt, "like a parent waiting by the front door with a lunchbox." The new system is "practical, convenient... But it's not warm, fun, or social." ([PC Gamer](https://pcgamer.com/games/action/monster-hunter-wilds-new-cooking-system-is-a-win-for-balance-but-theres-a-meowscular-chef-shaped-hole-in-my-heart), read)
- Small life in the hub matters to players: a cat baking bread beside the cook, in an animation close to a minute long. ([MeinMMO](https://mein-mmo.de/en/my-most-important-feature-of-monster-hunter-is-not-the-battles-but-the-small-details,1223825), read)
- Rise's village puts smithy, canteen and quest desk in one prep area. ([Nintendo Wire](https://nintendowire.com/news/2021/01/07/new-details-about-monster-hunter-rise-kamura-village-player-hub-and-characters), read)

### Dark Souls: Firelink Shrine; Elden Ring: Roundtable Hold

- Miyazaki: "Firelink Shrine serves as the hub for the game," and he wanted it to be "a very healing place." "I had an image of people gathered around the bonfire from the very beginning." ([Design Works interview, fan translation](https://darksouls.wiki.fextralife.com/Dark+Souls+1+-+Design+Works+Interview), read)
- He called bonfires "heartwarming" in a dark world, a place to "emotionally communicate." Critics call the bonfire the "physical manifestation of relief." ([Wikipedia, citing the interviews](https://en.wikipedia.org/wiki/Bonfire_(Dark_Souls)), read; the interviews themselves not opened)
- "Nearly every major NPC in the game stops by Firelink Shrine." When the fire keeper is killed the bonfire goes out and the shrine is "a hollow shell of its former self." Lighting it again feels like a win. ([TechRaptor](https://techraptor.net/gaming/features/dark-souls-firelink-shrine-core), read)
- FromSoftware artist Saori Mizuno wanted the Roundtable Hold to feel "more cozy, more welcoming, more at home," and named Firelink as the model: "you feel sort of more embraced by the atmosphere." ([PC Gamer](https://www.pcgamer.com/games/action/elden-ring-nightreign-artist-wanted-part-of-the-game-to-feel-more-cozy-more-welcoming-more-at-home-so-naturally-she-drew-on-dark-souls-for-inspiration/), read)

### Hollow Knight: Dirtmouth

- Dirtmouth starts with one resident, Elderbug, and gains up to 10 more as the player finds or rescues them. Sly opens his shop after you wake him below; Bretta comes home after her rescue; the map shop opens after the first boss. ([RogueRanker](https://rogueranker.com/dirtmouth-hollow-knight/), read) The town is "a fading town with a few shops and visiting adventurers." ([Boss Keys transcript](https://amara.org/subtitles/1YBjcP2T6VPf/en/1/download/The%20World%20Design%20of%20Hollow%20Knight%20%20Boss%20Keys.en.txt), read)

### Dead Cells, Slay the Spire, Loop Hero

- Dead Cells: a failed run still pays. "I still contributed to a greater victory by dropping a few coins into something that will help me in the long run." ([AV Club](https://www.avclub.com/even-in-death-dead-cells-lets-you-build-to-a-great), read)
- Slay the Spire: at a rest site you heal or you upgrade a card. "Every campfire is a fork." ([design notes by a fan](https://saschb2b.github.io/game-mechanics/games/slay-the-spire/design-tensions), read; no developer source found)
- Loop Hero: the camp turned into a resource wall. Buildings "require an arbitrarily high amount of resources," progress "grinds to a halt" around hour three or four, and it felt like a mobile game where "what you're paying is time." ([TechRadar](https://www.techradar.com/news/i-love-loop-hero-but-it-doesnt-respect-my-time-at-all), read) The developers' postmortem mentions the camp once and does not discuss it. ([Game Developer](https://gamedeveloper.com/design/postmortem-loop-hero), read)

### Destiny: the Tower

- Where it worked: as a wind-down. "Something of a ritual to close out the night." The same writer first found it "a weird no-man's-land that didn't ever feel important." ([NME](https://www.nme.com/features/the-connections-and-camaraderie-of-destinys-communal-tower-2676539), read)
- Where it was dead space: "Deigned a social space, there are no ways to be social." ([Game Informer, 2014](https://gameinformer.com/b/features/archive/2014/09/11/opinion-destiny-is-great-but-half-measures-hurt.aspx), read) "Very little to actually do in the Tower." ([WhatCulture](https://whatculture.com/gaming/10-ways-destiny-can-improve-right-now?page=6), read) Years later: vendors spread out, and "the default Tower is still too static," with vendors speaking lines from a story long finished. ([Game Rant](https://gamerant.com/destiny-2-tower-quality-of-life-changes-needed/), read)

### Anthem's Fort Tarsis and Andromeda's Nexus

- Anthem made the player walk slowly through its hub on purpose. Producer Mark Darrah: "We want it to feel like walking." Players pushed back in the demo and BioWare added a run for launch. ([PC Gamer](https://pcgamer.com/bioware-is-lifting-the-ban-on-running-in-anthems-fort-tarsis), read) After launch it was "still painfully slow to get around." Loadout changes sat "behind another loading screen." Talks in the fort were "usually mandatory to open up more story missions." The sum was "an overall slugging pace between missions." ([PC Gamer](https://www.pcgamer.com/au/anthems-8-biggest-problems-so-far/), read)
- Andromeda's Nexus: "basically a giant airport terminal... There's no reason for it to be this enormous." A reader: "So. Much. Walking. To places you have already been before." ([Twenty Sided](https://www.shamusyoung.com/twentysidedtale/?p=44422), read, first 100,000 characters) Patch 1.05 added a skip for the travel animations between planets. ([Windows Central](https://www.windowscentral.com/fixes-incoming-some-mass-effect-andromedas-biggest-problems), read)

### Mass Effect's Normandy, Baldur's Gate 3's camp, other ship hubs

- The Normandy becomes home through a round of visits: you go back and "do it again, and again, until you know what floor everyone's on." When crew leave, their rooms are "defined as much by absence as they were by someone's presence." ([Gizmodo](https://gizmodo.com/in-mass-effect-theres-no-place-like-home-1846686283), read)
- Outer Worlds designer Scott Hafner: companion scenes on the ship are "normal activities that people would take part in"; the captain's room fills with mementos, and "there's something satisfying about being able to grab a chunk of the game world and call it your own." Gearbox's Graeme Timmins: people on board help "you believe that this ship is alive, and not just another level." ([Wireframe](https://wireframe.raspberrypi.com/articles/theres-no-space-like-home-the-allure-of-the-video-game-spaceship-hub), read)
- Baldur's Gate 3 puts its companion drama at camp, and the camp is reached by resting. Players who rest rarely "can miss several scenes, especially early in the game." ([Kotaku](https://kotaku.com/baldurs-gate-3-rest-long-short-partial-camp-scene-1850808064), read) Good scenes behind a step players skip is a known cost of this design.

### XCOM, Cult of the Lamb, Moonlighter, Vampire Survivors

- XCOM: Firaxis called the base the "ant farm": a cutaway where you watch scientists and soldiers go about their day, and where rooms are added as the base grows. ([Game Informer](https://gameinformer.com/b/features/archive/2012/02/03/interactive-ant-farm-exploring-xcom-s-hq.aspx), read; paraphrase, no direct quotes on the page)
- Cult of the Lamb: design director Jay Armstrong: the game "only works when both sides of the game feed into the other"; when one side is weak "the whole game falls apart." ([Unity blog](https://unity.com/blog/games/recipe-behind-smash-hit-cult-of-the-lamb), read) Creative director Julian Wilton on what pulls the player home: "my followers are hungry, I'll go spend time dealing with that." ([PC Gamer](https://pcgamer.com/games/action/the-making-of-cult-of-the-lamb-a-lot-of-the-design-was-trying-to-encourage-the-player-to-be-evil), read) That pull is upkeep. It suits a base-builder. It would be a chore in a crawler.
- Moonlighter: the shop half is "not so tedious as a chore but not quite demanding enough to pose a challenge." ([PC Gamer](https://www.pcgamer.com/moonlighter-review/), read) A second half that asks for time and gives no real decision is thin.
- Vampire Survivors: no place at all. Between runs there is a menu where gold buys lasting power-ups, and runs last 15 to 30 minutes. The phone version scored 91 on Metacritic. ([Wikipedia](https://en.wikipedia.org/wiki/Vampire_Survivors), read) A menu can carry the whole between-run job on a phone if it is fast.

---

## Part 2. What makes a camp good: ten principles

**1. The camp is the breath between two tensions.**
The dungeon winds the player up; the camp lets go. The contrast has to be felt in the first second: light, sound, stillness.
Proof: Firelink ("a very healing place"); the bonfire as "physical manifestation of relief"; the Roundtable Hold built to feel "more at home" ([Design Works](https://darksouls.wiki.fextralife.com/Dark+Souls+1+-+Design+Works+Interview), [PC Gamer](https://www.pcgamer.com/games/action/elden-ring-nightreign-artist-wanted-part-of-the-game-to-feel-more-cozy-more-welcoming-more-at-home-so-naturally-she-drew-on-dark-souls-for-inspiration/)).
Prevents: a hub that reads as one more menu, and a game with no rest in it.

**2. Loss turns into progress here.**
The moment after death decides whether the player plays again. The camp must hand something back at once: a stronger hero, a new line, a thing to spend.
Proof: Hades ("every run counts"; "take the pain out of dying"), Dead Cells ([Tom's Guide](https://www.tomsguide.com/features/hades-exclusive-interview-supergiant), [AV Club](https://www.avclub.com/even-in-death-dead-cells-lets-you-build-to-a-great)). Cult of the Lamb adds the rule that both halves must feed each other ([Unity](https://unity.com/blog/games/recipe-behind-smash-hit-cult-of-the-lamb)).
Prevents: quitting on the death screen.

**3. People there notice what you just did.**
A line about the floor you died on is worth more than ten lines of lore. The player should feel watched over.
Proof: Hades ("the game is paying attention"; the beaten boss in the lounge), the Normandy rounds ([Game Developer](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death), [Gizmodo](https://gizmodo.com/in-mass-effect-theres-no-place-like-home-1846686283)).
Prevents: vendors as vending machines; Destiny's Tower, where vendors repeat lines from a finished story ([Game Rant](https://gamerant.com/destiny-2-tower-quality-of-life-changes-needed/)).

**4. The camp shows your progress on its face.**
The place should look different at hour five than at minute five, and the change should come from what the player did. Absence counts as much as arrival.
Proof: Dirtmouth (1 resident, then up to 10 more), Firelink (the fire dies and is relit), XCOM's ant farm, the captain's room of mementos ([RogueRanker](https://rogueranker.com/dirtmouth-hollow-knight/), [TechRaptor](https://techraptor.net/gaming/features/dark-souls-firelink-shrine-core), [Wireframe](https://wireframe.raspberrypi.com/articles/theres-no-space-like-home-the-allure-of-the-video-game-spaceship-hub)).
Prevents: the static hub; progress that lives only in numbers.

**5. Leaving is a small ritual with one real choice.**
The last act before going out should be chosen and should matter for this run only. One choice is enough.
Proof: the Monster Hunter meal ("the magic... was the ritual"), the Slay the Spire campfire ("every campfire is a fork") ([PC Gamer](https://pcgamer.com/games/action/monster-hunter-wilds-new-cooking-system-is-a-win-for-balance-but-theres-a-meowscular-chef-shaped-hole-in-my-heart), [design notes](https://saschb2b.github.io/game-mechanics/games/slay-the-spire/design-tensions)).
Prevents: a camp with nothing to decide; and the opposite, prep as a checklist. Moonlighter's shop shows the middle failure: time spent, no decision ([PC Gamer](https://www.pcgamer.com/moonlighter-review/)).

**6. The way back into play is short and never moves.**
The player who wants to go must be able to go in one tap, from the same spot, every time. Everything else is optional.
Proof by failure: Anthem's "slugging pace between missions"; Andromeda patching in a skip ([PC Gamer](https://www.pcgamer.com/au/anthems-8-biggest-problems-so-far/), [Windows Central](https://www.windowscentral.com/fixes-incoming-some-mass-effect-andromedas-biggest-problems)). Proof by success: Vampire Survivors' menu ([Wikipedia](https://en.wikipedia.org/wiki/Vampire_Survivors)).
Prevents: the hub as a toll gate.

**7. The space is as small as the fiction allows. No walking.**
Every step between two services is a cost paid on every visit. On a phone the right amount of walking is none: one picture, tap spots.
Proof by failure: Fort Tarsis ("We want it to feel like walking"), the Nexus ("So. Much. Walking."), Diablo IV's spread-out hub ("running around town for a minute") ([PC Gamer](https://pcgamer.com/bioware-is-lifting-the-ban-on-running-in-anthems-fort-tarsis), [Twenty Sided](https://www.shamusyoung.com/twentysidedtale/?p=44422), [Icy Veins](https://www.icy-veins.com/d4/news/diablo-4-season-12-vendors-too-far-apart/)).
Prevents: space used as padding.

**8. Staying is optional and rewarded; it is never required and never hidden.**
The talk, the lore and the small scenes should sit one tap away and cost nothing to skip. The player should also be able to see that they are there.
Proof: Cain's optional lore ([GameBanshee](https://gamebanshee.com/ax464)). Proof by failure on both sides: Anthem's talks "mandatory to open up more story missions" ([PC Gamer](https://www.pcgamer.com/au/anthems-8-biggest-problems-so-far/)); Baldur's Gate 3 players missing camp scenes because they did not rest ([Kotaku](https://kotaku.com/baldurs-gate-3-rest-long-short-partial-camp-scene-1850808064)).
Prevents: forced reading, and good writing nobody sees.

**9. No chores, no timers, no upkeep.**
Nothing at camp should need doing because a clock or a list says so. A camp that hands out errands becomes a job.
Proof by failure: Diablo Immortal's 10-task day, 4 of them from the hub; Darkest Dungeon's late Hamlet ("boredom and disinterest"); Loop Hero's camp ("what you're paying is time") ([Icy Veins](https://icy-veins.com/diablo-immortal/1-hour-daily-to-do-list), [The Gemsbok](https://thegemsbok.com/darkest-dungeon), [TechRadar](https://www.techradar.com/news/i-love-loop-hero-but-it-doesnt-respect-my-time-at-all)). Supergiant say they avoided "daily login bonuses" on purpose ([Tom's Guide](https://www.tomsguide.com/features/hades-exclusive-interview-supergiant)).
Prevents: dread of going home.

**10. Warmth is built from sound, light and small life.**
A fire that crackles, people who shift and breathe, one small thing happening that has no use. These carry the feeling more than any system does.
Proof: the bonfire ("heartwarming"), the cat baking bread, people who make a ship "alive, and not just another level" ([Wikipedia](https://en.wikipedia.org/wiki/Bonfire_(Dark_Souls)), [MeinMMO](https://mein-mmo.de/en/my-most-important-feature-of-monster-hunter-is-not-the-battles-but-the-small-details,1223825), [Wireframe](https://wireframe.raspberrypi.com/articles/theres-no-space-like-home-the-allure-of-the-video-game-spaceship-hub)).
Prevents: a hub that is a menu with a picture behind it.

**A note on phones.** A walkable hub costs thumb travel, screen space and art. A pure menu costs warmth. The middle form is one painted scene with tap spots and a fixed way out. Emberdeep already has that form, so the work left is inside it.

---

## Part 3. Emberdeep's camp today (3.12.0)

### When the player is at camp

- Every sitting starts there. Continue on the title screen calls `enterCamp()`.
- After every death. The death screen has one button, "Wake at camp."
- By choice from a floor: the Camp button, tapped twice within 2.5 seconds.
- A player who keeps taking the stairs never sees the camp between floors. The stairs button reads "Descend to floor N" and goes straight on.

So the camp is the start screen and the place deaths land. How often a living hero comes up by choice is unknown; the play log counts camp seconds and runs but nobody has played this build.

### Taps

| From | To play | Taps |
|---|---|---|
| App open | First floor | 2 (Continue, Descend) |
| Death | Next floor | 2 (Wake at camp, Descend) |
| Camp | Next floor | 1 (Descend); 2 from floor 19 on, when a boon pick opens first |
| Mid-floor | Camp | 2 (Camp, Camp) |

I confirmed the death row by tapping it in the harness on a floor-12 hero: after one tap on Descend the game was on floor 12 with no card open. The boon row is from code (`boonGate`); the harness turns boons off.

### What is on the first screen

One scrolling page under a tab strip, with a currency bar pinned at the bottom. Measured at 390 x 844:

| | New hero | Floor 12 | After an ending |
|---|---|---|---|
| Tabs | 7 | 10 | 10 |
| Things to tap on the first screen | 14 | 24 | 24 |
| Plates on the painting | 4 | 7 | 7 |
| Words before the Descend button | 56 | 78 | 68 |
| Descend button, top to bottom (px of 844) | 689 to 728 | 755 to 794 | 716 to 754 |
| Page height in screens | 2.4 | 2.7 | 3.6 |

The tab strip scrolls sideways; about six tabs fit, so at floor 12 four are off the right edge. The currency bar starts near 800 px, so at floor 12 the Descend button clears it by a few pixels.

Top to bottom, the page is:

1. **The painting** (about 60% of the first screen). The Last Fire: forge on the left, trader's stall on the right, fire in the middle, stash chest, Chronicle lectern, the dark stair mouth along the bottom. Dagna, Merrow and Lucky are drawn on it and breathe in two frames. The hero stands by the fire in the gear they wear. Plates: Pack, Stash, Chronicle, Lucky from the start; Forge and Trader from floor 8; Trophies once the hall holds one. A speech bubble marks who has a word. The fire glows and throws embers (CSS).
2. **One italic line** under the painting, only after an ending.
3. **"At the fire."** One line from one of the three, picked by what just happened. A tap gives up to two more. Under it, Lucky's bet row with "Take the bet."
4. **The stair slab.** Floor picker (−5, −, +, +5), Descend, a Codex button from floor 10, and a line: "Deepest floor reached: N. A boss guards every fifth floor. Dying costs a tenth of your gold."
5. **"Last run: 40 kills · 2 floors descended · +210 gold."** Plain text, below the stair slab, off the first screen.
6. **"Now open" notes**, when a system has just opened.
7. **The Descent.** A bar (floor N of 25), the chapter question, buttons to the Chronicle and the Trophy hall.
8. **"The camp is safe ground."** A 50-word explainer, shown on every visit for the life of the hero.
9. **Dread, Daily trial, Rifts** (from floors 20, 20, 18).
10. **Bounty board.** Three bounties; Claim, or Swap for gold.
11. **Four power numbers**, then **kills, bosses, deaths, bag count**, then one more hint line.

### What changes over a playthrough

- **Tabs**: 7, then 9 at floor 8 (Forge, Trade), then 10 at floor 11 (Gems).
- **Plates**: 4, then 6 at floor 8, then 7 with the first trophy.
- **The fire line**: about 200 lines across the three (Dagna 64, Merrow 61, Lucky 75, by my count of `who:` entries in the three text files). Conditions include: died or lived, the floor, the killer, a boss kill, a new deepest floor, a legendary found, an echo found, an omen, a bet won or lost, class, death count, the ending. A line heard is not heard again for 10 visits.
- **Lucky's bet**: from floor 3. "You will not reach floor N" (start floor + 2, never 13). It costs nothing. It pays gold, or Arcane Dust once the forge is open. Three paid a day.
- **Lucky becomes Pell** once the player names him in the Ledger: the plate changes, and he confesses in eight beats, one per visit.
- **Candles**: up to nine along the stair edge, one per member of the Company found.
- **Keepsakes**: up to five small objects on the painting (Orrin's oath stone, the waking bell, Ysolde's lantern, the Archivist's record, an opened link). Tap one for a line. They come from naming truths in the Ledger, so they arrive late.
- **After an ending**: the fire is bigger and warmer (Carry), smaller and blue-lit with her lantern hung up (Keep), or steady and pale (Kindle). One line under the painting and one under Descend say what the world is now.
- **The Chronicle plate** shows a count of unread notes.
- **What does not change**: the painting itself, who is there, and where they stand. Dagna and Merrow are drawn from the first visit, seven floors before the player can use the forge or the stall. Nobody arrives and nobody leaves.

### What there is to decide at camp

- Which floor to start on (any floor reached).
- Whether to take the bet. It is free, so the answer is always yes.
- Gear work: temper or reroll (floor 8), sell (8), buy gear and flask upgrades (12), gamble dust for a piece (17), bind Codex powers (10).
- Build: attribute points, skill points (3), runes (6), talents (13). Respec is free at camp.
- Bounties: claim, or pay gold to swap one.
- End game: Dread level, rifts, the daily trial.

Nothing on that list is chosen for this descent alone. The one per-run choice in the game, the Ember boon, opens at floor 19 and appears after Descend is tapped. Before floor 8 a new hero has two things to do at camp: read a line and go down.

### Sound

Camp has its own music setting: the same chords as the dungeon, slower, with every other note left out. I searched the code for a fire or room sound and found none. Taking a bet plays a coin sound. Lines at the fire make no sound that I found.

### Dead weight

- The "safe ground" explainer (50 words) and the "Deepest floor reached" line (16 words) repeat on every visit.
- The four power numbers and the kills-bosses-deaths-bag row repeat what the Hero tab shows.
- The closing hint ("Forge tempers and rerolls gear. Trade sells and buys.") describes two tabs the player has already used.
- Five places can be reached two ways from the first screen: Forge, Trade, Bag, Stash and Chronicle are each a tab and a plate. The Chronicle has a third door in the Descent slab. The Trophy hall has two.
- The "Last run" line is the camp's only account of what the run earned. It sits below the fold in small plain text.
- Lucky's row on a new hero's first visit ("No odds for you yet") takes three lines of the first screen and offers nothing.
- The bounty board shows a new hero three "Swap 35g" buttons when they hold 50 gold.
- Daily trial, Rifts and Dread, the reasons a finished hero comes back, sit on screens two and three.

### One layout fault

The Descend button moves. On a quiet visit its top edge is at 689 to 755 px. When the player taps the fire line for more, the slab grows and pushes Descend off the first screen (`voices-camp-plates.png`, `meant-camp-kindle.png`: the floor picker starts at the very bottom). The reward for staying is that the way out slides away.

---

## Part 4. Scores and what to do

### Scores

| # | Principle | Score | Evidence |
|---|---|---|---|
| 1 | Breath between tensions | Fair | Painting, glow and slower music mark the change; no fire sound, and under the painting sit 2.4 to 3.6 screens of slabs. |
| 2 | Loss turns into progress | Fair | A death gets a whisper and a line that names the floor; what the run earned is one plain line below the fold, and before floor 8 there is nothing to spend it on. |
| 3 | People who notice | Strong | About 200 lines keyed to what just happened, one per visit, no repeat for 10 visits. Unplayed. |
| 4 | Shows progress on its face | Fair | Plates, 9 candles, 5 keepsakes, three ending looks, the hero in current gear; nothing visible changes on floors 1 to 7, and nobody arrives or leaves. |
| 5 | Leaving ritual with one real choice | Weak | The only acts tied to a descent are the floor picker and a free bet. |
| 6 | Short, fixed way back | Strong, one fault | 1 tap from camp, 2 from death or app open; the button moves and can leave the first screen. |
| 7 | Small space, no walking | Strong | One painting, tap plates, no avatar to steer; five places have two doors each. |
| 8 | Staying optional, never hidden | Strong | Lines, notes and keepsakes are one tap and skippable; a bubble and a count show they are there. |
| 9 | No chores, timers, upkeep | Fair | Nothing decays and nothing waits on a clock; the bounty board, the daily trial with its streak and "3 paid bets a day" are list-and-cap devices, and two explainers repeat for good. |
| 10 | Warmth from sound, light, small life | Fair | Glow, embers, breathing people; silent fire, silent voices, and only Lucky answers a tap on his figure. |

Four strong, five fair, one weak. The form is right. The weak spots are the leaving ritual, the first seven floors, the account of a run, and sound.

### Quick wins (code only, about a day each or less)

**Q1. Fix Descend in place and cut the page.** *(first)*
- The player sees: a bar pinned above the currency bar on the Camp tab, "Descend · Floor 12," always in the same spot. The floor picker stays in its slab. Gone from the page: the "Deepest floor" line, the four power numbers, the kills row, the closing hint. The "safe ground" explainer shows on the first three visits only (`cv.n` already counts visits) and stays in the Guide. Dread, Daily trial and Rifts move up to sit right under the stair slab.
- Why: principles 6 and 9. Anthem and Andromeda lost players between missions; Vampire Survivors proves a fixed, fast exit on a phone.
- Risk: on a short phone (667 px tall) the bar may cover the fire line. Test at 375 x 667 before shipping.
- Tell: page height falls from 2.4 to 3.6 screens to about 1.5 to 2.5. The Descend box is inside the first screen in every state the tests build, including after two "more" taps.

**Q2. The receipt at the fire.** *(second)*
- The player sees: the first line of the "At the fire" slab is what came up with them. After a death: "You came up with: level 14 (+1), 310 gold, 1 echo, floor 12 reached for the first time." After a live return the same, plus "+210 gold" in place of the dropped tenth. Four items at most. The old "Last run" line goes.
- Why: principle 2. Hades' "every run counts"; Dead Cells' "I still contributed."
- Risk: numbers in the quiet place. Keep it to one line in the small gold type the slab's heading uses.
- Tell: in the play log, the share of sittings whose `end` is "death screen" or "camp" straight after a death should fall.

**Q3. A fire you can hear.** *(third)*
- The player sees and hears: a low crackle with a pop now and then while the Camp tab is open, made from the noise buffer the audio code already has. Music drops a little under it. A soft thump on arrival.
- Why: principles 1 and 10. The bonfire is "the physical manifestation of relief," and much of that is its sound.
- Risk: made-up noise can sound like static on a phone speaker. Put it under the existing sound switch and listen on a phone before it ships.
- Tell: Kevin's ear. No number will say.

**Q4. A tally at the stair.** *(fourth)*
- The player sees: scratch marks on the stone by the stair mouth, one for each floor reached, every fifth struck through when its boss falls. 25 marks fill the row. A tap gives one line ("Dagna cuts one each time you go deeper"). Drawn in CSS, no art.
- Why: principle 4. Dirtmouth and the ant farm change from the first hour; Emberdeep's painting does not change until floor 8.
- Risk: clutter beside the nine candles. Try the left side of the stair lip; drop it if it fights the candles.
- Tell: the first visible change comes at floor 2. Count `keepsakeTap`-style taps on it.

**Q5. Tap any of the three.**
- The player sees: tapping Dagna or Merrow on the painting gives that person's next line, as tapping Lucky does now. `campPick` already takes a person.
- Why: principles 3 and 10. On the Normandy the round of visits is the ritual.
- Risk: the 200 lines run out sooner. The 10-visit rule already guards this; watch it.
- Tell: `campTap` per visit, by person.

**Q6. Two bets.**
- The player sees: Lucky offers a near bet (start + 2, today's pay) and a far bet (start + 4, three times the pay). Take one. Still no stake.
- Why: principle 5. A free single bet is a button; two bets are a small fork.
- Risk: the far bet becomes the only one worth taking, or never worth taking. Tune from the log.
- Tell: `betTaken` split near and far. Past 80% either way, it is no choice.

### Medium (some writing, or one art sheet)

**M1. One for the stair.** *(fifth)*
- The player sees: before a descent, each of the three holds out one small thing. Dagna puts an edge on the weapon (more damage until the first boss or elite falls). Merrow fills the lamp (a wider circle of sight, or one more flask charge). Lucky, later Pell, deals a card face down (a random small boon, sometimes a bad one). Tap a figure to take theirs; taking one closes the other two. It lasts until the hero is back at camp. Descend works with none taken.
- Why: principle 5, and it feeds 3 and 10. This is the Monster Hunter meal and the Slay the Spire fork in Emberdeep's own people. It also gives floors 1 to 7 a reason to look at the camp.
- Needs: about 30 short lines and three effects. No art.
- Risk: balance, and overlap with Ember boons from floor 19. Keep each gift smaller than a boon. A second risk: it becomes a tap players make without looking; the face-down card is there to keep one option alive.
- Tell: share of descents with a gift taken, and the split between the three. One option above 70% means the fork has failed.

**M2. They remember where you fell.**
- The player sees: after a second death on the same floor, the line at the fire is about that floor. "Nine again. The eggs wake when you stand close. Break them from the door." One line per floor that has a rule or a boss, about 25 lines. `s.dl` already lists death floors.
- Why: principles 2 and 3. A death buys knowledge, said by someone who was watching.
- Risk: advice that spoils a discovery. Only after two deaths on that floor.
- Tell: deaths per floor on the third try.

**M3. The fire burned low while you were gone.** *(the unconventional one)*
- The player sees: opening the game after eight hours or more, the fire is down to coals and the camp is dim. One tap on the fire puts wood on; it flares, with sound, and whoever speaks says how long it has been ("Two days. Lucky had you dead."). There is no reward and no penalty, and Descend works without the tap.
- Why: every sitting starts at camp, so this is the first five seconds of every sitting. It makes principle 1 and principle 10 into something the player does with a thumb. Animal Crossing greets a returning player; this does it without the guilt (my own knowledge of that game, not from a page).
- Needs: about 12 lines, a CSS state, the fire sound from Q3.
- Risk: it can read as a scolding for being away. Keep every line glad or dry, never reproachful.
- Tell: share of sittings where the fire is the first thing tapped.

**M4. The empty crate.**
- The player sees: once, after Pell's eighth beat, his crate is empty for one visit. Merrow says where he went. Next visit he is back with a line about it. One more absence could follow the Keep ending.
- Why: principle 4. Firelink with its fire out, and rooms on the Normandy "defined... by absence."
- Risk: no bet for one visit. Acceptable once.
- Tell: nothing to measure. It is a story beat.

### Big bets

**B1. The painting is the whole camp.** Drop the tab strip at camp. The painting and its plates are the menu; Hero, Skills and System become three small marks on the hero and in a corner; bounties hang on a board in the picture; the stair mouth opens the floor picker with rifts and the daily trial as "other ways down." One screen, no scroll: painting, fire line, Descend.
- Why: principles 1, 7 and 10 all at once. It removes the two-door problem.
- Risk: large rewrite of `05-ui.js`; many tests key on tabs; Hero and Skills become harder to find. Do Q1 first and see whether the page still feels long.

**B2. Overheard scenes.** After each boss and each ending, two of the three talk to each other for three or four beats while the hero stands by. About 15 scenes.
- Why: principle 3. Camp scenes are what players remember of Baldur's Gate 3; Pell's confession already works this way.
- Risk: writing cost, and scenes nobody waits for. They must never hold Descend.

**B3. The camp painted in three states.** A bare camp for floors 1 to 7 (cold forge, shuttered stall), today's camp, and one for after the ending.
- Why: principle 4 at full strength.
- Risk: two new scene paintings, more download, and first-visit lines that name Dagna's forge would need a pass.

### What I would not add

- **A hero you walk around the camp.** Fort Tarsis and the Nexus. On a phone it costs thumb travel on every visit and buys nothing the plates do not.
- **Timers, build queues, anything that finishes later.** Darkest Dungeon's late Hamlet and Loop Hero's camp.
- **Camp buildings bought with hauled resources.** It turns descents into supply runs.
- **Gift and friendship meters.** Hades can afford them with a vast script. Three people and 200 lines would run dry, and a meter invites grinding the fire for it.
- **Daily login rewards or more daily caps.** Supergiant left them out on purpose. I would also look again at "3 paid bets a day," which is the one place the camp already talks like a mobile game.
- **Talk that must be read before Descend works.** Anthem.
- **A dice game with Lucky for gold.** It is a time sink with a house edge, and it makes the gambler a machine again just after the story made him a person.
- **More tabs.** There are ten.

### The five to do first

1. **Q1** Fix Descend in place and cut the page.
2. **Q2** The receipt at the fire.
3. **Q3** A fire you can hear.
4. **Q4** A tally at the stair.
5. **M1** One for the stair.

### The biggest risk in the top pick

A pinned Descend makes leaving a reflex. Releases 3.9 to 3.12 spent their effort on reasons to stay for ten seconds: the line, the bet, the candles, the keepsakes. A bright button that never moves may train the thumb to hit it before the eye reads anything, and the best-scoring part of the camp (principle 3) would go unseen. The guard is to keep the fire line directly above the bar, inside the first screen in every state, and to watch `campTap` and camp seconds per visit before and after.

### The case for leaving the camp alone

- Nobody has played 3.9 to 3.12. Four releases of camp work have no player behind them. More work now would be aimed at problems nobody has yet had.
- The play log already records camp seconds, runs, fire taps, bets and keepsake taps. One week of Kevin playing would say how often a living hero comes up at all. If the answer is "almost only on death," the camp is seen once every ten minutes or so and the floors deserve the next release.
- The camp scores strong on four principles and weak on one. Most hubs in the failure list were ruined by adding, and none by restraint.
- Each addition lengthens a page that is already up to 3.6 screens.

That case is sound against M1 and everything below it. It is not sound against Q1 and Q2, which remove more than they add and fix faults that show in the screenshots without any player needed: a button that moves, and a run summary nobody will scroll to. So: ship Q1 and Q2, add the fire sound if it passes a listen on a phone, then play and read the log. Decide on the tally and on One for the stair with numbers in hand.

### What I could not verify

- How any of this feels on a phone, or sounds.
- How often players visit the camp by choice, how long they stay, and whether they tap the fire line. The log can answer; it is empty for this build.
- The boon step's extra tap from floor 19 (read in code, switched off in the harness).
- My line counts (64, 61, 75) come from counting `who:` entries in three files; a few entries may be ruled out at run time.
- Designer intent for Diablo's towns, Monster Hunter's canteen and Slay the Spire's rest sites: no primary source opened.
- All quotes passed through a fetch tool's extraction. Check the page before quoting any of them outside this report.

---

## Sources

Read (opened through the fetch tool):

- [How Supergiant weaves narrative rewards into Hades' cycle of perpetual death, Game Developer](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death)
- [Hades exclusive: Supergiant explains why we love (and hate) roguelikes, Tom's Guide](https://www.tomsguide.com/features/hades-exclusive-interview-supergiant)
- [Hades changes what it means to be a roguelike, GameSpot](https://gamespot.com/articles/hades-changes-what-it-means-to-be-a-roguelike/1100-6483420/)
- [How Hades makes the case for failure, AV Club](https://www.avclub.com/hades-and-failure)
- [Holism: why Hades mattered, Source Gaming](https://sourcegaming.info/2025/11/05/holism-why-hades-mattered/)
- [Hades writer Greg Kasavin on how he made video game deaths drive a feel-good story, Inlander](https://inlander.com/culture/hades-writer-greg-kasavin-on-how-he-made-video-game-deaths-drive-a-feel-good-story-22725237)
- [Interview: developing Hades with Greg Kasavin, But Why Tho](https://butwhytho.net/2021/08/13/interview-developing-hades-with-supergiant-games-greg-kasavin) (page summary read; the interview is audio and I did not hear it; nothing used)
- [Darkest Dungeon: designing for despair, Game Developer](https://gamedeveloper.com/business/-i-darkest-dungeon-i-designing-for-despair-and-kicking-you-when-you-re-down)
- [Finding peace in Darkest Dungeon, Subpixel on Medium](https://medium.com/subpixelfilms-com/finding-peace-in-darkest-dungeon-a4af3c28568e)
- [Darkest Dungeon review, The Gemsbok](https://thegemsbok.com/darkest-dungeon)
- [Dark Souls Design Works interview, fan translation on Fextralife](https://darksouls.wiki.fextralife.com/Dark+Souls+1+-+Design+Works+Interview)
- [Dark Souls: Firelink Shrine is the core, TechRaptor](https://techraptor.net/gaming/features/dark-souls-firelink-shrine-core)
- [Bonfire (Dark Souls), Wikipedia](https://en.wikipedia.org/wiki/Bonfire_(Dark_Souls))
- [Elden Ring Nightreign artist on the Roundtable Hold, PC Gamer](https://www.pcgamer.com/games/action/elden-ring-nightreign-artist-wanted-part-of-the-game-to-feel-more-cozy-more-welcoming-more-at-home-so-naturally-she-drew-on-dark-souls-for-inspiration/)
- [The World Design of Hollow Knight, Boss Keys transcript](https://amara.org/subtitles/1YBjcP2T6VPf/en/1/download/The%20World%20Design%20of%20Hollow%20Knight%20%20Boss%20Keys.en.txt)
- [Dirtmouth guide, RogueRanker](https://rogueranker.com/dirtmouth-hollow-knight/)
- [Monster Hunter Wilds' new cooking system, PC Gamer](https://pcgamer.com/games/action/monster-hunter-wilds-new-cooking-system-is-a-win-for-balance-but-theres-a-meowscular-chef-shaped-hole-in-my-heart)
- [My most important feature of Monster Hunter is the small details, MeinMMO](https://mein-mmo.de/en/my-most-important-feature-of-monster-hunter-is-not-the-battles-but-the-small-details,1223825)
- [Monster Hunter Rise: Kamura Village, Nintendo Wire](https://nintendowire.com/news/2021/01/07/new-details-about-monster-hunter-rise-kamura-village-player-hub-and-characters)
- [Even in death Dead Cells lets you build to a greater victory, AV Club](https://www.avclub.com/even-in-death-dead-cells-lets-you-build-to-a-great)
- [Dead Cells designer interview, Game Informer](https://www.gameinformer.com/interview/2018/12/30/dead-cells-designer-discusses-scrapped-ideas-roguelikes-and-the-potential-for) (nothing used)
- [Slay the Spire design tensions, fan notes](https://saschb2b.github.io/game-mechanics/games/slay-the-spire/design-tensions)
- [I love Loop Hero, but it doesn't respect my time at all, TechRadar](https://www.techradar.com/news/i-love-loop-hero-but-it-doesnt-respect-my-time-at-all)
- [Postmortem: Loop Hero, Game Developer](https://gamedeveloper.com/design/postmortem-loop-hero)
- [The connections and camaraderie of Destiny's communal Tower, NME](https://www.nme.com/features/the-connections-and-camaraderie-of-destinys-communal-tower-2676539)
- [Opinion: Destiny is great, but half measures hurt, Game Informer](https://gameinformer.com/b/features/archive/2014/09/11/opinion-destiny-is-great-but-half-measures-hurt.aspx)
- [10 ways Destiny can improve right now, WhatCulture](https://whatculture.com/gaming/10-ways-destiny-can-improve-right-now?page=6)
- [Destiny 2 Tower quality-of-life changes needed, Game Rant](https://gamerant.com/destiny-2-tower-quality-of-life-changes-needed/)
- [BioWare is lifting the ban on running in Anthem's Fort Tarsis, PC Gamer](https://pcgamer.com/bioware-is-lifting-the-ban-on-running-in-anthems-fort-tarsis)
- [Anthem's 8 biggest problems so far, PC Gamer](https://www.pcgamer.com/au/anthems-8-biggest-problems-so-far/)
- [Andromeda part 8: the Nexus, Twenty Sided](https://www.shamusyoung.com/twentysidedtale/?p=44422) (first 100,000 characters)
- [Fixes incoming for some of Mass Effect: Andromeda's biggest problems, Windows Central](https://www.windowscentral.com/fixes-incoming-some-mass-effect-andromedas-biggest-problems)
- [In Mass Effect, there's no place like home, Gizmodo](https://gizmodo.com/in-mass-effect-theres-no-place-like-home-1846686283)
- [There's no space like home: the video game spaceship hub, Wireframe](https://wireframe.raspberrypi.com/articles/theres-no-space-like-home-the-allure-of-the-video-game-spaceship-hub)
- [Baldur's Gate 3: rest and camp scenes, Kotaku](https://kotaku.com/baldurs-gate-3-rest-long-short-partial-camp-scene-1850808064)
- [Baldur's Gate 3 playtesters skipped hours of content, GamesRadar](https://gamesradar.com/baldurs-gate-3-devs-greatest-challenge-was-playtesters-who-skipped-hours-of-content-and-could-never-get-laid-oh-god-this-is-the-worst-thing-that-can-happen-in-an-rpg) (nothing used)
- [Interactive ant farm: exploring XCOM's HQ, Game Informer](https://gameinformer.com/b/features/archive/2012/02/03/interactive-ant-farm-exploring-xcom-s-hq.aspx)
- [The recipe behind Cult of the Lamb, Unity blog](https://unity.com/blog/games/recipe-behind-smash-hit-cult-of-the-lamb)
- [The making of Cult of the Lamb, PC Gamer](https://pcgamer.com/games/action/the-making-of-cult-of-the-lamb-a-lot-of-the-design-was-trying-to-encourage-the-player-to-be-evil)
- [Moonlighter review, PC Gamer](https://www.pcgamer.com/moonlighter-review/)
- [Vampire Survivors, Wikipedia](https://en.wikipedia.org/wiki/Vampire_Survivors)
- [Town, PureDiablo Diablo 2 wiki](https://purediablo.com/d2wiki/Town)
- [Diablo II retrospective, GameBanshee](https://gamebanshee.com/ax464)
- [7 design lessons from the history of Diablo, Game Developer](https://gamedeveloper.com/design/7-design-lessons-from-the-history-of-diablo) (nothing on towns; nothing used)
- [An oral history of Diablo II, USgamer](https://www.usgamer.net/articles/in-their-own-words-an-oral-history-of-diablo-ii-with-david-brevik-max-schaefer-and-erich-schaefer) (nothing on towns; nothing used)
- [Why are Diablo 4 Season 12 vendors so far apart?, Icy Veins](https://www.icy-veins.com/d4/news/diablo-4-season-12-vendors-too-far-apart/)
- [Diablo 4 players tired of having to teleport to access storage, VideoGamer](https://www.videogamer.com/news/diablo-4-players-tired-of-having-to-teleport-just-to-access-storage-system/)
- [1-hour daily to-do list in Diablo Immortal, Icy Veins](https://icy-veins.com/diablo-immortal/1-hour-daily-to-do-list)
- [Why Diablo Immortal does (and doesn't) deserve all the hate, Den of Geek](https://www.denofgeek.com/games/diablo-immortal-controversies-review-bombs-explained/) (nothing on chores; nothing used)

Seen only (in search results or cited by a page I read; not opened):

- [Darkest Dungeon: A Design Postmortem, GDC Vault](https://gdcvault.com/play/1023089/Darkest-Dungeon-A-Design)
- [Watch Greg Kasavin discuss the development of Hades, Game Developer](https://gamedeveloper.com/design/watch-greg-kasavin-discuss-the-development-of-supergiant-games-i-hades-i-)
- [Roguelikes and narrative design: Greg Kasavin on the GDC Podcast](https://gdconf.com/news/roguelikes-and-narrative-design-hades-creative-director-greg-kasavin-gdc-podcast-ep-16)
- Kasavin's Rock Paper Shotgun interview, quoted by the Game Developer page above (no link seen)
- [An interview with FromSoftware's Hidetaka Miyazaki, PlayStation Blog](https://blog.playstation.com/2022/01/28/an-interview-with-fromsoftwares-hidetaka-miyazki/)
- [Iwata Asks: Monster Hunter Tri, Nintendo](https://www.nintendo.co.uk/Iwata-Asks/Iwata-Asks-Monster-Hunter-Tri/Iwata-Asks-Monster-Hunter-Tri/1-An-Online-Game-Anyone-Can-Play/1-An-Online-Game-Anyone-Can-Play-211445.html) (redirect, not followed)
- [How Vampire Survivors built a genre, Epic Games Store](https://store.epicgames.com/news/vampire-survivors-built-genre-autoshooter-bullet-heaven) (fetch failed)
- [Road to the IGF: Slay the Spire, Game Developer](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)
- [XCOM: Enemy Unknown, dissecting the strategic layer, GameSpot](https://www.gamespot.com/articles/xcom-enemy-unknown-dissecting-the-strategic-layer/1100-6390815/)
