# SOUNDS: every sound in Emberdeep (3.16.1)

Written from the table `SND` in `src/02c-sound.js` by `python3 test/snd16.py doc`. Every sound is made in code (no sound files). **Nobody has heard these on a phone yet.**

To change how loud a sound is, change the first number of its row in `SND` (the **level** column here: a linear gain; 0.24 is a sword blow landing, the yardstick; halving it is about 6 dB quieter). The other numbers: **gap** is the shortest time in seconds between two plays of that row (for a monster's wake and death, per kind); **pri** decides which sound is cut when 12 are already sounding (5 = boss, 0 = footsteps and taps); **copies** is how many of that row may sound at once.

Global numbers (top of `src/02c-sound.js`): at most 12 voices at once; world sounds fall to half level at 6 tiles and are not played past 16; the music drops to 72% under boss entrances, boss rage, boss deaths and explosions; past 24 starts in one second only priority 2 and up still start (the hero, attacks, deaths, bosses); the bus output trim is 0.7. Pitch varies by up to 4.5% per play.

Point at a row by its **id** to have it changed.

| id | what it is | level | gap s | pri | copies | recipe |
|---|---|---|---|---|---|---|
| `s.slash` | slash: a bright whoosh | 0.14 | 0.05 | 3 | 2 | noise bandpass 1700→700 Hz 170 ms |
| `s.chop` | chop: a heavier, lower whoosh | 0.15 | 0.05 | 3 | 2 | noise bandpass 1000→380 Hz 200 ms |
| `s.thrust` | thrust: a short sharp air stab | 0.12 | 0.05 | 3 | 2 | noise bandpass 2400→1300 Hz 100 ms |
| `s.backhand` | backhand: a whoosh that rises | 0.13 | 0.05 | 3 | 2 | noise bandpass 700→1700 Hz 160 ms |
| `s.flourish` | flourish: a double swish | 0.13 | 0.05 | 3 | 2 | noise bandpass 2200→1000 Hz 90 ms + noise bandpass 2400→1100 Hz 100 ms |
| `s.sweep` | sweep: a long level whoosh round the body | 0.15 | 0.05 | 3 | 2 | noise bandpass 600→1300 Hz 300 ms |
| `s.smash` | smash: a heavy overhead whoosh | 0.15 | 0.05 | 3 | 2 | noise bandpass 800→260 Hz 220 ms |
| `w.dagger` | dagger lands: a quick whisper and a tick | 0.22 | 0.04 | 3 | 3 | noise highpass 4200→3000 Hz 60 ms + sine 2600→2200 Hz 40 ms |
| `w.sword` | sword lands: a short metal ring | 0.24 | 0.04 | 3 | 3 | noise bandpass 2600→1800 Hz 50 ms + triangle 1250→1230 Hz 220 ms + triangle 1880→1860 Hz 160 ms |
| `w.axe` | axe lands: a wooden thud | 0.26 | 0.04 | 3 | 3 | sine 150→70 Hz 120 ms + noise lowpass 1300→500 Hz 100 ms |
| `w.mace` | mace lands: a crunch | 0.26 | 0.04 | 3 | 3 | noise lowpass 900→300 Hz 120 ms + square 180→90 Hz 80 ms |
| `w.spear` | spear lands: a punch with a point | 0.23 | 0.04 | 3 | 3 | noise bandpass 1900→900 Hz 70 ms + sine 320→150 Hz 80 ms |
| `w.staff` | staff lands: a hollow knock | 0.22 | 0.04 | 3 | 3 | sine 240→120 Hz 110 ms + noise bandpass 800→600 Hz 90 ms |
| `h.smash` | the smash hits the ground: a deep thump | 0.3 | 0.1 | 4 | 1 | sine 75→34 Hz 320 ms + noise lowpass 420→120 Hz 280 ms |
| `land.fire` | a hit lands with fire: a soft flare | 0.12 | 0.06 | 2 | 2 | noise bandpass 1300→500 Hz 200 ms |
| `land.cold` | a hit lands with cold: an icy tick | 0.11 | 0.06 | 2 | 2 | sine 2700→1800 Hz 140 ms + noise highpass 6000→5000 Hz 80 ms |
| `land.light` | a hit lands with lightning: a snap | 0.1 | 0.06 | 2 | 2 | sawtooth 1900→420 Hz 70 ms + noise highpass 5000→4000 Hz 60 ms |
| `land.pois` | a hit lands with poison: a bubble | 0.1 | 0.06 | 2 | 2 | noise bandpass 650→450 Hz 140 ms + sine 300→520 Hz 90 ms |
| `crit` | a critical hit: a bright double tick | 0.16 | 0.08 | 3 | 1 | triangle 1600 Hz 90 ms + triangle 2400 Hz 110 ms |
| `h.roll` | roll or dodge: a cloth swish | 0.11 | 0.1 | 3 | 1 | noise bandpass 1300→500 Hz 180 ms |
| `h.dodge` | a blow dodged: a light swish | 0.1 | 0.15 | 3 | 1 | noise bandpass 2600→1400 Hz 100 ms |
| `h.heart` | low life: a slow quiet heartbeat | 0.1 | 0.8 | 4 | 1 | sine 62→46 Hz 110 ms + sine 58→44 Hz 120 ms |
| `h.step` | a footstep | 0.03 | 0.12 | 0 | 1 | noise lowpass 700→400 Hz 50 ms |
| `h.rubble` | a footstep on rubble: grit | 0.04 | 0.12 | 0 | 1 | noise bandpass 2000→1500 Hz 60 ms + noise lowpass 600→400 Hz 50 ms |
| `k.cleave` | Cleave (might): a wide heavy whoosh | 0.2 | 0.1 | 3 | 1 | noise bandpass 800→330 Hz 300 ms + sine 95→60 Hz 220 ms |
| `k.leap` | Leap Slam (might): a rising rush | 0.17 | 0.1 | 3 | 1 | noise bandpass 400→1600 Hz 300 ms |
| `k.leap.land` | Leap Slam lands: a ground thump | 0.3 | 0.1 | 4 | 1 | sine 72→34 Hz 350 ms + noise lowpass 450→150 Hz 300 ms |
| `k.warcry` | War Cry (might): a hoarse rising shout | 0.2 | 0.2 | 3 | 1 | sawtooth 180→250 Hz 450 ms + sawtooth 120→165 Hz 450 ms + noise bandpass 900→1100 Hz 400 ms |
| `k.whirl` | Whirlwind (might): a swelling spin | 0.18 | 0.2 | 3 | 1 | noise bandpass 900→1400 Hz 500 ms + sine 200→260 Hz 500 ms |
| `k.dash` | Shadow Dash (finesse): a quick dark whoosh | 0.14 | 0.1 | 3 | 1 | noise bandpass 2600→700 Hz 160 ms |
| `k.knives` | Fan of Knives (finesse): three thin whips | 0.14 | 0.1 | 3 | 1 | noise highpass 4200→3000 Hz 50 ms + noise highpass 4600→3200 Hz 50 ms + noise highpass 5000→3400 Hz 50 ms |
| `k.flurry` | Blade Flurry (finesse): a run of quick swishes | 0.13 | 0.1 | 3 | 1 | noise bandpass 2100→1200 Hz 60 ms + noise bandpass 2300→1300 Hz 60 ms + noise bandpass 2500→1400 Hz 60 ms |
| `k.trap` | Venom Trap (finesse): a click as it is set | 0.12 | 0.1 | 3 | 1 | square 900→700 Hz 30 ms + noise bandpass 3000→2500 Hz 40 ms |
| `k.trap.snap` | a trap springs: a snap and a hiss | 0.16 | 0.1 | 3 | 2 | square 320→150 Hz 60 ms + noise highpass 2500→1800 Hz 200 ms |
| `k.fireball` | Fireball (sorcery): a whoosh of flame | 0.17 | 0.1 | 3 | 1 | noise bandpass 500→1500 Hz 300 ms + sine 200→400 Hz 280 ms |
| `k.nova` | Frost Nova (sorcery): an icy ring outward | 0.17 | 0.1 | 3 | 1 | sine 2400→1200 Hz 400 ms + noise highpass 5200→3500 Hz 320 ms |
| `k.chain` | Chain Lightning (sorcery): a crackling snap | 0.15 | 0.1 | 3 | 1 | sawtooth 1600→320 Hz 150 ms + noise highpass 5000→3000 Hz 130 ms |
| `k.meteor` | Meteor (sorcery): a falling whistle (the landing is the explosion) | 0.16 | 0.1 | 3 | 1 | sine 1300→400 Hz 600 ms + noise lowpass 400→900 Hz 600 ms |
| `k.raise` | Raise Skeleton (conjuring): a low rise and a rattle | 0.16 | 0.1 | 3 | 1 | sine 160→240 Hz 400 ms + noise bandpass 3000 Hz 30 ms + noise bandpass 3200 Hz 30 ms |
| `k.wolf` | Spirit Wolves (conjuring): a soft ghostly howl | 0.15 | 0.1 | 3 | 1 | sine 420→720 Hz 450 ms + sine 630→1050 Hz 400 ms |
| `k.golem` | Bone Golem (conjuring): a deep grinding rise | 0.2 | 0.1 | 3 | 1 | sine 60→90 Hz 500 ms + noise lowpass 300→500 Hz 450 ms |
| `k.pact` | Dark Pact (conjuring): a dark hum | 0.15 | 0.2 | 3 | 1 | sawtooth 110→104 Hz 600 ms + sine 220→180 Hz 600 ms |
| `m.squeak.wake` | small squeak (rat): two chirps | 0.09 | 0.7 | 1 | 2 | sine 2400→3200 Hz 60 ms + sine 2900→2200 Hz 70 ms |
| `m.squeak.hurt` | small squeak, hurt | 0.07 | 0.1 | 1 | 3 | sine 3000→3600 Hz 50 ms |
| `m.squeak.die` | small squeak, dies: a falling squeal | 0.1 | 0.06 | 2 | 3 | sine 3200→1400 Hz 180 ms |
| `m.bone.wake` | bone rattle (skeletons) | 0.1 | 0.7 | 1 | 2 | noise bandpass 2800 Hz 30 ms + noise bandpass 3300 Hz 30 ms + noise bandpass 2500 Hz 30 ms |
| `m.bone.hurt` | bone rattle, hurt: a clack | 0.08 | 0.1 | 1 | 3 | noise bandpass 3000→2600 Hz 40 ms |
| `m.bone.die` | bones falling apart | 0.13 | 0.06 | 2 | 3 | noise bandpass 2600 Hz 40 ms + noise bandpass 3400 Hz 40 ms + noise lowpass 900→400 Hz 220 ms |
| `m.wet.wake` | wet moan (the dead, oozes, bloats) | 0.1 | 0.7 | 1 | 2 | sine 130→95 Hz 300 ms + noise lowpass 600→300 Hz 280 ms |
| `m.wet.hurt` | wet, hurt: a splat | 0.08 | 0.1 | 1 | 3 | noise lowpass 900→300 Hz 80 ms |
| `m.wet.die` | wet, dies: a sloppy collapse | 0.13 | 0.06 | 2 | 3 | noise lowpass 700→180 Hz 300 ms + sine 110→55 Hz 300 ms |
| `m.wing.wake` | wing flaps (bats) | 0.08 | 0.7 | 1 | 2 | noise bandpass 900→600 Hz 60 ms + noise bandpass 900→600 Hz 60 ms + sine 3600→4200 Hz 40 ms |
| `m.wing.hurt` | wings, hurt: a shrill tick | 0.07 | 0.1 | 1 | 3 | sine 3800→4400 Hz 40 ms |
| `m.wing.die` | wings, dies: a flutter down | 0.1 | 0.06 | 2 | 3 | noise bandpass 1000→400 Hz 180 ms + sine 4000→2000 Hz 120 ms |
| `m.growl.wake` | growl (goblins, wolves, hounds) | 0.11 | 0.7 | 1 | 2 | sawtooth 110→90 Hz 320 ms + noise lowpass 500→350 Hz 300 ms |
| `m.growl.hurt` | growl, hurt: a yelp | 0.08 | 0.1 | 1 | 3 | sawtooth 380→280 Hz 70 ms |
| `m.growl.die` | growl, dies: a falling whine | 0.12 | 0.06 | 2 | 3 | sawtooth 300→110 Hz 300 ms |
| `m.insect.wake` | insect chitter (spiders) | 0.09 | 0.7 | 1 | 2 | noise bandpass 4200 Hz 20 ms + noise bandpass 4600 Hz 20 ms + noise bandpass 4000 Hz 20 ms |
| `m.insect.hurt` | insect, hurt: a click | 0.07 | 0.1 | 1 | 3 | noise bandpass 4500→4000 Hz 25 ms |
| `m.insect.die` | insect, dies: a crackle and hiss | 0.1 | 0.06 | 2 | 3 | noise highpass 3000→2000 Hz 220 ms + noise bandpass 4200 Hz 20 ms |
| `m.heavy.wake` | heavy beast (ogres, yetis, demons): a deep growl | 0.15 | 0.9 | 2 | 1 | sawtooth 70→58 Hz 500 ms + sine 62→50 Hz 450 ms + noise lowpass 250→200 Hz 400 ms |
| `m.heavy.hurt` | heavy beast, hurt: a grunt | 0.1 | 0.12 | 1 | 2 | sawtooth 120→85 Hz 100 ms |
| `m.heavy.die` | heavy beast, dies: a groan and a thud | 0.18 | 0.06 | 2 | 2 | sawtooth 100→45 Hz 500 ms + sine 70→32 Hz 300 ms |
| `m.ghost.wake` | ghost moan (wraiths, shades) | 0.09 | 0.8 | 1 | 2 | sine 330→260 Hz 600 ms + sine 336→264 Hz 600 ms |
| `m.ghost.hurt` | ghost, hurt: a breathy wail | 0.07 | 0.12 | 1 | 3 | sine 520→420 Hz 100 ms + noise bandpass 1500→1200 Hz 100 ms |
| `m.ghost.die` | ghost, dies: a fading wail | 0.11 | 0.06 | 2 | 3 | sine 480→180 Hz 600 ms + sine 488→184 Hz 600 ms |
| `m.fire.wake` | fire crackle (imps) | 0.09 | 0.7 | 1 | 2 | noise bandpass 3000 Hz 25 ms + noise bandpass 2400 Hz 25 ms + sine 1800→2400 Hz 50 ms |
| `m.fire.hurt` | fire, hurt: a spit | 0.07 | 0.1 | 1 | 3 | noise bandpass 2600→2000 Hz 50 ms |
| `m.fire.die` | fire, dies: a puff going out | 0.11 | 0.06 | 2 | 3 | noise bandpass 1500→400 Hz 250 ms |
| `m.robe.wake` | robed caster (cultists, mages, necromancers): a whisper | 0.09 | 0.8 | 1 | 2 | noise bandpass 1800→2400 Hz 400 ms + sine 220→240 Hz 400 ms |
| `m.robe.hurt` | caster, hurt: a gasp | 0.07 | 0.1 | 1 | 3 | noise bandpass 1400→1000 Hz 80 ms |
| `m.robe.die` | caster, dies: a long breath out | 0.11 | 0.06 | 2 | 3 | noise bandpass 1600→600 Hz 400 ms + sine 200→120 Hz 400 ms |
| `ma.bite` | a bite: a quick snap | 0.13 | 0.15 | 2 | 2 | noise bandpass 1600→1200 Hz 40 ms + square 420→200 Hz 40 ms |
| `ma.claw` | a claw or swipe | 0.12 | 0.15 | 2 | 2 | noise highpass 2600→1800 Hz 110 ms |
| `ma.swing` | a weapon swung (skeletons, goblins) | 0.12 | 0.15 | 2 | 2 | noise bandpass 1200→600 Hz 150 ms |
| `ma.slam` | a heavy slam winding up | 0.17 | 0.2 | 2 | 2 | noise bandpass 600→250 Hz 200 ms + sine 90→50 Hz 220 ms |
| `ma.spit` | a wet spit or slap | 0.12 | 0.15 | 2 | 2 | noise bandpass 900→300 Hz 120 ms + sine 600→220 Hz 80 ms |
| `ma.arrow` | a bow loosed: a twang and a hiss | 0.12 | 0.15 | 2 | 2 | triangle 320→210 Hz 90 ms + noise highpass 4000→3000 Hz 70 ms |
| `ma.bolt` | a magic bolt thrown | 0.12 | 0.15 | 2 | 2 | sine 850→420 Hz 180 ms + noise bandpass 2000→1400 Hz 120 ms |
| `ma.cast` | a summoning or healing chant | 0.13 | 0.3 | 2 | 2 | sine 300→600 Hz 320 ms + sine 450→900 Hz 320 ms |
| `ma.fuse` | a bloat about to burst: a rising hiss | 0.13 | 0.3 | 3 | 2 | noise highpass 3500→6000 Hz 650 ms + sine 200→420 Hz 600 ms |
| `ma.charge` | a charge: a rising snarl | 0.15 | 0.3 | 2 | 2 | sawtooth 100→190 Hz 500 ms + noise lowpass 600→900 Hz 400 ms |
| `b.enter` | a boss appears: a deep roar under the music | 0.34 | 3 | 5 | 1 | sawtooth 58→46 Hz 1200 ms + sine 110→88 Hz 1100 ms + noise lowpass 260→160 Hz 1000 ms |
| `b.summon` | boss summons: a rising chant | 0.22 | 1 | 5 | 1 | sine 180→360 Hz 600 ms + sine 270→540 Hz 600 ms + noise bandpass 600→1200 Hz 500 ms |
| `b.volley` | boss volley: a drawn breath and a release | 0.22 | 1 | 5 | 1 | noise bandpass 500→2200 Hz 350 ms + sine 300→700 Hz 300 ms |
| `b.nova` | boss nova: a cold ring | 0.24 | 1 | 5 | 1 | sine 1800→900 Hz 600 ms + noise highpass 4000→2500 Hz 500 ms |
| `b.charge` | boss charge: a bellowing rush | 0.26 | 1 | 5 | 1 | sawtooth 80→140 Hz 600 ms + noise lowpass 500→1000 Hz 550 ms |
| `b.slam` | boss slam winding up: a heavy rumble | 0.26 | 1 | 5 | 1 | sine 60→40 Hz 700 ms + noise lowpass 300→200 Hz 600 ms |
| `b.teleport` | boss vanishes and reappears: a shimmer | 0.2 | 1 | 5 | 1 | sine 900→1800 Hz 300 ms + sine 1800→900 Hz 300 ms |
| `b.pools` | boss poison pools: a bubbling | 0.2 | 1 | 5 | 1 | noise bandpass 500→300 Hz 400 ms + sine 250→420 Hz 150 ms + sine 280→470 Hz 150 ms |
| `b.gutter` | the lantern gutters: a fluttering hush | 0.2 | 1 | 5 | 1 | noise bandpass 900→300 Hz 700 ms |
| `b.phase` | boss enraged: a roar | 0.3 | 2 | 5 | 1 | sawtooth 90→60 Hz 800 ms + sawtooth 135→90 Hz 800 ms + noise lowpass 500→250 Hz 700 ms |
| `b.die` | boss dies: a long falling groan | 0.32 | 1 | 5 | 1 | sawtooth 110→35 Hz 1400 ms + noise lowpass 500→120 Hz 1300 ms |
| `b.fanfare` | boss slain: a short fanfare | 0.2 | 2 | 5 | 1 | triangle 392 Hz 220 ms + triangle 523 Hz 220 ms + triangle 784 Hz 600 ms |
| `f.hound` | hound: a bark | 0.13 | 0.3 | 2 | 1 | noise bandpass 700→500 Hz 90 ms + sawtooth 320→220 Hz 100 ms |
| `f.rat` | rat: a squeak | 0.09 | 0.3 | 2 | 1 | sine 2600→3400 Hz 60 ms + sine 3000→2600 Hz 50 ms |
| `f.crow` | crow: a caw | 0.12 | 0.3 | 2 | 1 | sawtooth 900→680 Hz 200 ms + noise bandpass 1500→1100 Hz 180 ms |
| `f.toad` | toad: a croak | 0.12 | 0.3 | 2 | 1 | square 140→110 Hz 180 ms + square 150→115 Hz 120 ms |
| `f.fox` | fox: a yip | 0.1 | 0.3 | 2 | 1 | sine 1100→1600 Hz 80 ms + sine 1400→1000 Hz 70 ms |
| `f.owl` | owl: a soft double hoot | 0.11 | 0.3 | 2 | 1 | sine 420→390 Hz 280 ms + sine 420→380 Hz 320 ms |
| `f.wolf` | wolf cub: a small howl | 0.11 | 0.3 | 2 | 1 | sine 600→900 Hz 450 ms + sine 612→918 Hz 450 ms |
| `f.cat` | cat: a meow | 0.1 | 0.3 | 2 | 1 | sawtooth 520→760 Hz 280 ms + sine 760→560 Hz 180 ms |
| `f.beetle` | beetle: a double clack | 0.11 | 0.3 | 2 | 1 | noise bandpass 3000 Hz 25 ms + noise bandpass 2600 Hz 25 ms |
| `f.drake` | drakeling: a hissing chirp | 0.11 | 0.3 | 2 | 1 | noise highpass 3000→2500 Hz 200 ms + sine 1800→2500 Hz 80 ms |
| `f.bite` | a familiar bites (pitch by kind) | 0.12 | 0.12 | 2 | 2 | noise bandpass 1800→1300 Hz 40 ms + square 500→260 Hz 35 ms |
| `f.spit` | the toad spits | 0.12 | 0.3 | 2 | 1 | noise bandpass 1000→400 Hz 120 ms + sine 700→260 Hz 80 ms |
| `f.join` | a stray joins you: a warm chime (after its call) | 0.16 | 1 | 4 | 1 | triangle 659 Hz 300 ms + triangle 988 Hz 500 ms |
| `f.bond` | bond grows: a rising chime | 0.18 | 1 | 4 | 1 | triangle 523 Hz 250 ms + triangle 659 Hz 250 ms + triangle 880 Hz 500 ms |
| `w.barrel` | a barrel or crate breaks: splintering wood | 0.18 | 0.06 | 2 | 2 | noise bandpass 1100→600 Hz 140 ms + sine 210→120 Hz 80 ms |
| `w.fuse` | an exploding barrel's fuse: a rising hiss | 0.13 | 0.3 | 4 | 2 | noise highpass 4000→6500 Hz 800 ms |
| `w.wood` | wooden dressing breaks | 0.16 | 0.06 | 2 | 2 | noise bandpass 1000→500 Hz 160 ms + sine 190→110 Hz 100 ms |
| `w.stone` | stone dressing breaks: a crack and grit | 0.17 | 0.06 | 2 | 2 | noise lowpass 1400→400 Hz 200 ms + noise bandpass 2500→2000 Hz 120 ms |
| `w.pottery` | pottery or candles break: a bright shatter | 0.15 | 0.06 | 2 | 2 | noise highpass 2600→2000 Hz 150 ms + triangle 1900→1700 Hz 80 ms |
| `w.bone` | bone dressing breaks: a dry clatter | 0.14 | 0.06 | 2 | 2 | noise bandpass 2600 Hz 40 ms + noise bandpass 3200 Hz 40 ms + noise bandpass 2300 Hz 40 ms |
| `w.ice` | ice breaks: a glassy crack | 0.14 | 0.06 | 2 | 2 | noise highpass 4000→2500 Hz 150 ms + sine 2900→2300 Hz 120 ms |
| `w.metal` | metal dressing falls: a clang | 0.15 | 0.06 | 2 | 2 | triangle 620→600 Hz 300 ms + triangle 980→950 Hz 220 ms + noise bandpass 2000→1500 Hz 60 ms |
| `w.crystal` | crystal breaks: a ringing shatter | 0.14 | 0.06 | 2 | 2 | noise highpass 3500→2500 Hz 150 ms + sine 2093 Hz 350 ms + sine 2637 Hz 300 ms |
| `w.chest` | a chest opens: a creak and a chime | 0.17 | 0.5 | 3 | 1 | noise bandpass 500→900 Hz 300 ms + triangle 784 Hz 300 ms + triangle 1175 Hz 400 ms |
| `w.shrine` | a shrine is touched: a shimmer | 0.17 | 0.5 | 3 | 1 | sine 523 Hz 700 ms + sine 784 Hz 700 ms + sine 1047 Hz 700 ms |
| `w.spike` | a spike trap strikes | 0.13 | 0.2 | 2 | 2 | square 600→300 Hz 50 ms + noise highpass 3000→2000 Hz 70 ms |
| `w.stairs` | down the stairs: three steps and a hush | 0.13 | 1 | 3 | 1 | noise lowpass 800→500 Hz 60 ms + noise lowpass 700→450 Hz 60 ms + noise bandpass 500→250 Hz 500 ms |
| `p.gold` | gold picked up: two small clinks | 0.09 | 0.05 | 1 | 2 | square 1320 Hz 40 ms + square 1760 Hz 70 ms |
| `p.scrap` | scrap picked up: a dull clink | 0.08 | 0.05 | 1 | 2 | noise bandpass 2500→2000 Hz 50 ms + square 700→650 Hz 30 ms |
| `p.item0` | a common piece picked up | 0.08 | 0.05 | 2 | 1 | square 520→780 Hz 60 ms |
| `p.item1` | a magic piece picked up: two notes | 0.09 | 0.05 | 2 | 1 | triangle 660 Hz 90 ms + triangle 880 Hz 120 ms |
| `p.acc` | a familiar's accessory picked up | 0.1 | 0.1 | 2 | 1 | triangle 988 Hz 100 ms + triangle 1319 Hz 150 ms |
| `p.key` | a keystone: a low ringing tone | 0.12 | 0.3 | 3 | 1 | sine 392 Hz 600 ms + sine 587 Hz 500 ms |
| `u.tap` | a button tapped (barely there) | 0.025 | 0.05 | 0 | 1 | sine 1300→1100 Hz 25 ms |
| `u.banner` | the banner strip appears: a soft swell | 0.06 | 1 | 1 | 1 | sine 330 Hz 500 ms + sine 495 Hz 500 ms |
| `u.unlock` | a new thing unlocked: two rising notes | 0.12 | 1 | 3 | 1 | triangle 587 Hz 200 ms + triangle 880 Hz 400 ms |
| `u.temper` | forge temper: an anvil clink | 0.13 | 0.15 | 2 | 1 | triangle 1800→1790 Hz 180 ms + triangle 2700→2690 Hz 120 ms + noise bandpass 3000→2500 Hz 30 ms |
| `u.betwon` | a bet won: coins and a rising chime | 0.14 | 1 | 3 | 1 | square 1320 Hz 50 ms + triangle 660 Hz 200 ms + triangle 990 Hz 350 ms |
| `u.betlost` | a bet lost: two falling notes | 0.12 | 1 | 3 | 1 | triangle 440 Hz 200 ms + triangle 330 Hz 400 ms |
| `u.death` | the death screen: a low falling dirge | 0.16 | 3 | 5 | 1 | sine 220→110 Hz 1400 ms + sine 165→82 Hz 1400 ms |
| `swing` | a swing (enemies lobbing, older calls) | 0.1 | 0.05 | 2 | 2 | noise lowpass 2600 Hz 80 ms |
| `hit` | a hit (familiars, older calls) | 0.22 | 0.05 | 3 | 3 | noise lowpass 1400 Hz 70 ms + square 150→80 Hz 60 ms |
| `kill` | a minion falls | 0.14 | 0.05 | 2 | 2 | square 220→60 Hz 140 ms + noise lowpass 800 Hz 100 ms |
| `hurt` | the hero is hurt: a low grunt | 0.2 | 0.08 | 4 | 1 | sawtooth 110→55 Hz 160 ms + noise lowpass 600→300 Hz 100 ms |
| `coin` | coins: buying, selling, salvage | 0.08 | 0.05 | 1 | 2 | square 1320 Hz 50 ms + square 1760 Hz 80 ms |
| `gem` | a gem: two glassy notes | 0.1 | 0.05 | 2 | 1 | sine 1568 Hz 100 ms + sine 2093 Hz 160 ms |
| `pick` | picked up or equipped | 0.08 | 0.05 | 2 | 1 | square 520→780 Hz 60 ms |
| `ember` | an Ember-touched piece | 0.14 | 0.3 | 3 | 1 | noise highpass 3200 Hz 220 ms + sawtooth 330→495 Hz 160 ms + sawtooth 495→742 Hz 160 ms |
| `rare` | a rare: three rising notes | 0.12 | 0.1 | 3 | 1 | triangle 660 Hz 120 ms + triangle 880 Hz 120 ms + triangle 1100 Hz 120 ms |
| `legend` | a legendary or set piece: a bright run | 0.15 | 0.3 | 4 | 1 | triangle 523→1047 Hz 360 ms + triangle 659→1319 Hz 360 ms + triangle 784 Hz 450 ms |
| `level` | level up: four rising notes | 0.17 | 0.5 | 4 | 1 | square 392→523 Hz 240 ms + square 659 Hz 180 ms + square 784 Hz 300 ms |
| `boom` | an explosion (barrels, bloats, meteors) | 0.38 | 0.08 | 4 | 2 | noise lowpass 420→160 Hz 400 ms + sine 90→38 Hz 320 ms |
| `crack` | a standing piece breaks (older call) | 0.16 | 0.06 | 2 | 2 | noise lowpass 900 Hz 160 ms + noise lowpass 2600 Hz 60 ms |
| `cast` | a cast (older calls) | 0.12 | 0.08 | 3 | 2 | sine 380→900 Hz 140 ms |
| `zap` | lightning (older calls) | 0.12 | 0.08 | 3 | 2 | sawtooth 1400→200 Hz 100 ms + noise highpass 5000 Hz 80 ms |
| `ice` | ice (older calls) | 0.12 | 0.08 | 3 | 2 | sine 1800→500 Hz 220 ms + noise highpass 6000 Hz 150 ms |
| `dash` | a dash (older calls) | 0.11 | 0.08 | 3 | 1 | noise bandpass 3200→1600 Hz 140 ms |
| `cry` | a shout (older calls) | 0.18 | 0.2 | 3 | 1 | sawtooth 160→240 Hz 350 ms |
| `drink` | the flask: two gulps | 0.13 | 0.2 | 3 | 1 | sine 300→500 Hz 80 ms + sine 420→700 Hz 100 ms |
| `block` | a block: a dull metal knock | 0.16 | 0.08 | 3 | 1 | square 900→600 Hz 70 ms + noise bandpass 3500→3000 Hz 50 ms |
| `die` | the hero falls: a long falling tone | 0.22 | 2 | 5 | 1 | sawtooth 300→40 Hz 900 ms |
| `growl` | a growl (older calls) | 0.12 | 0.3 | 2 | 1 | sawtooth 80→50 Hz 300 ms |
| `lore` | an echo or a page found: two soft bells | 0.1 | 0.5 | 3 | 1 | sine 880→660 Hz 500 ms + sine 1320→990 Hz 700 ms |
| `spark` | an omen sparks: three bright notes | 0.13 | 0.3 | 3 | 1 | triangle 784 Hz 300 ms + triangle 1175 Hz 300 ms + triangle 1568 Hz 300 ms |
| `bell` | the bell: a slow toll | 0.2 | 1 | 4 | 1 | sine 196→190 Hz 2200 ms + sine 392→388 Hz 1800 ms + triangle 588→580 Hz 1200 ms |
| `rumble` | a rumble (omens, the Smith-King) | 0.2 | 1 | 4 | 1 | noise lowpass 160 Hz 1600 ms + sawtooth 55→40 Hz 1400 ms |

## Who uses which row

**Monsters** (`SND_MON`: voice family, pitch, attack row). A monster wakes with `m.<family>.wake`, is hurt with `m.<family>.hurt`, dies with `m.<family>.die`, all at its pitch; elites and champions 1.25x louder.

| kind | family | pitch | attack |
|---|---|---|---|
| rat | squeak | 1 | `ma.bite` |
| skel | bone | 1 | `ma.swing` |
| archer | bone | 1.1 | `ma.arrow` |
| zombie | wet | 1 | `ma.claw` |
| bat | wing | 1 | `ma.bite` |
| spider | insect | 1 | `ma.bite` |
| goblin | growl | 1.7 | `ma.swing` |
| shaman | growl | 1.9 | `ma.bolt` |
| ogre | heavy | 1 | `ma.slam` |
| slime | wet | 1.3 | `ma.spit` |
| wraith | ghost | 1.15 | `ma.bolt` |
| wolf | growl | 1.15 | `ma.bite` |
| yeti | heavy | 0.88 | `ma.slam` |
| frozen | wet | 0.85 | `ma.claw` |
| imp | fire | 1.2 | `ma.bolt` |
| hound | growl | 0.85 | `ma.bite` |
| demon | heavy | 0.75 | `ma.slam` |
| cultist | robe | 1 | `ma.cast` |
| bloat | wet | 0.75 | `ma.fuse` |
| shade | ghost | 1.3 | `ma.claw` |
| voidmage | robe | 0.85 | `ma.bolt` |
| horror | heavy | 0.62 | `ma.charge` |
| necro | robe | 0.75 | `ma.cast` |
| hoarder | growl | 1.9 | `ma.swing` |
| priest | robe | 1.1 | `ma.cast` |
| lurker | insect | 0.8 | `ma.bite` |
| stalker | growl | 1 | `ma.bite` |
| sapper | growl | 1.6 | `ma.swing` |
| bigslime | wet | 1 | `ma.spit` |
| egg | wet | 1.6 | `ma.spit` |
| hatchling | insect | 1.4 | `ma.bite` |
| anchor | heavy | 1.2 | `ma.slam` |
| hollow | ghost | 0.9 | `ma.swing` |

**Bosses** (`SND_BOSS`, by painting): the entrance is `b.enter` plus the family's wake; each move plays `b.<move>`; enrage `b.phase`; death `b.die` plus the family's death and `b.fanfare`.

| painting | family | pitch |
|---|---|---|
| boneking | bone | 0.55 |
| spider | insect | 0.5 |
| mage | ghost | 0.6 |
| demon | heavy | 0.6 |
| lantern | ghost | 0.75 |

**Familiars**: each kind's call is its `f.<kind>` row. The same call is bent for each event (`SND_FAMEV`: pitch, time stretch, level):

- call: pitch 1, length 1, level 1
- sig: pitch 1, length 1, level 1.1
- hurt: pitch 1.3, length 0.6, level 0.8
- fall: pitch 0.72, length 1.5, level 0.9
- ret: pitch 1.12, length 0.9, level 0.8
- stray: pitch 1.05, length 1, level 0.6

The bite is `f.bite` at the kind's pitch (hound 0.9, rat 1.5, crow 1.15, toad 0.8, fox 1.2, owl 1, wolf 1.05, cat 1.1, beetle 1.3, drake 1); the toad's spit is `f.spit`.

**The hero**: a swing starts with `s.<move>` (the move the painted strike sequence will play: slash, chop, thrust, backhand, flourish, sweep, smash; dagger swings 1.2x pitch, axe and mace 0.9x); when it hits, `w.<weapon>`; the smash also `h.smash`. Hits with an element add `land.<element>`; a critical adds `crit`. Footsteps `h.step` (or `h.rubble` on rubble) every half walk cycle; below 30% life `h.heart` every 0.9-1.2 s.

**Skills**: each active skill casts `k.<skill>`; Leap Slam lands with `k.leap.land`; a Venom Trap springs with `k.trap.snap`; the rest land through the element rows and the explosion.

**Names kept from before 3.16.1** (`swing`, `hit`, `coin`, `level`, `boom`, `bell` and the rest at the end of the table) are still called by the game and are rows like any other.

