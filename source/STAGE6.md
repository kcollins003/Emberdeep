# Emberdeep Stage 6 "Place": build brief

Ships as 3.7.0, after the loot rework (3.6.0). Eleven painted images, numbered 105 to 115.
This file is the brief for two workers: a painter (ChatGPT sheets, cutting) and a coder (game code).
Written 2026-12-04 from a read-only survey of the 3.5.0 code. The loot rework is editing `src/` at the same time, so line numbers below are from 3.5.0 and will have moved: search by function name.

Contents: 1 What was approved. 2 How the game does it today. 3 Decisions. 4 The eleven sheets with prompts. 5 Cutting. 6 Code changes. 7 Size and memory. 8 Tests and acceptance. 9 Order of work. 10 Open risks.

---

## 1. What the two planning documents say about Stage 6

### Approved plan ("Emberdeep art overhaul: implementation plan")

Stage table row, verbatim: **6 | 3.4 Place | Camp scene, dressed rooms, zone cards, wall caps, calmer floors | 11 | Ends when: "Loot and small enemies still stand out on the new floors"**.

Scope table rows, verbatim: "Wall caps and calmer floors: In, Stage 6", "Painted camp: In, Stage 6", "Dressed rooms: In, Stage 6", "Zone arrival cards: In, Stage 6".

Budget table (one sheet is one ChatGPT image): "Wall caps and floors 2", "Room props 2", "Camp scene 2", "Zone arrival cards 5". That is the 11.

Rules from the plan that bind this stage:
- "Fallbacks stay in": partial progress must never ship looking broken.
- "Built behind the existing toggle" (the "Classic pixel sprites" option).
- Size: "art moves into separate files loaded per zone ... On the web app the files are cached for offline play. Memory is released when you leave a zone."
- Add about 30% for retries: plan on up to 14 generations.

### Art direction review ("Emberdeep 2.8: art direction review")

Criticisms of the current state, verbatim from the "What is not working" table:
- **Wall tops**: "Wall face darkened" / "Rooms lack a clear top edge; depth reads flat".
- **Floors**: "Dense cracks and mushrooms on every tile" / "Competes with loot and small enemies at phone size".
- **Camp**: "A menu tab, no place" / "The home you return to every run has no image".

What it asks for, verbatim:
- Revision 9, "Wall caps and floor calm": "Proper painted wall tops per theme; quieter floors with detail kept to accent tiles" (2 sheets, medium).
- "Painted camp": "One wide scene (fire, forge, trader, stash) with tappable stations in place of the plain tab". Why: "Home becomes a place; relics and trophies can appear in it as you earn them".
- "Zone arrival cards": "A painted vista and title for each of the five zones on first entry". Why: "Marks progress; makes going deeper feel like travel".
- "Dressed rooms": "Pillars, rubble, bones, banners, chains, ice, lava cracks, webs, scattered by theme". Why: "Rooms stop being empty rectangles; 20 to 30 new props".

What it says is already working and must not be lost:
- "Torchlight. The warm pools of light against near-black give each room a mood and hide tile repetition."
- "Theme identity. Crypt, Gnawed Caverns, Frozen Vault, Hellforge and Abyss each read differently from floor and wall alone."

Style rules (the target is "a painted storybook lit by one torch": dark, warm, hand-made, with colour saved for magic and loot). The ones that apply here:
1. "Nothing on screen is a flat rectangle or a square pixel."
3. "Colour means something. Stone and cloth stay muted. Saturated colour is reserved for four things: fire (orange), arcane (blue-violet), poison and rot (green), loot rarity."
4. "Light does the storytelling. ... Unlit areas fall to near black."
5. "The hero is the largest readable thing on screen outside a boss fight."
7. "Every named thing has a picture. Skills, boons, relic powers, zones, bosses and companions each get an icon or portrait."
- "The 'Classic pixel sprites' toggle stays as an option but stops being a design target."

Consequence for the painter: floors, caps and dressing must be **duller and darker than loot, monsters and the hero**. Any glowing prop uses only the zone's meaning colour (orange fire, green rot, blue-violet arcane, pale blue ice).

---

## 2. How the game does it today (3.5.0)

### Painted art lookup
- `build.py` embeds every `art/out/*.webp` as base64 in `const ART_SRC = {key: dataURL}`. The key is the file name.
- `artLoad(src)` in `04b-flair.js` fills `ART[key] = {ok, f: [canvas...]}`. It splits each image into square frames by `width / height`, so **an embedded image must be square or a strip of squares**. Keys starting `bg_` are skipped (only `bg_title` is used, as a CSS variable on `#title`). Keys starting `ui_` become CSS variables (`--ui-panel` etc.).
- `pic(key, tint)` = `artImg(key, 0, false, tint)`: returns the canvas, or `null` when the key is missing, still loading, or `S.pixel` is on. Every call site is written `pic('p_x') || hd('x')`, so the pixel sprite is the fallback.
- `artReady()` toggles `body.art` (the CSS switch for all painted interface).
- Animation atlases are not embedded: `ANIM_SRC` is a small embedded manifest, files live in `anim/<name>.<hash>.webp`, loaded by `animLoad` in `04c-anim.js` with a plain `new Image()` (never reads pixels). `build.py` copies them to `dist/anim` and `web/anim`. The service worker (`web/sw.js`, written by `build.py`) caches any same-origin GET on first fetch.

### Floors and walls (`tilesFor(theme)` in `04-render.js`)
- Zone index `ti = THEMES.indexOf(theme)` (0 Crypt, 1 Gnawed Caverns, 2 Frozen Vault, 3 Hellforge, 4 Abyss; the tutorial's "The Threshold" resolves to 0).
- Painted path is used when `!S.pixel` and `t{ti}_f0` and `t{ti}_w0` are loaded. Cache key: `theme.name + '|art' + TSC`. Each tile is drawn once into a `TSC` x `TSC` canvas (`TSC` is the tile size at the near camera, about 83 px on an iPhone).
- `T.floor[0..7]`: `f0, f1, f0, f2, f1, f0, f2, f1`, each turned by `v & 3` quarter turns and mirrored for `v >= 4`. `T.floor[8]`: `f3`, the accent, used when `m.vr[i] === 7 && (x * 7 + y * 13) % 3 === 0`.
- `T.face[0..1]`: `w0`, `w1`. A wall tile is drawn as a face only when the tile below it is floor.
- `T.top`: **`w0` with a 74% black wash**. Every other wall tile gets this. This is the "wall face darkened" the review complains about. Walls to the left, right and below a room are flat dark squares meeting the floor with no edge.
- Drawn in `render()`: one `drawImage` per visible tile, plus a dark wash for seen-but-not-visible tiles. `flairTiles` adds glints and glows per zone; `flairDark`/`flairLights` do the light pass.
- Measured on the current tiles (mean brightness / spread, 0 to 255): floors 57 / 11 to 16 (Frozen Vault and Abyss are the busiest), accents 57 / 16 to 23, wall faces 91 / 24 to 35.

### Existing tile and prop keys (`ls art/out`)
Tiles, 30: `t0..t4` x `_f0 _f1 _f2 _f3 _w0 _w1` (96 x 96, about 1.2 to 2.3 KB each, 57 KB in all), cut from sheets 10 and 11 by `art/tiles.py`.
Props, 22 (112 x 112, about 4.5 KB each, 106 KB in all): `p_anchor p_bag p_barrel p_bell p_brazier p_brazier_lit p_chest p_chest_open p_coin p_echo p_eggs p_grave p_hourglass p_lamp p_lamp_lit p_shrine p_spike0 p_spike1 p_spike2 p_stairs p_statue p_vent`.
Scene and interface: `bg_title` (720 x 1080, 56 KB), `ui_banner` (760 x 228, 47 KB), `ui_panel ui_parch ui_ring ui_disc ui_btn ui_btng ui_bar`.

### Rooms and props (`genFloor` in `03-world.js`)
- 8 to 13 plain rectangles (6 to 11 wide, 5 to 9 tall; boss room 13 x 13), joined by 2-wide corridors. **Rooms have no type.** `m.rooms[]` holds `{x, y, w, h, cx, cy, boss}`; `m.start`, `m.end`.
- What gets placed: 1 to 2 chests, maybe a shrine, 4 to 8 clusters of barrels in room corners (some explosive from floor 2), maybe a cursed chest, spike and vent hazards from floor 3, a hidden 3 x 3 vault, wall torches along the top wall of each room (`m.torches`).
- Story floors (`03b-story.js`, omens `vigil bell camp hatch host hour bellows chain unlit fell`) add their own props: braziers, bell, lamps, graves, hourglass, egg clutches, chain anchors, echoes, frozen statues.
- Movement only tests tiles (`solid(x, y)`): **no prop blocks movement**. Barrels are hit by attacks and shots.
- Draw order in `render()`: tiles, torches, hazards, stairs, zones, decals (`flairDecals`), props (`G.props`), loot, bodies, then actors sorted by y. Props are always under actors.
- `genFloor` uses the global `Math.random`; seeded rifts swap `Math.random` for `mulberry32(seed)` around the call. Anything that draws extra random numbers inside `genFloor` changes every seeded layout and the balance test's runs.

### Camp
- `enterCamp()` in `05-ui.js`: sets `G.mode = 'camp'`, builds a demo floor behind the panel, calls `openPanel('camp')`.
- The camp is **only a menu**: `#panel` (full screen, opaque `#130e0c` under `body.art`) with a tab bar (Camp, Bag, Hero, Skills, Forge, Trade, Stash, Gems, Chronicle, System). `TABS.camp()` returns an `<h3>The Last Fire</h3>`, the `.campwhy` explainer, `descentHTML()` (chapter and Chronicle button), then a slab with the floor picker, **Descend**, the Codex button, Dread, rifts, daily trial, bounties. See `shots/frame-x-camp.png`.

### Announcing a zone
- `announceFloor()` in `05-ui.js` calls `banner(G.map.theme.name, 'Floor N')`: gold Pirata One text at 30% of the screen for 2.6 s, drawn over the fight (see `shots/frame-x-fight.png`). Omens and the finale use the same banner with other words. There is no picture and nothing marks the first visit.
- The boss entrance (`flairIntro`, `flairIntroDraw` in `04b-flair.js`) is the model for a held moment: the world stands still for 2.3 s, off when `juicy()` is false.

---

## 3. Decisions

1. **Eleven images**: 1 camp scene, 5 zone cards (one image each), 1 calm floor sheet, 1 wall cap sheet, 2 standing prop sheets, 1 floor decal sheet. The plan's second camp image is spent on decals, because tappable stations need no extra art (they are invisible buttons over the one painting) and rooms read as places far more with rugs, stains and webs than without.
2. **Camp scene and zone cards are separate files, loaded when needed**, in a new `scene/` folder beside `anim/`. They are large, not square (so `artLoad` cannot take them), and each is seen for seconds. Everything else is small and is embedded as usual.
3. **Zone cards are landscape (3:2)**, shown as a full-width band with the zone name over it. A landscape vista reads as a place, costs half the bytes of a full-screen portrait, and is reused as the backdrop of the floor picker at camp.
4. **Dressing never blocks movement and never changes a fight.** Standing pieces go on tiles next to walls, flat pieces go anywhere. No collision, no loot, no hit points. This keeps paths, the balance test and seeded layouts exactly as they are.
5. **Dressing uses its own random stream**, seeded from the floor and room, so `genFloor` draws the same numbers as before.
6. **Calm floors replace `f0..f2` as the everyday floor; today's tiles stay as accents.** `f3` stays the zone accent, and old `f0` appears about one tile in fourteen so the floor is not sterile.
7. **Wall caps are two tiles per zone plus a variant**: a plain top, a second plain top, and a top with a lit front lip. Code cuts the lip strip out and draws it on every side of a wall top that faces open floor, so corners and odd shapes need no extra paintings.
8. **New key prefixes**: `t{z}_c0..c2` calm floors, `t{z}_k0 k1 ke` wall caps, `d_*` standing dressing, `g_*` ground decals. Scenes: `camp`, `zone0..zone4` in the scene manifest.
9. **No characters in the camp painting.** People drift in style between images; faces belong to Stage 7 portraits.

---

## 4. The eleven sheets

General rules for the painter (from PLAN.md "Art pipeline", which still holds):
- One ChatGPT chat at a time, in the existing chat https://chatgpt.com/c/6b118d38-d4b4-83e8-a3b4-463efd1267d2. Never two prompts at once.
- Save each image as `emberdeep-NN-name.png`, move to `/Users/kevin/Emberdeep Art/NN-name.png`, stage into `art/raw/`.
- Attach reference images so the hand matches. Make them from `art/out` (PNG, under 3.8 MB, under `/home/claude`):
  - `ref-props.png`: one row of `p_barrel p_chest p_brazier_lit p_grave p_shrine p_statue` on magenta.
  - `ref-tiles.png`: 5 rows (one per zone) of `f0 f3 w0 w1`, with a few pixels of magenta between tiles.
  - `ref-title.png`: `bg_title` as it is.
- If ChatGPT returns two images and asks which is better, the save helper takes the newest: look at both and keep the one whose grid is cleaner.
- If a prompt is refused, reword the subject (the Sapper lesson) and say so in the report. If the daily limit is hit, stop and report the reset time.
- Check every cut with your eyes before handing over (Read the PNG).

### 105-camp.png: the Last Fire

- Kind: full-bleed painting, no grid, no magenta.
- Ask for: portrait, 1024 x 1536 (2:3).
- Attach: `ref-title.png`.
- Layout the game needs: the upper half is the scene; the lower 40% must be dark and plain because the menu sits on it. The top 8% must be quiet too (the tab bar covers it).

Prompt:
```
Paint one full-bleed portrait illustration (2:3, 1024 x 1536) for my dark fantasy dungeon game Emberdeep, in exactly the same hand-painted style as the attached title painting: gritty oil-paint texture, muted earthy stone and cloth colours, deep near-black shadows, one warm orange light source, a painted storybook lit by one fire.

Subject: "the Last Fire", a small safe camp in a ruined stone hall at the top of a great stair that leads down into the earth. Seen from a raised three-quarter view, looking slightly down into the camp. Nobody is there: no people, no animals, no monsters.

Composition, top to bottom:
- Top eighth: dark vaulted ceiling and broken arches fading to black. Nothing important here.
- Upper middle (the focus, about one third of the way down): a campfire burning in a ring of stones in the centre, the only strong light, throwing warm orange light and long shadows across flagstones. A bedroll and a pack beside it.
- Left of the fire: a small smith's forge with an anvil, hammer and tongs, a faint coal glow.
- Right of the fire: a trader's covered handcart with hanging lanterns, pots, rolled cloth and small crates.
- Front left, nearer the viewer: a large iron-bound storage chest with a heavy lock.
- Front right, nearer the viewer: a wooden lectern holding a thick open book, with a single candle.
- Lower 40% of the picture: the wide worn stone stair begins and descends away from the viewer into deep darkness, with a faint ember-orange glow far below. This lower part must be very dark, calm and uncluttered: only steps, shadow and a hint of glow, no objects.

Colour: stone and cloth muted grey-brown; the only saturated colour is the orange of the fire, the coals and the glow from below. Edges of the picture fall to near black.

No text, no letters, no numbers, no logo, no border, no frame, no watermark, no user interface.
```

### 106 to 110: zone arrival cards

- Kind: five full-bleed paintings, one image each, no grid, no magenta.
- Ask for: landscape, 1536 x 1024 (3:2).
- Attach to each: `ref-title.png` and a strip of that zone's four tiles (`t{z}_f0 f3 w0 w1`) so the stone and colour match what the player then walks on.
- Layout the game needs: the zone name is drawn by the game across the lower third, so the lower third must be dark and simple; the interest sits in the upper two thirds; the left and right edges fade to black (the band is feathered into the screen).

Shared opening (paste first in each of the five prompts):
```
Paint one full-bleed landscape illustration (3:2, 1536 x 1024) for my dark fantasy dungeon game Emberdeep, in exactly the same hand-painted style as the attached title painting: gritty oil-paint texture, muted colours, deep near-black shadows, light used sparingly, a painted storybook lit by one torch. The stone and colours match the attached floor and wall tiles from this zone.

It is an arrival vista: what a lone adventurer sees on first stepping into this part of the dungeon. A wide establishing view with real depth, looking down a long space. No people, no hero, no monsters in the foreground.

The lower third of the picture must be dark and simple (foreground floor in shadow), because a title will be laid over it. The far left and far right edges fade to black. The most interesting, best lit part is in the upper middle.

No text, no letters, no numbers, no logo, no border, no frame, no watermark.
```

Then one of these:

`106-card-crypt.png` (The Crypt, zone 0):
```
Subject: THE CRYPT. A long vaulted burial hall of grey stone. Rows of stone sarcophagi and wall niches stacked with skulls recede into the dark. Cobwebs hang from the arches, thin shafts of dusty pale light fall from cracks high above, and a few guttering candles and one wall torch give small pools of warm orange light. A broken statue of a robed figure stands at the far end. Cold grey stone, bone white, a little warm candlelight. Quiet, old, sealed for a long time.
```

`107-card-caverns.png` (Gnawed Caverns, zone 1):
```
Subject: THE GNAWED CAVERNS. A huge natural cave of brown rock whose walls are scored with countless tooth and claw marks and riddled with burrow holes. Stalactites and stalagmites, thick grey spider webs strung between them, clusters of pale green glowing mushrooms. In the middle distance a crude goblin camp: hide tents, a small cooking fire, bone totems on poles. Earthy browns, with sickly green glow from the fungus and one small orange fire. Damp, crawling, lived-in.
```

`108-card-vault.png` (The Frozen Vault, zone 2):
```
Subject: THE FROZEN VAULT. A grand pillared treasure vault entombed in ice. Tall stone columns sheathed in frost, a floor of cracked blue ice, enormous icicles, snow drifted against shut iron vault doors. Dim shapes of armoured figures can be seen frozen inside the ice walls. Pale blue light glows from within the ice; breath-like mist hangs low. Steel blue, grey and white, with no warm colour except one tiny dying torch. Silent, bitterly cold, preserved.
```

`109-card-hellforge.png` (The Hellforge, zone 3):
```
Subject: THE HELLFORGE. A vast underground foundry of black iron and dark red stone. Rivers and channels of molten metal cross the floor, giant chains and hooks hang from the dark above, great anvils and a towering furnace mouth glow in the distance, sparks and embers drift upward through smoke. Black and deep red stone lit from below by fierce orange fire. Hot, loud, industrial, cruel.
```

`110-card-abyss.png` (The Abyss, zone 4):
```
Subject: THE ABYSS. The bottom of the world: broken islands of dark stone floating over a bottomless violet-black void, joined by narrow crumbling bridges. Black obelisks carved with faintly glowing blue-violet runes, drifting motes of pale light, and far away in the centre a single small warm flame burning on a distant platform, the only warm colour in the picture. Deep indigo and violet darkness. Vast, wrong, silent.
```

### 111-floors.png: calm floors

- Kind: tile sheet. 5 rows x 3 columns = 15 square tiles on flat pure magenta `#FF00FF`.
- Ask for: portrait, 1024 x 1536.
- Attach: `ref-tiles.png`.
- Cells, row by row (row = zone): each row is `c0` plain, `c1` plain variant, `c2` plain with one small quiet detail.

Prompt:
```
Make a texture sheet for my dark fantasy dungeon game Emberdeep, in the same hand-painted style as the attached tiles. Portrait image, 1024 x 1536. Flat pure magenta (#FF00FF) background. 15 square floor tiles in an even grid of 5 rows and 3 columns, every tile the same size, with a clear band of magenta between tiles. No shadows on the magenta. No text, no labels, no numbers.

Every tile is a patch of dungeon floor seen from straight above (directly top-down, no perspective, no walls, no objects). These are the quiet background floors: low contrast, soft and even, a calm surface that small monsters and treasure will stand out against. Large simple stones with thin shallow joints. No deep black cracks, no bright highlights, no puddles, no bones, no mushrooms, no symbols, no strong pattern. Each tile is evenly lit from edge to edge with no vignette, the same overall brightness as its neighbours, and the stones run right to the tile's edges so tiles can sit side by side.

In each row the three tiles are the same floor: the first two are plain variants with slightly different stone layout, the third is the same with one small quiet detail.

Row 1, The Crypt: worn grey flagstones, cool grey. Third tile: one hairline crack.
Row 2, Gnawed Caverns: packed brown earth and flat smooth rock. Third tile: a few small pebbles.
Row 3, The Frozen Vault: dull blue-grey stone glazed with a thin skin of frost. Third tile: a faint patch of white rime.
Row 4, The Hellforge: dark red-black basalt slabs, soot stained. Third tile: one thin, very dim ember-red seam.
Row 5, The Abyss: smooth dark indigo-violet slate. Third tile: one faint paler vein.

Muted, desaturated colours throughout; darker than the reference tiles' walls and no busier than the calmest reference floor.
```

### 112-wallcaps.png: wall tops

- Kind: tile sheet. 5 rows x 3 columns = 15 square tiles on magenta.
- Ask for: portrait, 1024 x 1536.
- Attach: `ref-tiles.png`.
- Cells, row by row (row = zone): `k0` plain top, `k1` plain top variant, `ke` top with a lit lip along its bottom edge.

Prompt:
```
Make a texture sheet for my dark fantasy dungeon game Emberdeep, in the same hand-painted style as the attached tiles. Portrait image, 1024 x 1536. Flat pure magenta (#FF00FF) background. 15 square tiles in an even grid of 5 rows and 3 columns, every tile the same size, with a clear band of magenta between tiles. No shadows on the magenta. No text, no labels, no numbers.

Every tile shows the TOP SURFACE of a thick dungeon wall seen from straight above (directly top-down, no perspective): the rough flat top of the wall, as if looking down onto the top of a stone block wall. Darker than a floor and very low in contrast: big rough capstones or solid rock with shallow joints, no objects, no bright highlights. Evenly lit edge to edge, material running right to the tile's edges so tiles sit side by side.

In each row:
- Tile 1: plain wall top.
- Tile 2: plain wall top, a second variant.
- Tile 3: the same wall top, but the bottom quarter of the tile is the wall's front edge: a straight horizontal band of dressed, bevelled edge stones running the full width of the tile, catching a little warm light so it is clearly lighter than the rest, with a thin dark line under it. The band is perfectly straight and the same height all the way across.

Row 1, The Crypt: grey cut-stone capstones.
Row 2, Gnawed Caverns: solid brown cave rock, lumpy and gnawed; the edge band is a rough rock rim.
Row 3, The Frozen Vault: blue-grey stone crusted with snow and ice; the edge band is an icy rim with small icicles.
Row 4, The Hellforge: black iron-banded dark red stone; the edge band is a riveted iron rim.
Row 5, The Abyss: dark violet-black stone; the edge band is carved with a faint blue-violet glowing line.

Muted, dark colours throughout.
```

### 113-props-a.png: room dressing A (shared, Crypt, Caverns)

- Kind: object sheet. 4 x 4 = 16 objects on flat pure magenta.
- Ask for: square, 1024 x 1024.
- Attach: `ref-props.png`.
- Cells in order (key names in section 5).

Prompt:
```
Make a sprite sheet of dungeon furniture for my dark fantasy game Emberdeep, in exactly the same hand-painted style, lighting and three-quarter top-down viewing angle as the attached props (the barrel, chest, brazier and gravestone). Square image, 1024 x 1024. Flat pure magenta (#FF00FF) background, no shadows on the background, no floor under the objects. An even grid of 4 rows and 4 columns: 16 separate objects, one per cell, each centred and fully inside its cell with clear magenta around it, each resting on the same base line in its cell. Do not use magenta or pink anywhere on the objects. No text, no labels, no numbers.

Muted, worn, earthy colours; saturated colour only for flame (orange) and glowing fungus (green).

Row 1:
1. A sturdy wooden storage crate, lid nailed shut.
2. A stack of two crates with a grain sack leaning on them.
3. A tall round stone pillar, intact, with a plain base and capital (the tallest object, filling the cell's height).
4. A broken stone pillar: a waist-high stump with fallen drum pieces at its foot.
Row 2:
5. A low heap of fallen stone rubble and broken masonry.
6. A heap of old bones with two skulls.
7. A wooden weapon rack holding a spear, an axe and two swords.
8. A dusty wooden bookshelf with books and scrolls, cobwebbed.
Row 3:
9. A grey stone sarcophagus with a carved lid, closed.
10. A stone crypt altar draped with a tattered dark red cloth, with a chalice on it.
11. A tall wrought-iron candelabra with three lit candles.
12. A group of three clay burial urns, one cracked.
Row 4:
13. A crude goblin tent of stitched hides on crooked poles.
14. A small cooking campfire in a ring of stones with a spit across it, burning.
15. A cluster of three brown cave stalagmites.
16. A cluster of large cave mushrooms with softly glowing pale green caps.
```

### 114-props-b.png: room dressing B (Frozen Vault, Hellforge, Abyss, shared)

- Kind, size, attachment: as 113.

Prompt:
```
Make a second sprite sheet of dungeon furniture for my dark fantasy game Emberdeep, in exactly the same hand-painted style, lighting and three-quarter top-down viewing angle as the attached props (the barrel, chest, brazier and gravestone). Square image, 1024 x 1024. Flat pure magenta (#FF00FF) background, no shadows on the background, no floor under the objects. An even grid of 4 rows and 4 columns: 16 separate objects, one per cell, each centred and fully inside its cell with clear magenta around it, each resting on the same base line in its cell. Do not use magenta or pink anywhere on the objects. No text, no labels, no numbers.

Muted, worn colours; saturated colour only for fire and hot metal (orange), ice glow (pale blue) and arcane runes (blue-violet).

Row 1, frozen things:
1. A cluster of tall jagged pale blue ice crystals.
2. A stone pillar sheathed in ice and hung with icicles (tall, filling the cell's height).
3. A low snow drift with a frozen helmet and a sword hilt poking out.
4. A broken stone statue of a knight, snow on its shoulders, one arm missing.
Row 2, forge things:
5. A black iron anvil on a wooden block with a hammer resting on it.
6. A squat brick furnace with an open mouth glowing orange with coals.
7. An iron cage with bent bars and old bones inside.
8. A heap of heavy black iron chains with a large hook.
Row 3, abyss things:
9. A tall black stone obelisk carved with softly glowing blue-violet runes (tall, filling the cell's height).
10. A cluster of dark violet crystals with a faint inner glow.
11. A twisted spire of black rock, like a frozen splash.
12. A cracked stone idol of a faceless hooded figure.
Row 4, things found anywhere:
13. A tattered dark cloth banner hanging from a wooden stand, plain with no emblem or writing.
14. A rough wooden table with a mug, a candle stub and a rolled map.
15. A black iron cauldron on three legs.
16. A round stone well with a low wall, wooden frame and bucket.
```

### 115-decals.png: floor decals

- Kind: object sheet of flat things lying on the floor. 4 x 4 = 16 on flat pure magenta.
- Ask for: square, 1024 x 1024.
- Attach: `ref-tiles.png`.

Prompt:
```
Make a sprite sheet of flat floor markings for my dark fantasy dungeon game Emberdeep, in the same hand-painted style as the attached floor tiles. Square image, 1024 x 1024. Flat pure magenta (#FF00FF) background, no shadows on the background. An even grid of 4 rows and 4 columns: 16 separate items, one per cell, each centred and fully inside its cell with clear magenta around it.

Every item is something lying flat on a dungeon floor, seen from straight above (directly top-down, no perspective, no height). Each has a solid, clean, hard outer edge against the magenta: no soft fading, no transparency, no glow spilling onto the magenta. Do not use magenta or pink on the items. Dark and muted so they sit quietly on a dark floor. No text, no letters, no numbers.

Row 1:
1. A long worn dark red carpet runner with frayed ends and a faded border, lying left to right (about twice as wide as tall).
2. A round threadbare rug in faded brown and ochre.
3. Scattered old bones and one skull.
4. A dried dark stain, irregular in shape.
Row 2:
5. A grey cobweb shaped like a quarter circle, made to sit in the top-left corner of a room (its two straight edges along the top and left of the cell).
6. A patch of cracked and broken flagstones with small chips of stone.
7. A patch of dark green moss with a few tiny mushrooms.
8. A straw bedding pile with a ragged blanket.
Row 3:
9. A sheet of smooth pale blue ice, irregular in shape, with white cracks.
10. A thin patch of wind-blown snow.
11. A jagged crack in black rock with molten orange lava glowing inside it.
12. A scorch mark of black soot and ash with a few dim embers.
Row 4:
13. A large ritual circle of blue-violet runes and lines drawn on the floor (a complete ring).
14. A jagged violet-black rift crack with a faint violet edge.
15. A round rusted iron drain grate set in a stone ring.
16. A shallow puddle of dark water with a dull reflection.
```

---

## 5. Cutting (painter)

All output goes to `art/out/` as `.webp` (and `.png` beside it); the build embeds every webp there. Scenes go to `art/scene/` instead.

| Sheet | Script | Command and keys |
| --- | --- | --- |
| 105 camp | new `art/scene.py` | `python3 art/scene.py art/raw/105-camp.png camp 720` |
| 106 to 110 cards | new `art/scene.py` | `python3 art/scene.py art/raw/106-card-crypt.png zone0 800` then `zone1` (107), `zone2` (108), `zone3` (109), `zone4` (110) |
| 111 floors | new `art/tiles6.py` | `python3 art/tiles6.py art/raw/111-floors.png 5x3 t0_c0,t0_c1,t0_c2,t1_c0,t1_c1,t1_c2,t2_c0,t2_c1,t2_c2,t3_c0,t3_c1,t3_c2,t4_c0,t4_c1,t4_c2 art/out 96 --lum 52 --contrast 0.62 --sat 0.8 --flat 24` |
| 112 wall caps | new `art/tiles6.py` | `python3 art/tiles6.py art/raw/112-wallcaps.png 5x3 t0_k0,t0_k1,t0_ke,t1_k0,t1_k1,t1_ke,t2_k0,t2_k1,t2_ke,t3_k0,t3_k1,t3_ke,t4_k0,t4_k1,t4_ke art/out 96 --lum 34 --contrast 0.8 --flat 24 --keep-lum ke` |
| 113 props A | existing `art/cells.py` | `python3 art/cells.py art/raw/113-props-a.png d_crate,d_crates,d_pillar,d_pillarb,d_rubble,d_bones,d_rack,d_shelf,d_sarc,d_altar,d_candles,d_urns,d_tent,d_fire,d_stalag,d_shroom art/out bottom 112` |
| 114 props B | existing `art/cells.py` | `python3 art/cells.py art/raw/114-props-b.png d_ice,d_icepillar,d_drift,d_knight,d_anvil,d_furnace,d_cage,d_chains,d_obelisk,d_crystal,d_spire,d_idol,d_banner,d_table,d_cauldron,d_well art/out bottom 112` |
| 115 decals | existing `art/cells.py` | `python3 art/cells.py art/raw/115-decals.png g_runner,g_rug,g_bones,g_stain,g_web,g_cracks,g_moss,g_straw,g_ice,g_snow,g_lava,g_scorch,g_runes,g_rift,g_grate,g_puddle art/out center 96` |

### New script `art/tiles6.py` (about 25 lines, copy `tiles.py` and change four things)
`tiles.py` is fixed at a 4 x 4 grid and at brightness 58 (floors) or 92 (walls) with contrast 0.8. The new one:
1. Takes the grid as `ROWSxCOLS` (here `5x3`).
2. Finds each tile the same way (magenta key, bounding box inside the cell, centre crop at 94% of the shorter side, resize to `SZ`).
3. `--flat N`: before the brightness step, subtract an `N`-pixel Gaussian blur of the tile's brightness and add back its mean. This removes blotchy light and dark areas, so neighbouring tiles have the same brightness at their edges and no grid of seams shows.
4. `--lum`, `--contrast`, `--sat` as numbers. `--keep-lum NAME`: for tiles whose name ends in `NAME` (the lip tile `ke`), set brightness from the **upper 70%** of the tile only, so the light lip stays light.
5. Prints mean and spread of brightness per tile. **Pass marks: calm floors spread 7 or less (today 11 to 16); caps `k0/k1` spread 9 or less.** If a floor fails, raise `--flat` or lower `--contrast`; if it still fails, re-prompt that sheet with "even calmer, almost plain".
6. Writes a check picture `shots/tiles6-<sheet>.png`: each tile repeated 4 x 4 with turns and mirrors, at 2x, so seams can be seen. Look at it.

### New script `art/scene.py` (about 20 lines)
`scene.py raw.png name width`: open, resize to `width` keeping aspect (camp 720 x 1080, cards 800 x 533), darken the outer edge slightly for cards only (a 6% feather to black left and right), save `art/scene/<name>.<hash8>.webp` at quality 78, method 6, where `hash8` is the first 8 hex of the file's sha1 (same reason as `anim/`: the service worker caches by URL). Remove any older `<name>.*.webp`. Update `art/scene/manifest.json`: `{"camp": {"src": "scene/camp.1a2b3c4d.webp", "w": 720, "h": 1080}, "zone0": {...}}`. Print the byte size. Target: camp 90 KB or less, each card 70 KB or less; lower quality to 72 if over.

### Checks after cutting
- `cells.py` prints `EMPTY name` for a cell it could not find: re-cut or re-prompt.
- Tall pieces (`d_pillar`, `d_icepillar`, `d_obelisk`) are scaled to fit the 112 cell like everything else; the code draws them larger (section 6.3), so they need no special cut.
- `g_web` must have its straight edges on the top and left. If ChatGPT painted another corner, flip the PNG and save again.
- `g_runner` must lie left to right.
- Copy the two new scripts to `/home/claude/emberdeep/source/art/` only when the lead says so (the lead owns the repo).

---

## 6. Code changes (coder)

Everything below sits behind the existing switch: nothing painted shows when `S.pixel` is on, and every new key is optional.

### 6.1 Calm floors and wall caps: `tilesFor(theme)` in `04-render.js`

- Cache key: add which optional sets are loaded, because images finish decoding one by one: `ck = theme.name + '|art' + TSC + (calm ? 'c' : '') + (caps ? 'k' : '')` where `calm = ok('t'+ti+'_c0')`, `caps = ok('t'+ti+'_k0') && ok('t'+ti+'_ke')`.
- Floors when `calm`: `T.floor[0..7]` from `c0, c1, c0, c2, c1, c0, c1, c0` with the same turn and mirror as now (`c1` and `c2` fall back to `c0` if missing). `T.floor[8]` stays `f3` (accent). Add `T.floor[9]` = old `f0`, and in `render()` use it when `m.vr[i] === 6 && (x * 5 + y * 11) % 2 === 0` (about one tile in sixteen). When not `calm`, behave exactly as today.
- Caps when `caps`: build `T.cap[v][mask]`, `v` in 0..1 (`k0`, `k1`), `mask` 0..15 for open sides (bit 0 south, 1 west, 2 north, 3 east). Base is the plain tile; for each set bit draw the bottom 28% strip of `ke` turned to that side. 32 small canvases per zone, built on first use. When not `caps`, keep `T.top` as today.
- In `render()`, for a wall tile that is not a face: compute the mask.
  - South is open when the tile below is a face (a wall with floor under it) or is floor.
  - North is open when the tile above is floor. West and east are open when that neighbour is floor.
  - Compute once per map into `m.cap = new Uint8Array(w * h)` (value `mask + 1`, 0 = not yet), and clear the entries around a vault crack when `openVault()` runs.
- Two cheap depth cues, code only, painted mode only: a soft dark gradient on the top 35% of each floor tile directly under a face (the wall's shadow), and a 2 px dark line at the bottom of each face. Skip both when `!juicy()`.
- `flairTiles`: its glows key off `m.vr` values 6 and 7; keep them tied to the accent tiles (index 8 and 9) so calm tiles do not glow.
- Fallbacks: no `c0` for this zone: today's floors. No `k0` or `ke`: today's darkened top. Pixel mode: untouched 8 x 8 tiles.

### 6.2 Room kinds and dressing data: `01-data.js`

```
// z: zones it may appear in. tall: drawn bigger. glow: [radius in tiles, colour] for the light pass.
const DRESS = {
  d_crate: {}, d_crates: {}, d_rubble: {}, d_bones: {}, d_rack: {}, d_shelf: {}, d_banner: {}, d_table: {}, d_cauldron: {}, d_well: {},
  d_pillar: { tall: 1 }, d_pillarb: {}, d_sarc: { s: 1.2 }, d_altar: { s: 1.15 }, d_candles: { glow: [3, '#ff963c'] }, d_urns: {},
  d_tent: { s: 1.3 }, d_fire: { glow: [3.6, '#ff963c'] }, d_stalag: {}, d_shroom: { glow: [1.8, '#8fdc4a'] },
  d_ice: { glow: [1.4, '#9fd8ff'] }, d_icepillar: { tall: 1 }, d_drift: {}, d_knight: { s: 1.15 },
  d_anvil: {}, d_furnace: { s: 1.2, glow: [3, '#ff7a2f'] }, d_cage: { s: 1.1 }, d_chains: {},
  d_obelisk: { tall: 1, glow: [2, '#8a6cff'] }, d_crystal: { glow: [1.4, '#8a6cff'] }, d_spire: {}, d_idol: { s: 1.1 },
};
// Room kinds per zone. wall: standing pieces for tiles beside a wall. mid: one piece or decal for the room's centre. floor: decals scattered anywhere. n: how many wall pieces per 10 wall tiles.
const ROOMS = [
  [ // The Crypt
    { k: 'chapel', mid: 'g_runner', wall: ['d_altar', 'd_candles', 'd_candles', 'd_pillar', 'd_banner'], floor: ['g_web', 'g_cracks'] },
    { k: 'tomb', wall: ['d_sarc', 'd_sarc', 'd_urns', 'd_pillarb', 'd_candles'], floor: ['g_web', 'g_bones', 'g_cracks'] },
    { k: 'ossuary', wall: ['d_bones', 'd_bones', 'd_urns', 'd_rubble'], floor: ['g_bones', 'g_stain', 'g_web'] },
    { k: 'store', wall: ['d_crate', 'd_crates', 'd_shelf', 'd_rack'], floor: ['g_grate', 'g_web'] },
  ],
  [ // Gnawed Caverns
    { k: 'goblin camp', mid: 'd_fire', wall: ['d_tent', 'd_tent', 'd_crates', 'd_rack', 'd_cauldron'], floor: ['g_straw', 'g_straw', 'g_bones'] },
    { k: 'grotto', wall: ['d_shroom', 'd_shroom', 'd_stalag', 'd_stalag'], floor: ['g_moss', 'g_moss', 'g_puddle'] },
    { k: 'den', wall: ['d_bones', 'd_stalag', 'd_rubble'], floor: ['g_bones', 'g_stain', 'g_web', 'g_web'] },
    { k: 'store', wall: ['d_crate', 'd_crates', 'd_table'], floor: ['g_straw', 'g_puddle'] },
  ],
  [ // The Frozen Vault
    { k: 'frozen hall', wall: ['d_icepillar', 'd_icepillar', 'd_knight', 'd_drift'], floor: ['g_ice', 'g_snow', 'g_snow'] },
    { k: 'ice cave', wall: ['d_ice', 'd_ice', 'd_drift', 'd_rubble'], floor: ['g_ice', 'g_ice', 'g_snow'] },
    { k: 'archive', mid: 'g_rug', wall: ['d_shelf', 'd_shelf', 'd_table', 'd_ice'], floor: ['g_snow', 'g_cracks'] },
    { k: 'treasury', wall: ['d_crates', 'd_knight', 'd_banner', 'd_drift'], floor: ['g_ice', 'g_grate'] },
  ],
  [ // The Hellforge
    { k: 'smithy', wall: ['d_furnace', 'd_anvil', 'd_rack', 'd_crates', 'd_cauldron'], floor: ['g_scorch', 'g_scorch', 'g_grate'] },
    { k: 'prison', wall: ['d_cage', 'd_cage', 'd_chains', 'd_bones'], floor: ['g_stain', 'g_bones', 'g_grate'] },
    { k: 'slag pit', wall: ['d_chains', 'd_rubble', 'd_anvil'], floor: ['g_lava', 'g_lava', 'g_scorch'] },
    { k: 'store', wall: ['d_crate', 'd_crates', 'd_chains', 'd_table'], floor: ['g_scorch', 'g_grate'] },
  ],
  [ // The Abyss
    { k: 'ritual', mid: 'g_runes', wall: ['d_obelisk', 'd_obelisk', 'd_candles', 'd_idol'], floor: ['g_rift'] },
    { k: 'shattered', wall: ['d_spire', 'd_spire', 'd_crystal', 'd_rubble'], floor: ['g_rift', 'g_rift', 'g_cracks'] },
    { k: 'shrine', wall: ['d_idol', 'd_crystal', 'd_crystal', 'd_banner'], floor: ['g_runes', 'g_stain'] },
    { k: 'ruin', wall: ['d_pillarb', 'd_rubble', 'd_bones', 'd_obelisk'], floor: ['g_cracks', 'g_bones', 'g_rift'] },
  ],
];
```

### 6.3 Placing and drawing the dressing

New `dressFloor(m)` in `03-world.js`, called at the end of `genFloor` (after torches) and never from the tutorial map:
- Own random stream: `const R = mulberry32((m.f * 7919 + m.w * 31 + m.rooms.length * 131 + m.rooms[0].x * 17 + m.rooms[0].y) >>> 0)`. **Never call `rnd`, `rint`, `chance` or `pick` here.**
- For each room pick a kind from `ROOMS[ti]` with `R` (no two neighbours in the list the same if it can be helped); store `r.kind`. The start room gets the kind but half the pieces. The boss room gets no kind: only four `d_pillar` (or the zone's tall piece: `d_icepillar` zone 2, `d_obelisk` zone 4) two tiles in from each corner, and the zone's centre decal (`g_runes` zone 4, `g_lava` zone 3, none otherwise) under the boss.
- Wall ring: tiles inside the room that touch the room's edge. Skip a ring tile if the tile outside the room next to it is floor (a doorway) and skip its two ring neighbours; skip tiles within 1.1 of any `G.props` entry, `G.haz` entry, the stairs, the start point, or a torch's tile; skip the two rows a corridor carved through the room (any ring tile whose outside neighbour is floor covers this).
- Count: `clamp(round(ringTiles / 10 * 2.2), 2, 7)` standing pieces per room, at least 2 tiles apart, each from the kind's `wall` list. Top-wall tiles are preferred for `d_shelf`, `d_rack`, `d_banner`, `d_altar`, `d_sarc`, `d_furnace` (they look right against the wall face); corners for `d_pillar`, `d_icepillar`, `d_obelisk`, `d_stalag`, `d_ice`.
- `mid`: one piece or decal at the room centre, only when the centre is 2 tiles clear of everything. `g_runner` is laid along the room's longer side.
- Floor decals: 2 to 4 per room from `floor`, anywhere on room floor at least 1 tile from other decals. `g_web` goes only in a room corner and is mirrored to match that corner.
- Result: `m.dress = [{k, x, y, flip, rot, s}]`, about 40 to 80 entries per floor. It is not saved (floors are rebuilt on entry) and holds no state.
- Corridors and the hidden vault get nothing.

Drawing, new `flairDress(sx, sy, seenAt, acts)` in `04b-flair.js`:
- Ground decals (`g_*`): draw right after `flairDecals`, flat, centred on their tile, size `1.5 * TS` (`g_runner` 2.6, `g_runes` 2.4, `g_web` 1.2 pinned to the corner), with `globalAlpha` 0.85 so the floor's light shows through. Seen-but-not-visible ones get the same dark wash as tiles.
- Standing pieces (`d_*`): push them into the `acts` array in `render()` as `{dress: 1, x, y, d}` so they sort by y with the hero and monsters, and branch at the top of the actor draw loop: `if (a.dress) { drawSpr(pic(a.d.k), a.x, a.y + 0.25, DRESS[a.d.k].tall ? 1.55 : DRESS[a.d.k].s || 0.95, a.d.flip); continue; }`. A hero below a pillar is drawn over it, a hero above it is drawn behind it.
- Only entries with `seenAt` true and inside the screen are considered. If `pic(key)` is null (missing key, still loading, pixel mode) the entry is skipped: nothing is drawn, nothing breaks.
- Light: in `flairLights`, for each seen dressing entry with `DRESS[k].glow`, call the same `add(x, y, r * flick(x), col, 0.8)` used for braziers. Cap at 8 dressing lights on screen (the pass already carries about 90 gradients).
- No shadow blobs under decals; a small `shadow()` under standing pieces.

Do not touch: `solid()`, the flow field, monster spawn points, barrels, loot. The balance test must give the same numbers before and after.

### 6.4 Scenes: loader, build, service worker

- `build.py`: read `art/scene/manifest.json` if it exists, embed it as `const SCENE_SRC = {...}` (empty object when missing), copy the listed files to `dist/scene` and `web/scene` (clear those folders first, like `anim`).
- New in `04b-flair.js`: `const SCENES = {}; function sceneLoad(name, cb)`: if `S.pixel` or no `SCENE_SRC[name]`, call `cb(null)`. Otherwise load once with `new Image()` from `SCENE_SRC[name].src`, keep `{im, ok, url}`, call `cb(S)` on load and `cb(null)` on error. `sceneDrop(name)` sets `im.src = ''` and deletes the entry. Never read pixels.
- The service worker already caches same-origin GETs on first fetch, so scenes work offline after they have been seen once. To make the camp work offline from the first install, add the camp file's path to `shell` in `build.py`.
- For the lead, not the coder: publishing the artifact must now also send `scene/*.webp` (PLAN.md workspace step 5), and `source/setup.sh` must carry `art/scene/`. Whether the artifact viewer serves side files is still unverified for `anim/`; the fallbacks below cover the case that it does not.

### 6.5 Camp scene: `05-ui.js` and `style.css`

Keep the panel and tabs. The camp tab becomes the place; the other tabs are unchanged.
- `enterCamp()`: call `sceneLoad('camp', s => { if (s) { document.documentElement.style.setProperty('--camp', 'url(' + s.url + ')'); document.body.classList.add('camped'); } })`. Also call it from `showTitle()` when a hero exists, so it is ready before the first tap.
- `TABS.camp()`: when `body.art`, start the tab with a scene block in place of the plain `<h3>`:
  `<div class="campscene"><h3>The Last Fire <small>...</small></h3><button class="spot" data-act="tab" data-t="forge" style="left:..;top:..">Forge</button> ...</div>`
  Stations, each an invisible button with a small painted label plate (`ui_btn` border) that opens a tab: Forge (the anvil), Trade (the cart), Stash (the chest), Chronicle (the lectern), Bag (the bedroll and pack). Positions are percentages in a table `CAMP_SPOTS = { forge: [22, 52], trade: [78, 50], stash: [20, 74], chron: [80, 76], bag: [50, 66] }`, **entered by eye after the painting exists** (the same way `hero_fix.py` holds hand positions). Each plate is at least 44 px tall.
- CSS (all under `body.art.camped`): `#pbody` on the camp tab gets `background: linear-gradient(180deg, rgba(19,14,12,0) 0, rgba(19,14,12,0) 34vh, rgba(19,14,12,.82) 52vh, #130e0c 70vh), var(--camp) center top / cover no-repeat; background-attachment: local;` so the painting scrolls away with the content. `.campscene { height: min(46vh, 400px); position: relative; }` with the `<h3>` at the top over a short dark gradient. The Descent slab and the floor slab follow as today, so **Descend is still reachable without scrolling on a 390 x 844 screen: check this in the screenshot.** If it is not, shorten `.campscene` to `min(38vh, 330px)`.
- Move the long `.campwhy` explainer below the floor slab (it currently pushes Descend down), and show it only until the hero has descended three times (use a counter that already exists in `P.cnt` if one fits; I did not check which).
- Life in the picture, CSS only: a soft orange radial glow over the fire position that pulses (`@keyframes`, off under `prefers-reduced-motion`), and 6 small rising ember dots. No canvas work.
- While the camp panel is open the canvas behind it is fully covered: in `render()` return early when `G.mode === 'camp' && !$('panel').hidden` (saves the demo floor's draw calls).
- Fallbacks: no scene file, load error, or pixel mode: `body.camped` is never set and the tab looks exactly as it does today (keep the old `<h3>` path).

### 6.6 Zone cards: `05-ui.js`, `04b-flair.js`, `index.tpl.html`, `style.css`

- Markup: `<div id="zcard" hidden><img alt=""><b></b><i></i></div>` next to `#banner`.
- When: in `announceFloor()`, before the plain banner. Show the card if all hold: painted mode, `juicy()`, not the tutorial, not a rift, not the finale floor, and either this hero has never seen this zone's card (`P.zc` bitmask, bit = zone index; missing on old saves means 0) or this is the zone's first floor (1, 6, 11, 16, 21). Otherwise the plain banner, as today.
- How: `sceneLoad('zone' + ti, s => ...)`. If the image is not ready within 350 ms, give up and call `banner()` (never hold the player on a spinner). When ready: set `G.paused`-style hold (reuse the flag the boss entrance uses so the hero cannot be hurt), show `#zcard` for 2.4 s: the picture as a band across the full width (`aspect-ratio: 3 / 2`, centred at 38% of the height, feathered into black above and below with a mask gradient), the screen behind dimmed to 75% black, the zone name in Pirata One across the lower third of the band, and under it "Floors 6 to 10" (or, for an omen floor, the omen's name, so the omen banner is not lost). A slow 4% zoom on the picture. Tap anywhere to skip. Then set the `P.zc` bit and save.
- Preload: when the hero stands on floor 5, 10, 15 or 20, call `sceneLoad` for the next zone as soon as the boss dies. Drop the previous zone's card with `sceneDrop` on `enterCamp()`.
- Reuse at camp: the floor picker slab (`.floorsel`'s slab) gets the selected floor's zone card as a dim background (`background: linear-gradient(rgba(19,14,12,.72), rgba(19,14,12,.9)), url(card) center / cover`), loaded on demand, only if that zone's `P.zc` bit is set (no spoilers). Plain slab when the file is not there.
- `showDeath`'s text and the HUD's zone label are unchanged.

### 6.7 The "Classic pixel sprites" toggle
- Every painted path above is reached only through `pic()`, `tilesFor`'s `art` flag, `sceneLoad` (which refuses when `S.pixel`), or CSS under `body.art`. So turning the toggle on gives exactly today's pixel game: pixel tiles, no caps, no dressing (there are no pixel versions and none are to be drawn), the old camp tab, the plain banner.
- `toggle()` already calls `artReady()` and clears caches through the `S.pixel` checks; add: remove `body.camped` when pixel is turned on, set it again (if the scene is loaded) when turned off; clear `tileCache` is not needed because the cache key differs.

### 6.8 Text to update
- `GUIDE` / `TIPS` in `01-data.js`: one line on the camp ("Tap the forge, the cart or the chest in the picture, or use the tabs"). Plain words, no em dashes.
- Credits text in `05-ui.js` if it lists what is painted.

---

## 7. Size and memory

Today: `dist/index.html` 2,913,238 bytes; `art/out` 1.75 MB of webp before base64; `anim/` 6.4 MB in separate files.

| New art | Count and size | Raw | Embedded (base64, x1.33) |
| --- | --- | --- | --- |
| Calm floors | 15 x 96 px, about 1.0 KB (calmer than today's 1.2 KB) | 15 KB | 20 KB |
| Wall caps | 15 x 96 px, about 1.8 KB | 27 KB | 36 KB |
| Standing dressing | 32 x 112 px, about 4.5 KB (same as today's props) | 144 KB | 192 KB |
| Floor decals | 16 x 96 px, about 3.2 KB | 51 KB | 68 KB |
| **Embedded total** | | **about 237 KB** | **about 316 KB** |
| Camp scene | 720 x 1080, quality 78 | about 60 to 90 KB | not embedded |
| Zone cards | 5 x 800 x 533, quality 78 | about 50 to 70 KB each, 300 KB | not embedded |

- The web app goes from about 2.91 MB to **about 3.2 MB**. These are estimates from the sizes of today's files of the same kind; the painter reports the real numbers after cutting. If it passes 3.3 MB, cut the decals at 80 px and the standing pieces at 104 px.
- **Camp scene and zone cards: separate files, loaded when needed (decided).** Embedding them would add about 0.5 MB to every first load for pictures that are each on screen for seconds, and `artLoad` cannot take non-square images anyway.
- The dressing is embedded, not split per zone. A per-zone pack would save about 150 KB of first load but needs a second loader and a second fallback path; not worth it at this size. Revisit only if Stage 7 pushes the page past 3.5 MB.
- Decoded memory: camp 720 x 1080 = 3.1 MB while at camp; one zone card 800 x 533 = 1.7 MB, dropped at camp; 78 new small canvases, each kept twice by `artLoad` (the picture and its white copy) = about 6 MB if all decode, which they do at start-up today for every embedded key. The white copies are useless for tiles, decals and dressing: **in `artLoad`, skip making `c.w` for keys starting `t`+digit, `g_` and `d_`** (saves about 3 MB; check nothing flashes a tile white first).
- Cap canvases: 32 per zone at `TSC` (about 83 px) = 0.9 MB for the zone in use; clear other zones' entries from `tileCache` in `animZone()` where the old zone's atlases are let go.
- Draw calls per frame: unchanged for tiles (one per tile; the cap is pre-built per mask), plus about 5 to 15 dressing images on screen, plus up to 8 small light gradients.

---

## 8. Tests and acceptance

New `test/place6.py` (Playwright, headless Chrome, 390 x 844, loads `web/index.html`), screenshots into `shots/`, all to be looked at:
1. `place-zone0..4.png`: one ordinary floor per zone (floors 3, 8, 13, 18, 23) with the camera on a dressed room, plus a common item, a magic item, a rare item, gold, a rat or bat and the zone's smallest monster dropped onto calm floor. **This is the plan's acceptance check: "Loot and small enemies still stand out on the new floors."** Take the same five shots with the calm floors removed from `ART` for a before and after pair.
2. `place-caps.png`: a room's four sides and a corridor corner, to see the lip on every open side and no lip between two wall tops.
3. `place-boss.png`: a boss room with its pillars.
4. `place-camp.png`, `place-camp-scrolled.png`: camp tab at the top (Descend visible) and scrolled; `place-camp-tabs.png` after tapping a station (the tab opened).
5. `place-card0..4.png`: each zone card mid-display; one shot after a tap (skipped).
6. Fallbacks: delete `ART.t0_c0` and `ART.t0_ke` at runtime and clear `tileCache` (old floors and tops, no errors); delete three `d_` keys (those pieces missing, no errors); block `scene/*` with `page.route(... abort)` (old camp tab, plain banner, no hang longer than 0.4 s); turn on "Classic pixel sprites" (pixel tiles, no dressing, old camp, plain banner) and off again.
7. Sameness: with `Math.random` seeded, `genFloor(8)` gives the same rooms, monsters and `G.props` with and without `dressFloor` (compare JSON). A seeded rift layout is the same as in 3.6.0.
8. No dressing entry sits on a doorway tile, within 1.1 of a chest, shrine, hazard or the stairs, or outside a room (assert over 50 generated floors).
9. Whole suite `bash test/all.sh`; `balance.py` within noise of the 3.6.0 baseline.

Only Kevin's iPhone can tell: whether the calm floors really make loot and rats easier to see at arm's length; frame rate with dressing and its lights in a big fight; whether the 2.4 s zone card is welcome on the fifth run; whether the camp picture makes the menu harder to read; whether the artifact viewer serves `scene/` files.

---

## 9. Order of work

Painter (11 images, allow 14 with retries; 67 images were made in one day without a refusal, so one sitting should do):
1. 111 floors, then 112 wall caps. Cut, run the spread check, hand over: the coder can start 6.1 at once.
2. 113, 114 props, then 115 decals. Cut, hand over.
3. 105 camp.
4. 106 to 110 zone cards.
5. Report: which images, retries, real byte sizes, anything that did not match the prompt (wrong corner for the web, a pillar that is not tall, a card with a busy lower third).

Coder (can begin before any art arrives, because every key is optional):
1. `tiles6.py`-independent work first: `dressFloor`, `DRESS`, `ROOMS`, `flairDress` (draws nothing until keys exist), `sceneLoad`, `build.py`, zone card and camp markup and CSS with fallbacks. Test the fallbacks.
2. `tilesFor` calm floors and caps when the tiles arrive; tune the lip strip height and the shadow by eye.
3. Camp hotspots when the painting arrives (`CAMP_SPOTS` by eye).
4. `test/place6.py`, look at every shot, whole suite.
5. Do not change `VERSION`, commit, deploy or publish: the lead ships.

---

## 10. Open risks

- **Tile seams.** ChatGPT cannot paint truly wrapping tiles. `--flat` evens the brightness and the calm floors have little detail to mismatch, but a faint grid may remain. On flagstones that reads as joints; on cave earth and ice it may not. If the check picture shows a grid in zones 1 or 2, re-prompt that row alone as a single 1024 x 1024 image of the material and cut a tile from its centre.
- **The lip strip.** If ChatGPT paints the lip at different heights across the five rows, the strip cut (bottom 28%) will be wrong for some zones: make the fraction a per-zone number in `tilesFor`.
- **Decal edges.** Magenta keying leaves a hard edge; thin things (web, snow, stain) may show a pink fringe. The existing props cut cleanly with `slice.key` (not re-checked here for thin shapes); if webs look bad, pass the `g_` cuts through a 1 px alpha erode.
- **Tall pieces through walls.** A pillar on the top row of a room rises over the wall face behind it, which is right. One on the bottom row hides the hero's feet when he stands above it, also right. One beside a side wall may overlap the cap's lip: accept.
- **Walking through furniture.** Nothing blocks, by decision. Pieces hug the walls so it happens rarely; a fire or rune circle in the middle is low or flat and reads fine underfoot. If Kevin finds it odd, the cheap fix is a 0.3 tile soft push from standing pieces, not collision in `solid()`.
- **Camp readability.** The review's own warning for painted interface applies: text over a picture is harder to read. The gradient makes the menu area nearly solid; the picture is only fully visible in the top 46% of the screen.
- **Not verified in this survey:** how the loot rework (3.6.0) has changed `TABS.camp()`, `announceFloor()` and `genFloor`; read them fresh. Whether old `f0` tiles used as rare accents look out of place beside calm floors (drop `T.floor[9]` if so). The byte sizes in section 7 are estimates.

---

## Build log (coder, 2026-12-04)

- Art cut (all eleven sheets looked at raw and cut): `python3 art/place6.py` reproduces everything. New scripts `art/tiles6.py` (ROWSxCOLS tiles, squashes the non-square cells to square instead of cropping, `--flat`, `--keep-lum`, check picture `shots/tiles6-*.png`), `art/scene.py` (hashed scene files + `art/scene/manifest.json`), `art/place6.py` (driver; also dims the decals x0.6 to 0.8 and softens their 1 px fringe). Calm floors spread 3.5 to 6.3 (pass <= 7, contrast 0.75 instead of 0.62 so they are not sterile); caps k0/k1 4.3 to 8.0 (pass <= 9). Lip starts at rows 78/78/72/79/72 of 96: strip fractions per zone in code. Camp is cropped to 7%..70% of the painting's height (the stair is under the menu anyway): 720x680, 48 KB. Cards 800x533, 31 to 46 KB, lower third darkened (vault more). Embedded new art about 228 KB raw (floors 5, caps 9, dressing 161, decals 53).
- Code, first pass (all behind `S.pixel` / `pic()` / `body.camped`): `DRESS`, `ROOMS`, `DRESS_TALL`, `DRESS_LAIR`, `CAP_LIP`, `CAMP_SPOTS` in 01-data.js; `tilesFor` calm floors (old f0 kept as index 9 at about 1 tile in 30, not 16: in the Abyss and Vault the old tiles are loud) and caps (`T.capAt(v, mask)`, `capMask`, `m.cap`, lip strip drawn 40% brighter, a wall-foot shadow tile `T.shade`, skipped when juice is off); `dressFloor` in 03-world.js runs in `startFloor` after `storyFloor` (not in genFloor, so story props are avoided too; never for the tutorial); `flairDressG/flairDressS`, dressing lights, `sceneLoad/sceneDrop/campScene/zoneCard/zoneShow/zoneHide/zoneHold` in 04b-flair.js; `TABS.camp`, `announceFloor`, `enterCamp` in 05-ui.js; `#zcard` in index.tpl.html; CSS at the end of style.css; build.py embeds `SCENE_SRC`, copies `scene/` to dist and web, puts the camp file in the service worker's shell.
- Decisions so far: standing pieces that would cover the hero, a monster, loot, a hazard, a warning zone or a prop just above them are drawn at 40% (no collision, as decided). Pillars never stand on a room's front row. The zone card holds the world in game time (`zoneHold` in `update`), so headless bots never sit on it in real time; it is only shown if the picture is ready within 350 ms of the request, measured in real time, else the plain banner. The `.campwhy` explainer stays (Joelle's request) but moves under Descend; no new descent counter. The fire has no button (decoration only).
- Item 1 to 7 built; `test/place.py` written (in ALL of test/all.sh), 45 checks pass. First whole-suite run: same results as the 3.6.0 baseline except codex (orbit failed once: the zone card held the world while the test stepped it) and loot36 (its "3.5.0" page is the repo's index.html, which is 3.6.0 since the last deploy: not caused by Stage 6). Fixes: the shared test harness (BOT in test/run.py, H in test/story.py) swaps `zoneCard` for the plain banner, since tests and the balance bot lay floors out and step them at once (place.py puts the real card back); loot36.py now takes the 3.5.0 page from git commit 0db26a2 into shots/old-3.5.0.html. Rerun: joelle, codex (only the known reaper flake), loot36, place all clean.
- Workspace deploy.sh: copies `art/scene/` to `source/art/scene/` and `test/all.sh` to `source/test/`.
- Later tweaks: decal sizes per key (`DRESS_G`, grate 0.95 tiles up to runner 2.6), taps on the camp painting outside a station show no tip (`notip`), the floor slab and Descend come straight after the painting (unlock notes and the What-is-new note follow it), the painting's faded foot sits under the slab (-44 px), other zones' tile and cap canvases are let go in `animZone`.

### For the lead: repo changes this stage needs (I could not edit /home/claude/emberdeep)

1. `source/build.py`: after the `anim` block and before `tpl = open(...)`, add exactly (the order of the embedded constants must match the workspace build, or deploy.sh's `cmp` fails):
```python
# 3.7: painted scenes (camp, zone cards) are files of their own under scene/, like anim/; only the manifest is embedded
_scn = json.load(open('art/scene/manifest.json')) if os.path.exists('art/scene/manifest.json') else {}
js = 'const SCENE_SRC = ' + json.dumps(_scn, separators=(',', ':')) + ';\n' + js
for _o in ['dist/scene', '../scene']:
    _sh.rmtree(_o, ignore_errors=True); os.makedirs(_o, exist_ok=True)
    for _k in _scn: _sh.copy('art/scene/' + _scn[_k]['src'].split('/')[-1], _o)
```
   and put the camp file in the offline shell: `shell = ['./', 'index.html', 'manifest.webmanifest'] + ([_scn['camp']['src']] if 'camp' in _scn else []) + ['fonts/pirata-one.woff2', ...rest unchanged]`.
2. `source/setup.sh`: after the anim line add `mkdir -p $G/art/scene && cp $R/source/art/scene/* $G/art/scene/ 2>/dev/null || true`.
3. `deploy.sh` (workspace copy, already done here; it is copied to `source/workspace/deploy.sh` by deploy itself): copies `art/scene/` to `source/art/scene/` and `test/all.sh` to `source/test/`. The repo build then writes `scene/*.webp` at the repo root for GitHub Pages; `git add -A` picks them up.
4. Artifact publish: send every `scene/*.webp` from `dist/scene` in `files` exactly as `anim/*.webp` (6 files today: camp, zone0..zone4; pass `null` for old hashed names when they change). If the artifact viewer does not serve side files, the camp tab and the floor banner simply look as in 3.6.0.
- A hidden vault no longer shows wall lips around it before it is broken open (`capMask` ignores its 3x3 until `m.crack.open`); checked in place.py.
- Sizes: web app 2,972,008 -> 3,282,965 bytes (+311 KB; artifact 2,971,124 -> 3,282,081). Embedded new art 210 KB raw (floors and caps 14, dressing 148, decals 48). Scene files 248 KB in six separate files (camp 48, cards 31 to 46).
- Balance bot (noisy): first run warrior 14.7, rogue 16.7, sorcerer 12 (all three runs stuck on 12, the known sticking floor), conjurer 17.7; a sorcerer-only rerun gave 15.7 (12, 17, 18). 3.6.0 lead's numbers: 16, 17, 15 to 19, 15 to 16. Dressing cannot touch the bot (own random stream, no collision) and the bot's harness shows the plain banner, not the card.
- Final whole suite (build of 3,282,965 bytes): every test as the 3.6.0 baseline. Known noise only: p1 rc=1, pilot no page, p4 failed once at start-up on the file:// reload flake (rerun: its usual single `attack hold` False, same as baseline), codex's random-roll checks (reaper, cyclone, once deathmark; rerun: cyclone only), story2 2 / log 1 / boons 1 / cam 1 / offhand 1 False as in the baseline logs, loot36 `ember: the floor drop is marked and judged` failed in two loaded full runs and passed in two runs on its own. place.py 43 checks True, ERRORS []. Balance: warrior 15.0, rogue 18.0, sorcerer 16.3, conjurer 15.7.
- Not done: nothing from the brief is left out. Not built: relics and trophies appearing in the camp picture (the review's "why", not in the brief); a fire station (the fire is decoration). VERSION untouched (3.6.0).
