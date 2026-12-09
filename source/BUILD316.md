# Stage 3.15, coder A: Familiars (Part A of STAGE315.md)

Workspace `/home/claude/game` only. Nothing committed or deployed, VERSION untouched (3.15.0), nothing in `/home/claude/emberdeep` touched, `src/01b-lore.js` unchanged, `P.v` stays 5. Hero code in `src/04c-anim.js` not touched. No new calls on the world's random streams (proved by the `__noFam` comparison below). No sound outside headless tests.

## Files

- **Moved**: `next/01h-familiar.js` -> `src/01h-familiar.js` (words not reworded; one number changed: `FAM_BOND.per` 0.06 -> 0.09, see Balance).
- **New code**: `src/03k-familiar.js` (logic, ~58 KB), `src/05b-famui.js` (screens, Guide page, camp resting place, ~15 KB), CSS appended to `src/style.css`.
- **New art scripts**: `art/fam15.py` (cuts 159-168 into animations; 169-172 into lazy atlases).
- **New art**: `art/pilot/fam_<kind>.{png,webp,json}`, `art/anim/fam_<kind>.<sha8>.webp` (10), manifest + cache entries; `art/cut15/*.png`; `art/scene/famrest.*.webp`, `famacc.*.webp`, `famface.*.webp` + scene manifest entries.
- **New tests / sims**: `test/fam15.py` (in the suite, last), `test/sim15/famsim.js` + `famsim.py` (balance), `test/sim15/famrun.py` (strays and accessories in bot play).
- **Changed**: `src/01-data.js`, `src/02-core.js`, `src/03-world.js`, `src/03b-story.js`, `src/03d-voices.js`, `src/03h-meant.js`, `src/04-render.js`, `src/05-ui.js`, `art/anim_build.py` (CFG entries for the ten kinds so a later full rebuild keeps them; it still cannot rebuild heroes), `test/all.sh`, `test/offhand.py`, `test/loot36.py`, `test/company.py`, `test/reward.py`, `test/meant.py`.

## 1. Art (sheets 159-172)

- **Kind sheets -> animations** (`python3 art/fam15.py kinds`): even 4x4 grid; blobs that cross a grid line (hound tail at x 627, beetle legs, wolf tail at x 940) are cut on the grid line (pilot_slice's rule, tightened to 1.2 cell widths).
  - **Key**: tight, keyed against the sheet's own measured magenta (border median): opaque below magenta-ness 90, transparent within 14 of the background; the soft edge is colour-decontaminated (the background taken back out at that opacity), and walk13's protection restores any pixel at least 3 px from a background-coloured pixel inside the filled silhouette.
  - Per-sheet extras: **fox** (163) glow: an 18 px band from the background where bright (R > 170) pink-leaning pixels are treated as glow over magenta (opacity from magenta-ness, colour decontaminated, blue held down) -> 0 magenta-ish pixels left (was 535). **drake** (168): thin smoke wisps at the nostrils keyed to violet; pink-leaning pixels within 5 px of the background are cut (the smoke is gone, as fire13 did with the coals smoke). Hound and beetle get a 2 px glow band for the pink rims.
  - Magenta-ish pixels left (r>170, b>150, g<90, opaque) per cut: hound 21, rat 32, crow 5, toad 2, fox 0, owl 4, wolf 9, cat 11, beetle 32, drake 12 (out of ~70,000 figure pixels each; mostly the rat's pink ears/tail and the beetle's mouth, which are painted pink).
  - **Placement**: one scale for all ten (0.345, the Frost Wolf sheet's), 128 px cells, ref 120. **Each row stands on its own lowest foot line** (rows 2-4 painted 10-30 px higher come down to the line; a gallop's airborne frame and a flyer's glide keep their painted lift) and **each row is centred on its frames' mean upper-body centre** (a lunge moves forward as painted).
  - Acts: idle 0-3 (420 ms), walk 4-7, attack 8-11, hit 12, death 12-15 (as the monster sheets). Crow and owl are `fly: 1` (and drawn 0.25 tile up).
  - Packed straight into `art/anim/` with manifest + cache entries (as `art/strike15.py` did) - **anim_build.py is not run**, so the hero atlases are untouched.
  - Check pictures: `shots/fam15-cut-<kind>.png` (16 frames on grey, dark floor and green-grey, foot line drawn). Looked at all ten; no fringe visible at 2x.
- **Rest sheets** (169, 170) -> lazy atlas `famrest` (20 cells: `r_<kind>`, `r_<kind>_b`, 160 px). 170's row 2 is moved down 3 px to sit on row 1's bed. Key with a 6 px decontaminating band (the hound's straw and the fox's furs had a pink fringe at first). Check: `shots/atlas-famrest.png`.
- **Accessories** (171) -> `famacc` (18 cells `a_<type>_<tier>`, 128 px): tier 0 crude, 1 well made, 2 ornate. Check: `shots/atlas-famacc.png`.
- **Portraits** (172) -> `famface` (10 cells `f_<kind>`, 160 px). Check: `shots/atlas-famface.png`.
- Coats are tints in code: `FAM_COAT_TINT` (coat 0 is the paint; 1-3 tint the walking frames through `animFrame`'s tint path). The portrait gets a CSS colourise filter near the coat; **the camp resting picture is not tinted** (it would tint the bed too).

## 2. Core (A1, A2, A2b)

### A1. Out of the off-hand
- `pal` removed from `BASE_WEIGHTS`, from the gamble list (`gambleRoll` filters it), and so from the shop (the shop draws through `makeItem`'s weights); a `pal` on sale in an old shop is dropped at load. `BASES.pal` stays (old items load and show). `OFFH.pal`, `ALLY.pal`, `palSync`, `pl.palCd`, the hound guard in `hurtPlayer` and its "Feed" care are gone.
- **Migration** (`famMigrate`, run from `famDefaults` in the `storyDefaults` chain, so at every load): every `pal` item worn, in the bag or in the stash (locked too) becomes a Hound familiar: Common/Magic -> Common, Rare or better -> Uncommon; item level < 10 bond 1, < 20 bond 2, else bond 3; the best (grade, then item level) walks; the item's salvage yield is given back; `FAM_TXT.moved` is queued and shown once as a toast at the next camp. More than 12: the rest give only their materials.
- The **NaN bug** goes with it: familiars have a real `coeff`; a test checks a bite deals finite damage and that 15 s of fighting on a full floor for every kind (traits and accessory on) leaves no NaN anywhere.

### A2. The familiar
- State `P.fam = {own, out, n, dry, bag, seed, rc, fedF, cat, msg, shop, f5}` with defaults (and repair of a broken object) in `famDefaults`; each familiar `{id, kind, rar, coat, temper, traits, name, bond, xp, acc:[a,a], h:{since, floors, deep, boss, saved}}`. Camp keeps 12; bag 20.
- **The body**: an ally made with `summonAlly('fam_<kind>', ...)` (`ALLY.fam_<kind>` built at load from `FAM_TUNE`), `pet: 1`, `fam: 1`, real `coeff`, health 70% of the hero's x strength. It falls (`killAlly`) and comes back after 20 s (`FAM_TUNE.back`), sooner with Hardy and the "back" line; never lost. While it is down a quiet strip on the canvas reads `FAM_TXT.down` (not a banner); its thin health bar shows only when hurt (the existing ally bar). It does not wear the summon ring and is not counted in the "Minions" chip.
- Minion powers: unchanged inclusions and exclusions (it is `pet: 1` like the hound). It goes through `allyM()` and `buffOn('feast')`.
- **Own stream**: everything the familiar does from the game's hooks runs with `Math.random` swapped for its own stream (`famCall`; the hook functions are wrapped at the end of 03k), so its sparks, sounds, bites and rolls never move the world's draws.
- **Movement by kind** (`famMove`, A2b): the rat darts in and back to your heel after each bite; the crow circles overhead and swoops in curves; the owl circles closer and slower; the toad sits and hops in bursts, spitting from range (5 tiles); the beetle trundles one tile in front of you; the others run at heel. Temperament changes reach and leash (bold 11 tiles and a far heel; wary stays within ~3 tiles; loyal comes to your side under half life; feral picks the weakest and does not let go; keen takes what you last struck; greedy wanders to gold and gear nearby).
- The **name shows** (floating text) each time the signature fires. It **greets** the hero at camp: the resting picture lifts once on arrival (CSS, once per arrival).
- **Bond**: one xp per floor left by the stair with it walking; thresholds `FAM_TUNE.xpAt` [.., 2, 4, 6, 9, 12, 15, 21, 28, 35]: **bond 4 after 6 floors, 7 after 15, 10 after 35** (tested). Bond 4: first trait at double strength. Bond 7: second accessory slot. Strength `famK = (1 + 0.09 (bond-1)) x rarK[grade]` with rarK 1 / 1.06 / 1.12 / 1.18.
- **Variation** on joining (`famMake`, own stream): coat (fourth 1 in 12), temperament (one of six), traits without repeats, each draw half from the kind's two, half from the shared eight (1 / 2 / 3 / 3 by grade), a name not already used in camp.
- **History** `h` shown on the card (`FAM_TXT.history` ...): since (floor), floors walked, deepest, floor bosses killed while it walked, times it saved you (a guard of a blow at least your life, the cat's rescue, the bell). Never reset.

### Signatures: which mechanism each uses
| kind | signature | mechanism |
|---|---|---|
| Hound | takes a blow every {cd} s | the old `palCd` guard in `hurtPlayer` (`famGuard`), now per familiar; the hound takes 25% of the blow; cd 13 s at bond 1 |
| Cave Rat | fetches gold and scrap; one hidden cache a floor | carries ground `gold`/`scrap` items to the hero; a hidden `famcache` prop (own stream) it digs out: gold `(12+7f) x strength` and scrap |
| Crow | next room drawn, its elites marked, marked take {v}% more | on entering a room: the nearest unseen room's tiles set in `m.seen`; elites/minibosses in it get `famMark` (+10% at bond 1) in `damageEnemy`; drawn on the minimap |
| Bog Toad | spit every {cd} s: poisoned and slowed | a projectile: poison by conversion (`conv:'pois'`), slow = **chill** (`chillT` 3 s; the game's slow is chill) |
| Ember Fox | attackers set alight; its bite burns | a fire-converted hit on whatever strikes you (burn via the fire path in `damageEnemy`); its bite `conv:'fire'` |
| Barn Owl | next skill free and cools {v}% faster | `skillCost` returns 0 while a hoot waits; the cast's cooldown is cut by 25% (bond 1) in `castSkill` |
| Frost Wolf Cub | bites chill; a chilled foe bitten again freezes | `conv:'cold'` (chill); `o.freeze` 0.6 s x strength when the target was already chilled |
| Bone Cat | once a descent a killing blow leaves you at {v}% | `famRescue` before Undying in `hurtPlayer` (25% at bond 1, cap 60%); `P.fam.cat` reset in `enterCamp` |
| Brass Beetle | shell of {v}% life every {cd} s; taunts while it holds | a barrier (`pl.famShell`) absorbed after mitigation like the ward; `a.taunt` (enemy `pickTarget`) while it holds; 3.5% / 16 s at bond 1 |
| Drakeling | fire cone every {cd} s; burning dead near it burst | a 60-degree cone of fire hits (burn); `killEnemy` hook: a burning foe dying within 3.5 tiles bursts (1.6 tile fire AoE) |

### Traits (all 24 built)
hardy (back sooner, 35%), quick (+15% move and bite), packmate (other summons +8%, in `allyAttack`), nose (unseen chests within 14 tiles and the rat's cache on the minimap), lucky (one find in 20 a grade better, in `lootDrop`, own stream, never past Legendary), healer (1%/s out of a fight within 3 tiles), hoarder (+1 flask charge, `flaskMax`), nightEye (+1 sight, `visBase`), h_block (guard stuns 1.2 s), h_howl (guard chills foes within 2.5), r_teeth (bites "cut armour": **+10% damage taken for 4 s**; enemies have no armour stat, so vulnerability), r_key (8% a floor walked: a keystone), c_peck (marked foes miss 1 in 5, before mitigation), c_omen (echoes and story props on the minimap unseen), t_bloat (poison spreads on death), t_tongue (pulls a foe 4-8 tiles away to you every 12 s, short stun), f_kindle (burning foes +10% from your skills), f_trail (small fire patches where it runs: the existing `cloud` zone with fire), o_wise (+6% experience), o_hush (sleepers are not woken by your nearness, only by a blow), w_pack (haste 3 s after a kill: the existing `haste` buff, never shortening a longer one), w_rime (attackers chilled), k_nine (rescue + 2 s untouchable), k_claw (bleed, the existing `bleedT`), b_spike (the shell strikes back), b_roll (it rolls through foes in your Roll's line), d_wing (breath reach 5 instead of 3), d_hoard (breath up to +50% with gold carried, log scale).
- Temperaments (all 6): bold +15% bite and far ranging; wary signature 15% sooner and stays at heel; greedy +10% gold found (`st.gf`) and wanders to loot; loyal 4% less damage taken while it lives and comes to your side when you are hurt; feral weakest target, +25% to foes under half; keen +6% crit (yours) against its target.

### A2b
- The cat's rescue is once per descent (reset at camp). Copies (conduit, element, the Collar's extra bite, finish, finesse, pounce) are `noProc` minion hits through `famQuickBite` and never trigger synergies, procs or copies (tested: a copied bite on a foe under a fifth fires no further bite). Bond beats rarity (Balance). Each kind moves and fights differently (above). The name shows on the signature; it greets the hero at camp.

## 3. Strays and the unlock (A3)
- `UNLOCKS` row `['fam', 4, FAM_TXT.unlock[0], FAM_TXT.unlock[1]]`; the tab and the stray appear once floor 4 is reached (through `reachedFloor`).
- **The roll** (`famStrayRoll`, in `startFloor` after the floor is dressed and `maxFloor` set): own stream `mulberry32(seed ^ f ^ (n+1) ^ (dry+7))` - the same hero, floor, strays fed and dry count always roll the same stray, so a reload (which rebuilds the floor) shows **the same creature** (kind, coat, name, temperament, traits). The floor itself is re-rolled by the game, so its corner differs. Never on a boss floor (`f % 5 == 0` or a boss present), the tutorial or a rift; never offered on the floor it was just fed on (`fedF`, cleared when that floor is left by the stair).
- First stray: certain, Common kind. Then 1 in 6 a floor, certain once `dry >= 8`. `dry` counts floors left by the stair without a stray on them; a floor that had one (fed or not) resets it.
- Kind by `FAM_RARITY` weights spread over the kinds of each grade; Rare kinds x2 from floor 10; Fabled only from floor 12. A kind and coat already kept is not offered: the roll first finds a kind with a coat not kept (24 tries), then draws among the coats not kept (the fourth still 1/12 relative); only if nothing is free is a kept one offered.
- **Where**: a room corner (from the tiles alone) at least 6.5 tiles from the arrival point, not on the stair, the next free one if a prop stands there. It is a prop (`k:'stray'`): monsters do not target props, so they leave it alone. Marked on the minimap once seen, pulsing like an unread echo. "Hold to offer food" shows near it; the same hold as the bell (`holdNear`, 1.2 s within 1.25 tiles, the arc drawn).
- **25%**: an accessory lies beside the stray (rolled on the same floor stream, so a reload has it too).
- **Full camp**: the hold opens a card listing the twelve with "Let it go" (asks first, `FAM_TXT.releaseAsk`); "Leave the stray" closes it; it asks again once the hero has stepped 2 tiles away.
- **`window.__noFam`** turns every placement and the walking familiar off.

## 4. Accessories (A4)
- Item `{id, acc, rar 1|2|3, ilvl, lines:[[key,v]], syn?, fab?, name, tier}` in `P.fam.bag` (20), never the gear bag; on the ground as `G.items` `k:'acc'` (picked up like gold; a full bag leaves it lying, with a toast). Loot filter and auto-salvage never see them (tested).
- Uncommon: 1 line; Rare: 2 lines + a synergy of its type; Fabled: one of `ACC_FABLED` with 2 lines of its type, its synergy and its extra. Names from `ACC_TYPES.names` by grade and item level; the icon tier follows the name (crude / well made / ornate). Line values `FAM_TUNE.line x (1 + 2.5% per item level) x 1.2 if Fabled x 0.85-1.15`.
- **Drops**, own stream (`P.fam.rc` counter), decided after ordinary loot: elite 3%, chest 8%, floor boss 35% (first fall of the floor-5 boss: certain, Uncommon), the stray's corner 25%. Grades 70 / 26 / 4, Fabled only from floor 10 (a Fabled roll below becomes Rare). Only once `fam` is open. **The trader** sells one Uncommon (70%) or Rare (30%) when the shop is open (floor 12), new each restock, priced `(60 + 12 x ilvl) x 1 / 2.6`.
- **Fits well**: every number x 1.25 on a kind in the type's `fits` (shown on the card and as a green dot in the bag).
- Lines (all 9): bite, haste (attack speed), sig (cooldown), tough (damage taken while it lives), back (return time), gold (`st.gf`), find (`st.mf`), flask (flask healing), xp (`st.xp`).
- **Synergies built (19 of 21)** and their hooks: pounce (Roll: `evade`), element (your weapon's strongest added element), finish (`playerHit` after a blow: under 20%), cover (ward barrier or beetle shell: no harm to it, +30% bite), shadow (Roll: unseen 3 s, enemies skip it in `pickTarget`, next bite a forced critical), avenge (a blow over 10% of life resets its signature), rally (signature -> other summons +25% attack speed 4 s in `updateAllies`), taunt (flask -> it taunts 2 s, strong pull), toll (every tenth kill: stun around it), spotter (first blow on a foe never struck by you: forced critical), appraise (the best piece lying on the floor pulses on the minimap), reader (`readClosed`: +10% damage for you and enrage for it, 20 s), porter (+1 flask charge; once a floor below a third of life it brings you a flask's healing), fence (scrap it fetches x2; **any kind wearing bags fetches scrap for it**, see "different from the plan"), conduit (five casts charge it; its next bite takes your last skill's school and element at a third of a 200% hit - an approximation: it does not repeat the skill's shape), echo (the signature fires again at half strength 0.45 s later, per kind: second guard halves the next blow, second spit/breath/cache/room/hoot, the cat a second rescue at half), might (Might skills: enrage 5 s, +40% bite, drawn 15% larger), finesse (your crits make it strike at once), sorcery (foes it bit take +12% from your Sorcery).
- **Fabled extras built (7 of 8)**: Kennelmaster's Whistle (the highest-bond familiar resting at camp walks too, at half strength: half health, half bite, signatures at half; drawn a little smaller), Collar of the First Hound (each signature, including the guard and the cat's rescue, also bites), Moth-eaten Banner (it falls -> you heal 20%), Glass of the Long Dark (whole floor drawn on arrival), Bottomless Satchel (it pulls every loose item it passes to you; and with it worn, what the middle filter would hide - Magic, not an Upgrade - is salvaged even with the filter off), Bell That Rang Once (a killing blow: you live at 1 life, foes within 9 tiles stunned 3 s (bosses 1.5), once a floor), Hunter's Hood (its first bite on any foe is a critical).
- Wear / take off at camp or paused (`famWear`/`famTakeOff`; the body on the floor is remade at once). Salvage at camp: 2 / 5 / 10 scrap.

## 5. Screens (A5) and the camp (A6)
- **Familiar tab** (camp and pause panel, from `fam`): the walking one's card (portrait with its coat, name, kind, grade in colour, coat, role, bond bar with the level's name, signature with numbers, temperament, traits with "Second trick"/"Wakes at bond 4" on the first, two accessory slots (the second "Wakes at bond 7" until then), "Fits well", the history line, rename, let go (camp only, asks first)); the resting ones (tap: "Walk with me" at camp; disabled in the dungeon); the bag grid (tap: the accessory card). Checked at 390x844 and 375x667: nothing wider than the screen.
- **Accessory card**: rarity colour bar and name, grade, type, item level, the lines (fit-adjusted for the walking one), the synergy and the Fabled power each in its own box (`.pow` style as powers), the kinds it fits, Put on (slot 1 / slot 2), Take off, Salvage.
- **Guide**: one page "Familiars" from the same words (the unlock line, the kinds with grade, role and signature, bond names, temperaments, accessory types and fits).
- **Camp resting place** (`famRestHTML`): the walking one sleeps on its kind's picture with two-frame breathing (`folkbreath`), feet at **x 37, y 91** of the painting (x 84 y 86 sat under the Chronicle plate; x 27 under the Stash plate; the test checks no plate or keepsake button overlaps it), sized by `campStand(y)` x a per-kind share. The worn accessory sits at a per-kind point on the picture. Tapping it (a 56 px button with the plate label "Familiar") opens the tab. On low fire and coals it is dimmed with the people (and breathes slower on coals); Carry and Kindle keep their fire lit as in 3.13. It greets once on arrival.
- **Dungeon overlay**: the first accessory worn is drawn small at a per-body, per-type point that follows its facing (`FAM_ACC_AT`); none was left off (I looked at all ten kinds in `shots/fam15-dungeon-*.png`; the hound's collar is hard to see at game scale).
- **Pixel mode**: the familiar walks and fights, drawn as the nearest pixel sprite (hound, rat, bat for crow and owl, slime for the toad, spider for the beetle, imp for the drake) tinted by coat; no camp picture, no overlays; the tab works.

## 6. Balance (by simulation)

Method (`test/sim15/famsim.py`): a floor boss at floors 5, 10, 15 against an auto-attacking warrior and sorcerer with ordinary Rare gear for the boss's usual level (`test/sim14`'s `__kit`), seeds 1-3 (18 fights per row). Kill time is too noisy for this (the same fight differs by +-40% from the boss's movement), so the familiar's worth is **attributed**: offence = damage it dealt (its burns/poisons counted with the hit, ~0.9-1.0 of it again; the crow's mark and the rat's cut counted as the extra they add) / the hero's own damage; defence = damage it stopped (guards at the hero's own measured mitigation, shells, the tough/loyal share, the cat's rescue, half of the blows it soaked) / (what the hero took + that). Temperament "greedy" (no fight effect), no traits.

Starting values were 2-5x too strong (bond 1: 10-35%); tuned: bites to 0.02-0.04 of a weapon hit, hound cd 8 -> 13 s, toad spit 0.55 -> 0.13, fox ignite 0.22 -> 0.035, drake breath 0.45 -> 0.13, beetle shell 9% -> 3.5% / 16 s, familiar health 35% -> 70% of the hero's (it spent 60-70% of boss fights down) and enemies weigh it 1.5x farther when choosing a target; bond step `FAM_BOND.per` 0.06 -> 0.09; line values raised (bite 12 -> 20, haste/sig 8 -> 12, tough 3 -> 5, back 15 -> 20, gold 8 -> 10, find 6 -> 8, flask 8 -> 10, xp 4 -> 5).

Hero alone against each kind (sum = offence + defence; "down" = share of the fight it was fallen):

| kind | bond 1 | bond 10 | bond 1 + Uncommon | bond 10 + Rare that fits | bond 10 + Rare + Fabled (Collar) |
|---|---|---|---|---|---|
| hound | 5.8% (1.1+4.7, down 60%) | 10.1% (2.7+7.4, down 43%) | 6.4% (1.5+4.9, down 54%) | 12.1% (3.7+8.4, down 42%) | 15.4% (7.4+8.0, down 38%) |
| rat | 4.8% (2.0+2.8, down 40%) | 7.7% (3.7+4.0, down 27%) | 4.4% (1.9+2.5, down 37%) | 8.0% (3.7+4.4, down 29%) | 10.3% (6.4+3.9, down 26%) |
| crow | 4.2% (1.4+2.8, down 49%) | 7.1% (3.3+3.8, down 35%) | 3.8% (1.4+2.5, down 41%) | 7.0% (2.5+4.4, down 37%) | 9.9% (6.2+3.7, down 36%) |
| toad | 4.9% (2.9+1.9, down 24%) | 11.4% (8.5+2.9, down 13%) | 5.7% (3.5+2.3, down 25%) | 13.8% (11.1+2.7, down 17%) | 16.4% (13.0+3.4, down 17%) |
| fox | 6.8% (3.8+3.0, down 40%) | 11.1% (5.5+5.7, down 33%) | 9.2% (2.9+6.2, down 43%) | 16.5% (6.3+10.2, down 36%) | 19.6% (9.1+10.6, down 29%) |
| owl | 4.0% (1.6+2.4, down 43%) | 7.3% (2.5+4.8, down 32%) | 4.6% (1.4+3.1, down 38%) | 8.1% (3.3+4.8, down 34%) | 10.9% (4.7+6.1, down 34%) |
| wolf | 5.1% (2.0+3.2, down 41%) | 9.6% (5.5+4.1, down 32%) | 6.6% (4.3+2.3, down 33%) | 12.3% (6.0+6.3, down 29%) | 16.7% (11.0+5.7, down 26%) |
| cat | 5.1% (1.9+3.2, down 42%) | 9.3% (4.9+4.4, down 33%) | 9.9% (3.2+6.7, down 40%) | 12.6% (3.5+9.0, down 38%) | 17.0% (8.4+8.7, down 33%) |
| beetle | 6.2% (0.9+5.3, down 45%) | 11.9% (2.0+9.9, down 39%) | 5.9% (1.2+4.8, down 47%) | 15.6% (2.2+13.5, down 39%) | 17.7% (3.5+14.2, down 40%) |
| drake | 7.0% (3.4+3.6, down 44%) | 13.4% (8.3+5.1, down 29%) | 7.3% (4.1+3.2, down 44%) | 15.5% (9.8+5.6, down 33%) | 19.1% (12.4+6.7, down 29%) |

Plan's budget: bond 1 ~5-6%, bond 10 with a fitting Rare 12-15%, Fabled ~20%. Fighters land there (hound, toad, fox, wolf, cat, beetle, drake: 4.9-7.0% at bond 1, 12-16.5% bond 10 + Rare, 15-20% with a Fabled). Rat, crow and owl sit lower in a boss fight on purpose: their worth is finding (rat: fetched gold, a cache of `(12+7f)` gold and scrap a floor; crow: rooms drawn and elites marked, which a lone boss never shows) and skills (owl: one free skill and a 25% shorter cooldown every 11 s at bond 1; the sim's bot does not cast). The familiar never approaches the hero's own damage (highest offence: the toad at bond 10 with a Fabled, 13% of the hero's). Outliers: an Uncommon cape (the `tough` line, fitting) on a fox or cat already gives 9-10% at bond 1, because damage taken off every blow is worth more than a bite; if the lead wants it flatter, `FAM_TUNE.line.tough` 5 -> 3 is the knob. These tables were run on the build before two later changes (the hooks wrapped onto the familiar's own random stream, the Satchel's salvage); neither touches the numbers, but I did not rerun the table on the final build.

**Bond beats rarity** (same sims): a Common-grade familiar at bond 10 against the same kind at Rare grade, bond 1:

| kind | Common grade, bond 10 | Rare grade, bond 1 |
|---|---|---|
| hound | 10.1% | 6.7% |
| rat | 7.8% | 5.2% |
| crow | 7.0% | 4.5% |
| toad | 11.4% | 5.6% |
| fox | 10.6% | 6.3% |
| owl | 7.6% | 4.5% |
| wolf | 8.4% | 5.3% |
| cat | 8.3% | 5.1% |
| beetle | 10.8% | 5.9% |
| drake | 11.3% | 7.0% |

and across kinds the Common kinds at bond 10 (hound 10.1%, rat 7.8%, crow 7.0%) beat the Rare kinds at bond 1 (wolf 5.1%, cat 5.1%, beetle 6.2%).

## 7. Rates measured
- **Strays** (`test/fam15.py`, 300 seeds x 7 eligible floors, dry 0): 15.5% (1 in 6.45); never within 6 tiles of arrival (0); never on a boss floor (0 of 900 with 9 dry floors); certain after 8 dry (300/300); first stray certain and Common (300/300); Rare share 11.9% before floor 10, 18.9% from 10; fourth coat 32 of 325 (9.8%); no Fabled kind before floor 12. Kinds seen over those 2,100 floors: hound 82, crow 59, rat 51, owl 31, fox 26, toad 25, wolf 18, cat 16, beetle 15, drake 2.
- **In bot play** (`test/sim15/famrun.py`, new warrior to floor 22, three seeds; the first stray fed, later ones walked past): seed 1 deepest 22 | floor arrivals 25 | eligible (>=4, not boss) 15 | strays 4 | kinds ['rat', 'hound', 'rat', 'hound'];   bag (accessory grades picked up) [1, 1, 1, 1, 1, 1] | familiars [['rat', 7, 15]]; seed 2 deepest 22 | floor arrivals 23 | eligible (>=4, not boss) 15 | strays 6 | kinds ['hound', 'rat', 'crow', 'crow', 'rat', 'hound'];   bag (accessory grades picked up) [1, 1, 1, 2, 1, 1, 1, 2] | familiars [['crow', 7, 15]]; seed 3 deepest 22 | floor arrivals 25 | eligible (>=4, not boss) 17 | strays 8 | kinds ['hound', 'crow', 'rat', 'toad', 'rat', 'rat', 'rat', 'hound'];   bag (accessory grades picked up) [1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1] | familiars [['rat', 7, 15]]
- **Accessories** over 50,000 rolls at floor 12: elite 3.0%, chest 8.0%, boss 35% (exact counts in the test log); grades 70/26/4 within 1.5 points; no Fabled below floor 10; Star-on-a-String never drops.

## 8. Left out, and why
- **Star-on-a-String's extra** ("a third trick from another kind, chosen when you put it on"): cut, as the plan allows. It needs a chooser on wear and a second signature timer on one body. The item is removed from the Fabled pool (`FAM_FAB_OUT`), so its line never ships.
- **Synergy `quarter`** ("keeps one piece of gear safe: never dropped or lost"): left out of the pools. Gear is never dropped or lost in the game today outside Hardcore death, where the hero is gone.
- **Synergy `conjure`** ("counts as two summons for everything that counts summons, and your summons share its traits at half strength"): left out. Nothing in the game scales with the number of summons (only caps on risen dead and the Minions chip), and "share its traits" has no carrier on other summons.
- Nothing else is left out. The Whistle, the dungeon overlay and the toll/finish/appraise etc. are built.

## 9. Tests
- `test/fam15.py`: **158 checks**, all True, ~90 s alone (final build). Sections: migration (6), strays over 300 seeds + the `__noFam` world comparison (12), joining / full camp / letting go / swap (5), every kind's signature (11), every trait and temperament and bond-4 trick (38), bond pace and the second slot and history (4), accessories: rates, grades, structure, each line, fits well, every synergy, every Fabled extra (and the Satchel's salvage, with and without it), copies, bag, filter, salvage, trader, wear (47), no NaN + loot identical (3), screens both sizes + pause panel + unlock + Guide (7), dungeon for each kind + down/back (12), camp: every kind, plate clearance, each ending x fire state, greeting (4), pixel mode (2), old save, broken save, save and load (3).
- "World unchanged with `__noFam`": seven fixed-seed floors (4, 6, 7, 8, 9, 11, 13) with a stray certain: rooms, tiles, monsters, props (bar the stray and the rat's cache), hazards, ground loot and the next 10 `Math.random()` values identical.
- "Ordinary loot identical": the same seeded floor-10 run (every enemy killed, every chest opened, the boss) with accessory drops off, and with every accessory roll forced to drop: the ordinary loot is identical piece for piece (5 accessories dropped in the second).
- **Whole suite** (`nohup bash test/all.sh`, 50 entries, nothing rebuilt while it ran): every entry rc=0 err=0. False lines:
  - known benign or known flakes: p4 1 ("attack hold"), story2 2 (state lines), log 1 ("off stops"), boons 1 (state line), cam 1 ("body.art after toggle"), offhand 1 ("kept before care"), place 1 (zone card 1, the known zone-card flake).
  - **caused by this work, tests updated** (see section 10): reward 1 ("What opens when" now has the Familiars row), company 1 (a carrier's loot compared with and without its scrap counted the familiar accessory, which rolls on its own counter), meant 1 (the 3.11.0 floor comparison saw the stray prop). After the fixes, `bash test/all.sh fam15 reward company meant`: all four False=0.
  - After the suite I added two things (the Satchel's salvage with the filter off; `fence` making a non-rat fetch scrap; three checks in fam15) and rebuilt; on the final build only fam15 (158 True) and, one build earlier, reward/company/meant were rerun. The lead's full rerun is the first whole-suite run on the final build.

## 10. Existing tests changed
- `test/offhand.py`: the `pal` row now walks a Hound familiar with an empty off-hand (its guard is the old companion's) instead of equipping the companion; the care checks are unchanged (they use the other off-hands). It still prints the same columns.
- `test/loot36.py`: (a) "migration: every item kept" -> "every item kept (companions became familiars)": the 3.5.0 save's companion becomes a familiar, so the count is the old count minus the companions, and the familiars equal the companions kept; (b) the unlock table gets `fam` at floor 4 (checked on the floor-5 row with `asMagic`); (c) the old save at floor 20 now has 20 systems open (was 19).
- `test/autoeq.py`: no change needed (it passed; its seeded `makeItem` outcomes did not move enough to break a check).
- `test/company.py`: the carrier-loot comparison leaves out ground accessories (`g.k !== 'acc'`): they roll on the familiar's own counter, so a second run differs by design.
- `test/reward.py`: "What opens when unchanged since 3.15.0" now allows exactly the one new row (`<b>Floor 4</b>: Familiars`).
- `test/meant.py`: the floor comparison with the 3.11.0 page leaves out `stray` and `famcache` props, as it already left out the other story props.
- `test/all.sh`: `fam15` added at the end.

## 11. Screenshots (shots/)
- `fam15-cut-<kind>.png` (10), `atlas-famrest.png`, `atlas-famacc.png`, `atlas-famface.png`
- `fam15-dungeon-<kind>.png` (10: each kind beside the hero, wearing an accessory)
- `fam15-camp-<kind>.png` (10: each kind's resting place with a collar), `fam15-camp.png` (the whole painting), `fam15-camp-<none|carry|keep|kindle>-<lit|low|coals>.png` (11)
- `fam15-screen-844.png`, `fam15-screen-844-b.png`, `fam15-screen-667.png`, `fam15-screen-667-b.png` (the tab, top and scrolled), `fam15-acc-844.png`, `fam15-acc-667.png` (a Fabled accessory card)
- `fam15-stray.png`, `fam15-stray-hold.png` (the hold arc), `fam15-down.png` (the quiet strip), `fam15-pixel.png`

## 12. Download size
- Page (`web/index.html`): 3,981,845 (3.15.0 per BUILD315B) -> 4,079,283 bytes (+97,438: 87 KB of new code and words, CSS, the anim and scene manifest entries).
- New lazy files: anim `fam_*.webp` 528,742 bytes for all ten (a player loads only the walking kind's: 45-67 KB); scene atlases `famrest` 138,768 (at camp, once a familiar walks), `famacc` 101,796 (icons: the tab, the ground, overlays), `famface` 105,220 (the tab).
- A player with a familiar downloads about 0.4 MB more over a session (one kind + three atlases).

## 13. Rough or unverified
- Nobody has watched a familiar move on a phone. Each kind's movement was judged from code and a few still frames; the crow's circling and the toad's hops may read as jitter at 60 fps.
- The balance numbers are attribution estimates (soak counted at half; DoTs approximated), measured on boss fights with an auto-attack bot. The owl, rat and crow's real worth (skills, gold, scouting) is not in the table.
- Coats on the camp resting picture are not shown (the painted coat always); the portrait's CSS colouring is approximate.
- The rest picture at x 37, y 91 sits at the painting's bottom edge; the perch posts (crow, owl) and the barrel (cat) are cut by the scene's bottom a little.
- The dungeon accessory overlay uses one point per body type and accessory type (not per frame): on the attack and death frames it does not follow the head exactly.
- Conduit is an approximation of "strikes as your last skill did" (school and element, a third of a 200% hit).
- In real play the same floor offers the same stray on each new descent until a stray is fed or a floor is left by the stair (by design: a reload must show the same one); the bot run shows strays on 27-47% of eligible arrivals because the bot dies and re-descends to the same floors.
- `fence` makes any familiar wearing bags fetch scrap (only the rat fetches otherwise).

## 14. Different from the plan, and why
- The resting place is at x 37, y 91, not x 84, y 84: there it lay under the Chronicle plate.
- Familiar health 70% of the hero's and a 1.5x target weight, so it is not down most of a boss fight; numbers tuned as above (`FAM_BOND.per` changed in the lead's table file: the one edit there).
- The Bell That Rang Once also keeps you alive (at 1 life): "when you would die, it rings: every foe is stunned" means nothing if you die; I read it as a save.
- `fence`: a familiar other than the rat fetches scrap while wearing it, so the line is never empty on a non-rat.
- A stray's exact corner is not kept across a reload (the game rebuilds a reloaded floor with a new layout); the creature is.
- Words I added that are not in `01h`: "Bag" (bag heading), "Leave the stray", "Tap again", "Salvage", "Not enough gold", "The familiar bag is full", "<name>: blessed for 20 seconds", the floating "Guarded"/"Shell"/"Miss", and the bond-up toast "<name>: <bond name> (bond n)". Each describes what happens.

## Lead's fixes (3.16, after review)
Three faults the lead found in the Familiars system, fixed in `src/05b-famui.js`, `src/03k-familiar.js`, the familiar block at the end of `src/style.css` and `test/fam15.py`. VERSION stays 3.16.0. Nothing committed or deployed.

### Fault 1: the Familiar tab's layout
- **Cause:** a class-name clash. The resting familiars' slab in the tab was `<div class="slab famrest">` (and the full-camp card's list was `<div class="famrest">`). `.famrest` was also the class of the sleeping picture on the camp painting, whose rule is `position: absolute; z-index: 2; aspect-ratio: 1; transform: translateX(-50%); pointer-events: none`. So the slab was lifted out of the flow, made square, pulled half its width off the left edge and drawn over the walking familiar's card. The old test only checked that nothing was wider than the screen, so it missed this.
- **Fix:** the tab's list and the full-camp card's list are now `.famlist`; the camp picture is now `.famsleep`. No other rule changed. The tab reads top to bottom: the walking one's card, "Rest at camp", the bag.
- **Test (`layout` section, 12 checks):** at 390x844 and 375x667, with 0, 1 and 11 resting familiars, at camp and in the dungeon pause panel, each scrolled to top, middle and end. It checks that the card, the resting list and the bag do not overlap and come in that order, all on screen. It checks that no two rows overlap inside a block (portrait/name block, signature, temperament, each trait, the two slots, history, rename/let go; each resting row; the bag heading and each bag cell) and that every row is inside its block. It checks that every text line of the card (Range client rects) is inside the card and inside the screen horizontally, and that `elementFromPoint` on every visible card line hits the card itself, so nothing is drawn over it. With the old CSS put back, all 8 cases that have resting familiars fail ("card/list", "list off screen"), so the check catches the fault.

### Fault 2: the camp resting place
- **The lead's spot (centre x 58-62, bottom y 74-77) does not work for any kind.** Lucky's plate *label* hangs 40% below its button box (`.spot span` is `translate(-50%, 40%)`), so the painted plate covers x 48.4-62.1, y 64.0-72.8 of the scene, not the box's y 54-66 (the Chronicle plate is likewise painted at x 71.5-90.5, y 68.3-77.0). A bed centred at 58-62 lies under Lucky's plate.
- **Where it is now:** in the gap between Lucky's and the Chronicle's plates, on the lit stone floor just below the hero's feet and a little right of them (feet at 64,63; the bed's top is about 3% of the scene below them; no overlap with his figure). It sits behind the hero in the drawing order (same z-index, earlier in the DOM) and in front of the floor. The floor's front edge there is about y 80; every bed's painted bottom is at y 75-76.
- **Per kind** (`FAM_REST_AT`: painted centre x %, painted bottom y %, painted width % of the scene's width; `FAM_REST_BOX` holds each bed's painted box in its atlas cell, measured from both breathing frames). The measured painted box is from the test, alpha > 40 at screen size.

| kind | bed | centre x | bottom y | width set | painted box measured (l, t, r, b) |
|---|---|---|---|---|---|
| hound | straw bed | 66.6 | 76 | 11 | 61.3, 67.7, 71.9, 75.9 |
| wolf | pelt | 66.9 | 76 | 11 | 61.4, 67.8, 72.2, 75.7 |
| fox | basket | 66.8 | 76 | 10.5 | about 61.6, 66.6, 71.9, 75.8 |
| drake | brazier | 66.9 | 75 | 11 | 61.4, 65.5, 72.5, 75.0 |
| cat | cushion on barrel | 66.8 | 75.5 | 9.5 | 62.1, 66.7, 71.4, 75.4 |
| rat | crate | 66.8 | 75.5 | 8.5 | 62.7, 67.5, 70.9, 75.4 |
| toad | bucket | 66.8 | 75.5 | 8 | 62.8, 68.2, 70.8, 75.5 |
| beetle | stone | 66.8 | 75.5 | 8.5 | 62.6, 69.4, 71.1, 75.4 |
| crow | perch (post foot on the floor) | 66.8 | 75.5 | 8.5 | 62.6, 66.8, 70.8, 75.5 |
| owl | perch (post foot on the floor) | 66.8 | 75.5 | 8.5 | 62.6, 67.4, 70.9, 75.3 |

- **The large beds are about 10.5-11% wide, not 11-13%.** The gap between the two painted plates is 9.4% wide. At 11.5% or more, every large bed (hound, wolf, fox, drake) tucks 3.3-5% of its painted pixels under Lucky's or the Chronicle's plate edge; at 11% it is at most 2-3% per plate. I searched the whole lit floor for a 12%-wide spot, scoring painted pixels against plates, keepsakes, candles, the chest, the hero and Lucky. The best spots were the front edge at x 35 (bottom 78.5, under the stone keepsake and the candles) and the floor by the stash chest (on the chest's painting). Both are worse than this one, so I kept every kind at the hero's feet. If the lead wants 12%, Lucky's or the Chronicle's plate has to move.
- What it covers: hound 2.0% / 1.7% (Lucky / Chronicle plate), wolf 1.6% / 2.3%, fox 2-3%, drake 2.5% / 2.6%; the six smaller kinds are under nothing. Nothing touches the keepsakes (link 40-46 x, record 71-77 x at y 76.6+), the candles' painted flames (from y 77.8), the fire's tap area, Lucky or the hero's figure.
- **Name:** the label now shows the familiar's own name (13 px), not "Familiar". It sits under the bed's front edge with its bottom at y 77.2, above the candle flames. It is centred in a box x 62.5-70.8, so it stays clear of the record keepsake (x 71+) and the Chronicle plate (x 71.5+). A longer name grows to the left over open floor under Lucky's plate (right-to-left box with an isolated left-to-right span), so a 14-letter name stays clear too (tested).
- **Tap target:** 48 x 60 px, centred 1.5% left of and 1.5% below the bed's middle, at z-index 1. The plates (z 3) and keepsake buttons (z 2) keep their own taps where they meet. The button owns 53-65% of its area, its centre and the bed's painted middle. Its aria-label is unchanged. The gap is 36 px wide, so a fully-owned 44 px square that also covers the bed is not possible there.
- **Test (`camp` section):** set up a floor-12 hero with all five keepsakes and nine candles. For each kind, with the fire lit and low (low shows the fire's tap area), the test:
  - computes the bed's painted pixels from the atlas at screen size;
  - requires at most 3% of them under any one plate label, keepsake picture, candle picture, the fire's tap area, the hero's standing figure or Lucky's, and at most 6% in total;
  - checks the bed's width by kind (large 10-13%, cat 8.5-11%, small and perches 7.5-9.5%) and that its bottom is at y 78.5 or above;
  - checks that the name is clear of plates, keepsakes and candles;
  - checks the tap target as above, by `elementFromPoint` on a 5 px grid, and that no plate or keepsake centre is taken by the bed or its button;
  - checks the drawing order behind the hero.

  It also covers a 14-letter name, and the old ending/fire, tap and greet checks still run.

### Fault 3: the dungeon accessory overlay
- **Real.** I rendered every kind wearing each of the six types, facing both ways, zoomed in (my scratch contact sheets). Only the hound and rat looked right with the old per-body points. The crow, owl, wolf, drake, fox, cat, toad and beetle had the item ahead of the face, in the air (the lead's loop left of the crow's, wolf's and drake's heads). Facing was not the problem: all sheets face right and flip correctly.
- **Fix:** `FAM_ACC_KIND`, three points per kind (neck for collar, bell, charm, with bell and charm hanging a little lower; back for cape and bags; head for lenses), set by eye on the idle frame facing both ways and checked again after each change. The item is drawn a little smaller (0.36 of a tile x scale, was 0.42) so it reads as worn, not held. The overlay now also follows the body's lunge offset, the flier's bob and the enraged/halved size, as the renderer draws the body; before, it stayed put while the body lunged on an attack.
- **Left off:** none. Every kind and type sits on the neck, back or head. Still rough: it is one point per kind, not per frame, so on the wolf cub's howl frame and the crow's wing-up frame it sits near, not exactly on, the neck. A test checks that every kind has its own in-range point for every type.

### Tests
- `test/fam15.py`: **173 checks, 0 failed** (new: 12 layout checks, the camp set-up, the long name, the dungeon points; the camp overlap check was rewritten).
- camp13 125/0, meant 131/0, place 43/0. company 123/1 in the batch run: "a fixed seed gives the same rooms ... with and without the Company" differed on floor 12 once. The same section passed 3 times out of 3 alone. Nothing I changed draws on the world's random streams (layout CSS, camp HTML, the overlay's drawing), so I take it as a load flake that is not on the known list. The lead may want to watch it.
- **Whole suite** (`test/all.sh`, 49 entries, about 17 minutes): every test ran to the end. fam15, camp13, meant, company, place's own checks, walk13, strike15 and the rest were clean, except these:
  - Benign prints: p4 "attack hold", log "off stops", cam "body.art after toggle", offhand "kept before care", boons and story2 state lines.
  - place zone cards 3/4: the known flake; place was 43/0 alone before the suite.
  - p3 (wait timeout) and voices (tap timeout on "cont"): known flakes. Alone, p3 is clean and voices is 66/0.
  - codex "reaper resets cleave" (a random spot check): known. Alone it is clean (rc 0, no False).
  - presence: "a second floor of the band: oil, and no note" failed once. It is not on the known list. Alone it is clean, and nothing in it touches the familiar code I changed.
  - company was clean in the suite (its fixed-seed check, which failed once in my batch run, passed).

### Screenshots (retaken; I looked at each)
- `fam15-screen-844.png`, `fam15-screen-844-b.png`, `fam15-screen-667.png`, `fam15-screen-667-b.png` (the tab at camp, top and scrolled), new `fam15-screen-844-pause.png`, `fam15-screen-667-pause.png` (pause panel, 11 resting) and `fam15-screen-844-eleven.png`, `fam15-screen-667-eleven.png` (camp, 11 resting, middle), `fam15-acc-844.png`, `fam15-acc-667.png`
- `fam15-camp-<kind>.png` (10), new `fam15-camp-longname.png`, `fam15-camp.png` (whole camp at 390x844: floor-12 hero, five keepsakes, nine candles, the hound), `fam15-camp-<none|carry|keep|kindle>-<lit|low|coals>.png` (11)
- `fam15-dungeon-<kind>.png` (10)
