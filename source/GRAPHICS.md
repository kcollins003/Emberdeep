# Emberdeep 3.9.0: graphics analysis

Written 2026-12-08 for Kevin. Goal: find what could look better, and how to get more out of the art and animation we already paid for.
Nothing in `src/`, `art/` or `test/` was changed. Screenshots are in `shots/gfx-*.png` (390 x 844, 2x, headless Chrome, the same harness the tests use).

Status: complete. Part 1 is the inventory and where each picture is used, part 2 what I saw on screen, part 3 the recommendations in three tiers, part 4 quick bugs, and at the end the eight to do first.

---

## Part 1. What the game ships, and where each piece is used

How I counted: a script read `art/out/*.webp`, `art/anim/manifest.json` and `art/scene/manifest.json`, then searched `src/*.js`, `style.css` and `index.tpl.html` for every key. Keys built in code (`'s_' + id`, `'t' + ti + '_f0'`, `'f_' + id`, `'r_' + power`) were followed by hand to the tables that feed them (`SKILLS`, `THEMES`, `ECHO_FACE`, `BOSS_FACE`, `CAMP_PEOPLE`, `LEGENDS`, `BOONS`, `SETS`, `TROPHIES`, `DRESS`).

### 1.1 Totals

| Where | Count | Size on disk | How it loads |
|---|---|---|---|
| `art/out/*.webp` (embedded in the page as `ART_SRC`) | 279 keys | 1.89 MB | all at start, cut into canvases by `artLoad` |
| `art/anim/*.webp` (lazy, `ANIM_SRC`) | 41 atlases + 4 hero masks, 1,048 frames | 6.2 MB | per floor, `animLoad` / `animZone` |
| `art/scene/*.webp` (lazy, `SCENE_SRC`) | 15 files, 4 of them atlases with 116 cells | 0.94 MB | on demand, `sceneLoad` / `atlasPic` |

Decoded memory measured in a Hellforge fight with a conjurer (`animMem()`): **38 MB** of animation canvases (17 atlases live). This is the budget any new idea must respect on an iPhone.

### 1.2 Embedded keys (`art/out`), by family

| Family | Keys | Size | Used where (function) | Verdict |
|---|---|---|---|---|
| Monster four-pose strips: `archer bat bloat boneking broodmother demon ghost goblin golem horror hound imp lich mage ogre rat shaman skel slime spider wisp yeti ysolde zombie` | 24 (+`wisp`) | 736 KB | `artFor` in `04b-flair.js`: only a fallback until the animation atlas arrives, or offline. `wisp` is the real art for the Chained Spark and the spark ally. | The biggest embedded family, seen for a second per floor. Underused (see 3.A). |
| Hero strips: `hero_warrior hero_rogue hero_sorcerer hero_conjurer` each with `_l` and `_h` | 12 | 164 KB | `heroArt` (fallback pose), `heroDollURL` (Bag and Hero tab doll), title origin buttons (`showTitle`, `artURL('hero_' + k)`), and `hero_warrior` tinted for Hollows, Tam, Wren, Odo and the Keepers (`artFor`, `k === 'hero'`). | Used. |
| Tiles `t0..t4` x `_f0.._f3 _w0 _w1 _c0.._c2 _k0 _k1 _ke` | 60 | 71 KB | `tilesFor` in `04-render.js` | Used. |
| Props `p_*` | 22 | 106 KB | `render` (chests, barrels, shrine, stairs, spikes, vent, coin), `storyDrawProp` in `03b-story.js` (echo, braziers, bell, remains bag, statue, hourglass, lamps, graves), `ART_OWN` (eggs, anchor) | All used, once each. |
| Room dressing `d_*` | 32 | 148 KB | `DRESS` table in `01-data.js`, drawn by `flairDressS` | **`d_well` is never placed** (defined at `01-data.js:419`, in no room kind). The rest only appear as random room dressing. |
| Floor decals `g_*` | 16 | 48 KB | `DRESS` floor lists, `DRESS_LAIR`, `flairDressG` | Only random dressing. Never under a story prop. |
| Effects `fx_*` | 21 | 204 KB | `fxKey`, `fxDraw`, `flairProjs`, `flairFx` in `04b-flair.js` | **`fx_p_flask` is never drawn.** |
| Item icons `i_*` (with `_l` / `_h` looks) | 41 | 148 KB | `itemKey`, `iconOf`, loot on the floor, weapon in hand, off-hand, bag cells, doll | Used. **Not on the item card itself.** `i_scrap` is asked for (`04-render.js:243`) but does not exist, so scrap falls back to a grey-tinted gem. |
| Skill icons `s_*` | 32 | 130 KB | `skillPic` in `05-ui.js`: skill buttons, skill tree, bar list, skill boons | Used. Not on the HUD buff chips, not on talents. |
| Elite badges `m_*` | 9 | 25 KB | `render`, over elite names, 15 CSS px each | Used, but drawn too small to read at arm's length. |
| Interface `ui_panel ui_parch ui_btn ui_btng ui_disc ui_bar ui_ring ui_banner` | 8 | 111 KB | CSS variables (`style.css` 402 to 595), `UI_RING` for the orbs (`orb`), `UI_BANNER` for the boss entrance only (`flairIntroDraw`) | `ui_banner` is used for one moment per boss. `ui_ring` only frames the two orbs. |
| `bg_title` | 1 | 56 KB | title screen CSS (`#title.painted`) | Title only. |

### 1.3 Animation atlases (`art/anim/manifest.json`)

| Group | Atlases | Acts and frames | Who uses them |
|---|---|---|---|
| 24 monsters (`goblin skel zombie archer rat spider mage shaman ogre yeti slime ghost hound imp demon horror bloat golem bat` + own bodies `wolf frozen shade lurker sapper`) | 24, 16 frames each, cells 136 to 208 px | idle 2, cast 2, walk 4, attack 4, hit 1, death 4 (shares frame 12 with hit) | Shared bodies are tinted: `mage` serves Cultist, Void Mage, Necromancer, Grave Priest; `hound` serves Hellhound, Snow Stalker and the companion pet; `goblin` serves Goblin and Hoarder; `ghost` serves Ice Wraith; `spider` serves Cave Spider and Hatchling; `ogre` serves Ogre and the fallback of the summoned golem. |
| 5 bosses (`boneking broodmother lich pitlord ysolde`) | 5, 32 frames, cells 240 to 288 px, 396 to 495 KB each | idle 4, attack 6, cast 6, walk 8, hit 2, death 6 | Only in their own fight, and the corpse after. |
| 4 heroes x 3 tiers (`hero_<class>`, `_l`, `_h`) + 4 masks (`_m`) | 12 + 4, 42 frames, cells 136 / 144 px | idle 4, walk 8, hit 2, cast 6, death 6, roll 4, slash 4, chop 4, thrust 4 | The player (`heroAnim`, `heroFrame` mixes tiers by worn gear), the death scene (`showDeath`). `hero_warrior` unmixed also draws Hollows and the Company. |

How each act is triggered today (`animPick`, `heroPick` in `04c-anim.js`):

- **Monster idle**: 2 frames at 520 ms. This is the stiffest thing on screen; every monster that has not seen you breathes in two steps.
- **Monster cast** (2 frames): only (a) 0.46 s when it first notices you, (b) a Bloat's fuse, (c) a summoner's summon or a healer's heal (`castAt` in `03-world.js:1272/1276`). Ranged casters (Imp, Ice Wraith, Void Mage, Goblin Shaman) fire with their attack frames, never their cast frames.
- **Monster hit** (1 frame): fine for monsters. **Boss hit** (2 frames): only while the boss is stunned (`e.boss && e.stunT > 0`), so most players never see a boss flinch.
- **Boss cast** (6 frames): boss moves and the entrance roar. Good.
- **Hero roll, slash, chop, thrust, cast, hit, death**: all used. **Whirlwind** freezes one frame (`slash[2]`) while the code spins the sprite. **Leap** uses two chop frames.
- **Hollows, Tam, Wren, Odo, Keepers** use the `hero_warrior` atlas, which has no `attack` act, so `animPick` never shows them striking (`atk` is undefined, all attack branches are skipped). They lunge with code only, and they are all warriors whatever class the player is.
- **Death frames**: every monster's last death frame lies on the floor for 22 s (`animBody`, `flairBodies`); bosses stay. Used well.
- Nothing from any atlas is used outside the dungeon, except the hero's last death frame on the death scene.

Memory note: `animZone` lets go of monster atlases after two floors, but never of hero atlases (`!ANIMS[k].M.hero`). A player who changes class, or meets Hollows (warrior atlas) as a rogue, keeps three extra 42-frame atlases (about 9 MB decoded) for the rest of the session.

### 1.4 Scene files (`art/scene/manifest.json`)

| Scene | Size | Used where | Verdict |
|---|---|---|---|
| `camp` | 48 KB | Camp tab painting (`TABS.camp`, `campScene`) | Used, but seven name plates cover much of it. |
| `zone0..zone4` | 31 to 46 KB each | Zone arrival card (`zoneCard`, `zoneShow`), the floor-picker slab in camp once a zone is seen (`05-ui.js:230`) | Two places, both short. Not in the Chronicle, not on the title. |
| `death` | 37 KB | Death screen (`showDeath`) | Used. |
| `end`, `end_carry`, `end_keep`, `end_kindle` | 17 to 34 KB | Finale modal (`finModalHTML`, `finPic`), Chronicle after a win | Used. |
| `hall` | 63 KB | Trophy Hall modal only | Single use. |
| `faces` atlas, 16 cells: `f_ysolde f_orrin f_keeper f_pell f_tam f_wren f_odo f_wright f_lich f_smithking f_brood f_pitlord f_boneking f_smith f_trader f_gambler` | 107 KB | `facePic`: lore card, echo reader, Chronicle signatures and answered chapters, finale, camp "At the fire", Forge and Trade headings, Lucky's bets, Ysolde's shouts | All 16 used, but only inside HTML cards. **No face is ever drawn in the world or on the HUD** (boss bar, Company on floor 7, boss entrance banner). |
| `icons` atlas, 80 cells: 14 `b_*`, 6 `st_*`, 57 `r_*`, 3 `cx_*` | 248 KB | `boonPic`, `relicPic`, `setPic`: boon modal, Hero tab boon list, Codex, item card | All used, but never during play: the HUD does not show what boons or relics you carry. |
| `trophies` atlas, 20 cells `tr_*` | 117 KB | Trophy Hall only (`05-ui.js:814`) | Single use. A boss's trophy never appears when you kill that boss. |

### 1.5 Count of findings

- **Assets shipped**: 279 embedded keys + 41 animation atlases (1,048 frames) + 15 scene files (116 atlas cells) = 335 files, 452 addressable pictures if atlas cells are counted one by one.
- **Never used**: 2 (`d_well`, `fx_p_flask`). **Asked for but missing**: 1 (`i_scrap`).
- **Underused** (one place only, or only a fallback, or only inside text cards): 79 pictures in 10 groups: 24 monster strips (fallback only), 16 faces (cards only), 20 trophies (hall only), 5 zone cards, 5 boss atlases (own fight only), `ui_banner`, `ui_ring`, `bg_title`, `hall`, `death`. Plus two whole families used only as random dressing: 31 `d_*` and 16 `g_*`.
- **Animation acts rarely or never seen**: monster cast (2 frames x 24), boss hit (2 x 5), Hollow and Company attack (no act at all), whirlwind (one frozen frame).

### 1.6 Places where the game still draws shapes, text or pixels although painted art exists

| What the player sees | Code | Painted art that could do it |
|---|---|---|
| Frozen enemies on floor 12 (Stilled Host) and any enemy frozen by a skill get a **flat light-blue rectangle** pasted over their middle | `storyEnemyMark` (`03b-story.js:555`, `e.ice`), `render` (`04-render.js`, `e.freezeT > 0`) | the creature's own frame tinted ice blue (the `animFrame` tint path already exists), `p_statue`'s ice, `g_ice` under the feet |
| Floor 7 (Last Camp): the ghost campfire is an ellipse and two curves | `storyDrawProp` case `campfire` | `d_fire` tinted teal with `artTinted` |
| Floor 17 (Bellows): the cold iron plates are grey circles with six square dots | `storyDrawProp` case `plate` | `g_grate` (a round iron grate) scaled to the plate, warning ring kept on top |
| Floor 19 (Chained Spark): chains are grey dashed lines; the spark floats in the open | `storyDrawProp` case `captive` | `d_cage` around the `wisp`, `d_chains` and `p_anchor` look for the line (darker, thicker, link beads) |
| Sleeping monsters on floor 4 show a plain letter "z" | `storyEnemyMark`, `e.sleep` | the monster's idle frame 0 held, dimmed, with a slow breath; or the `cast` frames played once when it wakes |
| Floating weather in every zone (snow, embers, spores, ash, motes) is drawn as **hard square pixels** | `drawAmbient` in `04-render.js:353` (`ctx.fillRect`) | a soft round dot made once per zone, or a tiny crop of `fx_fire` / `fx_frost` |
| Boss and mini-boss bar: flat red rectangle with a thin brown outline and the name in text | `drawHud` (`04-render.js`, "boss bar") | `f_boneking f_brood f_lich f_pitlord f_ysolde` in a `ui_ring`, `ui_banner` look for the name |
| Buff chips under the level line: dark rectangles with coloured text ("Iron Skin 6") | `drawHud`, `chip()`, table `BN` | `s_iron s_warcry s_flurry s_whirl s_pact s_quick` and relic emblems `r_storm r_wind r_emberpact` |
| Floor name, "Hoarder slain", "The Bone King falls": gold text with no plate | `banner()` in `05-ui.js:17`, `#banner` | `ui_banner` (today only behind boss entrances) |
| Minimap: a see-through dark square with a 1 px line and square dots | `drawMini` in `04-render.js:471` | `ui_ring` or the `ui_panel` frame, `p_stairs` mark |
| Rift timer and cursed-chest wave bars: flat rectangles | `drawHud` | same plate as the boss bar |
| Item card: name and text, but **no picture of the item** | `renderSheet` in `05-ui.js:427` | `iconOf(it)` is right there; the bag cell shows it |
| Empty equipment slots say "RING", "HELM" in grey text | `cellHTML` (`o.ghost`) | the slot's own `i_*` icon at 15% opacity, greyscale |
| Talents (Skills tab): 24 text-only cards | `TABS.skills`, `TALENTS` | existing `s_*` and `b_*` emblems (table in 3.A) |
| Gambler slot buttons, flask upgrades: text-only | `TABS.trade` | `i_*` icons, `i_potion` |
| Chronicle chapters "I · The Crypt": plain slabs | `chronHTML` | `zone0..zone4` as a header strip |
| Scrap on the floor: grey-tinted gem | `render` (`04-render.js:243`) | no art: `i_scrap` was never painted (see 3.B) |
| Sapper bombs: no projectile at all, only the target circle | `03-world.js:1283` (`ai === 'lobber'`), `flairZones` | `fx_p_flask` (painted for exactly this, never used) |

Pixel sprites (`hd()`) left in normal play: none that a player sees while art is loaded. `hd()` is still built every frame for every enemy in `render` (`04-render.js`, `const img = hd(...)`) even when painted frames are drawn: it is cached, but the cache key string is rebuilt per enemy per frame. Small waste, worth moving inside the fallback branch.

---

## Part 2. What I saw (screens at 390 x 844)

Judged as an art director for a phone held at arm's length.

### 2.1 Fights in the five zones
`shots/gfx-fight-f03-warrior.png`, `gfx-fight-f08-rogue.png`, `gfx-fight-f13-sorcerer.png`, `gfx-fight-f18-conjurer.png`, `gfx-fight-f23-warrior.png`

- The painted floors, wall caps, dressing and corpses look good together. Bodies piling up after a fight is the best "free" life in the game.
- **The edge of what you can see is a staircase of hard black squares.** Unseen tiles are not drawn, seen-but-not-lit tiles get a flat wash, so every room ends in a jagged tile grid (bottom halves of f08, f13, f23). On painted floors this reads as a rendering glitch more than as darkness. Biggest single look problem in play.
- **Square weather pixels** drift over everything: grey squares in the Frozen Vault (`gfx-omen-f12-host.png`, `gfx-omen-f14-hour.png`), orange squares in the Hellforge, purple in the Abyss, green in the Caverns. They are the last "pixel" thing on top of painted art.
- Hero and monsters stand about 70 to 85 CSS px tall at the near camera. Readable. Elite badges (`m_*`) at 15 CSS px are not: at arm's length they are coloured dots.
- Floating text piles up at the top left (toasts, loot names, damage numbers, "Hoarder slain") and covers the fight. Not art, but it fights the art (`gfx-fight-f03-warrior.png`, `gfx-omen-f24-fell-b.png`).
- Minimap: see-through, so the dungeon shows through it and it looks muddy (`gfx-fight-f08-rogue.png`). Thin brown line, square dots. It is the flattest thing on the HUD next to the painted orbs and buttons.
- Empty skill slots 2, 3, 4 are dark discs with a small number: four empty discs out of seven pad buttons for most of the early game.

### 2.2 Omen floors
`shots/gfx-omen-f02-vigil.png` ... `gfx-omen-f24-fell.png` (one per omen floor; `-b` versions after a short fight)

- f2 Vigil: painted braziers read well. Fine.
- f4 Waking Bell: sleepers show a plain "z" (`gfx-x-sleep.png`). The sleeping crowd looks exactly like an awake crowd standing still.
- f7 Last Camp: **Tam, Wren and Odo are three identical teal warriors** (`gfx-omen-f07-camp.png`). Wren is a scout and Odo a priest in the lore; their faces `f_tam f_wren f_odo` exist; the rogue and conjurer bodies exist. The teal campfire is code-drawn. A prop label ("Wren lies here") is drawn over the HUD's "Minions 3" chip.
- f9 Hatchery: painted egg clutches (`p_eggs`) look good.
- f12 Stilled Host: kneeling knight dressing (`d_knight`) and the frozen Keeper (`p_statue`) look great; then **frozen monsters get a flat pale-blue box** pasted over them (`gfx-x-ice.png`, the Yeti). Worst single eyesore found.
- f14 Stilled Hour: echo scroll and the cold light look good. The time-stop has no visual on creatures other than a blue screen wash.
- f17 Bellows: the plates are **grey rings with six dots**: they look like a UI target, not cold iron in a forge floor (`gfx-omen-f17-bellows.png`).
- f19 Chained Spark: the spark is a tiny fire wisp; the chains are thin grey dashes (`gfx-omen-f19-chain.png`). `d_cage`, `d_chains`, `p_anchor` all exist and would make this the most striking room in the game.
- f22 Unlit: painted lamps, fine.
- f24 Those Who Fell: Hollows are dark-tinted warriors, even for a rogue, and they never swing (`gfx-x-hollow.png`, `gfx-omen-f24-fell-b.png`). The floor's whole idea, "wearing your face", is lost.

### 2.3 Bosses
`shots/gfx-boss-f05-intro.png`, `gfx-boss-f05.png`, `gfx-boss-f10*.png`, `gfx-boss-f15*.png`, `gfx-boss-f20.png`, `gfx-boss-f25-intro.png`, `gfx-boss-f25.png`

- Boss bodies are the best art in the game, and the entrance banner (`ui_banner`) is excellent.
- **The floor-name banner ("The Crypt", "The First Flame · Floor 25") is drawn at the same moment as the boss entrance**, in plain text across the boss (`gfx-boss-f05-intro.png`, `gfx-boss-f25-intro.png`).
- The boss bar is a flat red strip. It is on screen for the whole fight, the longest-seen piece of HUD after the orbs, and it has no face and no frame.
- On floor 25 the Ysolde lore card sits over the boss name and half hides it (`gfx-boss-f25.png`).
- "The Bone King falls" is plain gold text over loot toasts (`gfx-boss-f05.png`). The kill is the moment the trophy `tr_crown` was painted for, and it does not appear.

### 2.4 Camp and panels
`shots/gfx-camp.png`, `gfx-tab-bag.png`, `gfx-tab-hero.png`, `gfx-tab-skills.png`, `gfx-tab-forge.png`, `gfx-tab-trade.png`, `gfx-tab-stash.png`, `gfx-tab-gems.png`, `gfx-tab-chron.png`, `gfx-tab-system.png`

- Camp painting: good, and the fire glow and sparks move. But **seven big plates cover half the painting** (Forge plate sits on the anvil, Stash on the chest, Chronicle on the book). The hero is not in their own camp; nobody is. The three people at the fire exist only as faces in the slab below.
- Bag and Hero tabs: the painted doll is strong. Both tabs show it, the Hero tab smaller; fine.
- Skills tab: a wall of 24 text talent cards on dark wood. Most text-heavy screen in the game.
- Forge, Trade: the face headings work. Half of the Forge screen is empty dark brown. Gambler buttons are text.
- Stash: an empty grid on dark brown.
- Gems: painted gem icons, fine.
- Chronicle: chapters are plain slabs, though each chapter has a painted zone card.
- System: text, as it should be.
- Painted frames (`ui_panel`, `ui_btn`) are consistent across tabs. Nothing clashes; the weakness is emptiness, not mismatch.

### 2.5 Title, death, item card, modals
`shots/gfx-title.png`, `gfx-death.png`, `gfx-card-legend.png`, `gfx-card-set.png`, `gfx-card-magic.png`, `gfx-hall.png`, `gfx-codex.png`, `gfx-boon.png`, `gfx-lore.png`, `gfx-zonecard.png`

- Title: the painting is strong, but the four origin pictures are tiny (about 40 CSS px) still frames from the four-pose strips. The four heroes each have 42 painted frames; the title shows none of that. Nothing moves on the title.
- Death: the best screen in the game. The hero's own death frame on the lit floor works.
- **Item card: no picture of the item.** The single most-opened card in the game shows a name, a verdict and text. The legendary emblem is there, the sword is not.
- Trophy Hall, Codex, boon modal: good. Emblems read.
- Zone card: good, slow zoom works. An open lore card sits under it, dimmed (`gfx-zonecard.png`); harmless.

---

## Part 3. Recommendations

Ranked by what the player gains for the work. **[FIRST 8]** marks the eight I would do first; their order is in the summary at the end. Every item stays behind the "Classic pixel sprites" switch (`S.pixel`) and keeps today's look as the fallback when a file is missing, like the 3.6 to 3.9 work did.

### Tier A: no new art, code only

**A1. Soft edges on the dark. [FIRST 8]**
- Player sees: rooms fade into the dark instead of ending in a staircase of black squares. Every floor, every second of play.
- How: in `render()` (`04-render.js`, the tile loop that skips `!m.seen[i]` and fills `rgba(8,6,6,0.62)` on `!m.vis[i]`), stop the per-tile wash. Keep a small canvas `fogCv` of `m.w x m.h` pixels: alpha 0 where `m.vis`, about 160 where only `m.seen`, 255 where unseen. Rebuild it only when the seen/visible maps change (the same trigger `drawMini` uses, `miniKey` / `miniDirty`). Draw it once per frame over the tiles, scaled to `TS` per pixel with `imageSmoothingEnabled = true`, offset by half a tile. Smoothing turns the grid into soft gradients for free.
- Files: `04-render.js` (`render`, a `fogCv` next to `miniCv`).
- Risk: low. One `putImageData` when you move to a new tile, one scaled `drawImage` per frame instead of dozens of `fillRect`. Faster than today. Check that `flairDark` (the light pass) still sits on top.
- Test: screenshot f8, f13, f23 before and after; a new check in a test that the count of `fillRect` calls per frame drops (wrap `ctx.fillRect` in the harness); run `test/place.py`, `test/flair5.py`.

**A2. Painted frost instead of blue boxes. [FIRST 8]**
- Player sees: frozen monsters on floor 12, and anything frozen by Frost Nova, rime or a frost relic, turn to blue-white ice in their own shape, with a few glints, instead of a flat pale rectangle.
- How: in `render()` (enemy loop), when `e.freezeT > 0 || e.ice`, pass an ice tint (`'#bfe8ff'`) to `animDraw` / `artFor` instead of `e.d._at`, and drop the `fillRect` lines in `render` (`e.freezeT`) and `storyEnemyMark` (`e.ice`). `animFrame` already makes and caches tinted copies per frame; `animPick` already holds idle frame 0 while frozen, so only one tinted frame per creature type is made. Add 2 or 3 `fp()` glints. Put `g_ice` under `e.ice` statues on floor 12 (draw it in `flairDressG`'s pass, or at the start of the enemy draw).
- Files: `04-render.js` (`render`), `03b-story.js` (`storyEnemyMark`).
- Risk: very low. One tinted 160 px canvas per frozen creature type (about 100 KB each).
- Test: `gfx-x-ice.png` before and after (floor 12, `__near` an `e.ice`); a Frost Nova on floor 13; `test/story.py`, `test/story2.py`.

**A3. Soft weather. [FIRST 8]**
- Player sees: snow that looks like snow, embers that glow, instead of square pixels drifting over painted art.
- How: in `drawAmbient(ti)` (`04-render.js:353`) make one small canvas per zone (a 16 px radial gradient in `AMB[ti].col`) the first time, and `drawImage` it instead of `fillRect`. For the Hellforge use `'lighter'`. Optional: Frozen Vault flakes drawn from a 12 px crop of `fx_frost`, Hellforge from `fx_fire`.
- Files: `04-render.js`.
- Risk: none; same number of draws.
- Test: screenshots of f12, f18, f23.

**A4. The item on the item card. [FIRST 8]**
- Player sees: a big painted sword, helm or ring at the top of every item card, in its crude / standard / ornate look, with a soft glow in the rarity colour. The card is the most-opened screen in the game.
- How: in `renderSheet()` (`05-ui.js:427`), put `<img class="cpic" src="${iconOf(it)}">` before the `<h4>`; CSS: 72 px, float left, `filter: drop-shadow(0 0 10px <rarity colour>)`. For a legendary, keep the emblem on the power line as now.
- Files: `05-ui.js`, `style.css`.
- Risk: none (the data URL is already cached by `artURL`).
- Test: `test/reward.py` card shots, `test/loot36.py`; check that the bottom sheet still fits at 390 x 844 with Details open.

**A5. Hollows wear your class, the Company wears theirs. [FIRST 8]**
- Player sees: on floor 24 the Hollows are their own class (a rogue meets rogues), mixed from the gear they wear now, ash-violet, and they strike with the same slash, chop or thrust as the player. On floor 7, Tam is a warrior, Wren a rogue and Odo a conjurer, three different ghosts.
- How:
  1. `animPick` (`04c-anim.js`): when the sheet has no `attack` act but has `slash` (a hero sheet), use `M.slash` (or `M.chop`, `M.thrust` by a stored style) as `atk`. Two lines.
  2. Hollows: in `03b-story.js` (`fell` setup, where `spawnEnemy('hollow', ...)` is called) give the copy of `MON.hollow` an `art: 'hero_' + P.origin`. For "wearing your face", draw them with `heroFrame` (which mixes by `P.equip`) and a violet tint, the way the death scene already draws the hero's own frame.
  3. Company: in `01b-lore.js` set `art: 'hero_warrior'` for tam, `art: 'hero_rogue'` for wren, `art: 'hero_conjurer'` for odo, `art: 'hero_warrior_h'` for keeper. `artFor` already honours `d.art`, and these keys exist in both `ART_SRC` and `ANIM_SRC`.
  4. `animZone`: release hero atlases that are not `'hero_' + P.origin` after two floors, like monsters (fixes the 9 MB leak noted in 1.3).
- Files: `04c-anim.js`, `03b-story.js`, `01b-lore.js`.
- Risk: memory on floor 7 (two more hero atlases, about 6 MB decoded plus tint copies) and floor 24 (none extra if the player's own sheet is used). With the release fix, net memory goes down across a session.
- Test: `gfx-x-hollow.png` and `gfx-omen-f07-camp.png` before and after, for each class; `test/story2.py` (fell, camp), `test/anim.py`; a new check that `animMem()` falls back after leaving floor 7.

**A6. Boss bar with a face, painted plaques for banners, and no clash with the entrance. [FIRST 8]**
- Player sees: during a boss fight, the boss's portrait in a bronze ring at the left of its bar (`f_boneking`, `f_brood`, `f_lich`, `f_pitlord`, `f_ysolde`); the name in the gold Pirata letters on a slim dark plate. The floor name, "Hoarder slain" and "The Bone King falls" sit on the painted `ui_banner` plaque, scaled down. The floor banner never draws over a boss entrance.
- How:
  - `drawHud` (`04-render.js`, "boss bar"): if `SCENES.faces` is loaded, `drawImage(SCENES.faces.im, cell...)` the boss face (index from `SCENE_SRC.faces.keys`, `BOSS_FACE[...]`; mini-bosses and rift guardians keep no face) clipped to a circle, then `UI_RING` over it, as `orb()` already does for the orbs. Fill the bar with a two-stop red gradient and keep the ghost trail that `thinBar` already has.
  - `#banner` in `style.css`: `body.art #banner { background: var(--ui-banner) center / contain no-repeat; padding: ... }`.
  - `banner()` (`05-ui.js:17`): if `FL.intro` is running, hold the banner until it ends (or skip the floor banner on a boss floor's first frame).
  - Lore card over the boss name on floor 25: move the bar below `UI.loreB` including the name's height (the name is drawn 7 px above the bar; `y` should add the font height).
- Files: `04-render.js`, `05-ui.js`, `style.css`, `04b-flair.js` (`sceneLoad` must keep `sc.im`; it does, `sceneDrop` uses it).
- Risk: low. Faces atlas is already loaded in the dungeon (`rewardPreload`).
- Test: `gfx-boss-f05-intro.png`, `gfx-boss-f25.png` before and after; `test/boss.py`, `test/flair5.py` (entrance), `test/story2.py` (floor 25).

**A7. Omen props built from art we have. [FIRST 8]**
- Player sees: story rooms that look painted, not drawn.
  - Floor 7: the Company's campfire is `d_fire` tinted teal (`artTinted(ART.d_fire, '#9fe0d0')`), with the existing teal glow.
  - Floor 17: each cold iron plate is `g_grate` scaled to `p.r`, with today's warning ring and pulse drawn over it.
  - Floor 19: the spark sits inside `d_cage` (cage drawn over the wisp at 0.9 opacity), the chains are drawn thicker and darker with a bead every half tile in iron colour, `p_anchor` stays at the far end.
  - Decals under story props: `g_runes` under each echo, `g_scorch` under a lit brazier, `g_stain` under the Company's remains, `g_ice` under the frozen Keeper, `g_cracks` under floor 24's graves.
  - Sappers lob a painted fire flask (`fx_p_flask`) along an arc during the 1 s before the bomb lands; the target circle stays.
- How: `storyDrawProp` (`03b-story.js`, cases `campfire`, `plate`, `captive`, `echo`, `brazier`, `remains`, `statue`, `grave`); the decals go in `storyDrawFloor` (it already runs under actors for plates). Sapper: store the thrower's x, y on the `tele` zone in `03-world.js:1283`, draw the flask in `flairZones` (`04b-flair.js`) with `fxDraw('fx_p_flask', ...)` at `t / delay` along a parabola.
- Files: `03b-story.js`, `03-world.js` (one field), `04b-flair.js`.
- Risk: none for frame rate (a handful of `drawImage`). The sapper change must not draw any random number (layouts and the balance bot use the global stream).
- Test: omen screenshots f7, f17, f19, f2, f24 before and after; `test/story.py`, `test/story2.py`; a Caverns floor with a sapper.

**A8. What you carry, on the HUD. [FIRST 8]**
- Player sees: buff chips become small painted icons with a number (Iron Skin is the `s_iron` icon with "6"); the boons of this descent sit as a row of 18 px medallions under the level line; the three bound relics show as tiny plaques when the Codex is open (floor 10 on).
- How: `drawHud` (`04-render.js`), `chip()`: a table from `BN` keys to picture keys: `ironskin: s_iron`, `warcry: s_warcry`, `flurry: s_flurry`, `round: s_whirl`, `pact: s_pact`, `feast: s_soulbind`, `backstab: s_lethal`, `power: b_fury`, `guard: s_tough`, `wind: r_wind`, `storm: r_storm`, `emberpact: r_emberpact`, `rime: r_frostheart`, `tempest: r_stormlash`; anything missing keeps the text chip. `s_*` are in `ART` (canvas, `pic()`); `b_*` and `r_*` are cells of the `icons` scene, drawn with `drawImage(SCENES.icons.im, ...)`. Boons from `G.run.boons.st`, relics from `P.relics`.
- Files: `04-render.js`, a small helper in `04b-flair.js` for drawing an atlas cell on the canvas (`atlasDraw(a, k, x, y, size)`; the same maths as `atlasPic`).
- Risk: low; under 10 small `drawImage` per frame. Keep chips to one row; the row must not reach the minimap.
- Test: a floor-20 hero with two boons, Iron Skin and War Cry active: screenshot; `test/boons.py`, `test/flair.py`.

**A9. Camp: the hero at the fire, smaller plates.**
- Player sees: their hero, in their gear, standing by the camp fire, breathing (the doll already breathes on the Bag tab). The station plates shrink to small name tags placed beside the thing they name (on the forge's side, not on the anvil). Trophies earned stand in the painting (the crown on a crate, the lantern on the table) as the art review once asked.
- How: `TABS.camp()` (`05-ui.js`), `CAMP_SPOTS`; add an `<img class="camphero" src="${heroDollURL()}">` absolutely placed at about 40% / 62%, height 22% of the scene, CSS `dollBreathe`. Plates: CSS (`.campscene` buttons) smaller font, translucent plate. Trophies: `atlasPic('trophies', 'tr_' + k, 40)` at a few fixed spots for the five boss trophies only.
- Files: `05-ui.js`, `style.css`.
- Risk: plates are tap targets; keep each at 44 x 44 px or more.
- Test: `gfx-camp.png` before and after; `test/place.py` (camp stations), `test/voices.py` (slab under the painting).

**A10. Title that moves.**
- Player sees: each origin card shows its hero larger (64 px), slowly shifting between two poses; the title painting drifts in a very slow zoom with sparks rising (the camp's `cemb` sparks and the zone card's `zcz` zoom already exist in CSS); if the player has a save, the title shows their deepest zone's card faintly behind the logo.
- How: `showTitle()` (`05-ui.js:833`): use the embedded strip (`hero_<k>` is 4 poses, already decoded) as a CSS sprite: `background-image: url(artURL)`, `background-size: 400% 100%`, `animation: steps`. No animation atlas needs loading. CSS keyframes on `#title.painted`.
- Files: `05-ui.js`, `style.css`.
- Risk: none.
- Test: `gfx-title.png`; `test/ui.py`, `test/tut.py` (first screen).

**A11. Pictures for talents, empty slots, gambler and flask.**
- Player sees: the Skills tab's 24 talents each with an emblem; empty gear slots with a faint helm, ring or boots instead of the word; gambler buttons with the slot's item picture; flask buttons with the potion.
- How: a `TALENT_PIC` table in `01-data.js` to existing keys, for example: brute `s_brutal`, stalwart `s_tough`, quickstep `s_evade`, execute `s_lethal`, secondwind `i_potion`, momentum `s_dash`, warded `s_ward`, bloodlust `b_thirst`, flow `s_mind`, slayer `s_reap`, crowd `s_cleave`, glass `b_glass`, thick `s_iron`, evasive `s_quick`, retaliate `b_reckless`, overcharge `b_edge`, precision `s_precise`, relentless `b_haste`, soulfire `s_element`, juggernaut `r_juggernaut`, warlord `s_legion`, undying `b_well`, avatar `b_ember`, conqueror `s_warcry`. Empty slots: `cellHTML` gets `o.ghostPic` = `artURL('i_' + slotIcon)` at 15% opacity, `grayscale(1)`. Gambler and flask: `TABS.trade`.
- Files: `01-data.js`, `05-ui.js`, `style.css`.
- Risk: none.
- Test: `gfx-tab-skills.png`, `gfx-tab-bag.png`, `gfx-tab-trade.png`; `test/sheet.py`, `test/inv.py`.

**A12. Chronicle with the zone cards and the boss trophies.**
- Player sees: each chapter slab ("I · The Crypt") has its zone painting as a faded header strip once that zone has been seen; an answered chapter shows the boss's trophy (`tr_crown`, `tr_fang`, `tr_phylactery`, `tr_horn`) beside the boss's face.
- How: `chronHTML()` (`03b-story.js`): `background-image` from `SCENES['zone' + i].url` when `P.zc & (1 << i)` and loaded; else ask with `sceneLoad` and redraw like `finPic` does. Trophies with `atlasPic('trophies', ...)`.
- Files: `03b-story.js`, `style.css`.
- Risk: five lazy files (200 KB) on the Chronicle tab only; drop them when the tab closes, as `enterCamp` does for the zone cards.
- Test: `gfx-tab-chron.png`; `test/story.py`, `test/reward.py`.

**A13. The boss's trophy rises when it falls.**
- Player sees: "The Bone King falls" on the painted plaque, and the Hollow Crown (`tr_crown`) rising out of the body with a light, then flying to the corner. Same for each boss.
- How: `storyBoss()` (`03b-story.js`) or the boss death in `03-world.js`: push an effect `{k: 'trophy', key: 'tr_crown', ...}`; draw it in `flairFx` with `atlasDraw('trophies', ...)` (A8's helper); `sceneLoad('trophies')` when the boss is first seen (the next zone's card is already fetched there, `05-ui.js:875`).
- Files: `03b-story.js`, `04b-flair.js`.
- Risk: one 117 KB file during a boss fight.
- Test: `gfx-boss-f05.png`; `test/boss.py`.

**A14. Life in idle monsters.**
- Player sees: monsters that have not seen you shift, look around and fidget instead of two-step breathing.
- How: `animPick` (`04c-anim.js`): for a non-aggro monster, every 4 to 8 s (seeded from `a.id`, not `Math.random` each frame) play the two `cast` frames once at half speed. Also let bosses show their 2 `hit` frames on any hit worth more than 4% of their life, not only when stunned (`e.boss && e.stunT > 0`).
- Files: `04c-anim.js`.
- Risk: none.
- Test: `test/anim.py`, `test/anim2.py`; watch a bell floor (f4) where everything idles.

**A15. Whirlwind that spins through its frames.**
- How: `heroPick` (`04c-anim.js`), `pl.whirl > 0`: cycle `M.slash[0][1..3]` by `pl.spin` instead of holding `slash[2]`.
- Risk: none. Test: `test/hero.py` with a whirlwind build.

**A16. Old remains as floor dressing.**
- Player sees: in ossuaries, dens and prisons, one or two long-dead bodies of the zone's own monsters, darkened, lying among the bones.
- How: when dressing a room of kind `ossuary`, `den` or `prison` (`DRESS` in `01-data.js`, placed in `03-world.js` with the dressing's own seeded stream), add a "remains" entry `{k: monsterKey}`; draw the last death frame of that monster's atlas, tinted `#3a3230` at 70%, only if the atlas is loaded (it will be: the same monsters stand on the floor). Otherwise skip.
- Files: `01-data.js`, `03-world.js` (dressing pass), `04b-flair.js` (`flairDressG` or a cousin of `flairBodies`).
- Risk: must use only the dressing stream, not `Math.random`. Memory: none.
- Test: `test/place.py` (dressing never blocks, seeded layouts unchanged), screenshots of a Crypt ossuary.

**A17. Boss statues on floor 25 and in the Abyss.**
- Player sees: in the Abyss's `shrine` and `ritual` rooms and lining Ysolde's hall, grey stone statues of the four bosses you have beaten.
- How: use the **embedded** four-pose strips `boneking`, `broodmother`, `lich`, `pitlord` (already decoded in `ART`, so zero memory or download cost), tinted stone grey with `artTinted`, drawn as tall dressing (`DRESS_TALL`-style, never blocking). Only bosses with `P.story.b[5|10|15|20]` set.
- Files: `01-data.js` (`DRESS`), `03-world.js` / `03b-story.js` (floor 25 placement), `04b-flair.js`.
- Risk: none for memory; layout must not change (dressing stream).
- Test: floor 25 and an Abyss floor screenshot; `test/place.py`, `test/story2.py`.

**A18. A minimap that belongs to the painted HUD.**
- Player sees: a solid dark map in a painted frame, with the stairs as a tiny `p_stairs` and the floor drawn in the zone's tint.
- How: `drawMini` (`04-render.js:471`): background alpha to 0.9, colour of seen floor from the zone's `TINT[ti]`, a 1.5 px dark-bronze border with corner rivets (or keep `ui_panel` as an `Image` in `artLoad` like `ui_ring`, and draw a 9-slice); stairs as `pic('p_stairs')` at 10 px.
- Files: `04-render.js`, `04b-flair.js` (`artLoad` keeps `ui_panel`).
- Risk: none. Test: fight screenshots; `test/frame.py`.

**A19. Use `d_well`.**
- Add it to the Caverns `grotto` and the Crypt `chapel` (as `mid`) in `DRESS` (`01-data.js`). Zero cost. Check `test/place.py`.

**A20. Small clean-ups found on the way.**
- `render()`: build `hd(e.d.spr, ...)` only in the fallback branch.
- Elite badges: draw at 22 CSS px instead of 15 (`render`, `bs = DPR * 15`), or show the badges only on elites near the hero.
- Prop and object labels: do not draw world labels in the HUD's top 100 px (the "Wren lies here" overlap).

### Tier B: small new art (one sheet or less each)

Painted the usual way (ChatGPT, next free sheet number is 128; magenta background for objects, pure black for glows; cut with `art/cells.py` or `art/cells7.py`, and the violet-safe keyer from Stage 7 for anything violet).

**B1. One "odds and ends" icon sheet (4 x 4, 96 px cells).** Replaces text and stand-ins in the HUD and panels.
- Cells: `i_scrap` (bent nails and a broken buckle: fixes the grey gem on the floor), currency icons `c_gold c_dust c_crystal c_ember c_shard c_key` (the footer "Gold 581 · Scrap 0 · Arcane Dust 0" and the floor slab's keystones become icon + number), `ui_mini` (a square bronze frame with rivets for the minimap), `ui_chip` (a tiny bronze chip frame for buffs), `x_sleep` (a pale drifting wisp for sleepers: replaces the letter "z"), `x_chain` (one chain link, tileable: for floor 19 and the captive), `x_plate` (a cold iron floor plate with frost at the rim: floor 17, better than `g_grate`), 4 spares.
- Code: `render`, `drawHud`, `drawMini`, `storyDrawProp`, `storyEnemyMark`, the footer in `05-ui.js`.
- Size: about 50 KB embedded. Test: `test/reward.py`-style key check plus screenshots.

**B2. A boss-bar frame (one strip, about 760 x 80, on magenta).**
- A slim bronze-and-bone frame with a round socket at the left for the boss face (A6). Replaces the flat red rectangle for the whole of every boss fight, mini-boss and rift guardian, and the rift and cursed-chest bars.
- Code: `drawHud`; keep it as an `Image` in `artLoad` like `ui_ring`. Size: about 40 KB.

**B3. Ice shell overlay (2 cells: small and large).**
- A see-through painted crust of ice to lay over a frozen creature (after A2's tint), and over the Stilled Host on floor 12. A2 alone is good; this makes it great.
- Code: `render`, `storyEnemyMark`. Size: about 15 KB.

**B4. The camp's people (one sheet, 3 figures x 2 idle frames).**
- Dagna at the forge, Merrow at his stall, Lucky on the crates, cut out on magenta in the camp painting's style and light, small (they stand about a fifth of the scene high). Layered onto `scene/camp` at fixed spots with a slow two-frame breath. The "At the fire" speaker's figure glows faintly while their line is shown. Combined with A9 the camp becomes a place with people.
- Code: `TABS.camp`, `CAMP_SPOTS`, `style.css`. Size: about 60 KB, lazy, in `scene/`.

**B5. Ambient motes on black (1 row of 5 tiny cells).**
- A snowflake, a spore, an ember, an ash flake, a violet rift mote, on pure black (`art/fx.py` makes the glow see-through). Upgrade for A3: each zone's weather has a real shape.
- Code: `drawAmbient`. Size: under 10 KB.

**B6. Four more idle frames for the most-seen monsters (one sheet of 4 creatures x 4 idle poses).**
- Rat, skeleton, goblin, zombie (the first 10 floors). Their idle is 2 frames today; most of the time a monster is idling. Append the frames to each atlas (`art/anim_build.py` `CFG`, `idle` act). One sheet per four creatures if Kevin likes the result.
- Size: about 15 KB per atlas. Test: `test/anim.py`.

### Tier C: bigger ideas

**C1. A Bestiary in the Chronicle.** Every monster you have killed, standing in its idle loop, with its kill count and one line of lore, greyed until the first kill. All 29 bodies exist; the 24 four-pose strips are already embedded, so the list costs nothing to show (the moving idle loads one atlas at a time when a card is opened). Work is UI plus 29 lines of text (a Fable writer). High replay value for a collector.

**C2. A living camp.** After B4: the hero sits by the fire (needs a "sit" pose per class: 4 cells x 3 tiers), relics and trophies placed in the scene, the fire's glow and shadows breathing on the painting (CSS mask with a slow flicker), night sky drift at the top. Turns the camp into the game's home screen.

**C3. Depth on the big paintings.** Split the title, zone cards, death and ending paintings into 2 or 3 layers (background, middle, front) and move them a few pixels against each other while the picture is shown (Ken Burns with parallax). Needs layered exports of the 12 scenes (repaint or careful cutting) and about 1.5x their size.

**C4. Per-zone colour grade.** One full-screen colour pass per zone (a `'color'` or `'soft-light'` fill at low alpha after the light pass in `render`) so the Crypt is cold green-grey, the Hellforge warm, the Abyss violet. All tiles, monsters and props get one family look. No art; frame-rate cost of one full-screen fill; needs care so loot rarity colours still read.

**C5. Elite and boss phase looks.** Enraged bosses (`b.enrage`) and elites drawn with a tinted copy plus an animated rim (the `artRim` canvas exists for dark creatures) in their affix colour. Mostly code; the memory of one tinted atlas per elite type is the cost.

**C6. Ysolde's lantern as the light.** On floor 25 her lantern carries a `light()` that follows the frame's lantern point, and the dark closes in as her life falls. Needs a "lantern point" per frame added to her manifest entry (like the hero's `grip` table), measured once from the atlas.

---

## Part 4. Quick visual bugs seen

1. **Flat blue boxes over frozen enemies** on floor 12 and after freeze effects. `storyEnemyMark` (`03b-story.js:555`), `render` (`e.freezeT`). See `shots/gfx-x-ice.png`. (Fix: A2.)
2. **Floor-name banner drawn over the boss entrance**, in plain text across the boss. `banner()` and `flairIntro`. See `shots/gfx-boss-f05-intro.png`, `shots/gfx-boss-f25-intro.png`. (Fix: A6.)
3. **Floor 25: the lore card hides half of Ysolde's name** above her bar. The bar's `y` uses `UI.loreB` but the name is drawn 7 px above the bar. See `shots/gfx-boss-f25.png`.
4. **Hollows never strike and are always warriors**: hero atlases have no `attack` act, so `animPick` skips every attack branch. See `shots/gfx-x-hollow.png`. (Fix: A5.)
5. **Tam, Wren and Odo are identical.** See `shots/gfx-omen-f07-camp.png`. (Fix: A5.)
6. **World labels run into the HUD**: "Wren lies here" over the "Minions 3" chip. See `shots/gfx-omen-f07-camp.png`.
7. **Scrap drawn as a grey gem**: `i_scrap` is asked for in `render` but was never painted. (Fix: B1.)
8. **Square pixels for weather** in every zone. `drawAmbient`. (Fix: A3.)
9. **Minimap is see-through**, the dungeon shows behind it. `drawMini` (`bg` 0.6, map 0.85). See `shots/gfx-fight-f08-rogue.png`.
10. **Hero atlases are never released** after a class change or a Hollow floor (`animZone`, `!ANIMS[k].M.hero`): about 9 MB decoded kept per extra class. (Fix: A5 step 4.)
11. **Toasts, loot names and damage numbers pile up at the top left** over the fight (`shots/gfx-fight-f03-warrior.png`, `shots/gfx-omen-f24-fell-b.png`). Not art, but it hides the art: consider capping toasts at two in the dungeon.
12. `fx_p_flask` and `d_well` ship and are never drawn (A7, A19).

---

## Summary: the eight to do first

In this order (each is code only, uses art already shipped, and has a test path above):

1. **A2** Painted frost instead of blue boxes (`render`, `storyEnemyMark`): fixes the worst eyesore; an hour's work.
2. **A4** The item's picture on the item card (`renderSheet`): the most-opened card in the game; minutes of work.
3. **A3** Soft round weather instead of square pixels (`drawAmbient`): every floor; minutes of work.
4. **A1** Soft edges on the dark (`render` with a smoothed `fogCv`): every floor, every second; faster than today.
5. **A6** Boss bar with the boss's face in a bronze ring, `#banner` on the painted plaque, and no floor banner over a boss entrance (`drawHud`, `banner`, `style.css`).
6. **A5** Hollows wear the player's class and strike; Tam, Wren and Odo get their own bodies; spare hero atlases are released (`animPick`, `01b-lore.js`, `03b-story.js`, `animZone`).
7. **A7** Omen rooms built from existing art: `d_fire` for the Company's fire, `g_grate` plates, `d_cage` around the Chained Spark, decals under story props, `fx_p_flask` for Sapper bombs.
8. **A8** Buffs, boons and relics shown as their painted icons on the HUD (`drawHud`, `chip()`).

Next after those: A9 (hero at the camp fire, smaller plates), A11 (talent and slot pictures), A10 (moving title), A12 (Chronicle with zone cards and trophies), A13 (trophy rises when a boss falls). First new sheet worth painting: B1 (odds and ends), then B2 (boss-bar frame) and B4 (the camp's people).

Screenshots most worth a look: `shots/gfx-x-ice.png`, `shots/gfx-boss-f05-intro.png`, `shots/gfx-omen-f07-camp.png`, `shots/gfx-x-hollow.png`, `shots/gfx-omen-f17-bellows.png`, `shots/gfx-omen-f19-chain.png`, `shots/gfx-fight-f13-sorcerer.png`, `shots/gfx-card-legend.png`, `shots/gfx-camp.png`, `shots/gfx-tab-skills.png`, `shots/gfx-boss-f25.png`.

How this was made: `test/_gfx_inv.py` (key search), `test/_gfx_shots.py` and `test/_gfx_extra.py` (screenshots, with the harness from `test/story.py` and `test/run.py`). All three were deleted afterwards. A contact sheet of the reusable props is `shots/gfx-assets-a.png`.
