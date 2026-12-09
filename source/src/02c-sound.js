/* ============ 3.16.1 1C: sounds for everything. Every sound is made here in code (no files): oscillators, filtered noise, pitch and filter sweeps,
   short envelopes, into one shared bus with a little waveshaping and a soft limiter. Nobody has heard these on a phone yet: levels are conservative.
   - SND below is the one table: one row per sound. Its first number is the row's level (linear gain). Change that number to make a sound louder or softer.
   - Rules: under the sound switch (S.sfx); nothing until the audio context runs (it is created or resumed only inside a user gesture, 05-ui.js / 06-main.js);
     at most SND_CAP voices at once (a quieter, lower-priority voice is cut for a more important one, or the new one is dropped); each row has its own
     minimum gap and its own limit of copies at once, so a crowd does not machine-gun; world sounds fall off with distance from the hero and are placed
     left/right; pitch varies a little per play from the sound layer's own random stream (never Math.random: the world's streams are untouched).
   - Nothing here allocates per frame: sndTick (footsteps, the heartbeat, the familiar's calls) compares numbers and plays at most a sound or two a second. ============ */
const SND_CAP = 12;            // voices sounding at once
const SND_FAR = 16;            // tiles: beyond this a world sound is not played
const SND_REF = 6;             // tiles: at this distance a world sound is at half level
const SND_DUCK = 0.72;         // music level under boss entrances and explosions
const SND_TRIM = 0.7;          // the bus's output level (see sndBus)
const SND_SEC = 24;            // starts per second after which only the hero's, attacks, deaths and bosses still start
// one row: id: [level, min gap s, priority 0-5, max copies at once, 'what it is', ...layers]
//   layer ['o', wave, f0, f1, dur, vol, delay, attack, lowpass]   an oscillator swept f0 -> f1 (Hz) over dur (s); vol is its share of the row's level
//   layer ['n', filter, f0, f1, dur, vol, delay, attack, Q]        the noise through a filter (lowpass/highpass/bandpass) swept f0 -> f1
// Families are rows too: a monster's voice is its family's row at the kind's pitch (SND_MON); familiar events are the kind's call row bent (SND_FAMEV).
const SND = {
  // ---- the hero: swings by move (at the start of the swing) ----
  's.slash':    [0.14, 0.05, 3, 2, 'slash: a bright whoosh', ['n', 'bandpass', 1700, 700, 0.17, 1, 0, 0.02, 1.3]],
  's.chop':     [0.15, 0.05, 3, 2, 'chop: a heavier, lower whoosh', ['n', 'bandpass', 1000, 380, 0.2, 1, 0, 0.03, 1.2]],
  's.thrust':   [0.12, 0.05, 3, 2, 'thrust: a short sharp air stab', ['n', 'bandpass', 2400, 1300, 0.1, 1, 0, 0.01, 1.6]],
  's.backhand': [0.13, 0.05, 3, 2, 'backhand: a whoosh that rises', ['n', 'bandpass', 700, 1700, 0.16, 1, 0, 0.03, 1.3]],
  's.flourish': [0.13, 0.05, 3, 2, 'flourish: a double swish', ['n', 'bandpass', 2200, 1000, 0.09, 1, 0, 0.01, 1.5], ['n', 'bandpass', 2400, 1100, 0.1, 0.9, 0.12, 0.01, 1.5]],
  's.sweep':    [0.15, 0.05, 3, 2, 'sweep: a long level whoosh round the body', ['n', 'bandpass', 600, 1300, 0.3, 1, 0, 0.08, 1.1]],
  's.smash':    [0.15, 0.05, 3, 2, 'smash: a heavy overhead whoosh', ['n', 'bandpass', 800, 260, 0.22, 1, 0, 0.04, 1.1]],
  // ---- the hero: the blow landing, by weapon (the strike landing is the loudness every other sound is measured against) ----
  'w.dagger':   [0.22, 0.04, 3, 3, 'dagger lands: a quick whisper and a tick', ['n', 'highpass', 4200, 3000, 0.06, 1], ['o', 'sine', 2600, 2200, 0.04, 0.35]],
  'w.sword':    [0.24, 0.04, 3, 3, 'sword lands: a short metal ring', ['n', 'bandpass', 2600, 1800, 0.05, 0.8, 0, 0.002, 2], ['o', 'triangle', 1250, 1230, 0.22, 0.45], ['o', 'triangle', 1880, 1860, 0.16, 0.25]],
  'w.axe':      [0.26, 0.04, 3, 3, 'axe lands: a wooden thud', ['o', 'sine', 150, 70, 0.12, 1], ['n', 'lowpass', 1300, 500, 0.1, 0.7]],
  'w.mace':     [0.26, 0.04, 3, 3, 'mace lands: a crunch', ['n', 'lowpass', 900, 300, 0.12, 1], ['o', 'square', 180, 90, 0.08, 0.35, 0, 0.002, 700]],
  'w.spear':    [0.23, 0.04, 3, 3, 'spear lands: a punch with a point', ['n', 'bandpass', 1900, 900, 0.07, 1, 0, 0.002, 2], ['o', 'sine', 320, 150, 0.08, 0.6]],
  'w.staff':    [0.22, 0.04, 3, 3, 'staff lands: a hollow knock', ['o', 'sine', 240, 120, 0.11, 1], ['n', 'bandpass', 800, 600, 0.09, 0.6, 0, 0.002, 3]],
  'h.smash':    [0.3, 0.1, 4, 1, 'the smash hits the ground: a deep thump', ['o', 'sine', 75, 34, 0.32, 1], ['n', 'lowpass', 420, 120, 0.28, 0.8]],
  'land.fire':  [0.12, 0.06, 2, 2, 'a hit lands with fire: a soft flare', ['n', 'bandpass', 1300, 500, 0.2, 1, 0, 0.01, 0.9]],
  'land.cold':  [0.11, 0.06, 2, 2, 'a hit lands with cold: an icy tick', ['o', 'sine', 2700, 1800, 0.14, 0.6], ['n', 'highpass', 6000, 5000, 0.08, 0.6]],
  'land.light': [0.1, 0.06, 2, 2, 'a hit lands with lightning: a snap', ['o', 'sawtooth', 1900, 420, 0.07, 0.4, 0, 0.002, 3500], ['n', 'highpass', 5000, 4000, 0.06, 0.7]],
  'land.pois':  [0.1, 0.06, 2, 2, 'a hit lands with poison: a bubble', ['n', 'bandpass', 650, 450, 0.14, 0.8, 0, 0.01, 4], ['o', 'sine', 300, 520, 0.09, 0.5]],
  'crit':       [0.16, 0.08, 3, 1, 'a critical hit: a bright double tick', ['o', 'triangle', 1600, 1600, 0.09, 0.7], ['o', 'triangle', 2400, 2400, 0.11, 0.6, 0.035]],
  'h.roll':     [0.11, 0.1, 3, 1, 'roll or dodge: a cloth swish', ['n', 'bandpass', 1300, 500, 0.18, 1, 0, 0.03, 1]],
  'h.dodge':    [0.1, 0.15, 3, 1, 'a blow dodged: a light swish', ['n', 'bandpass', 2600, 1400, 0.1, 1, 0, 0.01, 1.4]],
  'h.heart':    [0.1, 0.8, 4, 1, 'low life: a slow quiet heartbeat', ['o', 'sine', 62, 46, 0.11, 1], ['o', 'sine', 58, 44, 0.12, 0.7, 0.22]],
  'h.step':     [0.03, 0.12, 0, 1, 'a footstep', ['n', 'lowpass', 700, 400, 0.05, 1, 0, 0.004]],
  'h.rubble':   [0.04, 0.12, 0, 1, 'a footstep on rubble: grit', ['n', 'bandpass', 2000, 1500, 0.06, 0.8, 0, 0.003, 1.5], ['n', 'lowpass', 600, 400, 0.05, 0.6]],
  // ---- skills, a family per school with a twist per skill (the cast; impacts below) ----
  'k.cleave':   [0.2, 0.1, 3, 1, 'Cleave (might): a wide heavy whoosh', ['n', 'bandpass', 800, 330, 0.3, 1, 0, 0.04, 1], ['o', 'sine', 95, 60, 0.22, 0.6]],
  'k.leap':     [0.17, 0.1, 3, 1, 'Leap Slam (might): a rising rush', ['n', 'bandpass', 400, 1600, 0.3, 1, 0, 0.1, 1.1]],
  'k.leap.land':[0.3, 0.1, 4, 1, 'Leap Slam lands: a ground thump', ['o', 'sine', 72, 34, 0.35, 1], ['n', 'lowpass', 450, 150, 0.3, 0.8]],
  'k.warcry':   [0.2, 0.2, 3, 1, 'War Cry (might): a hoarse rising shout', ['o', 'sawtooth', 180, 250, 0.45, 0.6, 0, 0.04, 900], ['o', 'sawtooth', 120, 165, 0.45, 0.5, 0, 0.04, 600], ['n', 'bandpass', 900, 1100, 0.4, 0.3, 0, 0.05, 2]],
  'k.whirl':    [0.18, 0.2, 3, 1, 'Whirlwind (might): a swelling spin', ['n', 'bandpass', 900, 1400, 0.5, 1, 0, 0.18, 2], ['o', 'sine', 200, 260, 0.5, 0.3, 0, 0.15]],
  'k.dash':     [0.14, 0.1, 3, 1, 'Shadow Dash (finesse): a quick dark whoosh', ['n', 'bandpass', 2600, 700, 0.16, 1, 0, 0.01, 1.4]],
  'k.knives':   [0.14, 0.1, 3, 1, 'Fan of Knives (finesse): three thin whips', ['n', 'highpass', 4200, 3000, 0.05, 1], ['n', 'highpass', 4600, 3200, 0.05, 0.9, 0.035], ['n', 'highpass', 5000, 3400, 0.05, 0.8, 0.07]],
  'k.flurry':   [0.13, 0.1, 3, 1, 'Blade Flurry (finesse): a run of quick swishes', ['n', 'bandpass', 2100, 1200, 0.06, 1, 0, 0.005, 1.6], ['n', 'bandpass', 2300, 1300, 0.06, 0.9, 0.07, 0.005, 1.6], ['n', 'bandpass', 2500, 1400, 0.06, 0.8, 0.14, 0.005, 1.6]],
  'k.trap':     [0.12, 0.1, 3, 1, 'Venom Trap (finesse): a click as it is set', ['o', 'square', 900, 700, 0.03, 0.4, 0, 0.001, 2500], ['n', 'bandpass', 3000, 2500, 0.04, 0.8, 0.03, 0.001, 3]],
  'k.trap.snap':[0.16, 0.1, 3, 2, 'a trap springs: a snap and a hiss', ['o', 'square', 320, 150, 0.06, 0.4, 0, 0.001, 1500], ['n', 'highpass', 2500, 1800, 0.2, 0.7, 0.02]],
  'k.fireball': [0.17, 0.1, 3, 1, 'Fireball (sorcery): a whoosh of flame', ['n', 'bandpass', 500, 1500, 0.3, 1, 0, 0.05, 1], ['o', 'sine', 200, 400, 0.28, 0.35, 0, 0.05]],
  'k.nova':     [0.17, 0.1, 3, 1, 'Frost Nova (sorcery): an icy ring outward', ['o', 'sine', 2400, 1200, 0.4, 0.5, 0, 0.01], ['n', 'highpass', 5200, 3500, 0.32, 0.6]],
  'k.chain':    [0.15, 0.1, 3, 1, 'Chain Lightning (sorcery): a crackling snap', ['o', 'sawtooth', 1600, 320, 0.15, 0.45, 0, 0.002, 3200], ['n', 'highpass', 5000, 3000, 0.13, 0.8]],
  'k.meteor':   [0.16, 0.1, 3, 1, 'Meteor (sorcery): a falling whistle (the landing is the explosion)', ['o', 'sine', 1300, 400, 0.6, 0.4, 0, 0.1], ['n', 'lowpass', 400, 900, 0.6, 0.6, 0, 0.2]],
  'k.raise':    [0.16, 0.1, 3, 1, 'Raise Skeleton (conjuring): a low rise and a rattle', ['o', 'sine', 160, 240, 0.4, 0.6, 0, 0.08], ['n', 'bandpass', 3000, 3000, 0.03, 0.6, 0.25, 0.001, 8], ['n', 'bandpass', 3200, 3200, 0.03, 0.5, 0.31, 0.001, 8]],
  'k.wolf':     [0.15, 0.1, 3, 1, 'Spirit Wolves (conjuring): a soft ghostly howl', ['o', 'sine', 420, 720, 0.45, 0.6, 0, 0.12], ['o', 'sine', 630, 1050, 0.4, 0.3, 0.08, 0.12]],
  'k.golem':    [0.2, 0.1, 3, 1, 'Bone Golem (conjuring): a deep grinding rise', ['o', 'sine', 60, 90, 0.5, 0.8, 0, 0.1], ['n', 'lowpass', 300, 500, 0.45, 0.7, 0, 0.1]],
  'k.pact':     [0.15, 0.2, 3, 1, 'Dark Pact (conjuring): a dark hum', ['o', 'sawtooth', 110, 104, 0.6, 0.5, 0, 0.15, 500], ['o', 'sine', 220, 180, 0.6, 0.4, 0, 0.15]],
  // ---- monsters: a voice per body (wake, hurt, die), at each kind's pitch ----
  'm.squeak.wake': [0.09, 0.7, 1, 2, 'small squeak (rat): two chirps', ['o', 'sine', 2400, 3200, 0.06, 1, 0, 0.005], ['o', 'sine', 2900, 2200, 0.07, 0.8, 0.08, 0.005]],
  'm.squeak.hurt': [0.07, 0.1, 1, 3, 'small squeak, hurt', ['o', 'sine', 3000, 3600, 0.05, 1, 0, 0.003]],
  'm.squeak.die':  [0.1, 0.06, 2, 3, 'small squeak, dies: a falling squeal', ['o', 'sine', 3200, 1400, 0.18, 1, 0, 0.005]],
  'm.bone.wake':   [0.1, 0.7, 1, 2, 'bone rattle (skeletons)', ['n', 'bandpass', 2800, 2800, 0.03, 1, 0, 0.001, 7], ['n', 'bandpass', 3300, 3300, 0.03, 0.9, 0.05, 0.001, 7], ['n', 'bandpass', 2500, 2500, 0.03, 0.8, 0.1, 0.001, 7]],
  'm.bone.hurt':   [0.08, 0.1, 1, 3, 'bone rattle, hurt: a clack', ['n', 'bandpass', 3000, 2600, 0.04, 1, 0, 0.001, 6]],
  'm.bone.die':    [0.13, 0.06, 2, 3, 'bones falling apart', ['n', 'bandpass', 2600, 2600, 0.04, 1, 0, 0.001, 6], ['n', 'bandpass', 3400, 3400, 0.04, 0.8, 0.07, 0.001, 6], ['n', 'lowpass', 900, 400, 0.22, 0.6, 0.12]],
  'm.wet.wake':    [0.1, 0.7, 1, 2, 'wet moan (the dead, oozes, bloats)', ['o', 'sine', 130, 95, 0.3, 0.7, 0, 0.08], ['n', 'lowpass', 600, 300, 0.28, 0.6, 0, 0.06]],
  'm.wet.hurt':    [0.08, 0.1, 1, 3, 'wet, hurt: a splat', ['n', 'lowpass', 900, 300, 0.08, 1, 0, 0.002]],
  'm.wet.die':     [0.13, 0.06, 2, 3, 'wet, dies: a sloppy collapse', ['n', 'lowpass', 700, 180, 0.3, 1, 0, 0.004], ['o', 'sine', 110, 55, 0.3, 0.5]],
  'm.wing.wake':   [0.08, 0.7, 1, 2, 'wing flaps (bats)', ['n', 'bandpass', 900, 600, 0.06, 1, 0, 0.01, 1.5], ['n', 'bandpass', 900, 600, 0.06, 0.9, 0.09, 0.01, 1.5], ['o', 'sine', 3600, 4200, 0.04, 0.3, 0.02]],
  'm.wing.hurt':   [0.07, 0.1, 1, 3, 'wings, hurt: a shrill tick', ['o', 'sine', 3800, 4400, 0.04, 1, 0, 0.002]],
  'm.wing.die':    [0.1, 0.06, 2, 3, 'wings, dies: a flutter down', ['n', 'bandpass', 1000, 400, 0.18, 1, 0, 0.01, 1.4], ['o', 'sine', 4000, 2000, 0.12, 0.4]],
  'm.growl.wake':  [0.11, 0.7, 1, 2, 'growl (goblins, wolves, hounds)', ['o', 'sawtooth', 110, 90, 0.32, 0.7, 0, 0.04, 500], ['n', 'lowpass', 500, 350, 0.3, 0.4, 0, 0.04]],
  'm.growl.hurt':  [0.08, 0.1, 1, 3, 'growl, hurt: a yelp', ['o', 'sawtooth', 380, 280, 0.07, 0.8, 0, 0.004, 1400]],
  'm.growl.die':   [0.12, 0.06, 2, 3, 'growl, dies: a falling whine', ['o', 'sawtooth', 300, 110, 0.3, 0.8, 0, 0.005, 900]],
  'm.insect.wake': [0.09, 0.7, 1, 2, 'insect chitter (spiders)', ['n', 'bandpass', 4200, 4200, 0.02, 1, 0, 0.001, 9], ['n', 'bandpass', 4600, 4600, 0.02, 1, 0.04, 0.001, 9], ['n', 'bandpass', 4000, 4000, 0.02, 1, 0.08, 0.001, 9]],
  'm.insect.hurt': [0.07, 0.1, 1, 3, 'insect, hurt: a click', ['n', 'bandpass', 4500, 4000, 0.025, 1, 0, 0.001, 7]],
  'm.insect.die':  [0.1, 0.06, 2, 3, 'insect, dies: a crackle and hiss', ['n', 'highpass', 3000, 2000, 0.22, 0.8, 0, 0.004], ['n', 'bandpass', 4200, 4200, 0.02, 1, 0.03, 0.001, 9]],
  'm.heavy.wake':  [0.15, 0.9, 2, 1, 'heavy beast (ogres, yetis, demons): a deep growl', ['o', 'sawtooth', 70, 58, 0.5, 0.7, 0, 0.08, 320], ['o', 'sine', 62, 50, 0.45, 0.6, 0, 0.06], ['n', 'lowpass', 250, 200, 0.4, 0.4, 0, 0.06]],
  'm.heavy.hurt':  [0.1, 0.12, 1, 2, 'heavy beast, hurt: a grunt', ['o', 'sawtooth', 120, 85, 0.1, 0.8, 0, 0.005, 450]],
  'm.heavy.die':   [0.18, 0.06, 2, 2, 'heavy beast, dies: a groan and a thud', ['o', 'sawtooth', 100, 45, 0.5, 0.6, 0, 0.01, 400], ['o', 'sine', 70, 32, 0.3, 0.8, 0.35]],
  'm.ghost.wake':  [0.09, 0.8, 1, 2, 'ghost moan (wraiths, shades)', ['o', 'sine', 330, 260, 0.6, 0.6, 0, 0.18], ['o', 'sine', 336, 264, 0.6, 0.5, 0, 0.18]],
  'm.ghost.hurt':  [0.07, 0.12, 1, 3, 'ghost, hurt: a breathy wail', ['o', 'sine', 520, 420, 0.1, 0.7, 0, 0.02], ['n', 'bandpass', 1500, 1200, 0.1, 0.4, 0, 0.02, 3]],
  'm.ghost.die':   [0.11, 0.06, 2, 3, 'ghost, dies: a fading wail', ['o', 'sine', 480, 180, 0.6, 0.6, 0, 0.02], ['o', 'sine', 488, 184, 0.6, 0.5, 0, 0.02]],
  'm.fire.wake':   [0.09, 0.7, 1, 2, 'fire crackle (imps)', ['n', 'bandpass', 3000, 3000, 0.025, 1, 0, 0.001, 5], ['n', 'bandpass', 2400, 2400, 0.025, 0.9, 0.06, 0.001, 5], ['o', 'sine', 1800, 2400, 0.05, 0.3, 0.02]],
  'm.fire.hurt':   [0.07, 0.1, 1, 3, 'fire, hurt: a spit', ['n', 'bandpass', 2600, 2000, 0.05, 1, 0, 0.002, 3]],
  'm.fire.die':    [0.11, 0.06, 2, 3, 'fire, dies: a puff going out', ['n', 'bandpass', 1500, 400, 0.25, 1, 0, 0.005, 1]],
  'm.robe.wake':   [0.09, 0.8, 1, 2, 'robed caster (cultists, mages, necromancers): a whisper', ['n', 'bandpass', 1800, 2400, 0.4, 1, 0, 0.12, 2.5], ['o', 'sine', 220, 240, 0.4, 0.25, 0, 0.12]],
  'm.robe.hurt':   [0.07, 0.1, 1, 3, 'caster, hurt: a gasp', ['n', 'bandpass', 1400, 1000, 0.08, 1, 0, 0.005, 2]],
  'm.robe.die':    [0.11, 0.06, 2, 3, 'caster, dies: a long breath out', ['n', 'bandpass', 1600, 600, 0.4, 1, 0, 0.01, 1.5], ['o', 'sine', 200, 120, 0.4, 0.3]],
  // ---- monsters: their attacks (the kind picks one; pitch follows the kind) ----
  'ma.bite':    [0.13, 0.15, 2, 2, 'a bite: a quick snap', ['n', 'bandpass', 1600, 1200, 0.04, 1, 0, 0.001, 2], ['o', 'square', 420, 200, 0.04, 0.3, 0, 0.001, 1500]],
  'ma.claw':    [0.12, 0.15, 2, 2, 'a claw or swipe', ['n', 'highpass', 2600, 1800, 0.11, 1, 0, 0.01]],
  'ma.swing':   [0.12, 0.15, 2, 2, 'a weapon swung (skeletons, goblins)', ['n', 'bandpass', 1200, 600, 0.15, 1, 0, 0.02, 1.3]],
  'ma.slam':    [0.17, 0.2, 2, 2, 'a heavy slam winding up', ['n', 'bandpass', 600, 250, 0.2, 0.7, 0, 0.04, 1], ['o', 'sine', 90, 50, 0.22, 0.7, 0.12]],
  'ma.spit':    [0.12, 0.15, 2, 2, 'a wet spit or slap', ['n', 'bandpass', 900, 300, 0.12, 1, 0, 0.004, 1.5], ['o', 'sine', 600, 220, 0.08, 0.4]],
  'ma.arrow':   [0.12, 0.15, 2, 2, 'a bow loosed: a twang and a hiss', ['o', 'triangle', 320, 210, 0.09, 0.6, 0, 0.001], ['n', 'highpass', 4000, 3000, 0.07, 0.6, 0.02]],
  'ma.bolt':    [0.12, 0.15, 2, 2, 'a magic bolt thrown', ['o', 'sine', 850, 420, 0.18, 0.6, 0, 0.01], ['n', 'bandpass', 2000, 1400, 0.12, 0.5, 0, 0.01, 2]],
  'ma.cast':    [0.13, 0.3, 2, 2, 'a summoning or healing chant', ['o', 'sine', 300, 600, 0.32, 0.5, 0, 0.06], ['o', 'sine', 450, 900, 0.32, 0.35, 0, 0.06]],
  'ma.fuse':    [0.13, 0.3, 3, 2, 'a bloat about to burst: a rising hiss', ['n', 'highpass', 3500, 6000, 0.65, 0.8, 0, 0.3], ['o', 'sine', 200, 420, 0.6, 0.3, 0, 0.3]],
  'ma.charge':  [0.15, 0.3, 2, 2, 'a charge: a rising snarl', ['o', 'sawtooth', 100, 190, 0.5, 0.6, 0, 0.1, 600], ['n', 'lowpass', 600, 900, 0.4, 0.4, 0, 0.1]],
  // ---- bosses ----
  'b.enter':    [0.34, 3, 5, 1, 'a boss appears: a deep roar under the music', ['o', 'sawtooth', 58, 46, 1.2, 0.6, 0, 0.12, 300], ['o', 'sine', 110, 88, 1.1, 0.5, 0, 0.1], ['n', 'lowpass', 260, 160, 1.0, 0.5, 0, 0.15]],
  'b.summon':   [0.22, 1, 5, 1, 'boss summons: a rising chant', ['o', 'sine', 180, 360, 0.6, 0.6, 0, 0.1], ['o', 'sine', 270, 540, 0.6, 0.4, 0, 0.1], ['n', 'bandpass', 600, 1200, 0.5, 0.3, 0, 0.1, 2]],
  'b.volley':   [0.22, 1, 5, 1, 'boss volley: a drawn breath and a release', ['n', 'bandpass', 500, 2200, 0.35, 0.8, 0, 0.2, 1.4], ['o', 'sine', 300, 700, 0.3, 0.4, 0.05]],
  'b.nova':     [0.24, 1, 5, 1, 'boss nova: a cold ring', ['o', 'sine', 1800, 900, 0.6, 0.5, 0, 0.02], ['n', 'highpass', 4000, 2500, 0.5, 0.6, 0, 0.02]],
  'b.charge':   [0.26, 1, 5, 1, 'boss charge: a bellowing rush', ['o', 'sawtooth', 80, 140, 0.6, 0.6, 0, 0.1, 500], ['n', 'lowpass', 500, 1000, 0.55, 0.6, 0, 0.1]],
  'b.slam':     [0.26, 1, 5, 1, 'boss slam winding up: a heavy rumble', ['o', 'sine', 60, 40, 0.7, 0.8, 0, 0.1], ['n', 'lowpass', 300, 200, 0.6, 0.6, 0, 0.15]],
  'b.teleport': [0.2, 1, 5, 1, 'boss vanishes and reappears: a shimmer', ['o', 'sine', 900, 1800, 0.3, 0.5, 0, 0.02], ['o', 'sine', 1800, 900, 0.3, 0.4, 0.25, 0.02]],
  'b.pools':    [0.2, 1, 5, 1, 'boss poison pools: a bubbling', ['n', 'bandpass', 500, 300, 0.4, 0.8, 0, 0.05, 4], ['o', 'sine', 250, 420, 0.15, 0.4, 0.1], ['o', 'sine', 280, 470, 0.15, 0.35, 0.25]],
  'b.gutter':   [0.2, 1, 5, 1, 'the lantern gutters: a fluttering hush', ['n', 'bandpass', 900, 300, 0.7, 0.8, 0, 0.1, 1]],
  'b.phase':    [0.3, 2, 5, 1, 'boss enraged: a roar', ['o', 'sawtooth', 90, 60, 0.8, 0.6, 0, 0.05, 450], ['o', 'sawtooth', 135, 90, 0.8, 0.35, 0, 0.05, 600], ['n', 'lowpass', 500, 250, 0.7, 0.4, 0, 0.05]],
  'b.die':      [0.32, 1, 5, 1, 'boss dies: a long falling groan', ['o', 'sawtooth', 110, 35, 1.4, 0.6, 0, 0.02, 400], ['n', 'lowpass', 500, 120, 1.3, 0.5, 0, 0.02]],
  'b.fanfare':  [0.2, 2, 5, 1, 'boss slain: a short fanfare', ['o', 'triangle', 392, 392, 0.22, 0.6, 0.5], ['o', 'triangle', 523, 523, 0.22, 0.6, 0.66], ['o', 'triangle', 784, 784, 0.6, 0.6, 0.82]],
  // ---- familiars: each kind's call; its other events are the call bent (SND_FAMEV) ----
  'f.hound':    [0.13, 0.3, 2, 1, 'hound: a bark', ['n', 'bandpass', 700, 500, 0.09, 0.8, 0, 0.004, 1.5], ['o', 'sawtooth', 320, 220, 0.1, 0.5, 0, 0.004, 1300]],
  'f.rat':      [0.09, 0.3, 2, 1, 'rat: a squeak', ['o', 'sine', 2600, 3400, 0.06, 1, 0, 0.004], ['o', 'sine', 3000, 2600, 0.05, 0.6, 0.07, 0.004]],
  'f.crow':     [0.12, 0.3, 2, 1, 'crow: a caw', ['o', 'sawtooth', 900, 680, 0.2, 0.5, 0, 0.01, 2000], ['n', 'bandpass', 1500, 1100, 0.18, 0.5, 0, 0.01, 2]],
  'f.toad':     [0.12, 0.3, 2, 1, 'toad: a croak', ['o', 'square', 140, 110, 0.18, 0.6, 0, 0.01, 500], ['o', 'square', 150, 115, 0.12, 0.4, 0.2, 0.01, 500]],
  'f.fox':      [0.1, 0.3, 2, 1, 'fox: a yip', ['o', 'sine', 1100, 1600, 0.08, 0.8, 0, 0.004], ['o', 'sine', 1400, 1000, 0.07, 0.6, 0.09, 0.004]],
  'f.owl':      [0.11, 0.3, 2, 1, 'owl: a soft double hoot', ['o', 'sine', 420, 390, 0.28, 0.8, 0, 0.05], ['o', 'sine', 420, 380, 0.32, 0.8, 0.36, 0.05]],
  'f.wolf':     [0.11, 0.3, 2, 1, 'wolf cub: a small howl', ['o', 'sine', 600, 900, 0.45, 0.7, 0, 0.08], ['o', 'sine', 612, 918, 0.45, 0.4, 0, 0.08]],
  'f.cat':      [0.1, 0.3, 2, 1, 'cat: a meow', ['o', 'sawtooth', 520, 760, 0.28, 0.5, 0, 0.05, 1500], ['o', 'sine', 760, 560, 0.18, 0.4, 0.15]],
  'f.beetle':   [0.11, 0.3, 2, 1, 'beetle: a double clack', ['n', 'bandpass', 3000, 3000, 0.025, 1, 0, 0.001, 6], ['n', 'bandpass', 2600, 2600, 0.025, 1, 0.06, 0.001, 6]],
  'f.drake':    [0.11, 0.3, 2, 1, 'drakeling: a hissing chirp', ['n', 'highpass', 3000, 2500, 0.2, 0.6, 0, 0.02], ['o', 'sine', 1800, 2500, 0.08, 0.6, 0.12, 0.004]],
  'f.bite':     [0.12, 0.12, 2, 2, 'a familiar bites (pitch by kind)', ['n', 'bandpass', 1800, 1300, 0.04, 1, 0, 0.001, 2], ['o', 'square', 500, 260, 0.035, 0.25, 0, 0.001, 1600]],
  'f.spit':     [0.12, 0.3, 2, 1, 'the toad spits', ['n', 'bandpass', 1000, 400, 0.12, 1, 0, 0.004, 1.5], ['o', 'sine', 700, 260, 0.08, 0.4]],
  'f.join':     [0.16, 1, 4, 1, 'a stray joins you: a warm chime (after its call)', ['o', 'triangle', 659, 659, 0.3, 0.5, 0.25], ['o', 'triangle', 988, 988, 0.5, 0.5, 0.4]],
  'f.bond':     [0.18, 1, 4, 1, 'bond grows: a rising chime', ['o', 'triangle', 523, 523, 0.25, 0.5, 0], ['o', 'triangle', 659, 659, 0.25, 0.5, 0.1], ['o', 'triangle', 880, 880, 0.5, 0.5, 0.2]],
  // ---- the world ----
  'w.barrel':   [0.18, 0.06, 2, 2, 'a barrel or crate breaks: splintering wood', ['n', 'bandpass', 1100, 600, 0.14, 1, 0, 0.002, 1.2], ['o', 'sine', 210, 120, 0.08, 0.5]],
  'w.fuse':     [0.13, 0.3, 4, 2, 'an exploding barrel\'s fuse: a rising hiss', ['n', 'highpass', 4000, 6500, 0.8, 0.9, 0, 0.05]],
  'w.wood':     [0.16, 0.06, 2, 2, 'wooden dressing breaks', ['n', 'bandpass', 1000, 500, 0.16, 1, 0, 0.002, 1.2], ['o', 'sine', 190, 110, 0.1, 0.4]],
  'w.stone':    [0.17, 0.06, 2, 2, 'stone dressing breaks: a crack and grit', ['n', 'lowpass', 1400, 400, 0.2, 1, 0, 0.002], ['n', 'bandpass', 2500, 2000, 0.12, 0.4, 0.04, 0.002, 1.5]],
  'w.pottery':  [0.15, 0.06, 2, 2, 'pottery or candles break: a bright shatter', ['n', 'highpass', 2600, 2000, 0.15, 0.8, 0, 0.001], ['o', 'triangle', 1900, 1700, 0.08, 0.3]],
  'w.bone':     [0.14, 0.06, 2, 2, 'bone dressing breaks: a dry clatter', ['n', 'bandpass', 2600, 2600, 0.04, 1, 0, 0.001, 6], ['n', 'bandpass', 3200, 3200, 0.04, 0.8, 0.06, 0.001, 6], ['n', 'bandpass', 2300, 2300, 0.04, 0.7, 0.12, 0.001, 6]],
  'w.ice':      [0.14, 0.06, 2, 2, 'ice breaks: a glassy crack', ['n', 'highpass', 4000, 2500, 0.15, 0.8, 0, 0.001], ['o', 'sine', 2900, 2300, 0.12, 0.3]],
  'w.metal':    [0.15, 0.06, 2, 2, 'metal dressing falls: a clang', ['o', 'triangle', 620, 600, 0.3, 0.4, 0, 0.001], ['o', 'triangle', 980, 950, 0.22, 0.25, 0, 0.001], ['n', 'bandpass', 2000, 1500, 0.06, 0.6, 0, 0.001, 2]],
  'w.crystal':  [0.14, 0.06, 2, 2, 'crystal breaks: a ringing shatter', ['n', 'highpass', 3500, 2500, 0.15, 0.6, 0, 0.001], ['o', 'sine', 2093, 2093, 0.35, 0.3], ['o', 'sine', 2637, 2637, 0.3, 0.2, 0.03]],
  'w.chest':    [0.17, 0.5, 3, 1, 'a chest opens: a creak and a chime', ['n', 'bandpass', 500, 900, 0.3, 0.6, 0, 0.05, 5], ['o', 'triangle', 784, 784, 0.3, 0.35, 0.28], ['o', 'triangle', 1175, 1175, 0.4, 0.3, 0.36]],
  'w.shrine':   [0.17, 0.5, 3, 1, 'a shrine is touched: a shimmer', ['o', 'sine', 523, 523, 0.7, 0.4, 0, 0.05], ['o', 'sine', 784, 784, 0.7, 0.35, 0.08, 0.05], ['o', 'sine', 1047, 1047, 0.7, 0.3, 0.16, 0.05]],
  'w.spike':    [0.13, 0.2, 2, 2, 'a spike trap strikes', ['o', 'square', 600, 300, 0.05, 0.3, 0, 0.001, 2000], ['n', 'highpass', 3000, 2000, 0.07, 0.8]],
  'w.stairs':   [0.13, 1, 3, 1, 'down the stairs: three steps and a hush', ['n', 'lowpass', 800, 500, 0.06, 1, 0, 0.004], ['n', 'lowpass', 700, 450, 0.06, 0.8, 0.17, 0.004], ['n', 'bandpass', 500, 250, 0.5, 0.4, 0.3, 0.1, 1]],
  'p.gold':     [0.09, 0.05, 1, 2, 'gold picked up: two small clinks', ['o', 'square', 1320, 1320, 0.04, 0.4, 0, 0.001, 4000], ['o', 'square', 1760, 1760, 0.07, 0.4, 0.05, 0.001, 4000]],
  'p.scrap':    [0.08, 0.05, 1, 2, 'scrap picked up: a dull clink', ['n', 'bandpass', 2500, 2000, 0.05, 0.8, 0, 0.001, 2], ['o', 'square', 700, 650, 0.03, 0.3, 0, 0.001, 2000]],
  'p.item0':    [0.08, 0.05, 2, 1, 'a common piece picked up', ['o', 'square', 520, 780, 0.06, 0.5, 0, 0.002, 2500]],
  'p.item1':    [0.09, 0.05, 2, 1, 'a magic piece picked up: two notes', ['o', 'triangle', 660, 660, 0.09, 0.6], ['o', 'triangle', 880, 880, 0.12, 0.6, 0.07]],
  'p.acc':      [0.1, 0.1, 2, 1, 'a familiar\'s accessory picked up', ['o', 'triangle', 988, 988, 0.1, 0.5], ['o', 'triangle', 1319, 1319, 0.15, 0.5, 0.08]],
  'p.key':      [0.12, 0.3, 3, 1, 'a keystone: a low ringing tone', ['o', 'sine', 392, 392, 0.6, 0.5, 0, 0.01], ['o', 'sine', 587, 587, 0.5, 0.35, 0.06, 0.01]],
  'u.tap':      [0.025, 0.05, 0, 1, 'a button tapped (barely there)', ['o', 'sine', 1300, 1100, 0.025, 1, 0, 0.002]],
  'u.banner':   [0.06, 1, 1, 1, 'the banner strip appears: a soft swell', ['o', 'sine', 330, 330, 0.5, 0.5, 0, 0.15], ['o', 'sine', 495, 495, 0.5, 0.3, 0.05, 0.15]],
  'u.unlock':   [0.12, 1, 3, 1, 'a new thing unlocked: two rising notes', ['o', 'triangle', 587, 587, 0.2, 0.5], ['o', 'triangle', 880, 880, 0.4, 0.5, 0.12]],
  'u.temper':   [0.13, 0.15, 2, 1, 'forge temper: an anvil clink', ['o', 'triangle', 1800, 1790, 0.18, 0.5, 0, 0.001], ['o', 'triangle', 2700, 2690, 0.12, 0.3, 0, 0.001], ['n', 'bandpass', 3000, 2500, 0.03, 0.5, 0, 0.001, 3]],
  'u.betwon':   [0.14, 1, 3, 1, 'a bet won: coins and a rising chime', ['o', 'square', 1320, 1320, 0.05, 0.3, 0, 0.001, 4000], ['o', 'triangle', 660, 660, 0.2, 0.5, 0.08], ['o', 'triangle', 990, 990, 0.35, 0.5, 0.2]],
  'u.betlost':  [0.12, 1, 3, 1, 'a bet lost: two falling notes', ['o', 'triangle', 440, 440, 0.2, 0.5], ['o', 'triangle', 330, 330, 0.4, 0.5, 0.18]],
  'u.death':    [0.16, 3, 5, 1, 'the death screen: a low falling dirge', ['o', 'sine', 220, 110, 1.4, 0.5, 0, 0.1], ['o', 'sine', 165, 82, 1.4, 0.4, 0.15, 0.1]],
  // ---- the names the game used before 3.16.1 (kept; each is still called) ----
  'swing':  [0.1, 0.05, 2, 2, 'a swing (enemies lobbing, older calls)', ['n', 'lowpass', 2600, 2600, 0.08, 1, 0, 0.002]],
  'hit':    [0.22, 0.05, 3, 3, 'a hit (familiars, older calls)', ['n', 'lowpass', 1400, 1400, 0.07, 0.8, 0, 0.002], ['o', 'square', 150, 80, 0.06, 0.25, 0, 0.002, 1500]],
  'kill':   [0.14, 0.05, 2, 2, 'a minion falls', ['o', 'square', 220, 60, 0.14, 0.4, 0, 0.002, 1500], ['n', 'lowpass', 800, 800, 0.1, 0.6, 0, 0.002]],
  'hurt':   [0.2, 0.08, 4, 1, 'the hero is hurt: a low grunt', ['o', 'sawtooth', 110, 55, 0.16, 0.6, 0, 0.004, 700], ['n', 'lowpass', 600, 300, 0.1, 0.4]],
  'coin':   [0.08, 0.05, 1, 2, 'coins: buying, selling, salvage', ['o', 'square', 1320, 1320, 0.05, 0.4, 0, 0.001, 4000], ['o', 'square', 1760, 1760, 0.08, 0.4, 0.05, 0.001, 4000]],
  'gem':    [0.1, 0.05, 2, 1, 'a gem: two glassy notes', ['o', 'sine', 1568, 1568, 0.1, 0.6], ['o', 'sine', 2093, 2093, 0.16, 0.5, 0.08]],
  'pick':   [0.08, 0.05, 2, 1, 'picked up or equipped', ['o', 'square', 520, 780, 0.06, 0.5, 0, 0.002, 2500]],
  'ember':  [0.14, 0.3, 3, 1, 'an Ember-touched piece', ['n', 'highpass', 3200, 3200, 0.22, 0.5], ['o', 'sawtooth', 330, 495, 0.16, 0.25, 0, 0.004, 2000], ['o', 'sawtooth', 495, 742, 0.16, 0.25, 0.06, 0.004, 2000]],
  'rare':   [0.12, 0.1, 3, 1, 'a rare: three rising notes', ['o', 'triangle', 660, 660, 0.12, 0.6], ['o', 'triangle', 880, 880, 0.12, 0.6, 0.07], ['o', 'triangle', 1100, 1100, 0.12, 0.6, 0.14]],
  'legend': [0.15, 0.3, 4, 1, 'a legendary or set piece: a bright run', ['o', 'triangle', 523, 1047, 0.36, 0.5, 0, 0.005], ['o', 'triangle', 659, 1319, 0.36, 0.5, 0.09, 0.005], ['o', 'triangle', 784, 784, 0.45, 0.5, 0.27, 0.005]],
  'level':  [0.17, 0.5, 4, 1, 'level up: four rising notes', ['o', 'square', 392, 523, 0.24, 0.35, 0, 0.004, 2500], ['o', 'square', 659, 659, 0.18, 0.35, 0.16, 0.004, 2500], ['o', 'square', 784, 784, 0.3, 0.35, 0.24, 0.004, 2500]],
  'boom':   [0.38, 0.08, 4, 2, 'an explosion (barrels, bloats, meteors)', ['n', 'lowpass', 420, 160, 0.4, 1, 0, 0.003], ['o', 'sine', 90, 38, 0.32, 0.6, 0, 0.003]],
  'crack':  [0.16, 0.06, 2, 2, 'a standing piece breaks (older call)', ['n', 'lowpass', 900, 900, 0.16, 1, 0, 0.002], ['n', 'lowpass', 2600, 2600, 0.06, 0.5, 0, 0.002]],
  'cast':   [0.12, 0.08, 3, 2, 'a cast (older calls)', ['o', 'sine', 380, 900, 0.14, 0.6, 0, 0.004]],
  'zap':    [0.12, 0.08, 3, 2, 'lightning (older calls)', ['o', 'sawtooth', 1400, 200, 0.1, 0.35, 0, 0.002, 3500], ['n', 'highpass', 5000, 5000, 0.08, 0.6]],
  'ice':    [0.12, 0.08, 3, 2, 'ice (older calls)', ['o', 'sine', 1800, 500, 0.22, 0.6, 0, 0.004], ['n', 'highpass', 6000, 6000, 0.15, 0.4]],
  'dash':   [0.11, 0.08, 3, 1, 'a dash (older calls)', ['n', 'bandpass', 3200, 1600, 0.14, 1, 0, 0.004, 1]],
  'cry':    [0.18, 0.2, 3, 1, 'a shout (older calls)', ['o', 'sawtooth', 160, 240, 0.35, 0.5, 0, 0.02, 900]],
  'drink':  [0.13, 0.2, 3, 1, 'the flask: two gulps', ['o', 'sine', 300, 500, 0.08, 0.7], ['o', 'sine', 420, 700, 0.1, 0.7, 0.09]],
  'block':  [0.16, 0.08, 3, 1, 'a block: a dull metal knock', ['o', 'square', 900, 600, 0.07, 0.3, 0, 0.001, 2500], ['n', 'bandpass', 3500, 3000, 0.05, 0.7, 0, 0.001, 2]],
  'die':    [0.22, 2, 5, 1, 'the hero falls: a long falling tone', ['o', 'sawtooth', 300, 40, 0.9, 0.5, 0, 0.005, 1200]],
  'growl':  [0.12, 0.3, 2, 1, 'a growl (older calls)', ['o', 'sawtooth', 80, 50, 0.3, 0.6, 0, 0.01, 500]],
  'lore':   [0.1, 0.5, 3, 1, 'an echo or a page found: two soft bells', ['o', 'sine', 880, 660, 0.5, 0.5, 0, 0.004], ['o', 'sine', 1320, 990, 0.7, 0.3, 0.12, 0.004]],
  'spark':  [0.13, 0.3, 3, 1, 'an omen sparks: three bright notes', ['o', 'triangle', 784, 784, 0.3, 0.5], ['o', 'triangle', 1175, 1175, 0.3, 0.5, 0.1], ['o', 'triangle', 1568, 1568, 0.3, 0.5, 0.2]],
  'bell':   [0.2, 1, 4, 1, 'the bell: a slow toll', ['o', 'sine', 196, 190, 2.2, 0.7, 0, 0.004], ['o', 'sine', 392, 388, 1.8, 0.35, 0, 0.004], ['o', 'triangle', 588, 580, 1.2, 0.2, 0, 0.004]],
  'rumble': [0.2, 1, 4, 1, 'a rumble (omens, the Smith-King)', ['n', 'lowpass', 160, 160, 1.6, 0.8, 0, 0.1], ['o', 'sawtooth', 55, 40, 1.4, 0.4, 0, 0.1, 200]],
};
// rows that may be louder than a strike landing (boss events, explosions, the ground hits)
const SND_LOUD = { boom: 1, 'h.smash': 1, 'k.leap.land': 1, 'b.enter': 1, 'b.phase': 1, 'b.die': 1, 'b.charge': 1, 'b.slam': 1, 'b.nova': 1 };
// rows after which the music ducks a little
const SND_DUCKS = { boom: 1, 'b.enter': 1, 'b.phase': 1, 'b.die': 1 };
// every monster kind: [voice family, pitch, attack row]
const SND_MON = {
  rat: ['squeak', 1, 'ma.bite'], skel: ['bone', 1, 'ma.swing'], archer: ['bone', 1.1, 'ma.arrow'], zombie: ['wet', 1, 'ma.claw'], bat: ['wing', 1, 'ma.bite'],
  spider: ['insect', 1, 'ma.bite'], goblin: ['growl', 1.7, 'ma.swing'], shaman: ['growl', 1.9, 'ma.bolt'], ogre: ['heavy', 1, 'ma.slam'], slime: ['wet', 1.3, 'ma.spit'],
  wraith: ['ghost', 1.15, 'ma.bolt'], wolf: ['growl', 1.15, 'ma.bite'], yeti: ['heavy', 0.88, 'ma.slam'], frozen: ['wet', 0.85, 'ma.claw'], imp: ['fire', 1.2, 'ma.bolt'],
  hound: ['growl', 0.85, 'ma.bite'], demon: ['heavy', 0.75, 'ma.slam'], cultist: ['robe', 1, 'ma.cast'], bloat: ['wet', 0.75, 'ma.fuse'], shade: ['ghost', 1.3, 'ma.claw'],
  voidmage: ['robe', 0.85, 'ma.bolt'], horror: ['heavy', 0.62, 'ma.charge'], necro: ['robe', 0.75, 'ma.cast'],
  hoarder: ['growl', 1.9, 'ma.swing'], priest: ['robe', 1.1, 'ma.cast'], lurker: ['insect', 0.8, 'ma.bite'], stalker: ['growl', 1, 'ma.bite'], sapper: ['growl', 1.6, 'ma.swing'],
  bigslime: ['wet', 1, 'ma.spit'], egg: ['wet', 1.6, 'ma.spit'], hatchling: ['insect', 1.4, 'ma.bite'], anchor: ['heavy', 1.2, 'ma.slam'], hollow: ['ghost', 0.9, 'ma.swing'],
};
// every boss by its painting: [voice family, pitch]
const SND_BOSS = { boneking: ['bone', 0.55], spider: ['insect', 0.5], mage: ['ghost', 0.6], demon: ['heavy', 0.6], lantern: ['ghost', 0.75] };
// a familiar's events made from its call row: [pitch, time stretch, level]
const SND_FAMEV = { call: [1, 1, 1], sig: [1, 1, 1.1], hurt: [1.3, 0.6, 0.8], fall: [0.72, 1.5, 0.9], ret: [1.12, 0.9, 0.8], stray: [1.05, 1, 0.6] };

/* ---- the engine ---- */
const SNDS = { bus: null, ctx: null, nb: null, V: [], last: {}, mute: 0, duckT: 0, seed: 0x5eed3161, made: 0, played: {}, dropped: 0, limited: 0, stolen: 0, maxV: 0, panOk: true,
  stepI: -1, heartT: 0, tickOn: false, spy: null, secT: -1, secN: 0 };
function sndR() { let a = SNDS.seed = (SNDS.seed + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }   // the sound layer's own stream
// rows compiled once: { v, g, pri, n, d, L, dur }
const SNDC = {};
for (const id in SND) { const r = SND[id]; let dur = 0; const L = r.slice(5); for (const l of L) dur = Math.max(dur, (l[6] || 0) + l[4]); SNDC[id] = { v: r[0], g: r[1], pri: r[2], n: r[3], d: r[4], L, dur }; }
function sndCurve() { const n = 1024, c = new Float32Array(n), k = 1.2; for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(k * x) / k; } return c; }   // unity gain for quiet sounds, rounding off loud peaks
// the shared bus: everything -> a gentle waveshaper -> a soft limiter -> out
function sndBus(ac) {
  const sh = ac.createWaveShaper(), cp = ac.createDynamicsCompressor(), out = ac.createGain();
  sh.curve = sndCurve(); sh.oversample = 'none';
  cp.threshold.value = -6; cp.knee.value = 3; cp.ratio.value = 20; cp.attack.value = 0.002; cp.release.value = 0.12;
  // the compressor adds its own make-up gain; SND_TRIM takes it back off (measured by test/snd16.py: quiet sounds pass at about unity)
  out.gain.value = SND_TRIM; sh.connect(cp); cp.connect(out); out.connect(ac.destination);
  return sh;
}
function sndNoise(ac) { const b = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.6), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = sndR() * 2 - 1; return b; }
// build one row into a context at time t: returns { out, src: [sources], end }
function sndBuild(ac, nb, dest, c, t, p, ts, vol) {
  const out = ac.createGain(), src = []; out.gain.value = vol; out.connect(dest); let end = t, last = null;
  for (const l of c.L) {
    const dl = (l[6] || 0) * ts, du = l[4] * ts, at = Math.min(du * 0.5, l[7] || 0.003), t0 = t + dl, t1 = t0 + du, g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(l[5], t0 + at); g.gain.exponentialRampToValueAtTime(0.0001, t1);
    if (l[0] === 'o') {
      const o = ac.createOscillator(); o.type = l[1]; o.frequency.setValueAtTime(l[2] * p, t0); if (l[3] !== l[2]) o.frequency.exponentialRampToValueAtTime(l[3] * p, t1);
      if (l[8]) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = l[8]; o.connect(f); f.connect(g); } else o.connect(g);
      o.start(t0); o.stop(t1 + 0.02); src.push(o);
    } else {
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = nb; s.loop = true; f.type = l[1]; f.Q.value = l[8] || 0.9;
      f.frequency.setValueAtTime(Math.min(ac.sampleRate * 0.45, l[2] * p), t0); if (l[3] !== l[2]) f.frequency.exponentialRampToValueAtTime(Math.min(ac.sampleRate * 0.45, l[3] * p), t1);
      s.connect(f); f.connect(g); s.start(t0, sndR() * 0.4); s.stop(t1 + 0.02); src.push(s);
    }
    g.connect(out); if (t1 + 0.02 >= end) { end = t1 + 0.02; last = src[src.length - 1]; }
  }
  return { out, src, end, last };
}
function sndOn() { return !!(S.sfx && typeof actx !== 'undefined' && actx && actx.state === 'running'); }
function sndInit() {
  if (SNDS.bus && SNDS.ctx === actx) return true;
  try { SNDS.ctx = actx; SNDS.bus = sndBus(actx); SNDS.nb = sndNoise(actx); SNDS.V.length = 0; SNDS.panOk = typeof actx.createStereoPanner === 'function'; return true; } catch (e) { SNDS.bus = null; return false; }
}
// play a row. x, y: a world point (falls off with distance from the hero, placed left/right). o: { p: pitch, t: time stretch, v: level }
function snd(id, x, y, o) {
  const c = SNDC[id]; if (!c || SNDS.mute) return false;
  if (SNDS.spy) SNDS.spy(id, x, y, o);
  if (!sndOn()) return false;
  if (!sndInit()) return false;
  const ac = actx, now = ac.currentTime, key = o && o.k ? id + o.k : id;
  if (now - (SNDS.last[key] === undefined ? -9 : SNDS.last[key]) < c.g) { SNDS.limited++; return false; }
  let vol = c.v * (o && o.v !== undefined ? o.v : 1), pan = 0;
  if (x !== undefined && G.pl) { const dx = x - G.pl.x, dy = y - G.pl.y, d = Math.hypot(dx, dy); if (d > SND_FAR) return false; vol *= 1 / (1 + (d / SND_REF) * (d / SND_REF)); pan = Math.max(-0.75, Math.min(0.75, dx / 9)); }
  if (vol < 0.004) return false;
  // a crowd: past SND_SEC starts in one second, only sounds of priority 2 and up (the hero, attacks, deaths, bosses) still start
  { const sec = Math.floor(now); if (sec !== SNDS.secT) { SNDS.secT = sec; SNDS.secN = 0; } if (SNDS.secN >= SND_SEC && c.pri < 2) { SNDS.limited++; return false; } }
  // voices: drop finished ones; at the cap, cut the least important (quietest priority, oldest) if the new one matters as much, else drop the new one
  const V = SNDS.V; for (let i = V.length - 1; i >= 0; i--) if (V[i].end <= now) V.splice(i, 1);
  let same = 0; for (const v of V) if (v.id === id) same++;
  if (same >= c.n) { SNDS.limited++; return false; }
  if (V.length >= SND_CAP) {
    let w = -1; for (let i = 0; i < V.length; i++) if (w < 0 || V[i].pri < V[w].pri || (V[i].pri === V[w].pri && V[i].t0 < V[w].t0)) w = i;
    if (w < 0 || V[w].pri > c.pri) { SNDS.dropped++; return false; }
    const v = V[w]; try { v.out.gain.cancelScheduledValues(now); v.out.gain.setValueAtTime(v.out.gain.value, now); v.out.gain.linearRampToValueAtTime(0, now + 0.012); for (const s of v.src) s.stop(now + 0.015); } catch (e) { /* gone */ }
    V.splice(w, 1); SNDS.stolen++;
  }
  SNDS.last[key] = now; SNDS.secN++;
  try {
    const p = (o && o.p || 1) * (1 + (sndR() * 2 - 1) * 0.045), ts = o && o.t || 1;
    let dest = SNDS.bus, pn = null;
    if (pan && SNDS.panOk) { pn = ac.createStereoPanner(); pn.pan.value = pan; pn.connect(SNDS.bus); dest = pn; }
    const b = sndBuild(ac, SNDS.nb, dest, c, now + 0.005, p, ts, vol);
    const v = { id, pri: c.pri, t0: now, end: b.end, out: b.out, src: b.src };
    b.last.onended = () => { try { b.out.disconnect(); if (pn) pn.disconnect(); } catch (e) { /* gone */ } };
    V.push(v); SNDS.made++; SNDS.played[id] = (SNDS.played[id] || 0) + 1; if (V.length > SNDS.maxV) SNDS.maxV = V.length;
    if (SNDS.onplay) SNDS.onplay(id, key, now, V.length);   // tests only
    if (SND_DUCKS[id]) SNDS.duckT = now + 1.6;
  } catch (e) { return false; }
  return true;
}
function sndDuck() { return SNDS.ctx && SNDS.ctx === actx && actx.currentTime < SNDS.duckT ? SND_DUCK : 1; }
/* ---- what the game calls ---- */
function sndMon(e, ev) {
  if (!e || !e.d) return;
  if (e.boss || (e.key === 'boss')) { sndBoss(e, ev); return; }
  const M = SND_MON[e.key]; if (!M) return;
  const big = e.elite || e.mini ? 1.25 : 1, p = M[1] * (e.scale > 1.2 ? 0.9 : 1);
  // wakes and deaths are limited per kind (a skeleton and a rat both rattle and squeak); attacks and hurts per row, so a crowd stays a crowd and not a drum roll
  if (ev === 'atk') snd(M[2], e.x, e.y, { p, v: big });
  else if (ev === 'cast') snd('ma.cast', e.x, e.y, { p, v: big });
  else if (ev === 'fuse') snd('ma.fuse', e.x, e.y, { p });
  else snd('m.' + M[0] + '.' + ev, e.x, e.y, { p, v: big, k: ev === 'hurt' ? '' : e.key });
}
function sndBoss(e, ev) {
  const B = SND_BOSS[e.d && e.d.spr] || ['heavy', 0.6], p = B[1];
  if (ev === 'wake' || ev === 'enter') { snd('b.enter', e.x, e.y, { p: p * 1.4 }); snd('m.' + B[0] + '.wake', e.x, e.y, { p, v: 2 }); }
  else if (ev === 'hurt') snd('m.' + B[0] + '.hurt', e.x, e.y, { p, v: 1.4, k: 'boss' });
  else if (ev === 'die') { snd('b.die', e.x, e.y, { p: p * 1.4 }); snd('m.' + B[0] + '.die', e.x, e.y, { p, v: 1.6 }); }
  else if (ev === 'atk') snd('ma.slam', e.x, e.y, { p: p * 1.2, v: 1.3, k: 'boss' });
  else if (SNDC['b.' + ev]) snd('b.' + ev, e.x, e.y, { p: Math.max(0.8, p * 1.5) });
}
// the hero's swing starts: the move this swing will play (the drawing's sequence, 04c-anim.js) or the weapon's plain strike
function sndSwing() {
  const pl = G.pl, wb = wpnIcon(), H = HERO_AN; let mv = (WPN[wb] || WPN.sword)[0];
  const A = typeof heroAnim === 'function' && HERO_AN.on && HERO_AN.full ? heroAnim() : null, q = A && A.M && A.M.acts ? strikeSeq(A.M.acts) : null;
  if (q) { const gap = G.time - (H.swT === undefined ? -99 : H.swT), n = gap >= 0 && gap <= STRIKE_RESET && H.swW === wb ? (H.sq || 0) + 1 : 0; mv = q[n % q.length]; }
  SNDS.mv = mv; snd('s.' + mv, undefined, undefined, { p: wb === 'dagger' ? 1.2 : wb === 'mace' || wb === 'axe' ? 0.9 : 1 });
}
// the blow lands (basicHit hit something): the weapon's own impact; the smash also hits the ground
function sndLand() { const wb = wpnIcon(); snd(SNDC['w.' + wb] ? 'w.' + wb : 'w.sword'); if (SNDS.mv === 'smash' && !(G.st && G.st.proj)) snd('h.smash'); }
// a hit on a monster: its light hurt voice, the element of the blow, a critical
function sndHitE(e, el, o) {
  if (!o || o.dot || o.tick) return;
  sndMon(e, 'hurt');
  if (o.minion || o.thorn) return;
  if (el && el !== 'phys' && SNDC['land.' + el]) snd('land.' + el, e.x, e.y);
  if (o.crit) snd('crit');
}
const SND_SKILL_IMPACT = { leap: 'k.leap.land', trap: 'k.trap.snap' };
function sndSkill(id) { if (SNDC['k.' + id]) snd('k.' + id); }
// a familiar: its call bent for the event; 'bite' and 'spit' have their own rows at the kind's pitch
const SND_FAMP = { hound: 0.9, rat: 1.5, crow: 1.15, toad: 0.8, fox: 1.2, owl: 1, wolf: 1.05, cat: 1.1, beetle: 1.3, drake: 1 };
function sndFam(kind, ev, x, y) {
  if (ev === 'bite') { snd('f.bite', x, y, { p: SND_FAMP[kind] || 1, k: kind }); return; }
  if (ev === 'spit') { snd('f.spit', x, y); return; }
  const E = SND_FAMEV[ev] || SND_FAMEV.call; snd('f.' + kind, x, y, { p: E[0], t: E[1], v: E[2], k: ev });
  if (ev === 'join') snd('f.join');
}
// decorations by material (03j-break.js keys)
function sndMat(k) { k = k || ''; return /crate|shelf|rack|table|tent|barrel|cart|chair|bench|door|wood|stool|log/.test(k) ? 'w.wood' : /urn|pot|jar|vase|candle|amphora/.test(k) ? 'w.pottery' : /bone|skull|rib|coffin/.test(k) ? 'w.bone' : /ice|drift|snow/.test(k) ? 'w.ice' : /furnace|anvil|chain|cage|metal|iron/.test(k) ? 'w.metal' : /crystal|obelisk|spire|gem/.test(k) ? 'w.crystal' : 'w.stone'; }
function sndItem(rar) { snd(rar >= 3 ? 'legend' : rar === 2 ? 'rare' : rar === 1 ? 'p.item1' : 'p.item0'); }
// every frame (from update): footsteps on the walk cycle, the low-life heartbeat, the familiars' signatures and hurts. Numbers only; at most a sound or two a second.
function sndTick() {
  if (!S.sfx || !actx || actx.state !== 'running' || G.mode !== 'dungeon') return;
  const pl = G.pl; if (!pl || pl.dead) return;
  const len = (HERO_AN.cy || WALK_CYCLE) / 2, i = Math.floor(pl.step / len);
  if (i !== SNDS.stepI) { const was = SNDS.stepI; SNDS.stepI = i; if (was >= 0 && i === was + 1 && !pl.roll && !pl.leap) snd(typeof rubbleSlow === 'function' && rubbleSlow(pl) < 1 ? 'h.rubble' : 'h.step'); }
  const f = pl.hp / (G.st.maxHp || 1);
  if (f < 0.3 && G.time >= SNDS.heartT) { SNDS.heartT = G.time + 0.85 + f * 1.2; snd('h.heart'); }
  for (const a of G.allies) {
    if (!a.fam || a.dead || !a.rec) continue;
    if (a.sigT !== undefined) { if (a._sndS !== undefined && a.sigT > a._sndS + 0.4) sndFam(a.rec.kind, 'sig', a.x, a.y); a._sndS = a.sigT; }
    if (a._sndH !== undefined && a.hp < a._sndH - 0.5) sndFam(a.rec.kind, 'hurt', a.x, a.y); a._sndH = a.hp;
  }
}
/* ---- headless: render a row offline (test/snd16.py). Returns the samples' peak, RMS, how long it sounds and whether every sample is finite. ---- */
function sndRender(id, o) {
  o = o || {}; const c = SNDC[id]; if (!c) return Promise.resolve(null);
  // through the bus, the sound starts 0.4 s in: the limiter settles from its starting state first, as the live bus (made once) always has
  const sr = o.sr || 22050, lead = o.bus ? 0.4 : 0, n = Math.ceil(sr * (lead + c.dur * (o.t || 1) + 0.25)), ac = new OfflineAudioContext(2, n, sr), nb = sndNoise(ac), dest = o.bus ? sndBus(ac) : ac.destination;
  sndBuild(ac, nb, dest, c, lead + 0.005, o.p || 1, o.t || 1, c.v * (o.v || 1));
  return ac.startRendering().then(b => {
    const d0 = b.getChannelData(0), d = lead ? d0.subarray(Math.floor(lead * sr)) : d0; let pk = 0, ss = 0, last = 0, fin = true;
    for (let i = 0; i < d.length; i++) { const v = d[i]; if (!isFinite(v)) { fin = false; continue; } const a = Math.abs(v); if (a > pk) pk = a; ss += v * v; if (a > 0.001) last = i; }
    const r = { id, peak: pk, rms: Math.sqrt(ss / d.length), len: last / sr, cap: c.dur * (o.t || 1) + 0.05, finite: fin };
    if (o.wav) { const q = new Int16Array(d.length); for (let i = 0; i < d.length; i++) q[i] = Math.max(-32767, Math.min(32767, Math.round(d[i] * 32767))); let s = ''; const u = new Uint8Array(q.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); r.wav = btoa(s); r.sr = sr; }
    return r;
  });
}
if (typeof window !== 'undefined') window.__snd = SNDS;
