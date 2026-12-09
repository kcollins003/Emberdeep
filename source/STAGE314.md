# Stage 3.14 "Playtest fixes" and sheet E art — Fable's plan for Opus

From Kevin and Joelle playing 3.13 on their phones (2026-12-09). Rules as STAGE313.md section 0 (no commit, deploy or VERSION change; canon text untouched; P.v 5; new state under existing saved objects with defaults for old saves; no new calls on the world's random streams, use own streams; tests in Playwright, whole suite in the background, never rebuild while it runs; honest report). Build log goes in `BUILD314.md`.

## Part 1. Quick fixes (coder)

### 1. Dagger in the hero picture
Kevin: "Dagger looks good in game while walking around, but still needs to be scaled down in the hero picture in the menu." 3.13.1 changed only `WPN.dagger[3]` (0.72 to 0.48) in `src/04c-anim.js`. Find every other place a held weapon is drawn on a figure (the Hero tab portrait, the bag/paper doll, the camp hero strip, the title or death screens, the pixel-mode and four-pose paths around line 450 of `04-render.js`) and make each use the same per-weapon length ratio, so a dagger is 0.48 of a sword everywhere. Item icons in the bag and on cards stay full size. Screenshot each place with a dagger and with a sword.

### 2. Banners never cover the fight
Joelle: "don't let the fighting banner come up and block the screen of battle. You can't see what's going on when she levels up and the banner blocks the screen."
- Every `banner()` (level up and all the others) draws as a slim strip in the top band under the HUD: at most 52 px tall at 390 wide, never over the middle of the screen, never over the hero. Same words. Zone arrival cards (`zcard`) are not banners and stay.
- Level up while points can be spent (attribute points; skill points once `opened('points')`): do NOT pause the fight. When the fight is over (no boss alive, no enemy awake within 8 tiles for 1.5 s, no modal, not the tutorial), open the pause panel once on the tab that has points (Skills if it has any, else Hero), paused, with a one-line heading "Level N. Points to spend." One opening per batch of levels; never twice for the same points; never while a zone card or read modal is up.
- New setting in the settings list, on by default: "Open Skills after a fight when you have points".
- Tests: strip geometry at 390x844 and 375x667 for the longest banner text in the code; no auto-open during a fight; opens after; once only; setting off; tutorial.

### 3. The bell floor asks first
Kevin: "On the bell level, the player should be presented with a choice right away, to either ring the bell and awaken everything, or not ring it. Because of the auto attack, searching for the bell seems rather silly."
The omen is `bell` in `src/03b-story.js` (floor 4 and wherever else it is rolled). On arrival, after the zone card and before anything moves, show a choice card (the world is held still while it is up):
- Title: "The Waking Bell"
- Body: "Everything on this floor sleeps. The bell rope hangs within reach."
- Button 1: "Ring the bell" with small text "Wake them all. They come to you."
- Button 2: "Leave it" with small text "Go quietly. It can still be rung."
Ring = exactly what ringing the bell by hand does now (same reward, same chip, same sound), from where the hero stands; the bell prop shows as rung. Leave = the floor as it is today; the bell stays and can be rung by hand. If ringing pays a reward today, add it to button 1's small text in plain words. The card is shown once per floor visit and survives a reload mid-card. Auto-attack must not strike or wake anything while the card is up. Pixel mode too. Tests for both choices, the reload, and a fixed-seed floor being otherwise identical.

### 4. Floor bosses are a fight for an over-levelled hero
Joelle met the floor 5 boss at hero level 9, "the fight was so trivial, she didn't use any special moves and killed it in seconds."
- First measure. Write a small headless sim (or drive the real game with a scripted hero that only auto-attacks) for each class with ordinary gear for its level: time to kill each floor boss (5, 10, 15, 20, 25) at the level a hero usually has on arriving (work out the usual level per floor from the XP curve and a normal run), and at +2, +4, +6 levels. Report the table.
- Then fix so that the first kill of a floor boss takes an auto-attack-only hero roughly 25 to 45 seconds at the usual level and never under 15 seconds up to +6 levels, and so that the boss's hits matter (a hero who never dodges should need a flask). Do it with a multiplier on boss health and damage from the hero's level over the usual level for that floor, set when the boss spawns, capped (suggest health up to x3, damage up to x1.6), with no random calls. If the table shows the boss is also too short at the usual level, raise the base and say so. Bosses only; ordinary monsters, rifts and Dread are untouched unless the numbers show the same fault, in which case report it and leave it.
- A boss already alive in a save keeps its numbers. Show the before and after table in the build log. Update tests that pin boss health.

### 5. Skill tweaks appear before they are announced
Joelle "was also surprised by seeing the options to tweak certain skills by selecting an additional way they work... that happened on floor 5, and on 6, she was notified of the new skill abilities." These are runes (`UNLOCKS` in `src/02-core.js`). Find how rune choices were visible or usable before the system's opening floor and close it: nothing of a system shows or works before it is `opened()`. Audit every row of `UNLOCKS` the same way (shown or usable early; announced late or never; announced on a floor the hero has passed). The announcement must come the moment the system opens (arriving on its floor), as the existing card, held until tapped, with a button that goes to the tab where the new thing lives. Report each row's result. Tests for runes and for any other row found wrong.

## Part 2. Decorations you can break (coder, after Part 1; behind `window.__noBreak` and off in pixel mode, where they are not drawn)

Kevin: "All the wonderful artful decorations scattered throughout the dungeon should be impassable, but also destructible, and have a rare chance of giving loot when destroyed. They should turn to rubble when destroyed, and be treated as difficult terrain."

- Which: the standing dressing (`m.dressS` from `dressFloor` in `src/03-world.js`, sheet 128 props and the like). Not ground dressing (`dressG`), not remains/bones, not story props, not Company tokens, not anything a quest or omen needs to stand on.
- Impassable: they block the hero and monsters (a circle about 0.3 tiles, smaller than the picture, so a thumb slides round them). They do not block shots, spells or sight.
- Never trap anyone: after placement, any piece that would cut the start from the stairs, from any room, door, chest, shrine, echo, omen prop or boss spot (flood fill at hero width), or that sits in a doorway or a one-tile corridor, stays walk-through and unbreakable, as today. Monsters must still reach the hero: check the monster movement code; if they have no path-finding, give obstacles a soft push-around or keep pieces out of the two tiles around doors. Prove it with a sim over 300 seeds: every monster that wakes reaches melee range in the usual time, before and after.
- Breakable: any hit or blast breaks one (health for two ordinary hits at that floor, one for an area blast). Auto-attack strikes them only as it strikes plain barrels now (nothing to fight, in reach). A break plays a crack, throws a few chips, leaves rubble.
- Rubble: drawn from a painted rubble picture if the atlas has one, else a code-drawn heap in the piece's colours. Difficult terrain: the hero and monsters move at 70% speed while their centre is on it. Flyers and floaters ignore it. Rubble never blocks.
- Loot: 5% of breaks drop something, from an own random stream seeded per floor so it does not disturb the world's: mostly gold for the floor, sometimes scrap, rarely (one loot break in ten) an item from the floor's ordinary table. A toast-free drop on the ground, like a barrel's.
- Saved with the floor state as the other props are (broken stays broken on a reload). Fixed-seed floors: positions identical to 3.13.2.
- Tests: blocking, sliding, no trapped start over 300 seeds across the five zones, monsters arrive, break by hit and by blast, rubble slow for hero and walker but not flyer, loot rate over 20,000 breaks within 4 to 6%, reload, `__noBreak`, pixel mode unchanged. Screenshots `shots/break14-*.png`: a room before, mid-break, after.
- Report how it feels to steer through a dressed room in the frame captures, and the count of pieces kept walk-through per floor.

## Part 3. Sheet E: more ways to strike (painter now; wiring is a later stage)

Kevin: "When attacking with a dagger the character should do all sorts of flourishes. Each type of weapon should have unique animations such as this. I understand this may require a significant amount of work to do, that's ok."

Today every class has three four-frame strikes (slash, chop, thrust) on sheet C. Sheet E adds four more moves per class and tier, so each of the six weapon types gets its own sequence:

| Weapon | Sequence of strikes (cycles while attacking) |
|---|---|
| Dagger | thrust, backhand cut, spinning flourish |
| Sword | slash, backhand cut |
| Axe | chop, wide sweep |
| Mace | chop, two-handed smash |
| Spear | thrust, wide sweep |
| Staff | thrust, two-handed smash, wide sweep |

Sheets 147 to 158, in this order: warrior E std, light, heavy (147-149); rogue (150-152); sorcerer (153-155); conjurer (156-158). Files `NNN-<class>-E[-light|-heavy].png`. Method exactly as PAINT11-NOTES.md (including its lesson: for light and heavy, attach the finished standard sheet E plus ONE figure cut from that tier's sheet A as the outfit reference).

**Sheet E prompt (standard tier; attach that class's standard sheet C, the one with roll, slash, chop, thrust, as character, style, size and camera reference):**
"Sprite sheet for the same character as the attached sheet, same painting style, same outfit, same size in the cell, same side view facing right, same lighting. A 4 by 4 grid of equal square cells on a flat pure magenta #FF00FF background, nothing crossing a cell edge, no text, no ground shadow, no weapon drawn: the fists are closed on an invisible handle. Each row is one attack in four frames: wind-up, strike, follow-through, recover. Row 1, backhand cut: the weapon arm starts across the body at the far shoulder and cuts outward to the right, ending extended. Row 2, spinning flourish: a quick full turn on the front foot (frame 2 shows the back, cloak or hair flying) that ends in a low reverse-grip stab forward. Row 3, wide sweep: both hands on a long handle, swept level from behind the right hip across the front to the left, body twisting, feet wide. Row 4, two-handed smash: both fists raised high above the head, then brought straight down in front to the ground, knees bent on the impact. Feet on the same line in every cell; head the same size in every cell."

Check each sheet: four rows, the right move per row, side view facing right, 16 poses, fists closed and empty. One retry with a sharper prompt if a row is wrong. Notes in `PAINT12-NOTES.md`, with per-frame fist positions by eye if easy (the wirer sets grips). Report the next free number (159 if all are made).
