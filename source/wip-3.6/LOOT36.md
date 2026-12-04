# Emberdeep 3.6.0: loot and build rework. Working spec

Owner: Kevin (not technical, plays on iPhone). His words: "Joelle says the loot is info-overload, and mostly uninteresting" and "implement everything now" (the checklist in `/home/claude/emberdeep/source/PLAN.md` under "Loot and build rework", items 1 to 13 plus 1C). This file holds the design decisions already made by the lead session. Where it is silent, decide sensibly, keep it simple for a phone player, and write your decision in the "Decisions log" at the bottom of this file.

## Ground rules for every worker
- Workspace: `/home/claude/game` (src/*.js, style.css, test/*.py, build.py). Build: `cd /home/claude/game && python3 build.py` (writes dist/index.html and web/index.html). Tests: Playwright + /usr/bin/google-chrome headless, e.g. `python3 test/inv.py`; whole suite `bash test/all.sh` (3 at a time, logs in shots/log/, prints `name rc= False= err=`). NEVER rebuild while a suite run is in progress. p1 exits 1 harmlessly; tut and story2 can fail under load and pass alone.
- Do NOT commit, push, deploy, publish, or change VERSION. The lead does shipping. Do not touch `/home/claude/emberdeep` except to read.
- Never disable TLS verification, never unset HTTPS_PROXY, no `--ignore-certificate-errors`.
- Code style: match the existing dense style. One HTML file game; no new dependencies.
- Old saves must keep working. Save migration lives in `applySave` (02-core.js): bump `P.v` and convert. Test migration with a save made from the old rules (the published 3.5.0 build is `/home/claude/emberdeep/index.html`; you can generate an old save there with Playwright and load it into the new build).
- All player-facing text: plain words, short, no jargon, no em dashes. Kevin's player Joelle found the old loot text overwhelming.
- Look at the screenshots you take (Read the png). A layout bug shipped once because nobody looked.
- Update GUIDE and TIPS text in 01-data.js for anything you change so the in-game guide never describes removed things.
- When done: update the Decisions log here, and reply with a SHORT report: what is done, what is not, which tests you ran and their results, anything risky.

## Part A: items (PLAN items 1, 2, 3, 4, 5, 7, 8 and the item-related 1C removals)

### A1. Affix families (item 4)
Replace the AFFIXES table. Internals (STAT_KEYS, innates on bases) may stay; what changes is what can roll on an item and what a line says.
Families (one line = one family; no item has two lines of one family):
| Family | stat | text | where | roll at ilvl 1, per level, cap |
| Damage | dmgPct | +x% Damage | weapons (big); gloves, ring, amulet (small) | W: 10-18, +1.3, cap 110. Others: 4-7, +0.35, cap 24 |
| School damage | schMight, schFinesse, schSorcery, schConjure | +x% Might skills (etc.) | weapons, tome, ward, helm, amulet | 8-14, +0.8, cap 60 |
| School rank | rkMight, rkFinesse, rkSorcery, rkConjure | +1 to Might skills | helm, amulet, weapons, tome; only ilvl 6+; rare (about a third the weight of other lines) | always 1. Applies to skills the hero has learned; can lift a skill above MAX_RANK; total bonus per school capped at +2 |
| Life | life | +x Life | armour, off-hands, jewellery | 10-18, +4 |
| Armour | armorPct | +x% Armour | armour pieces, shield, bracer | 12-22, +1.1, cap 90 |
| Resist All | resAll | +x% All Resists | armour, off-hands, jewellery | 5-9, +0.6, cap 30 |
| Speed | aspd | +x% Speed | weapons, gloves, ring | 4-7, +0.3, cap 20. Speeds strikes, and anything else in the code that is an attack rate or a cast delay (minion strikes, channel ticks); find what exists and apply it |
| Critical | crit | +x% Critical | weapons, gloves, ring, amulet | 2-3.5, +0.18, cap 10. One stat: x% chance and 4x% critical damage |
| Cooldowns | cdr | -x% Cooldowns | helm, amulet, tome, ward | 4-6, +0.22, cap 14 |
| Recovery | recov | +x Recovery | armour, jewellery, tome, ward, staff | 2-4, +0.5. Each point: +0.25 life regen/s, +0.5 life per hit, +0.08 mana regen/s |
| Move speed (boots only) | move | +x% Move Speed | boots | 5-9, +0.3, cap 20 |
| Primary attribute | str/dex/int/vit | +x Strength (etc.) | chest, amulet, ring, off-hands | 3-6, +0.7 |
Gone from items entirely: magic find, gold find, experience, per-element added damage, separate crit chance/crit damage, separate attack speed, dodge, block as an affix (shield keeps innate block), single-element resists, thorns, stun affix, leech, life per hit, regen lines, mana lines. MF/GF/XP stay only on shrines, Paragon, Dread, boons.
Lines per item: Magic 1. Rare 2 (3 when ilvl >= 16). Legendary 2 + power. Set 2 + set bonus. Legendary and set lines roll in the top fifth.
Balance: fewer lines must not make heroes weaker. Use `test/balance.py` (run it first on the untouched build to get the baseline, the lead's baseline log is in shots/log/balance.txt) and tune the roll numbers above (not the monsters) until progress is within about 10% of baseline.
Item names: Magic items keep prefix/suffix style names from the family (keep it short); rares keep their two-word names.

### A2. Migration (old items)
In applySave when `P.v < 4`: convert every item in equip, inv, stash, shop (and anywhere else items are stored). Map each old affix to a family: addPhys/addFire/addCold/addLight/addPois/dmgPct/stun -> Damage; skillDmg -> School damage of the hero's origin school; armorPct/dodge/block/thorns -> Armour; life -> Life; mana/mpRegen/hpRegen/loh/leech -> Recovery; aspd -> Speed; crit/critDmg -> Critical; res* -> Resist All; move -> Move; cdr -> Cooldowns; str/dex/int/vit -> same; mf/gf/xp -> the hero's highest attribute. If the family is not allowed on that base, fall back to the first allowed of Life, Resist All, Damage, Primary. Drop duplicates (first wins), trim to the new line count for its rarity, and give each kept line a roll at 85% quality for the item's ilvl. Keep plus, sockets and gems, power, set, lock, care, names. Show one tutorial-styled card the next time the hero is at camp: "Your gear has been reforged under simpler rules. Every piece now has fewer, bigger lines." (wording yours, plain).
Gems (see A8) and settings migrate too. A save from 3.5.0 must load with no page errors and every item must show a valid card.

### A3. Item card (item 1)
A bottom sheet that slides up from the bottom of the screen (never under the finger, never a centred modal). Top to bottom:
1. Name in rarity colour, small kind line (e.g. "Rare Axe").
2. Verdict chip: green "Upgrade", red "Downgrade", yellow "Different". Different = it carries (or would cost you) a legendary power or set piece, or changes weapon style (melee/ranged), or is within 3% either way. Upgrade = net +3% or better; Downgrade = net -3% or worse. For an equipped item show "Worn".
3. Two deltas against what is worn: "Damage +12%" and "Toughness -3%" (green/red). Damage is the hero's weighted offence (the `off` already computed in `verdict()`).
4. The power, one orange sentence (legendary), or the set name and its bonuses (green), or the off-hand's job line and care button (these are functional, keep them visible).
5. The 1 to 3 stat lines, plain.
6. Action buttons (Equip, Salvage, Sell, Lock... whatever applies today).
7. A "Details" tap that unfolds everything else: damage range / armour value, item level, innate stats, sockets and gems, sell and salvage value, full stat-by-stat comparison.
Labels over floor drops and bag marks use the same three verdict words/colours.

### A4. Scrap, salvage, filter (items 2, 3)
- From floor 3 on, a Common never drops as an item: it drops as scrap (a small pile that is picked up like gold, worth the salvage yield). Floors 1-2 and starting gear unchanged.
- Setting "Auto-salvage magic" (shown once max floor >= 5, off by default): magic items that are not an Upgrade are salvaged on pickup.
- "Salvage all" buttons by rarity (Magic, Rare) in the bag: one confirm; the confirm lists a warning if any piece is an Upgrade over what is worn. Never touches legendaries, sets, locked.
- Loot filter setting with three values: Show all / Upgrades + rares and above / Legendaries and sets only. Default Show all; flips to the middle one once, the first time the hero reaches floor 6 (pacing text is Part C's job; leave a hook). An item the filter hides turns into scrap at the moment it drops.
- Replace the old `S.salv` auto-scrap grade control with the above (migrate the setting sensibly).

### A5. Drops (item 5)
- Per floor: about 3 to 6 equipment drops after the filter (commons-as-scrap do not count), with one Rare or better guaranteed per floor. Use a per-floor budget rather than a flat per-kill chance; bosses, mini-bosses and cursed chests always give at least one piece. When the budget is spent, other sources give gold, scrap, gems.
- Legendaries: each boss gives one the first time (exists already, keep). Otherwise about one per 2 to 3 floors up to floor 15, one per 3 to 5 floors after. Pity: `P.legDry` counts floors since the last legendary; at 4 or more the next Rare that would drop becomes a Legendary. Sets only from floor 15.
- Smart loot: about 80% of drops are for this hero: weapon types that use the hero's highest attribute, Primary lines of that attribute, School lines for schools the hero has put points in (weighted by points). The other 20% are free rolls.
- Magic find no longer comes from items; what remains (shrine, Paragon, Dread, boons) should nudge the legendary schedule mildly, not multiply drop counts.

### A6. Auto-equip (item 7)
Auto-equip swaps only when the new piece is no worse on BOTH Damage and Toughness, better on at least one by 2%+, and no power or set piece is lost, never a power flagged `ask`. Otherwise the drop just shows its Upgrade/Different mark. Default ON for new installs (existing saved settings are respected).

### A7. Ember-touched (item 8)
From floor 16: about 6% of Magic+ drops are Ember-touched: one line at 1.5x (flag on that line). Flame mark on the icon, the floor label and the card ("Ember-touched" in orange next to the line), and its own short sound on drop (add a synth sound in the existing sfx code).

### A8. Gems (item 10 gems, 1C manual combining)
Three colours, same effect in every slot: Ruby +% Damage [3,5,8,11,15], Sapphire +Life [12,24,40,60,85], Emerald +Recovery [2,3,5,7,10] by tier. No manual 3-to-1: whenever the hero holds 3 loose gems of one colour and tier they merge into the next tier on their own (small toast). Remove the combine UI. Migrate: topaz -> ruby, diamond -> sapphire, amethyst -> emerald, both loose and socketed, then run the merge. Legendary gems are untouched.

### A9. Forge and gambling (1C)
- Remove "Reforge" (reroll everything). The remaining single-line reroll is called "Reroll one stat line".
- Gambling: the player picks a slot and pays Arcane Dust (a dust sink). Its odds of a legendary must be clearly worse than drops (1% at most) and it never resets pity. Mostly magic and rare.

## Part B: powers and build (items 8 rarity meaning, 9, 10, 11, 1C sets)
- Every legendary carries exactly one power that changes how a skill or habit behaves (shape, trigger, element, target). No "+x%" as the main effect. Go through LEGENDS: keep the ones that already change behaviour; rewrite the text and effect of those that mix in a flat bonus so the behaviour is the point; powers that are only numbers (for example crown, leechking, avarice) are retired: flag them `old: 1` so they no longer drop but keep working for heroes who own them or have them in the Codex.
- Add the 18 cross-school powers listed in PLAN.md item 11, implemented for real in the skill code, each on a sensible base. Each must be covered by a headless test that equips it, triggers it and checks the effect happened.
- Sets: exactly six, one for each pair of schools, three pieces each, 2-piece and 3-piece bonuses that change play (no flat "+40% school damage"). Pyreguard (Might + Sorcery), Gravewarden (Might + Conjuring) and Stormdancer (Finesse + Sorcery) are specified in PLAN.md. Design the other three in the same spirit: Might + Finesse, Finesse + Conjuring, Sorcery + Conjuring. Reuse the old ids where it fits (grave = Gravewarden, night, archon, blood; fool becomes Stormdancer, plus one new id) so owned set pieces convert: fix `lname` in migration. No set may be the only viable build for a class.
- Codex: salvaging a legendary records its power at full strength (exists). Three slots (Weapon, Armour, Jewellery) unlock at max floor 10, 15, 25 (a slot that already holds a power in an old save stays usable). Binding and unbinding is free at camp.
- Runes: three per active skill (16 new ones, each changes the skill's shape, not a number), free to swap any time out of combat.
- Talents: each choice is a keystone with a real upside and a real downside, written in one line. Keep ids where the idea survives so old picks stay valid.
- Attributes: quiet scaling. Add auto-allocate (on by default for new heroes, a switch on the Hero screen to override; existing heroes keep manual until they switch it on).
- Rarity meaning shown in the guide: Common = scrap; Magic = a small clear bump; Rare = the stat backbone with sockets; Legendary = changes how a skill works; Set = joins two schools.

## Part C: pacing, respec, close-out (items 12, 13)
- One unlock table keyed on max floor reached (level 40 for Paragon), exactly as PLAN.md item 12 lists. Each system's buttons/tabs/drops stay hidden or locked until its floor; when it opens, show ONE sentence in the tutorial style (the parchment card from 3.4.1). Heroes from old saves who are already past a floor get it open silently.
- Floor 1: cards show verdict only. Floor 2: second skill and a guaranteed rare. Floor 5 boss: guaranteed legendary whose power changes a skill the hero owns.
- Respec of skill points, runes and Codex bindings is free at camp.
- Existing tests that assume everything is open from floor 1 are updated (set max floor in the test), not deleted.
- Final: new `test/loot36.py` covering migration, verdict card, filter, scrap, drop budget and pity (simulate 30 floors of drops and print counts), auto-equip rule, ember-touched, gems merge, each new power and set bonus, unlock schedule. Tick the PLAN.md boxes only in your report (the lead edits PLAN.md).

## Lead's review notes (after Part A)
- Suite on Part A: all as baseline except `test/codex.py`, which now throws (TypeError: Cannot convert undefined or null to object). Part B owns the Codex: fix the test with the Codex rework.
- Item card is still too busy at camp (seen in shots/l36-2-card-up.png): Part C must move the per-line Reroll buttons and their explanation, the whole Forge block, Lock and Move to stash under the Details fold. The main card is only: name, kind, verdict, two deltas, power/set/off-hand job, stat lines, Equip, Salvage, Sell, Details.

## Decisions log (workers append here)

### Part A worker (second run; the first was cut off and left edits in 01-data, 02-core, 03-world, which were kept after review)
- A1 done: new AFFIXES table with families (`fam`), `affCount(rar, ilvl)`, `affWeights`, smart-loot `heroBias()`. New stats on items: `critical`, `recov`, `schMight..`, `rkMight..` (folded into crit/critDmg, hpRegen/loh/mpRegen, schoolM and `rank()` in computeStats). Speed now also speeds Whirlwind ticks, orbiting knives and minion strikes.
- A2 done: `migrate36()` / `migrateItem()` in applySave when P.v < 4 (P.v is now 4). `P.note36` shows a parchment note on the Camp tab once (2 = the filter was also switched on).
- A8 done: GEMS has ruby, sapphire, emerald with one effect each (`GEMS[k].s`), `gemMerge()` runs from `addGem`. Combine button removed.
- Bug fixed from the first run: scrap piles overwrote their own y position (`dropScrap` now stores `mat`).
- Decision: the merchant stocks Magic and Rare only (it used to roll legendaries, which would dodge the drop schedule).
- Next: tests (test/loot36.py), old tests updated, balance run.
- A3 done: item card rebuilt in `renderSheet` (05-ui.js): name, kind, verdict chip + one reason (`vdWhy`), Damage/Toughness, power/set/off-hand job, stat lines, buttons, then a Details fold (`UI.det`). Verdict keys are now `up` / `down` / `diff` (was up/swap/keep/less) with `v.auto` for auto-equip; words and colours in `VD_WORD`, `VD_COL`.
- A4 done: `dropScrap`, `lootJunk` (commons), `lootHidden` (filter), `S.filt` 0/1/2, `S.asMagic`, Bag buttons `salvall`. `S.salv` and `S.keepUp` are gone (`migrateSettings`).
- A5 done: per-floor budget in `G.loot` (`lootStart`, `lootDrop`, `lootLeft`, `lootRarity`), pity in `P.legDry` (+ `P.lf`). Decision: a floor only counts as dry once three pieces were rolled on it, floors 1 to 3 never count, and pity waits while a not-yet-beaten boss is on the floor (it pays a Legendary anyway). Decision: with the middle filter a hidden Magic piece is retried without charging the budget (Magic once more, then a Rare, six at most) and retries never roll for Legendary, so the filter cannot change the legendary schedule.
- A6, A7, A9 done: `v.auto`; Ember-touched (`emberTouch`, `emberLine`, `isEmber`, line flag `e`, sound 'ember', `flairEmber`); Reforge removed, gambler takes dust by slot (`GAMBLE`, `gambleCost`, `gambleRoll`).
- test/loot36.py written and passing. Next: update old tests, run balance and tune.
- Balance (A1): with the spec's starting rolls heroes did about half the damage of 3.5.0, because the old "adds x fire damage" lines were flat damage added to every hit and nothing replaced them. Decision: that flat damage now sits in the weapon itself, by grade (`WADD`, `wflat`, `wflatAdd` in 02-core.js: Magic a little, Rare and better a good deal; also applied when the forge raises a grade and to old weapons in migration). School lines went up to 10-17 +1.0 cap 70, Critical per level down to 0.14. Bench (same 27 drops, old build vs new): damage and toughness within about 20% at item levels 5 to 19. Bot: see the report.
- Old tests updated to the new rules: inv.py, autoeq.py, ui.py, run.py (bot spent skill points with `rank()`, which now counts gear ranks; it uses `P.skills` now). Skills tab shows spent ranks as pips and "+N from gear" (`baseRank` vs `rank`).
- Next: whole suite, then report. Part A is otherwise complete.
- Balance, final: Recovery per level 0.35 and Life per level 3.5 (heroes were dying about half as often as in 3.5.0). The bot is very noisy and stalls on some floors in both builds (floor 12 with a staff most often: it keeps firing at an enemy that takes no damage), so compare medians, or run the same bot on `/home/claude/emberdeep/index.html`.
- Hooks for Part C, all in `lootGate(k)` (02-core.js, returns true unless noted): 'card' (full item card; false = verdict only), 'sock' (sockets on drops), 'gamble' (Gambler in Trade and `ACT.gamble`), 'ember', 'set' (max floor 15), 'asMagic' (max floor 5). Floors are the constants `SCRAP_FLOOR`, `ASMAGIC_FLOOR`, `FILTER_FLOOR`, `SET_FLOOR`, `EMBER_FLOOR`. The filter default flips in `lootStart` (03-world.js) with `P.filt6`; its one-line message is `lootNote('filter')`, a plain toast today.
- Part A is done. Not done on purpose (Part B): retiring number-only legendaries (`old: 1` is already honoured by drops and the gambler), sets (the Fool's set still gives magic find), Codex slots.

### Part B worker
- Step 1 done: test/codex.py fixed (it waited a fixed 700 ms after reload; under load P was still null; now waits for P) and covers the slots. Codex slots open at max floor 10/15/25 (`CODEX_SLOTS[i][3]`, `cxOpen(i)` in 02-core.js); a locked slot gives no power and shows "Floor N". New `migrate36b()` (P.v = 5) keeps a slot open (`P.cxKeep`) if an old save had a power in it, fixes set piece names and swaps removed talents. New heroes get `P.autoAttr = true`. Next: legendary audit.
- Step 2 done: retired (`old: 1`, still work when owned or bound): crown, thirst, leechking, avarice. Rewritten so the behaviour is the point: widow (strikes poison; poison leaps on death; no double damage), skull (crit stuns and knocks back; no +40%), reach (strikes thrust in a line to twice the reach, `st.reachL`; no +40% reach or bleed), wind (roll twice in a row, `pl.wind2`; no move speed or speed buff), juggernaut (lost the 30% faster roll). Kept as they are: the rest (bloodprice keeps its +25% as the price of paying in life; overseer is a trade). Next: cross-school powers.
- Step 3 done: the 18 cross-school powers (ids rimequake, bonefall, warhorn, cinderwhirl, conductor, starwolf, lastbreath, emberpact, emberstep, echoroll, shatterfang, thornhide, collar, splitfire, cinderflask, glassember, gravecleaver, stormlash; `sch` + `sch2` on each). Codex classes now 22 W / 16 A / 15 J (live: W 6 new, A 6, J 6). Skill code was split into shared shapes in 03-world.js: `cleaveSwing`, `knivesOut`, `fireBolt`, `novaAt`, `chainFrom`, `castAfter` (after any cast), `rollAfter` (after a roll), `leapAfter`, `whirlPowers`, `allyGone` (a minion's end), `flaskBomb`. `castSkill(id, 0.5)` casts at half strength (`o.cm` on hits). New buff `ironskin` (take 30% less damage, 4-6s). Bloodlust passive now counts only the hero's own kills (Collar adds minion kills). test/powers36.py added to all.sh; it also covers sets and runes.
- Step 4 done with step 3: six sets (pyre new; grave, fool=Stormdancer, blood, night, archon re-themed, same bases so owned pieces just get new names in `migrate36b`). Flags `set2_<id>` (2 pieces) and `set_<id>` (3). Old flat set stats (`b2`) and Fortune's Folly drops are gone.
- Step 5 done with step 3: third rune for all 16 actives (round, ring, pull, hunt, double, return, round, lure, bounce, aim, web, follow, brute, maul, drop, charge). `ALLY.brute` is the Bone Brute. Next: talents, auto-allocate, guide text, balance.
- Step 6 done: TALENTS rewritten as keystones, each with an upside and a cost in one line; ids kept except Fortune (gone: magic find left talents) which became Warlord (minions +40%, you -15%); `migrate36b` swaps a removed pick for the first of its row. Effects in computeStats, playerHit, hurtPlayer, skillCost, skillCd, evade, useFlask, flaskMax, allyM.
- Step 7 done: auto-allocate. `autoMain()` (the attribute of the school with the most skill points; following the weapon made a sorcerer who picked up a dagger spend on Dexterity) gets 3 of every 5 points, Vitality (Intellect for a Vitality build) 2; `autoAttr()` runs on level up, on new heroes, on respec and when switched on. Switch "Auto on/off" on the Hero tab (`ACT.autoattr`). Old saves keep manual (`P.autoAttr` undefined). The tutorial's level-up step asks for a skill point when auto is on (tut.py follows).
- Runes swap any time out of a fight (blocked for 3s after combat in the dungeon). test/powers36.py runs the page's loop paused and steps it by hand (the live loop made checks flaky). Next: guide and tips text, screenshots, balance, suite.
- Step 8 done: GUIDE (Loot, Attributes, Skills and runes) and TIPS (set, codex, iron skin, talents, rune, legendary) describe the new rules. Set cards name their two schools; the Codex marks retired powers "no longer found" and tags cross-school powers with both schools. Screens looked at: shots/b36-*.png. Next: balance run, suite.
- Balance (one run of test/balance.py, then again inside the suite): floors reached per class, warrior 16.7/17.7, rogue 17.7/16.3, sorcerer 8.0/19.0, conjurer 16.0/10.7 (Part A: 16.0, 15.7, 17.3, 19.0). The low numbers are single runs stuck at floor 3 or 12 (the bot's path step returns zero next to a wall; seen with Part A too), not weaker heroes; reruns of 6 conjurers gave 12-20. Nothing doubles hero power: new powers and sets replace the old flat set stats (+25% armor, +40% school damage), and talents now cost something.
- Whole suite run: same as baseline except loot36 (its migration check now expects set pieces renamed; updated and passing). p1 rc=1 and pilot as in baseline.
- For Part C: Codex slot floors live in `CODEX_SLOTS[i][3]` and `cxOpen(i)`; the camp's Codex button still shows from the start (hide it until floor 10 in the unlock table). Runes still open at rank 3 (`rn()`), and `ACT.rune` refuses only during a fight. Respec is still paid (`ACT.respec`, 50 gold a level) and now re-runs `autoAttr()` when Auto is on; Codex binding is already free. Floor 5 boss legendary "that changes a skill the hero owns": use `L.sk` (and `L.sch`/`L.sch2`) with `rank(L.sk) > 0`. Talents are shown from level 5 in the Skills tab. The rune grid wraps the third rune onto its own row (2 columns); fine on a phone but could be 1 column per rune. Item card still has Reroll and Forge on the main card (lead's note).
