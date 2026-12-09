# Stage 3.15 "Familiars" and per-weapon strikes — Fable's plan for Opus

Kevin (2026-12-09): "I want to separate the pet/companion out from the other types of shields. I want you to develop this into its own special mechanic, with many options of companion types. Also, the pet should be able to get an accessory added to it, such as a collar, cape, glasses, etc, which adds synergistic abilities. Also, an appropriately themed resting place should appear in the camp, according to which type of companion/pet the player has. Certain pets should be rarer/more common than others. Abilities should vary, and there should be many variations within each species so that combinations vary widely over play throughs. The accessories should be loot, with some more rare/powerful than others."

And: "When attacking with a dagger the character should do all sorts of flourishes. Each type of weapon should have unique animations such as this."

Rules as STAGE313.md section 0. Words and tables are in `next/01h-familiar.js` (move it to `src/01h-familiar.js` when you start Part A). Do not reword; report what reads wrong or cannot be built as written. Numbers in it are starting values: tune by measurement and say what you changed.

The name: the screen calls them **familiars** ("companions" already means the dead of floor 7, and "the Company" is the story). Code prefix `fam`.

## Part A. Familiars (coder A)

### A1. Out of the off-hand
- The off-hand base `pal` stops dropping (remove from `BASE_WEIGHTS`, the gamble list and the shop; the base stays defined so old items still load and show). `palSync`, the guard in `hurtPlayer`, the "Feed" care and `OFFH.pal` go; the hound's guard becomes the Hound familiar's signature.
- Migration on load: every `pal` item a hero owns (worn, bag, stash) becomes one Hound familiar (rarity from the item: Common/Magic to Common, Rare to Uncommon; its item level sets starting bond 1 to 3), the best one walking. The off-hand slot is left empty; give back the item's scrap value. Show `FAM_TXT.moved` once. A locked item migrates too.
- Known bug to remove with it: the old hound was summoned without a `coeff`, so its bite computed to NaN. Familiars must have real numbers; add a test that no damage in a familiar fight is NaN.
- Loot tests seeded around `makeItem` (`loot36`, `autoeq`) will shift because the weights change: update their expectations and say so.

### A2. The familiar itself
- State: `P.fam = { own: [ {id, kind, rar, coat, temper, traits: [], name, bond, xp, acc: [accItem|null, accItem|null]} ], out: <id or null>, n: <strays met>, dry: <floors since a stray>, bag: [accessory items] }`, default for old saves in the `storyDefaults` chain. Camp keeps 12 familiars. Each familiar also keeps a history `h: {since, floors, deep, boss, saved}` (floor it joined on, floors walked, deepest floor, floor bosses killed while it walked, times its signature or guard stopped a blow that would have killed or its rescue fired), shown on its card under `FAM_TXT.history`. It is never reset.
- It is an ally built on `summonAlly`/`updateAllies` with `pet: 1`, real `coeff`, real health (it can fall; it comes back after 20 s, sooner with Hardy; never permanently lost). It keeps the present exclusions and inclusions for "minion" powers exactly as the hound had them, except where a synergy line says otherwise.
- Power budget: with no accessory at bond 1 a familiar is worth about what the hound was (a guard every 8 s, a small bite: 5 to 6% of a hero's damage or the same in defence or finding). At bond 10 with a Rare accessory that fits, about 12 to 15%. Fabled about 20%. Measure with the boss sims in `test/sim14/` (hero alone against hero with each kind) and tune `coeff`, cooldowns and `{v}` to land there; put the table in the build log. A familiar must never be the main source of damage.
- Signature, traits, temperament: build each as written in `FAM_KINDS`, `FAM_TRAITS`, `FAM_TEMPER`. Where a line needs a mechanism the game does not have, use the nearest existing one (poison, chill, freeze, burn, slow, stun, taunt, barrier, mark-as-vulnerable, reveal on the minimap) and say which. If a line truly cannot be built today, leave that trait or synergy out of the pools (do not ship a line that does nothing) and list it.
- Bond: xp from each floor cleared with it walking (a floor's worth per floor, doubling every level is too slow: aim for bond 4 after about 6 floors, bond 7 after about 15, bond 10 after about 35). Each level adds `FAM_BOND.per` to the signature's strength. Bond 4 wakes the "second trick": the familiar's first trait fires at double strength. Bond 7 opens the second accessory slot.
- Variation: on joining, a familiar rolls coat (the fourth coat 1 in 12), temperament, traits without repeats (each trait is as likely to come from its kind's two as from the shared eight), and a name. Own random stream.

### A2b. From the second opinion (ChatGPT, 2026-12-09)
- The Bone Cat's rescue is once per descent (it wakes again at camp), not once per floor.
- Anything a familiar does by copying the hero (the `conduit` synergy, `element`, the Collar of the First Hound's extra bite) never triggers further synergies, procs or copies.
- Bond is worth more than rarity: a Common familiar at bond 10 must be stronger than a Rare one at bond 1 in the sims. Tune `FAM_BOND.per` or the rarity gap until that holds, so nobody is pushed to abandon the one they raised.
- Put the effort where players will look: each kind must move and fight visibly differently (the rat darts and returns, the crow circles overhead, the toad sits and spits, the beetle trundles in front), the name shows when it does its signature, and it greets the hero on arrival at camp (lifts its head once).
- ChatGPT advised cutting random traits. Kept, because Kevin asked for wide variation within a kind.

### A3. Strays: how you get one
- Opens on floor 4 (`UNLOCKS` row `fam`, card words `FAM_TXT.unlock`). The first stray is certain on the first floor reached at or after 4, and it is a Common kind.
- After that: one floor in six has a stray (own stream; certain after 8 dry floors), never on a boss floor, the tutorial, or within 6 tiles of the arrival point. Kind by `FAM_RARITY` weights; from floor 10 Rare kinds double; Fabled only from floor 12. A hero cannot be offered a kind and coat they already keep unless nothing else is possible.
- On the floor it is a small prop: the creature, wary, in a corner of a room, marked on the map once seen (and drawn to attention like an unread echo). Hold near it (`FAM_TXT.strayHold`, the same hold as the bell) to feed it; it joins (`joined`). Monsters do not attack a stray. If camp is full, the card lets the player let one go (`full`) or leave the stray.
- Placement must not disturb the world's streams: fixed-seed floors identical with `window.__noFam`.

### A4. Accessories
- A new kind of loot, not gear: `{id, acc: <type>, rar: 1|2|3, ilvl, lines: [[key, v]], syn?, fab?, name}`. Uncommon: one line. Rare: two lines and a synergy. Fabled: one of `ACC_FABLED` (two lines, its synergy, its extra power). They go to `P.fam.bag` (holds 20), never the gear bag; shown on the Familiar screen. Salvage gives scrap.
- Drops, on an own stream after ordinary loot is decided, so ordinary loot is untouched: elite 3%, chest 8%, floor boss 35% (first kill of the floor-5 boss: certain, Uncommon), a stray's corner 25% (something left beside it). Rarity: Uncommon 70, Rare 26, Fabled 4, Fabled only from floor 10. The trader sells one Uncommon or Rare when the shop is open. Only after `fam` is open.
- "Fits well": on a kind in the type's `fits`, every number on the accessory is 125%.
- Synergies (`ACC_SYN`) and Fabled extras: build each on the hooks that exist (Roll, flask, cast, crit, kill, barrier, read, summon counts). Same rule as traits: none ships doing nothing; list any left out. The Kennelmaster's Whistle (a second familiar at half strength) may be left for later if it costs more than half a day: say so.
- The loot filter and auto-salvage never touch accessories.

### A5. Screens
- A "Familiar" tab at camp and in the pause panel (from `fam` opening), and a plate on the camp painting at the resting place. The screen: the one walking (portrait, name, kind, rarity, coat, temperament, bond bar with its named level, signature with numbers filled in, traits, accessory slots with "fits well" marked), the ones resting (tap to swap: only at camp), the accessory bag (tap to put on or take off: at camp or paused), rename, let go (confirm).
- In the dungeon: a small heart or name plate is not needed; show its health as a thin bar only when hurt, and `FAM_TXT.down` as a quiet strip (not a banner over the fight).
- Item-card style for accessories with rarity colours, the lines, the synergy in its own box as powers have.
- Guide: one page, "Familiars", from the same words.

### A6. The resting place at camp
- The familiar that walks with you sleeps at camp on its kind's resting place (art: Part C), two-frame breathing like the people, at about x 84, y 84 of the painting (check it against the Chronicle plate, the candles and the record keepsake; move as needed) sized by the camp scale rule for a creature of its size. Tapping it opens the Familiar tab. Others you keep are not drawn (the list is on the screen).
- The accessory it wears shows on the sleeping picture (small overlay at the neck, back or head by `body` and type) and, in the dungeon, as a small overlay that follows its head or back (one fixed offset per kind and type, flipped with facing); if an overlay looks wrong on a kind, leave that one off and say so.
- When the fire is on coals the familiar is curled tighter (use the same picture, dimmed with the people).
- Pixel mode: familiars work; they draw as the nearest pixel sprite (hound, rat, bat...) with a tint; no camp picture.

### A7. Tests (`test/fam15.py`, in the suite)
Migration (worn, bag, stash, locked, none); stray rules over 300 seeds (rate, dry cap, never near arrival, never on boss floors, kinds by floor, world unchanged with `__noFam`); joining, full camp, letting go; every kind's signature fires and does what its line says; every trait and temperament; bond pace by simulated floors; accessories: drop rates over 50,000 rolls, each line, fits-well, every synergy and Fabled extra, bag full; no NaN anywhere; ordinary loot identical with and without accessories on a seeded run; screens at 390x844 and 375x667; camp resting place for each kind in each ending world and each fire state; pixel mode; old save. Screenshots `shots/fam15-*.png`: each kind in the dungeon, each at camp, the Familiar screen, an accessory card, a stray.

## Part B. Per-weapon strikes (coder B; after the art is cut; touches `04c-anim.js`, `art/`, hero manifests)

- Sheets 147 to 158 (PAINT12-NOTES.md): per class and tier, 4x4: row 1 backhand cut, row 2 spinning flourish, row 3 wide sweep (painter: it reads as a level two-handed swing; usable), row 4 two-handed smash. Cut and pack as frames 58 to 73 (acts `backhand`, `flourish`, `sweep`, `smash`) with `art/walk13.py`'s method (anim_build cannot rebuild heroes), masks rebuilt, grips set per frame (two-handed rows: the weapon follows the leading fist; in the flourish's back-view frame the weapon goes behind the body). Key 149, 152 and 158 tightly (crimson and pink-violet inside the figures).
- Sequences while attacking (a counter per hero that advances with each swing and resets after 1.2 s without one):
  - Dagger: thrust, backhand, flourish
  - Sword: slash, backhand
  - Axe: chop, sweep
  - Mace: chop, smash
  - Spear: thrust, sweep
  - Staff: thrust, smash, sweep
- Each weapon also gets its own feel, in drawing only (damage, reach, timing of the hit and attack speed must not change): the swing trail's shape and width (thin fast double arc for the dagger, broad for the axe, a ground crack and dust on the smash, a long line for the spear), a small camera kick on smash, a short after-image on the flourish. The frame timing inside a swing may differ per move, but the moment damage lands stays where it is now.
- Whirlwind may use the new frames in its cycle. Classes or tiers missing sheet E keep today's three strikes.
- Tests (`test/strike15.py`): the sequence for each weapon type, reset after a pause, damage and swing duration identical to 3.14 over 200 swings per weapon, frames chosen, missing-sheet fallback, pixel mode untouched. Screenshots `shots/strike15-<class>-<weapon>.png`: every frame of every move with the weapon in hand, three gear mixes for one class.

## Part C. Art for familiars (painter; ChatGPT art chat; method as PAINT12-NOTES.md; from sheet 159)

One prompt at a time. Style reference for every kind sheet: attach the Frost Wolf sheet (the present hound's art; find it in art/raw via PLAN.md) for camera, size, outline and painting style, and say "a different animal in exactly this style and at this camera".

| No. | File | What |
|---|---|---|
| 159 to 168 | NNN-fam-<kind>.png | One sheet per kind in this order: hound, rat, crow, toad, fox, owl, wolf, cat, beetle, drake |
| 169, 170 | 169-fam-rest-a.png, 170-fam-rest-b.png | Camp resting places, five kinds each (same order) |
| 171 | 171-fam-accessories.png | Accessories |
| 172 | 172-fam-portraits.png | Portraits for the Familiar screen |

**Kind sheet prompt:** "Sprite sheet of a [KIND DESCRIPTION], in exactly the painting style, outline weight, lighting and three-quarter top-down side view (facing right) of the attached sheet. A 4 by 4 grid of equal square cells on flat pure magenta #FF00FF, nothing crossing a cell edge, no text, no ground shadow. Row 1: idle, four frames of breathing. Row 2: moving, a four-frame cycle. Row 3: its attack in four frames: wind-up, strike, follow-through, recover. Row 4: frame 1 flinching from a hit, frames 2 to 4 falling and lying still. The animal the same size in every cell, feet on the same line."
Descriptions: hound "lean scruffy brindle hunting dog, rope collar scar on the neck (no collar drawn)"; rat "large grey cave rat with a notched ear"; crow "black crow, hopping and flying low (row 2 is flight)"; toad "fat warty moss-green toad (row 2 is a hop; row 3 it spits)"; fox "small red fox with ember-orange tips to ears and tail, faint glow"; owl "barn owl with a heart-shaped pale face (row 2 is flight; row 3 it swoops with talons)"; wolf "grey wolf cub with frost on its coat"; cat "thin pale cat with bone-white markings like a skeleton painted on its fur"; beetle "dog-sized beetle with a polished brass shell"; drake "small rust-red wingless dragon the size of a dog, smoke at its nostrils (row 3 it breathes fire)". No collars, capes or other gear drawn on any animal.

**Rest sheets:** attach a crop of the camp painting (`ref-camp.png`) for angle and light. "Five small pictures in a row of 5 by 2 on flat pure magenta, in the style and at the camera angle of the attached painting, lit warm from the left by a fire. Each is an animal asleep on its bed; the second row is the same five a breath later (chest slightly raised, nothing else moved). [a: a brindle hound curled on a straw bed; a grey rat in a nest of rags inside a split crate; a crow hunched asleep on a wooden perch post; a toad in a wooden bucket of water; a small red fox curled in a den of furs. b: a barn owl asleep on a short beam; a grey wolf cub on a hide rug; a pale cat curled on a cushion on a barrel; a brass beetle on a warm flat stone; a small rust-red dragon curled in a nest of glowing coals in an iron brazier.] No text, nothing crossing a cell edge."

**Accessories:** "Icon sheet, 6 columns by 3 rows on flat pure magenta, in the painted item-icon style of the attached sheet [attach an existing item icon sheet]. Columns: a pet collar; a small animal cape; a pair of small round lenses on a strap; a small bell on a loop; a pair of small saddlebags; a charm on a cord. Row 1 crude and worn (rope, rag, cracked glass, tin, string, bone). Row 2 well made (studded leather, oilcloth, smoked glass in brass, brass, leather, knotted cord with a rune). Row 3 ornate and faintly glowing (spiked steel and gold, embroidered mantle, crystal lenses, silver, tooled leather with gold clasps, a star-shaped gem). Each centred, no text."

**Portraits:** "Ten head-and-shoulders portraits in a 5 by 2 grid on flat pure magenta, in the style of the attached portrait sheet [attach the faces sheet]: hound, cave rat, crow, bog toad, ember fox; barn owl, frost wolf cub, bone cat, brass beetle, drakeling. Each looking slightly to the right, same scale, no frames, no text."

Coats are made in code by tinting (as monsters are), so no extra art. Notes in `PAINT13-NOTES.md`; report the next free number.

## Part D. Order

Two coders must not build in the same workspace at once, so the work is in two rounds.
1. Round 1: the painter (Part C) and coder B (Part B; sheet E is already in art/raw) run together. The painter only adds files under art/raw.
2. Round 2: coder A (Part A) builds familiars with the painter's finished sheets (kind sheets cut the way monster sheets are: `art/ingest.py`, `art/anim_build.py` still work for monsters; rest, accessory and portrait sheets as lazy atlases like `art/people13.py`).
3. The lead checks screenshots, runs the suite and ships each round as its own release.
