'use strict';
/* ============ DATA ============ */
const RAR = [
  { name: 'Common', col: '#b9b3a5' },
  { name: 'Magic', col: '#6f9bff' },
  { name: 'Rare', col: '#f4d24a' },
  { name: 'Legendary', col: '#ff8b2b' },
  { name: 'Set', col: '#3fd070' },
];
const ELEMS = ['phys', 'fire', 'cold', 'light', 'pois'];
const ELCOL = { phys: '#e8dcc0', fire: '#ff7a2f', cold: '#7fd4ff', light: '#ffe95c', pois: '#8fdc4a' };
const ELNAME = { phys: 'physical', fire: 'fire', cold: 'cold', light: 'lightning', pois: 'poison' };

const SLOTS = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring1', 'ring2'];
const SLOTNAME = { weapon: 'Weapon', offhand: 'Off-hand', helm: 'Helm', chest: 'Chest', gloves: 'Gloves', boots: 'Boots', amulet: 'Amulet', ring1: 'Ring', ring2: 'Ring' };

// weapons: dmg at ilvl 1, attacks/sec, reach in tiles, arc in degrees
const BASES = {
  sword: { slot: 'weapon', g: 'W', kind: 'Sword', names: ['Short Sword', 'Broadsword', 'Falchion', 'War Blade', 'Runesword', 'Kingsblade'], dmg: [4, 9], aps: 1.5, range: 1.55, arc: 120, attr: 'str', icon: 'sword', maxSock: 2 },
  axe: { slot: 'weapon', g: 'W', kind: 'Axe', names: ['Hatchet', 'Broad Axe', 'Battle Axe', 'Great Axe', 'Headsman', 'Worldcleaver'], dmg: [7, 13], aps: 1.1, range: 1.6, arc: 170, attr: 'str', icon: 'axe', maxSock: 2 },
  mace: { slot: 'weapon', g: 'W', kind: 'Mace', names: ['Club', 'Flanged Mace', 'Morning Star', 'War Hammer', 'Maul', 'Doomhammer'], dmg: [6, 11], aps: 1.25, range: 1.45, arc: 110, attr: 'str', icon: 'mace', innate: { stun: 10 }, maxSock: 2 },
  dagger: { slot: 'weapon', g: 'W', kind: 'Dagger', names: ['Shiv', 'Dirk', 'Stiletto', 'Kris', 'Fang', 'Nightpiercer'], dmg: [3, 7], aps: 2.1, range: 1.3, arc: 100, attr: 'dex', icon: 'dagger', innate: { crit: 5, dodge: 8 }, maxSock: 2 },
  spear: { slot: 'weapon', g: 'W', kind: 'Spear', names: ['Javelin', 'Pike', 'Partisan', 'Glaive', 'Warspear', 'Dragonlance'], dmg: [5, 10], aps: 1.3, range: 2.4, arc: 50, attr: 'dex', icon: 'spear', maxSock: 2 },
  staff: { slot: 'weapon', g: 'W', kind: 'Staff', names: ['Gnarled Staff', 'Cedar Staff', 'Rune Staff', 'Battle Staff', 'Archon Staff', 'Starcaller'], dmg: [3, 7], aps: 1.2, range: 5.5, proj: 1, attr: 'int', icon: 'staff', innate: { mana: 15 }, maxSock: 2 },
  shield: { slot: 'offhand', g: 'O', kind: 'Shield', names: ['Buckler', 'Round Shield', 'Kite Shield', 'Tower Shield', 'Aegis', 'Bastion'], armor: 8, icon: 'shield', innate: { block: 14 }, maxSock: 2 },
  tome: { slot: 'offhand', g: 'T', kind: 'Tome', names: ['Worn Tome', 'Grimoire', 'Codex', 'Spellbook', 'Librum', 'Black Atlas'], icon: 'tome', innate: { skillDmg: 8, mana: 12 }, maxSock: 1 },
  // off-hands that are not a shield: each does a different job (see OFFH) and each wants a different kind of care
  bracer: { slot: 'offhand', g: 'O', kind: 'Vambraces', names: ['Leather Bracers', 'Splint Vambraces', 'Steel Vambraces', "Duelist's Guards", 'Runed Vambraces', "Titan's Grasp"], armor: 5, icon: 'bracer', innate: { aspd: 8 }, maxSock: 1 },
  pal: { slot: 'offhand', g: 'O', kind: 'Companion', names: ['Stray Pup', 'Loyal Hound', 'War Hound', 'Dire Wolf', 'Ember Wolf', "Fenrir's Get"], icon: 'pal', innate: { life: 20 }, maxSock: 1 },
  ward: { slot: 'offhand', g: 'T', kind: 'Ward', names: ['Charm Stone', 'Warding Orb', 'Aegis Rune', 'Mirror Ward', 'Star Ward', 'Heart of Glass'], icon: 'ward', innate: { mana: 15 }, maxSock: 1 },
  helm: { slot: 'helm', g: 'A', kind: 'Helm', names: ['Leather Cap', 'Skull Cap', 'Sallet', 'Great Helm', 'Armet', 'Dread Visor'], armor: 6, icon: 'helm', maxSock: 2 },
  chest: { slot: 'chest', g: 'A', kind: 'Chest', names: ['Quilted Vest', 'Hauberk', 'Scale Mail', 'Plate Mail', 'Gothic Plate', 'Dread Carapace'], armor: 12, icon: 'chest', maxSock: 2 },
  gloves: { slot: 'gloves', g: 'A', kind: 'Gloves', names: ['Wraps', 'Leather Gloves', 'Chain Mitts', 'Gauntlets', 'War Fists', 'Ogre Grips'], armor: 4, icon: 'gloves', maxSock: 1 },
  boots: { slot: 'boots', g: 'A', kind: 'Boots', names: ['Sandals', 'Leather Boots', 'Chain Boots', 'Greaves', 'War Boots', 'Dread Treads'], armor: 4, icon: 'boots', maxSock: 1 },
  amulet: { slot: 'amulet', g: 'J', kind: 'Amulet', names: ['Amulet', 'Pendant', 'Talisman', 'Periapt', 'Torc', 'Phylactery'], icon: 'amulet', maxSock: 0 },
  ring: { slot: 'ring', g: 'J', kind: 'Ring', names: ['Ring', 'Band', 'Signet', 'Loop', 'Seal', 'Coil'], icon: 'ring', maxSock: 0 },
};
const BASE_WEIGHTS = { sword: 9, axe: 8, mace: 8, dagger: 8, spear: 7, staff: 8, shield: 5, tome: 5, bracer: 4, pal: 4, ward: 4, helm: 10, chest: 10, gloves: 10, boots: 10, amulet: 5, ring: 9 };

// stat formatting
const STAT_FMT = {
  str: v => `+${v} Strength`, dex: v => `+${v} Dexterity`, int: v => `+${v} Intellect`, vit: v => `+${v} Vitality`,
  life: v => `+${v} Life`, mana: v => `+${v} Mana`, armorPct: v => `+${v}% Armor`, armor: v => `+${v} Armor`,
  dmgPct: v => `+${v}% Damage`, skillDmg: v => `+${v}% Skill Damage`,
  addPhys: v => `Adds ${rg(v)} physical damage`, addFire: v => `Adds ${rg(v)} fire damage`, addCold: v => `Adds ${rg(v)} cold damage`,
  addLight: v => `Adds ${rg(v)} lightning damage`, addPois: v => `Adds ${rg(v)} poison damage`,
  aspd: v => `+${v}% Speed`, critical: v => `+${v}% Critical`, recov: v => `+${v} Recovery`,
  schMight: v => `+${v}% Might skills`, schFinesse: v => `+${v}% Finesse skills`, schSorcery: v => `+${v}% Sorcery skills`, schConjure: v => `+${v}% Conjuring skills`,
  rkMight: v => `+${v} to Might skills`, rkFinesse: v => `+${v} to Finesse skills`, rkSorcery: v => `+${v} to Sorcery skills`, rkConjure: v => `+${v} to Conjuring skills`,
  crit: v => `+${v}% Critical Chance`, critDmg: v => `+${v}% Critical Damage`,
  resFire: v => `+${v}% Fire Resist`, resCold: v => `+${v}% Cold Resist`, resLight: v => `+${v}% Lightning Resist`, resPois: v => `+${v}% Poison Resist`, resAll: v => `+${v}% All Resists`,
  loh: v => `+${v} Life per Hit`, leech: v => `${v}% Life Steal`, mf: v => `+${v}% Magic Find`, gf: v => `+${v}% Gold Find`,
  move: v => `+${v}% Move Speed`, hpRegen: v => `+${v} Life Regen/s`, mpRegen: v => `+${v} Mana Regen/s`, thorns: v => `${v} Thorns`,
  cdr: v => `-${v}% Cooldowns`, dodge: v => `+${v}% Dodge`, block: v => `+${v}% Block`, xp: v => `+${v}% Experience`, stun: v => `${v}% Stun Chance`,
};
function rg(v) { return Math.max(1, Math.round(v * 0.6)) + '–' + Math.max(2, Math.round(v * 1.4)); }
const DECIMAL_STATS = { hpRegen: 1, mpRegen: 1, leech: 1, crit: 1, critical: 1 };

// Stat lines an item can roll. One line = one family, and no item carries two lines of one family.
// [name, kind p/s, stat, family, min at level 1, max at level 1, per level, cap, where (slot groups / base keys), weight, lowest item level]
const AFFIXES = [
  ['Cruel', 'p', 'dmgPct', 'dmg', 10, 18, 1.3, 110, 'W'],
  ['Fierce', 'p', 'dmgPct', 'dmg', 4, 7, 0.35, 24, 'gloves,ring,amulet'],
  ["Warlord's", 'p', 'schMight', 'sch', 10, 17, 1, 70, 'W,T,helm,amulet'],
  ["Stalker's", 'p', 'schFinesse', 'sch', 10, 17, 1, 70, 'W,T,helm,amulet'],
  ["Mage's", 'p', 'schSorcery', 'sch', 10, 17, 1, 70, 'W,T,helm,amulet'],
  ["Caller's", 'p', 'schConjure', 'sch', 10, 17, 1, 70, 'W,T,helm,amulet'],
  ['of Might', 's', 'rkMight', 'rk', 1, 1, 0, 1, 'W,tome,helm,amulet', 0.33, 6],
  ['of Finesse', 's', 'rkFinesse', 'rk', 1, 1, 0, 1, 'W,tome,helm,amulet', 0.33, 6],
  ['of Sorcery', 's', 'rkSorcery', 'rk', 1, 1, 0, 1, 'W,tome,helm,amulet', 0.33, 6],
  ['of Conjuring', 's', 'rkConjure', 'rk', 1, 1, 0, 1, 'W,tome,helm,amulet', 0.33, 6],
  ['Stout', 'p', 'life', 'life', 10, 18, 3.5, 0, 'A,O,T,J'],
  ['Sturdy', 'p', 'armorPct', 'arm', 12, 22, 1.1, 90, 'A,shield,bracer'],
  ['of the Prism', 's', 'resAll', 'res', 5, 9, 0.6, 30, 'A,O,T,J'],
  ['of Haste', 's', 'aspd', 'spd', 4, 7, 0.3, 20, 'W,gloves,ring'],
  ['of Precision', 's', 'critical', 'crit', 2, 3.5, 0.14, 10, 'W,gloves,ring,amulet'],
  ['of Alacrity', 's', 'cdr', 'cdr', 4, 6, 0.22, 14, 'helm,amulet,T'],
  ['of Mending', 's', 'recov', 'rec', 2, 4, 0.35, 0, 'A,J,T,staff'],
  ['of the Wind', 's', 'move', 'move', 5, 9, 0.3, 20, 'boots'],
  ['of the Bear', 's', 'str', 'attr', 3, 6, 0.7, 0, 'chest,amulet,ring,O,T'],
  ['of the Fox', 's', 'dex', 'attr', 3, 6, 0.7, 0, 'chest,amulet,ring,O,T'],
  ['of the Owl', 's', 'int', 'attr', 3, 6, 0.7, 0, 'chest,amulet,ring,O,T'],
  ['of the Ox', 's', 'vit', 'attr', 3, 6, 0.7, 0, 'chest,amulet,ring,O,T'],
].map((a, i) => ({ id: i, name: a[0], kind: a[1], stat: a[2], fam: a[3], min: a[4], max: a[5], per: a[6], cap: a[7], where: a[8].split(','), w: a[9] || 1, minIl: a[10] || 1 }));
// Lines per grade: Magic 1, Rare 2 (3 from item level 16), Legendary 2 + its power, Set 2 + the set bonus.
function affCount(rar, ilvl) { return rar === 1 ? 1 : rar === 2 ? (ilvl >= 16 ? 3 : 2) : rar >= 3 ? 2 : 0; }
const SCH_STAT = { might: 'Might', finesse: 'Finesse', sorcery: 'Sorcery', conjure: 'Conjure' };
// Items made before 3.6 point at the old affix table by number. This is that table's stat for each number, and the family each stat became.
const OLD_AFF = ['addPhys', 'dmgPct', 'dmgPct', 'addFire', 'addCold', 'addLight', 'addPois', 'armorPct', 'life', 'mana', 'skillDmg', 'mf', 'gf', 'str', 'dex', 'int', 'vit', 'aspd', 'crit', 'critDmg', 'resFire', 'resCold', 'resLight', 'resPois', 'resAll', 'loh', 'leech', 'move', 'hpRegen', 'mpRegen', 'thorns', 'cdr', 'dodge', 'block', 'xp', 'stun'];
const OLD_FAM = { addPhys: 'dmg', addFire: 'dmg', addCold: 'dmg', addLight: 'dmg', addPois: 'dmg', dmgPct: 'dmg', stun: 'dmg', skillDmg: 'sch', armorPct: 'arm', dodge: 'arm', block: 'arm', thorns: 'arm', life: 'life', mana: 'rec', mpRegen: 'rec', hpRegen: 'rec', loh: 'rec', leech: 'rec', aspd: 'spd', crit: 'crit', critDmg: 'crit', resFire: 'res', resCold: 'res', resLight: 'res', resPois: 'res', resAll: 'res', move: 'move', cdr: 'cdr', str: 'attr', dex: 'attr', int: 'attr', vit: 'attr', mf: 'attr', gf: 'attr', xp: 'attr' };
const OLD_GEM = { topaz: 'ruby', diamond: 'sapphire', amethyst: 'emerald' };

const RARE_A = ['Grim', 'Dire', 'Ashen', 'Hollow', 'Bitter', 'Dread', 'Pale', 'Blood', 'Storm', 'Night', 'Iron', 'Witch', 'Wolf', 'Raven', 'Cinder', 'Bone', 'Ghoul', 'Rune', 'Thorn', 'Gloom'];
const RARE_B = ['Fang', 'Bane', 'Oath', 'Grasp', 'Ward', 'Song', 'Mark', 'Scar', 'Veil', 'Brand', 'Howl', 'Shard', 'Pact', 'Knell', 'Mantle', 'Crest', 'Spite', 'Vow', 'Gift', 'Maw'];

const LEGENDS = [
  { name: 'Emberbrand', base: 'sword', power: 'ember', desc: 'Every 4th hit erupts in a fire nova for 150% weapon damage.' },
  { name: "Widow's Kiss", base: 'dagger', power: 'widow', desc: 'Your strikes poison, and when a poisoned enemy dies its poison leaps to everything near it.' },
  { name: 'Stormcall', base: 'staff', power: 'storm', desc: 'Staff bolts chain to 2 more enemies.' },
  { name: 'Gravedigger', base: 'axe', power: 'grave', desc: 'Slain enemies have a 35% chance to explode for 25% of their life.' },
  { name: 'Skullsplitter', base: 'mace', power: 'skull', desc: 'Critical hits stun for 1.5s and knock the enemy back.' },
  { name: 'Longwatch', base: 'spear', power: 'reach', desc: 'Your strikes thrust in a long line, hitting everything up to twice as far.' },
  { name: 'Bulwark of Briars', base: 'shield', power: 'briar', desc: 'Blocking releases a burst of thorns for 120% weapon damage.' },
  { name: 'Frostheart', base: 'chest', power: 'frostheart', desc: 'Enemies that strike you are frozen for 1.5s (4s cooldown).' },
  { name: 'Windrunners', base: 'boots', power: 'wind', desc: 'You can roll twice in a row before your roll needs to recover.' },
  { name: 'Crown of the Hollow King', base: 'helm', power: 'crown', old: 1, desc: 'Skills cost 30% less mana. Kills restore 4% mana.' },
  { name: 'Bloodthirst Grips', base: 'gloves', power: 'thirst', old: 1, desc: 'Kills grant +5% damage for 6s, stacking 10 times.' },
  { name: 'Second Wind', base: 'amulet', power: 'second', desc: 'Fatal damage instead heals you to 40% life (90s cooldown).' },
  { name: "Leech King's Band", base: 'ring', power: 'leechking', old: 1, desc: '+3% life steal. Kills heal 2% of your life.' },
  { name: 'Tome of Echoes', base: 'tome', power: 'echo', desc: '25% chance for a skill to cast a second time for free.' },
  { name: 'Band of Avarice', base: 'ring', power: 'avarice', old: 1, desc: '+50% gold find. Gold flies to you from afar and heals 1% life.' },
  // old: 1 = retired in 3.6 (only numbers). It no longer drops but keeps working for heroes who own it or have it in the Codex.
  // ---- relics: each one changes how a skill or a habit works. sk = the skill it bends, sch = whose school it favours
  { name: "Reaper's Due", base: 'axe', power: 'reaper', sch: 'might', sk: 'cleave', desc: 'When Cleave kills, it is ready again at once and its mana is returned.' },
  { name: 'Lodestone Greaves', base: 'boots', power: 'gravity', sch: 'might', sk: 'leap', desc: 'Leap Slam drags every enemy nearby into the place you land.' },
  { name: 'Horn of the Last Stand', base: 'amulet', power: 'banner', sch: 'might', sk: 'warcry', desc: 'While War Cry lasts, each strike hurls a shockwave for 80% weapon damage.' },
  { name: 'Stormspindle', base: 'sword', power: 'cyclone', ask: 1, sch: 'might', sk: 'whirl', desc: 'Whirlwind does not stop: it spins at full speed until your mana runs dry. Use it again to stop.' },
  { name: 'Juggernaut Plate', base: 'chest', power: 'juggernaut', sch: 'might', desc: 'Your roll is a ram: enemies in the way take 100% weapon damage and are stunned.' },
  { name: 'Bloodprice Signet', base: 'ring', power: 'bloodprice', ask: 1, desc: 'Skills are paid for in life, not mana, and deal 25% more damage.' },
  { name: 'Boots of the Returning Shade', base: 'boots', power: 'recall', ask: 1, sch: 'finesse', sk: 'dash', desc: 'A moment after Shadow Dash you snap back to where you began, cutting everything on the way again.' },
  { name: 'Halo of Razors', base: 'ring', power: 'orbit', ask: 1, sch: 'finesse', sk: 'knives', desc: 'Fan of Knives no longer flies out: the blades circle you for 5s, cutting whatever comes near.' },
  { name: 'Mirrorsteel', base: 'dagger', power: 'frenzy', sch: 'finesse', sk: 'flurry', desc: 'Each kill during Blade Flurry makes it last 1s longer.' },
  { name: 'Tripwire Wraps', base: 'gloves', power: 'caltrops', sch: 'finesse', sk: 'trap', desc: 'Rolling leaves a Venom Trap behind you, free (3s cooldown).' },
  { name: 'First Blood', base: 'spear', power: 'assassin', sch: 'finesse', desc: 'Your first hit on an unhurt enemy always crits, for double damage.' },
  { name: 'Deathmark Pendant', base: 'amulet', power: 'deathmark', sch: 'finesse', desc: 'After a roll, the next enemy you hit is marked for 6s and takes 50% more damage. If it dies, the mark jumps to another.' },
  { name: 'Cinderwake', base: 'staff', power: 'split', sch: 'sorcery', sk: 'fireball', desc: 'Where a Fireball bursts, three smaller blasts follow around it.' },
  { name: 'Shatterglass Cowl', base: 'helm', power: 'icebound', sch: 'sorcery', sk: 'nova', desc: 'Fire or lightning shatters a frozen enemy: the hit lands for 2.5 times the damage and ends the freeze.' },
  { name: 'Thunderloom', base: 'tome', power: 'arcloop', sch: 'sorcery', sk: 'chain', desc: 'Chain Lightning with nowhere new to go leaps back to enemies it has already struck, for 60% damage.' },
  { name: 'Starfall Vestment', base: 'chest', power: 'starfall', sch: 'sorcery', sk: 'meteor', desc: 'Every fifth skill you cast calls a free Meteor down on your target.' },
  { name: 'Spellblade Loop', base: 'ring', power: 'spellblade', sch: 'sorcery', desc: 'Each strike that lands takes half a second off all your skill cooldowns.' },
  { name: 'Aegis of Thought', base: 'amulet', power: 'manashield', desc: 'While you have mana, 40% of every blow is taken from it and not from your life.' },
  { name: "Gravecaller's Bell", base: 'tome', power: 'legion', sch: 'conjure', sk: 'raise', desc: 'One enemy in four that dies near you rises as a skeleton for 15s (up to 4).' },
  { name: "Alpha's Fang", base: 'amulet', power: 'alpha', ask: 1, sch: 'conjure', sk: 'wolf', desc: 'Spirit Wolves take flesh: they can be hurt, but they stay with you until they are slain.' },
  { name: 'Heart of the Mountain', base: 'chest', power: 'soulbond', sch: 'conjure', sk: 'golem', desc: 'While your golem stands, it takes 40% of every blow meant for you.' },
  { name: 'Knife of the Last Rite', base: 'dagger', power: 'sacrifice', ask: 1, sch: 'conjure', sk: 'pact', desc: 'Dark Pact spends your weakest minion: it bursts for 500% damage and the pact lasts twice as long.' },
  { name: "Overseer's Mask", base: 'helm', power: 'overseer', ask: 1, sch: 'conjure', desc: 'You deal half damage. Your minions deal 80% more and take half.' },
  { name: 'Soulharvest Loop', base: 'ring', power: 'souls', sch: 'conjure', desc: 'Each minion kill gives you a soul (up to 10). Your next skill spends them: +12% damage each, for you and your minions, for 5s.' },
  // ---- 3.6 cross-school powers: each makes one school's skill do another school's trick. sk = the skill it bends, sch and sch2 = the two schools
  { name: 'Rimequake Greaves', base: 'boots', power: 'rimequake', sch: 'might', sch2: 'sorcery', sk: 'leap', desc: 'Leap Slam lands with a Frost Nova.' },
  { name: 'Bonefall Helm', base: 'helm', power: 'bonefall', sch: 'might', sch2: 'conjure', sk: 'leap', desc: 'Leap Slam raises 2 skeletons where you land, for 15s.' },
  { name: 'Warhorn of the Pack', base: 'amulet', power: 'warhorn', sch: 'might', sch2: 'conjure', sk: 'warcry', desc: 'War Cry fires up your minions too. With no minions, it calls 2 Spirit Wolves.' },
  { name: 'Cinderwhirl Plate', base: 'chest', power: 'cinderwhirl', sch: 'might', sch2: 'sorcery', sk: 'whirl', desc: 'While Whirlwind spins, it throws a Fireball every half second.' },
  { name: "Conductor's Ring", base: 'ring', power: 'conductor', sch: 'sorcery', sch2: 'conjure', sk: 'chain', desc: 'Chain Lightning also leaps through your minions, charging them: for 5s they strike with lightning, harder.' },
  { name: 'Starfall Wolves', base: 'gloves', power: 'starwolf', sch: 'conjure', sch2: 'sorcery', sk: 'wolf', desc: 'When a Spirit Wolf fades or falls, a small Meteor drops where it stood.' },
  { name: "Golem's Last Breath", base: 'amulet', power: 'lastbreath', sch: 'conjure', sch2: 'sorcery', sk: 'golem', desc: 'When your Bone Golem dies it bursts in a Frost Nova and gives you Iron Skin for 6s.' },
  { name: 'Pact of Embers', base: 'ward', power: 'emberpact', sch: 'conjure', sch2: 'sorcery', sk: 'pact', desc: 'Dark Pact also burns in you: for 6s your skills cost life, not mana, and hit 50% harder.' },
  { name: 'Emberstep Boots', base: 'boots', power: 'emberstep', sch: 'finesse', sch2: 'sorcery', desc: 'Your roll leaves a trail of fire behind you.' },
  { name: 'Echo Tome', base: 'tome', power: 'echoroll', sch: 'sorcery', sch2: 'finesse', desc: 'Rolling casts your last skill again for free, at half strength (once every 2s).' },
  { name: 'Shatterfang', base: 'dagger', power: 'shatterfang', sch: 'finesse', sch2: 'sorcery', desc: 'A critical hit on a frozen enemy shatters it, freezing everything near it.' },
  { name: 'Thornhide Mantle', base: 'chest', power: 'thornhide', sch: 'might', sch2: 'finesse', sk: 'whirl', desc: 'Whirlwind gives you Iron Skin and keeps it up while you spin. Enemies that strike you through Iron Skin are hurt back.' },
  { name: 'Collar of the Hunt', base: 'amulet', power: 'collar', sch: 'conjure', sch2: 'might', desc: "Your minions' kills count for Bloodlust: they heal you, and the minion that made the kill." },
  { name: 'Splitfire Staff', base: 'staff', power: 'splitfire', sch: 'sorcery', sch2: 'finesse', sk: 'fireball', desc: 'When a Fireball kills, it splits into 3 smaller Fireballs that fly on.' },
  { name: 'Cinder Flask', base: 'ring', power: 'cinderflask', sch: 'sorcery', sch2: 'might', desc: 'Your flask becomes a fire bomb thrown at the nearest enemy. It heals you more for each enemy it hits.' },
  { name: 'Glass Ember', base: 'ring', power: 'glassember', ask: 1, desc: 'You deal double damage, and have half the life.' },
  { name: 'Gravecleaver', base: 'axe', power: 'gravecleaver', sch: 'might', sch2: 'conjure', sk: 'cleave', desc: 'Enemies killed by Cleave rise as skeletons for 15s (up to 4).' },
  { name: 'Stormlash Spear', base: 'spear', power: 'stormlash', sch: 'finesse', sch2: 'sorcery', desc: 'Every 5th strike also casts Chain Lightning.' },
];
const LEGEND_BY_POWER = {}; LEGENDS.forEach(l => LEGEND_BY_POWER[l.power] = l);

const GEM_TIERS = ['Chipped', 'Flawed', 'Fine', 'Flawless', 'Perfect'];
// Three colours, and each does the same thing in any socket.
const GEMS = {
  ruby: { name: 'Ruby', col: '#e2463c', s: ['dmgPct', [3, 5, 8, 11, 15]] },
  sapphire: { name: 'Sapphire', col: '#4a7dff', s: ['life', [12, 24, 40, 60, 85]] },
  emerald: { name: 'Emerald', col: '#3fd070', s: ['recov', [2, 3, 5, 7, 10]] },
};
const GEM_KEYS = Object.keys(GEMS);
const MATS = { scrap: { name: 'Scrap', col: '#b9b3a5' }, dust: { name: 'Arcane Dust', col: '#6f9bff' }, crystal: { name: 'Veiled Crystal', col: '#f4d24a' }, ember: { name: 'Soul Ember', col: '#ff8b2b' } };

/* ---- skills ---- */
const SCHOOLS = {
  might: { name: 'Might', attr: 'str', col: '#c8452f', blurb: 'Scales with Strength' },
  finesse: { name: 'Finesse', attr: 'dex', col: '#4c9a52', blurb: 'Scales with Dexterity' },
  sorcery: { name: 'Sorcery', attr: 'int', col: '#4a6fd8', blurb: 'Scales with Intellect' },
};
const SKILLS = {
  cleave: { school: 'might', name: 'Cleave', ab: 'Cl', active: 1, cd: 2, cost: 8, desc: r => `A sweeping blow in a wide arc for ${180 + r * 25}% weapon damage.` },
  leap: { school: 'might', name: 'Leap Slam', ab: 'Le', active: 1, cd: 6, cost: 15, desc: r => `Leap to your target and slam for ${150 + r * 30}% damage, stunning for 1s.` },
  warcry: { school: 'might', name: 'War Cry', ab: 'Wc', active: 1, cd: 20, cost: 18, desc: r => `For 8s: +${25 + r * 5}% damage and +${30 + r * 10}% armor. Knocks nearby enemies back.` },
  whirl: { school: 'might', name: 'Whirlwind', ab: 'Ww', active: 1, cd: 8, cost: 24, desc: r => `Spin for 3s, striking everything around you for ${55 + r * 10}% damage 4 times a second.` },
  tough: { school: 'might', name: 'Toughness', ab: 'To', desc: r => `+${r * 6}% maximum life.` },
  brutal: { school: 'might', name: 'Brutality', ab: 'Br', desc: r => `+${r * 6}% physical damage.` },
  iron: { school: 'might', name: 'Iron Skin', ab: 'Ir', desc: r => `+${r * 10}% armor.` },
  blood: { school: 'might', name: 'Bloodlust', ab: 'Bl', desc: r => `Kills heal ${r}% of your life.` },

  dash: { school: 'finesse', name: 'Shadow Dash', ab: 'Da', active: 1, cd: 4, cost: 10, desc: r => `Dash through enemies, untouchable, cutting each for ${120 + r * 25}% damage.` },
  knives: { school: 'finesse', name: 'Fan of Knives', ab: 'Fk', active: 1, cd: 5, cost: 14, desc: r => `Hurl 12 poisoned knives in a ring, each dealing ${60 + r * 12}% damage.` },
  flurry: { school: 'finesse', name: 'Blade Flurry', ab: 'Fl', active: 1, cd: 15, cost: 16, desc: r => `For 5s: +${50 + r * 10}% attack speed.` },
  trap: { school: 'finesse', name: 'Venom Trap', ab: 'Vt', active: 1, cd: 8, cost: 14, desc: r => `Drop a trap that bursts into a poison cloud: ${50 + r * 12}% damage every half second for 4s.` },
  precise: { school: 'finesse', name: 'Precision', ab: 'Pr', desc: r => `+${r * 2}% critical chance.` },
  lethal: { school: 'finesse', name: 'Lethality', ab: 'Lt', desc: r => `+${r * 12}% critical damage.` },
  evade: { school: 'finesse', name: 'Evasion', ab: 'Ev', desc: r => `+${r * 3}% dodge.` },
  swift: { school: 'finesse', name: 'Swiftness', ab: 'Sw', desc: r => `+${r * 3}% move speed and +${r * 2}% attack speed.` },

  fireball: { school: 'sorcery', name: 'Fireball', ab: 'Fb', active: 1, cd: 2, cost: 15, desc: r => `A bolt that explodes for ${200 + r * 35}% damage as fire and sets enemies burning.` },
  nova: { school: 'sorcery', name: 'Frost Nova', ab: 'Fn', active: 1, cd: 8, cost: 22, desc: r => `A ring of ice for ${130 + r * 25}% damage as cold. Freezes for ${(1.5 + r * 0.2).toFixed(1)}s.` },
  chain: { school: 'sorcery', name: 'Chain Lightning', ab: 'Ch', active: 1, cd: 3, cost: 18, desc: r => `Lightning leaps between ${3 + r} enemies for ${120 + r * 22}% damage, shocking them.` },
  meteor: { school: 'sorcery', name: 'Meteor', ab: 'Me', active: 1, cd: 10, cost: 36, desc: r => `After 1s a meteor lands for ${450 + r * 80}% damage as fire in a wide area.` },
  mind: { school: 'sorcery', name: 'Arcane Mind', ab: 'Am', desc: r => `+${r * 10}% mana and +${(r * 0.6).toFixed(1)} mana regen.` },
  element: { school: 'sorcery', name: 'Elementalist', ab: 'El', desc: r => `+${r * 6}% fire, cold, lightning and poison damage.` },
  quick: { school: 'sorcery', name: 'Quickening', ab: 'Qu', desc: r => `-${r * 4}% skill cooldowns.` },
  ward: { school: 'sorcery', name: 'Warding', ab: 'Wa', desc: r => `+${r * 5}% to all resists.` },
};
const MAX_RANK = 5;

const ORIGINS = {
  warrior: { name: 'Warrior', blurb: 'Sword and board. Hits hard, takes harder.', attr: { str: 10, dex: 5, int: 3, vit: 8 }, gear: ['sword', 'shield'], skill: 'cleave', pal: { h: '#9aa3ad', b: '#a8322a', c: '#6e1f1a' } },
  rogue: { name: 'Rogue', blurb: 'Fast blades, poison, and never standing still.', attr: { str: 5, dex: 11, int: 4, vit: 7 }, gear: ['dagger'], skill: 'dash', pal: { h: '#3d5a3a', b: '#4c7a45', c: '#2c3f2a' } },
  sorcerer: { name: 'Sorcerer', blurb: 'Staff and spell. Fragile until everything is on fire.', attr: { str: 3, dex: 5, int: 12, vit: 6 }, gear: ['staff', 'tome'], skill: 'fireball', pal: { h: '#3a4f9c', b: '#4a6fd8', c: '#2a3870' } },
};

/* ---- monsters ---- */
// hp/dmg multipliers on the floor baseline; spd in tiles/sec
const MON = {
  rat: { name: 'Plague Rat', spr: 'rat', pal: { b: '#7a6a58', t: '#c98a8a' }, hp: 0.5, dmg: 0.6, spd: 3.6, ai: 'melee', r: 0.28, xp: 0.5 },
  skel: { name: 'Skeleton', spr: 'skel', pal: { w: '#d9d2bd' }, hp: 1, dmg: 1, spd: 2.4, ai: 'melee', r: 0.32, res: { pois: 0.5 } },
  archer: { name: 'Bone Archer', spr: 'skel', pal: { w: '#bfc7a8' }, hp: 0.75, dmg: 0.9, spd: 2.3, ai: 'ranged', el: 'phys', r: 0.32, res: { pois: 0.5 }, pcol: '#d9d2bd' },
  zombie: { name: 'Rotting Dead', spr: 'zombie', pal: { g: '#6f8a58', t: '#5a4a3a' }, hp: 1.9, dmg: 1.3, spd: 1.5, ai: 'melee', r: 0.34 },
  bat: { name: 'Crypt Bat', spr: 'bat', pal: { b: '#5a4a6a' }, hp: 0.45, dmg: 0.7, spd: 4.2, ai: 'melee', r: 0.26, xp: 0.6 },
  spider: { name: 'Cave Spider', spr: 'spider', pal: { b: '#4a3d34' }, hp: 0.8, dmg: 0.8, spd: 3.4, ai: 'melee', el: 'pois', r: 0.3 },
  goblin: { name: 'Goblin', spr: 'goblin', pal: { g: '#7fa04a', e: '#6a8a3a', l: '#6a4a2a' }, hp: 0.9, dmg: 1, spd: 3, ai: 'melee', r: 0.3 },
  shaman: { name: 'Goblin Shaman', spr: 'goblin', pal: { g: '#a07fa0', e: '#8a6a8a', l: '#3a2a5a' }, hp: 0.8, dmg: 1.1, spd: 2.4, ai: 'ranged', el: 'light', r: 0.3, pcol: '#ffe45a' },
  ogre: { name: 'Ogre', spr: 'ogre', pal: { o: '#a88a5a', l: '#5a3a2a' }, hp: 3.2, dmg: 1.9, spd: 1.9, ai: 'melee', r: 0.45, scale: 1.5, xp: 2 },
  slime: { name: 'Ooze', spr: 'slime', pal: { s: '#5fae6a' }, hp: 1.5, dmg: 0.9, spd: 1.7, ai: 'melee', el: 'pois', r: 0.34, res: { pois: 0.75 } },
  wraith: { name: 'Ice Wraith', spr: 'ghost', pal: { w: '#a8dcf0' }, hp: 0.8, dmg: 1.1, spd: 2.5, ai: 'ranged', el: 'cold', r: 0.32, res: { cold: 0.75, fire: -0.25 }, pcol: '#7fd4ff' },
  wolf: { name: 'Frost Wolf', spr: 'hound', pal: { h: '#c9d6e0' }, hp: 1, dmg: 1.1, spd: 3.3, ai: 'charger', el: 'cold', r: 0.32, res: { cold: 0.5 } },
  yeti: { name: 'Yeti', spr: 'ogre', pal: { o: '#e3ecf2', l: '#8aa0b0' }, hp: 3.4, dmg: 2, spd: 2, ai: 'melee', el: 'cold', r: 0.45, scale: 1.5, xp: 2, res: { cold: 0.5 } },
  frozen: { name: 'Frozen Dead', spr: 'zombie', pal: { g: '#8ab0c8', t: '#4a5a6a' }, hp: 1.8, dmg: 1.2, spd: 1.7, ai: 'melee', el: 'cold', r: 0.34, res: { cold: 0.5 } },
  imp: { name: 'Imp', spr: 'imp', pal: { r: '#d8452f', w: '#7a1f1a' }, hp: 0.6, dmg: 1, spd: 3.2, ai: 'ranged', el: 'fire', r: 0.28, res: { fire: 0.75, cold: -0.25 }, pcol: '#ff7a2f' },
  hound: { name: 'Hellhound', spr: 'hound', pal: { h: '#8a2a1f' }, hp: 1.1, dmg: 1.2, spd: 3.4, ai: 'charger', el: 'fire', r: 0.32, res: { fire: 0.5 } },
  demon: { name: 'Pit Demon', spr: 'demon', pal: { d: '#9a2a22', h: '#e0d2b0', y: '#ffd23a' }, hp: 3, dmg: 2, spd: 2.2, ai: 'melee', el: 'fire', r: 0.42, scale: 1.4, xp: 2, res: { fire: 0.5 } },
  cultist: { name: 'Cultist', spr: 'mage', pal: { p: '#6a1f2a', s: '#c9b08a', y: '#ff7a2f' }, hp: 1, dmg: 0.9, spd: 2.2, ai: 'summoner', el: 'fire', r: 0.32, pcol: '#ff4a8a', summon: 'imp', xp: 1.5 },
  bloat: { name: 'Bloat', spr: 'bloat', pal: { g: '#8a9a4a', p: '#d8c84a' }, hp: 1.2, dmg: 2.4, spd: 2.6, ai: 'exploder', el: 'pois', r: 0.36 },
  shade: { name: 'Shade', spr: 'ghost', pal: { w: '#7a5ac8' }, hp: 0.9, dmg: 1.05, spd: 3.4, ai: 'melee', el: 'light', r: 0.32, res: { phys: 0.15 } },
  voidmage: { name: 'Void Mage', spr: 'mage', pal: { p: '#3a2a6a', s: '#8ad0ff', y: '#b46cff' }, hp: 1, dmg: 1.15, spd: 2.3, ai: 'ranged', el: 'light', r: 0.32, pcol: '#b46cff' },
  horror: { name: 'Horror', spr: 'demon', pal: { d: '#4a2a6a', h: '#b46cff', y: '#8fdc4a' }, hp: 3.4, dmg: 2.1, spd: 2.4, ai: 'charger', el: 'pois', r: 0.42, scale: 1.4, xp: 2 },
  necro: { name: 'Necromancer', spr: 'mage', pal: { p: '#2a3a3a', s: '#d9d2bd', y: '#8fdc4a' }, hp: 1.1, dmg: 0.9, spd: 2.1, ai: 'summoner', el: 'pois', r: 0.32, pcol: '#8fdc4a', summon: 'skel', xp: 1.5 },
};
const THEMES = [
  { name: 'The Crypt', floor: ['#3b3a40', '#34333a', '#42414a'], wall: ['#5a5964', '#3f3e48', '#6f6e7c'], pool: ['rat', 'rat', 'skel', 'skel', 'archer', 'zombie', 'bat'], rare: ['necro'] },
  { name: 'Gnawed Caverns', floor: ['#40342a', '#382d24', '#4a3d30'], wall: ['#6a5744', '#4a3c2e', '#806a52'], pool: ['spider', 'spider', 'goblin', 'goblin', 'shaman', 'slime', 'bat'], rare: ['ogre'] },
  { name: 'The Frozen Vault', floor: ['#33414c', '#2c3943', '#3c4c58'], wall: ['#6a8496', '#4a6070', '#86a2b4'], pool: ['wolf', 'frozen', 'frozen', 'wraith', 'wraith', 'skel', 'archer'], rare: ['yeti'] },
  { name: 'The Hellforge', floor: ['#40282a', '#372224', '#4b2f30'], wall: ['#7a3a34', '#532622', '#964a40'], pool: ['imp', 'imp', 'hound', 'hound', 'bloat', 'cultist', 'zombie'], rare: ['demon'] },
  { name: 'The Abyss', floor: ['#2e2840', '#272238', '#372f4c'], wall: ['#5a4a86', '#3d3260', '#7260a6'], pool: ['shade', 'shade', 'voidmage', 'bloat', 'hound', 'necro', 'wraith', 'spider'], rare: ['horror', 'demon', 'yeti'] },
];
const BOSSES = [
  { name: 'The Bone King', spr: 'boneking', pal: { w: '#e6dfc8', y: '#e0b23c' }, hp: 24, dmg: 1.9, spd: 2.3, el: 'phys', scale: 2.3, r: 0.7, moves: ['summon', 'volley'], summon: 'skel', pcol: '#e6dfc8' },
  { name: 'Broodmother', spr: 'spider', pal: { b: '#3a2a34' }, hp: 32, dmg: 2.1, spd: 2.8, el: 'pois', scale: 2.5, r: 0.75, moves: ['summon', 'charge', 'pools'], summon: 'spider', pcol: '#8fdc4a' },
  { name: 'The Frost Lich', spr: 'mage', pal: { p: '#5a8ab0', s: '#e9f3ff', y: '#7fd4ff' }, hp: 34, dmg: 2.2, spd: 2.2, el: 'cold', scale: 2.2, r: 0.65, moves: ['nova', 'volley', 'teleport'], pcol: '#7fd4ff', ranged: 1 },
  { name: 'The Pit Lord', spr: 'demon', pal: { d: '#b0281c', h: '#1a1210', y: '#ffd23a' }, hp: 44, dmg: 2.4, spd: 2.4, el: 'fire', scale: 2.6, r: 0.8, moves: ['slam', 'volley', 'charge'], pcol: '#ff7a2f' },
];
const ELITE_MODS = {
  swift: { name: 'Swift', desc: 'moves fast' }, mighty: { name: 'Mighty', desc: 'hits harder' }, vamp: { name: 'Vampiric', desc: 'heals on hit' },
  molten: { name: 'Molten', desc: 'explodes on death' }, frost: { name: 'Glacial', desc: 'frost pulses' }, shock: { name: 'Charged', desc: 'sparks when struck' },
  shield: { name: 'Shielded', desc: 'turns invulnerable' }, tele: { name: 'Blinking', desc: 'teleports' }, regen: { name: 'Undying', desc: 'regenerates' },
};
// What each kind of off-hand does, and how it is looked after. Care runs from 0 to 100 and wears down with use; at 40 or more the item is "kept" and its second line works too.
// Care is given at camp with one tap and costs nothing: it is a small ritual, not a tax. verb: the button; done: what the game says; low: the warning when it slips under 40.
const OFFH = {
  shield: { does: 'Blocks blows outright.', kept: 'Polished: a blocked blow dazzles the attacker for a moment.', verb: 'Polish', state: ['Dull', 'Polished'], done: 'You work the rag until the boss shines.', low: 'Your shield has gone dull. Polish it at camp.', wear: 4 },
  bracer: { does: 'Turns aside 1 blow in 7, halving it, and you strike back.', kept: 'Oiled: the strike back hits twice as hard.', verb: 'Oil', state: ['Stiff', 'Oiled'], done: 'Oil worked into every strap and hinge.', low: 'Your vambraces are stiff. Oil them at camp.', wear: 5 },
  pal: { does: 'A hound fights beside you and takes a blow meant for you every 8 seconds.', kept: 'Fed: it guards you every 5 seconds and bites harder.', verb: 'Feed', state: ['Hungry', 'Fed'], done: 'Gone in three bites. The tail has not stopped.', low: 'Your companion is hungry. Feed it at camp.', wear: 6 },
  ward: { does: 'A barrier soaks damage up to a fifth of your life and returns when the fighting stops.', kept: 'Attuned: when the barrier breaks it bursts, hurting and chilling everything near.', verb: 'Attune', state: ['Faint', 'Attuned'], done: 'You breathe with it until the hum matches your pulse.', low: 'Your ward has drifted out of tune. Attune it at camp.', wear: 12 },
  tome: { does: 'Strengthens skills and deepens mana.', kept: 'Studied: every skill you cast gives back a sixth of its mana.', verb: 'Study', state: ['Unread', 'Studied'], done: 'An hour by the fire with the hard chapters.', low: 'Your tome wants study. Read it at camp.', wear: 0.6 },
};
const SHRINES = {
  power: { name: 'Shrine of Fury', desc: '+50% damage', col: '#ff5a3a' }, guard: { name: 'Shrine of Stone', desc: '-50% damage taken', col: '#b9b3a5' },
  fortune: { name: 'Shrine of Fortune', desc: '+100% magic and gold find', col: '#f4d24a' }, haste: { name: 'Shrine of Gales', desc: '+30% move and attack speed', col: '#8fdc4a' },
  wisdom: { name: 'Shrine of Lore', desc: '+50% experience', col: '#6f9bff' },
};

/* ---- 8x8 pixel art ---- */
const SPR = {
  hero: '..hhhh../.hhhhhh./..fkfk../..ffff../.cbbbbc./.fbllbf./..b..b../..k..k..',
  skel: '..wwww../.wkwwkw./..wwww../...ww.../.wwwwww./.w.ww.w./...ww.../..w..w..',
  boneking: '.y.yy.y./.yyyyyy./.wkwwkw./..wwww../wwwwwwww/w.wwww.w/..wwww../..w..w..',
  zombie: '..gggg../..gkgk../..gggg../.ttttggg/.tttt.../..tttt../..t..t../..k..k..',
  rat: '......../......../.....b.b/..bbbbbb/.bbbbbkb/tbbbbbbb/t.b..b../........',
  bat: '......../b......b/bb.bb.bb/bbbbbbbb/.bbkbkb./..bbbb../...bb.../........',
  spider: '......../b.b..b.b/.bbbbbb./bbbkbkbb/.bbbbbb./b.bbbb.b/b.b..b.b/........',
  goblin: '......../e.gggg.e/.egkgke./..gggg../.gllllg./..llll../..g..g../..k..k..',
  ogre: '..oooo../.okooko./.oommoo./oolllloo/oolllloo/o.llll.o/..oo.oo./..kk.kk.',
  slime: '......../......../..ssss../.skssks./ssssssss/ssssssss/ssssssss/.ssssss.',
  ghost: '..wwww../.wwwwww./.wkwwkw./.wwwwww./.wwwwww./.wwwwww./.w.ww.w./........',
  hound: '......../......h./.....hhh/hhhhhhkh/.hhhhhhh/.hhhhhh./.h..h.h./........',
  imp: '.r....r./..rrrr../w.rkkr.w/wwrrrrww/w.rrrr.w/...rr.../..r..r../........',
  demon: 'h......h/hh.dd.hh/.dddddd./.dykkyd./dddddddd/dd.dd.dd/...dd.../..dd.dd.',
  mage: '...pp.../..pppp../..kyyk../.pppppp./.pppppps/.pppppps/.pppppp./pppppppp',
  bloat: '..gggg../.gggggg./ggkggkgg/gggggggg/ggpggpgg/gggggggg/.gggggg./..g..g..',
  // props
  chest: '......../.yyyyyy./ybbbbbby/ybbyybby/yyyyyyyy/ybbbbbby/ybbbbbby/yyyyyyyy',
  barrel: '..bbbb../.bddddb./byyyyyyb/bddddddb/bddddddb/byyyyyyb/.bddddb./..bbbb..',
  shrine: '...ss.../..sggs../..sggs../...ss.../..ssss../.ssssss./.ssssss./ssssssss',
  stairs: 'kkkkkkkk/kddddddk/kdkkkkdk/kdkddkdk/kdkdkkdk/kdkddddk/kdkkkkkk/kddddddd',
  bag: '..y..y../...yy.../..bbbb../.bbbbbb./bbbyybbb/bbbbbbbb/bbbbbbbb/.bbbbbb.',
  // item icons
  sword: '......mm/.....mmm/....mmm./h..mmm../.hmmm.../..hm..../.h.h..../h.......',
  axe: '....mm../...mmmm./..hmmmmm/..h.mmmm/.h...mm./.h....../h......./h.......',
  mace: '....mmm./...mmmmm/...mmmmm/...mmmm./..h.mm../.h....../h......./h.......',
  dagger: '......../.....mm./....mmm./...mmm../.hhmm.../..hh..../.h.h..../........',
  spear: '.....mmm/.....mmm/....hmm./...h..../..h...../.h....../h......./........',
  staff: '....ggg./....gwg./....ggg./...h..../..h...../.h....../h......./h.......',
  shield: '.mmmmmm./mhhmmhhm/mhhmmhhm/mmmmmmmm/mhhmmhhm/.mhmmhm./..mmmm../...mm...',
  tome: '.hhhhhh./hmmmmmmh/hmggggmh/hmgwwgmh/hmggggmh/hmmmmmmh/hwwwwwwh/.hhhhhh.',
  helm: '..mmmm../.mmmmmm./mmmmmmmm/mmhhhhmm/mh.hh.hm/mm.mm.mm/mm.mm.mm/........',
  chest_i: 'mm....mm/mmm..mmm/mmmmmmmm/.mmhhmm./.mmhhmm./.mmmmmm./.mmmmmm./.mm..mm.',
  gloves: '......../.m.m.m../.m.m.m../.mmmmm.m/.mmmmmmm/.mmmmmm./..hhhh../..hhhh..',
  boots: '..mm..../..mm..../..mm..../..mm..../..mmm.../..mmmmm./..mmmmmm/..hhhhhh',
  amulet: '.h....h./h......h/h......h/.h....h./..h..h../...mm.../..mggm../...mm...',
  ring: '...gg.../..gwwg../...mm.../..m..m../.m....m./.m....m./..m..m../...mm...',
  gem: '......../..gggg../.gwgggg./gwgggggg/gggggggg/.gggggg./..gggg../...gg...',
  potion: '...ww.../...hh.../...mm.../..mrrm../.mrwrrm./.mrrrrm./.mrrrrm./..mmmm..',
  coin: '......../..yyyy../.yywwyy./.ywyyyy./.yyyyyy./.yyyyyy./..yyyy../........',
};
SPR.bracer = SPR.gloves; SPR.pal = SPR.hound; SPR.ward = SPR.gem;      // pixel-mode stand-ins for the newer off-hands

const BASEPAL = { k: '#140f0d', w: '#f1ead8', f: '#e0b08a', m: '#aab0b8', h: '#6a4a2a', g: '#4ad0c0', y: '#e0b23c', r: '#d8352f', l: '#3a2a1a', b: '#7a5a3a', d: '#4a3622', s: '#8a8a94', t: '#5a4a3a' };

/* ---- phase 1: runes, sets, events ---- */
// three runes per active skill, open from floor 6 for any skill the hero knows; each changes the skill's shape
const RUNES = {
  cleave: [['rend', 'Rend', 'Enemies hit bleed for the same damage again over 4s.'], ['wave', 'Shockwave', 'Also sends a wave through everything ahead for 120% damage.'], ['round', 'Full Circle', 'Cleave sweeps all the way around you.']],
  leap: [['quake', 'Aftershock', 'The ground keeps shaking for 3s: 60% damage every half second.'], ['bound', 'Bound', 'Costs no mana and recharges 40% faster.'], ['ring', 'Shock Ring', 'Landing sends eight shockwaves rolling outward.']],
  warcry: [['rally', 'Rallying Cry', 'Also heals 30% of your life.'], ['dread', 'Dread Howl', 'Enemies caught are slowed and take 25% more damage for 6s.'], ['pull', 'War Drum', 'Pulls enemies in close instead of pushing them away.']],
  whirl: [['vortex', 'Vortex', 'Drags nearby enemies into the blades.'], ['pyre', 'Pyre', 'The spin deals fire damage and sets enemies burning.'], ['hunt', 'Hunting Spin', 'You spin toward the nearest enemy and chase it.']],
  dash: [['backstab', 'Backstab', 'Your next strike within 3s always crits for double damage.'], ['trail', 'Cinder Trail', 'Leaves a line of fire for 3s: 40% damage every half second.'], ['double', 'Double Dash', 'Dashes again at once, straight at the nearest enemy.']],
  knives: [['pierce', 'Razor Wind', 'Knives pass through every enemy in their path.'], ['cone', 'Focused Throw', 'All twelve knives fly in a tight cone at your target.'], ['return', 'Boomerang', 'The knives fly out, then come back to you, cutting again.']],
  flurry: [['rush', 'Blood Rush', '+4% life steal while the flurry lasts.'], ['tempest', 'Tempest', 'Each strike arcs lightning to another enemy for 50% damage.'], ['round', 'Whirling Blades', 'Strikes hit all around you. Shots fly three ways.']],
  trap: [['cluster', 'Cluster', 'Drops three traps instead of one.'], ['frost', 'Frost Trap', 'Deals cold damage and freezes for 2s when it bursts.'], ['lure', 'Lure', 'The trap draws nearby enemies toward it before it bursts.']],
  fireball: [['volley', 'Volley', 'Throws three fireballs in a spread, each for 60% of the damage.'], ['napalm', 'Napalm', 'Leaves burning ground for 4s: 35% damage every half second.'], ['bounce', 'Ricochet', 'After it bursts, the fireball bounces on to the nearest other enemy.']],
  nova: [['shatter', 'Shatter', 'Frozen enemies that die burst in ice for 100% damage.'], ['rime', 'Rime Guard', 'You take 40% less damage for 4s after casting.'], ['aim', 'Frost Bloom', 'The nova blooms around your target, not around you.']],
  chain: [['overload', 'Overload', 'Each jump hits 15% harder than the last.'], ['conduit', 'Conduit', 'Restores 4 mana for every enemy struck.'], ['web', 'Storm Web', 'Strikes every enemy near you at once instead of jumping.']],
  meteor: [['shower', 'Shower', 'Three smaller meteors fall around the target, each for 45% of the damage.'], ['comet', 'Comet', 'Deals cold damage and freezes for 2s.'], ['follow', 'Homing', 'The meteor follows your target until it lands.']],
};
// Six sets, one for each pair of schools. Bonuses at two and three pieces change how skills work; none adds plain numbers.
const SETS = {
  pyre: { name: 'Pyreguard', sch: ['might', 'sorcery'], pieces: { helm: 'Pyreguard Helm', gloves: 'Pyreguard Gauntlets', boots: 'Pyreguard Sabatons' }, t2: 'Fire skills give you Iron Skin for 4s.', t3: 'Whirlwind throws a ring of Fireballs when it starts, and again every 1.5s while it spins.' },
  grave: { name: "Gravewarden's Oath", sch: ['might', 'conjure'], pieces: { helm: "Gravewarden's Visage", chest: "Gravewarden's Plate", shield: "Gravewarden's Wall" }, t2: 'War Cry fires up your minions too, and mends them fully.', t3: 'Leap Slam pulls your minions to where you land, and each makes a free attack.' },
  fool: { name: 'Stormdancer', sch: ['finesse', 'sorcery'], pieces: { boots: 'Stormdancer Slippers', amulet: 'Stormdancer Charm', ring: 'Stormdancer Loop' }, t2: 'Rolling gives you +30% Speed for 3s.', t3: 'Every roll casts Chain Lightning.' },
  blood: { name: 'Bloodmoon Rites', sch: ['might', 'finesse'], pieces: { chest: 'Bloodmoon Harness', gloves: 'Bloodmoon Claws', ring: 'Bloodmoon Band' }, t2: 'Shadow Dash ends in a free Cleave.', t3: 'Leap Slam lands with a Fan of Knives.' },
  night: { name: "Nightstalker's Pack", sch: ['finesse', 'conjure'], pieces: { gloves: "Nightstalker's Grips", boots: "Nightstalker's Tread", amulet: "Nightstalker's Fang" }, t2: 'Shadow Dash brings your minions with you, and each strikes where you stop.', t3: 'Your minions share your Blade Flurry, and their kills make Shadow Dash ready again.' },
  archon: { name: "Archon's Regalia", sch: ['sorcery', 'conjure'], pieces: { helm: "Archon's Circlet", tome: "Archon's Codex", ring: "Archon's Seal" }, t2: 'Your minions strike with the element of your last spell: fire, cold or lightning.', t3: 'Each Fireball, Frost Nova, Chain Lightning or Meteor you cast makes every minion burst in that element.' },
};
MON.hoarder = { name: 'Hoarder', spr: 'goblin', pal: { g: '#e0b23c', e: '#c9962a', l: '#7a4a1a' }, hp: 7, dmg: 0, spd: 3.6, ai: 'flee', r: 0.3, xp: 5 };

/* ---- phase 2: conjuring, new monsters, hazards ---- */
SCHOOLS.conjure = { name: 'Conjuring', attr: 'vit', col: '#a878e8', blurb: 'Scales with Vitality' };
Object.assign(SKILLS, {
  raise: { school: 'conjure', name: 'Raise Skeleton', ab: 'Rs', active: 1, cd: 3, cost: 14, desc: r => `Raise a skeleton that fights beside you until it falls, hitting for ${45 + r * 7}% damage. You can hold ${2 + Math.floor(r / 2)}.` },
  wolf: { school: 'conjure', name: 'Spirit Wolves', ab: 'Wo', active: 1, cd: 14, cost: 18, desc: r => `Call 2 spirit wolves for 12s. Nothing can harm them and each bite deals ${40 + r * 7}% damage.` },
  golem: { school: 'conjure', name: 'Bone Golem', ab: 'Go', active: 1, cd: 25, cost: 28, desc: r => `Build a golem that draws enemies onto itself and slams for ${110 + r * 20}% damage. It has ${130 + r * 20}% of your life.` },
  pact: { school: 'conjure', name: 'Dark Pact', ab: 'Dp', active: 1, cd: 16, cost: 16, desc: r => `For 6s your minions deal ${40 + r * 10}% more damage and strike 40% faster. Mends them by half.` },
  soulbind: { school: 'conjure', name: 'Soulbind', ab: 'Sb', desc: r => `Take ${r * 4}% less damage while a minion stands.` },
  gravemight: { school: 'conjure', name: 'Grave Might', ab: 'Gm', desc: r => `Minions deal ${r * 10}% more damage.` },
  legion: { school: 'conjure', name: 'Undying Legion', ab: 'Ul', desc: r => `Minions have ${r * 20}% more life and mend ${r}% of it each second.` },
  reap: { school: 'conjure', name: 'Reaping', ab: 'Re', desc: r => `Each kill by a minion restores ${r * 2} mana and ${(r * 0.5).toFixed(1)}% of your life.` },
});
Object.assign(RUNES, {
  raise: [['archer', 'Bone Archers', 'Skeletons fight with bows from range.'], ['burst', 'Volatile', 'A skeleton that falls explodes for 150% damage.'], ['brute', 'Bone Brute', 'Raises one big skeleton with twice the life and damage. You hold one, two at rank 5.']],
  wolf: [['pack', 'Pack', 'Calls three wolves instead of two.'], ['frost', 'Frostfang', 'Bites deal cold damage and chill.'], ['maul', 'Maul', 'Each bite also hits everything around the target.']],
  golem: [['magma', 'Molten Core', 'Burns everything near it for 40% damage every half second.'], ['bulwark', 'Bulwark', 'You take 20% less damage while the golem stands.'], ['drop', 'Golem Drop', 'The golem crashes down on your target and slams at once.']],
  pact: [['feast', 'Feast', 'While it lasts, every minion hit heals you 1% of your life.'], ['nova', 'Death Pulse', 'Each minion releases a pulse for 100% damage.'], ['charge', 'Onslaught', 'Your minions leap to your target at once.']],
});
ORIGINS.conjurer = { name: 'Gravecaller', blurb: 'Lets the dead do the dying. Every body raised is one more blade.', attr: { str: 4, dex: 4, int: 5, vit: 11 }, gear: ['staff', 'tome'], skill: 'raise', pal: { h: '#5a3a7a', b: '#7a4aa8', c: '#3a2450' } };
const ALLY = {
  skel: { spr: 'skel', pal: { w: '#9fe0d0' }, r: 0.3, spd: 4.3, aps: 1, scale: 1 },
  wolf: { spr: 'hound', pal: { h: '#8fd8f0' }, r: 0.28, spd: 5.6, aps: 1.7, scale: 0.95 },
  pal: { spr: 'hound', pal: { h: '#b98a5a' }, r: 0.24, spd: 5.9, aps: 1.3, scale: 0.72, _an: 'wolf', pet: 1 },      // the companion off-hand: a real hound at heel
  golem: { spr: 'ogre', art: 'golem', pal: { o: '#cfc8b0', l: '#6a5a8a' }, r: 0.45, spd: 3, aps: 0.6, scale: 1.6 },
};
ALLY.brute = Object.assign({}, ALLY.skel, { r: 0.4, spd: 4, aps: 0.85, scale: 1.4 });     // the Bone Brute rune: one big skeleton
MON.priest = { name: 'Grave Priest', spr: 'mage', pal: { p: '#c9c2a0', s: '#e0b23c', y: '#8fdc4a' }, hp: 0.9, dmg: 0.7, spd: 2.3, ai: 'healer', el: 'phys', r: 0.32, pcol: '#c9f0a0', xp: 1.5 };
MON.lurker = { name: 'Tunnel Lurker', spr: 'spider', pal: { b: '#7a2a2a' }, hp: 1.3, dmg: 1.5, spd: 3.6, ai: 'melee', lurk: 1, el: 'pois', r: 0.32, xp: 1.3 };
MON.stalker = { name: 'Snow Stalker', spr: 'hound', pal: { h: '#f1f6fa' }, hp: 1.2, dmg: 1.5, spd: 3.8, ai: 'melee', lurk: 1, el: 'cold', r: 0.32, xp: 1.3, res: { cold: 0.5 } };
MON.sapper = { name: 'Sapper', spr: 'goblin', pal: { g: '#c8553a', e: '#a8452f', l: '#2a2a2a' }, hp: 0.8, dmg: 1.2, spd: 2.6, ai: 'lobber', el: 'fire', r: 0.3 };
MON.bigslime = { name: 'Great Ooze', spr: 'slime', pal: { s: '#3f9a5a' }, hp: 2.6, dmg: 1.3, spd: 1.6, ai: 'melee', el: 'pois', r: 0.48, scale: 1.6, xp: 2, split: 'slime', res: { pois: 0.75 } };
THEMES[0].pool.push('priest'); THEMES[1].pool.push('lurker', 'sapper'); THEMES[1].rare.push('bigslime'); THEMES[2].pool.push('stalker'); THEMES[3].pool.push('sapper'); THEMES[4].pool.push('lurker', 'priest', 'sapper'); THEMES[4].rare.push('bigslime');
THEMES.forEach((t, i) => { t.haz = [null, 'pois', 'cold', 'fire', 'light'][i]; });
const MINI_A = ['Grishnak', 'Vorgul', 'Mordrek', 'Mother Grue', 'Karth', 'Bleak Anna', 'Old Thresh', 'Skarn', 'Uldra', 'Hob', 'Sister Maw', 'Ferrik'];
const MINI_B = ['Flayer', 'Unburied', 'Hollow', 'Gnawer', 'Pale', 'Butcher', 'Widowmaker', 'Ashen', 'Rotmouth', 'Cruel', 'Thrice-Dead', 'Lantern-Eater'];

/* ---- phase 3: endgame ---- */
const LVL_CAP = 40, LGEM_MAX = 20;
const pgNeed = l => 20000 + 1500 * l;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const PARAGON = { might: ['Might', '+1% damage a point'], vigor: ['Vigor', '+1% life a point'], guard: ['Guard', '+1% armor and +0.3% all resists a point'], fortune: ['Fortune', '+1.5% magic find and +2% gold find a point'] };
const LGEMS = {
  hunt: { name: "Huntsman's Eye", col: '#ff5a3a', desc: r => `+${(15 + r * 1.5).toFixed(1)}% damage to elites and bosses.` },
  mountain: { name: 'Heart of the Mountain', col: '#c9a070', desc: r => `+${10 + r}% life.` },
  storm: { name: 'Stormseed', col: '#ffe95c', desc: r => `Hits have a 15% chance to call lightning for ${100 + r * 10}% damage.` },
  grave: { name: 'Gravemind', col: '#a878e8', desc: r => `Minions deal ${15 + r * 2}% more damage.` },
  venom: { name: 'Venom Heart', col: '#8fdc4a', desc: r => `Burning, poison and bleeding deal ${20 + r * 3}% more damage.` },
  quick: { name: 'Quicksilver Tear', col: '#9fe8e0', desc: r => `+${(5 + r * 0.5).toFixed(1)}% attack speed and -${(3 + r * 0.2).toFixed(1)}% cooldowns.` },
};

/* ---- phase 4: feel ---- */
// second animation frame: row index -> replacement row
const SPR2 = {
  hero: { 6: '...bb...', 7: '...kk...' }, skel: { 7: '...ww...' }, boneking: { 7: '...ww...' }, zombie: { 6: '...tt...', 7: '...kk...' },
  rat: { 6: 't..b..b.' }, bat: { 1: '........', 2: '...bb...', 5: 'b.bbbb.b' }, spider: { 1: 'bb....bb', 6: '.bb..bb.' },
  goblin: { 6: '...gg...', 7: '...kk...' }, ogre: { 6: '.oo...oo', 7: '.kk...kk' }, slime: { 2: '........', 3: '..ssss..', 4: '.skssks.', 7: 'ssssssss' },
  ghost: { 6: '.ww..ww.' }, hound: { 6: '..h.h..h' }, imp: { 2: '..rkkr..', 4: 'wwrrrrww' }, demon: { 7: '.dd...dd' }, mage: { 6: 'pppppppp', 7: '.pppppp.' }, bloat: { 7: '...gg...' },
};
const MUTS = {
  swift: ['Fleet', 'Monsters move 25% faster.'], brittle: ['Glass', 'Monsters have 30% less life and hit 40% harder.'], volatile: ['Volatile', 'Every monster explodes when it dies.'],
  giants: ['Giants', 'Monsters are huge: 50% more life, but slower.'], drought: ['Drought', 'Your flask starts empty and will not refill.'], horde: ['Champions', 'Twice as many elites to purge.'],
};
const AMB = [
  { n: 26, col: '#d9d2bd', vx: 0.01, vy: -0.006, a: 0.22, s: 1 },      // crypt dust
  { n: 30, col: '#8fdc4a', vx: 0.004, vy: -0.02, a: 0.3, s: 1 },       // cavern spores
  { n: 60, col: '#eaf6ff', vx: -0.05, vy: 0.16, a: 0.55, s: 1.2 },     // snow
  { n: 40, col: '#ff8a3a', vx: 0.012, vy: -0.12, a: 0.7, s: 1.1 },     // embers
  { n: 34, col: '#b46cff', vx: 0.02, vy: 0.012, a: 0.45, s: 1.2 },     // void motes
];
const TINT = ['#ffb070', '#b0d090', '#80c0ff', '#ff6040', '#a070ff'];
/* ---- 3.7 Place: dressed rooms. Painted only; nothing here blocks, holds loot or has life. ---- */
// s: drawn bigger. tall: a pillar, drawn tallest. glow: [radius in tiles, colour] for the light pass. top: looks right against the back wall. corner: likes a corner.
const DRESS = {
  d_crate: {}, d_crates: {}, d_rubble: {}, d_bones: {}, d_rack: { top: 1 }, d_shelf: { top: 1 }, d_banner: { top: 1 }, d_table: {}, d_cauldron: {}, d_well: { s: 1.1 },
  d_pillar: { tall: 1, corner: 1 }, d_pillarb: {}, d_sarc: { s: 1.2, top: 1 }, d_altar: { s: 1.15, top: 1 }, d_candles: { glow: [3, '#ff963c'] }, d_urns: {},
  d_tent: { s: 1.3 }, d_fire: { glow: [3.6, '#ff963c'] }, d_stalag: { corner: 1 }, d_shroom: { glow: [1.8, '#8fdc4a'] },
  d_ice: { glow: [1.4, '#9fd8ff'], corner: 1 }, d_icepillar: { tall: 1, corner: 1 }, d_drift: {}, d_knight: { s: 1.15 },
  d_anvil: {}, d_furnace: { s: 1.2, glow: [3, '#ff7a2f'], top: 1 }, d_cage: { s: 1.1 }, d_chains: {},
  d_obelisk: { tall: 1, glow: [2, '#8a6cff'], corner: 1 }, d_crystal: { glow: [1.4, '#8a6cff'] }, d_spire: {}, d_idol: { s: 1.1 },
};
// Room kinds per zone. wall: standing pieces for tiles beside a wall. mid: one piece or decal for the room's centre. floor: decals scattered anywhere.
const ROOMS = [
  [{ k: 'chapel', mid: 'g_runner', wall: ['d_altar', 'd_candles', 'd_candles', 'd_pillar', 'd_banner'], floor: ['g_web', 'g_cracks'] },
    { k: 'tomb', wall: ['d_sarc', 'd_sarc', 'd_urns', 'd_pillarb', 'd_candles'], floor: ['g_web', 'g_bones', 'g_cracks'] },
    { k: 'ossuary', wall: ['d_bones', 'd_bones', 'd_urns', 'd_rubble'], floor: ['g_bones', 'g_stain', 'g_web'] },
    { k: 'store', wall: ['d_crate', 'd_crates', 'd_shelf', 'd_rack'], floor: ['g_grate', 'g_web'] }],
  [{ k: 'goblin camp', mid: 'd_fire', wall: ['d_tent', 'd_tent', 'd_crates', 'd_rack', 'd_cauldron'], floor: ['g_straw', 'g_straw', 'g_bones'] },
    { k: 'grotto', mid: 'd_well', wall: ['d_shroom', 'd_shroom', 'd_stalag', 'd_stalag'], floor: ['g_moss', 'g_moss', 'g_puddle'] },
    { k: 'den', wall: ['d_bones', 'd_stalag', 'd_rubble'], floor: ['g_bones', 'g_stain', 'g_web', 'g_web'] },
    { k: 'store', wall: ['d_crate', 'd_crates', 'd_table'], floor: ['g_straw', 'g_puddle'] }],
  [{ k: 'frozen hall', wall: ['d_icepillar', 'd_icepillar', 'd_knight', 'd_drift'], floor: ['g_ice', 'g_snow', 'g_snow'] },
    { k: 'ice cave', wall: ['d_ice', 'd_ice', 'd_drift', 'd_rubble'], floor: ['g_ice', 'g_ice', 'g_snow'] },
    { k: 'archive', mid: 'g_rug', wall: ['d_shelf', 'd_shelf', 'd_table', 'd_ice'], floor: ['g_snow', 'g_cracks'] },
    { k: 'treasury', wall: ['d_crates', 'd_knight', 'd_banner', 'd_drift'], floor: ['g_ice', 'g_grate'] }],
  [{ k: 'smithy', wall: ['d_furnace', 'd_anvil', 'd_rack', 'd_crates', 'd_cauldron'], floor: ['g_scorch', 'g_scorch', 'g_grate'] },
    { k: 'prison', wall: ['d_cage', 'd_cage', 'd_chains', 'd_bones'], floor: ['g_stain', 'g_bones', 'g_grate'] },
    { k: 'slag pit', wall: ['d_chains', 'd_rubble', 'd_anvil'], floor: ['g_lava', 'g_lava', 'g_scorch'] },
    { k: 'store', wall: ['d_crate', 'd_crates', 'd_chains', 'd_table'], floor: ['g_scorch', 'g_grate'] }],
  [{ k: 'ritual', mid: 'g_runes', wall: ['d_obelisk', 'd_obelisk', 'd_candles', 'd_idol'], floor: ['g_rift'] },
    { k: 'shattered', wall: ['d_spire', 'd_spire', 'd_crystal', 'd_rubble'], floor: ['g_rift', 'g_rift', 'g_cracks'] },
    { k: 'shrine', wall: ['d_idol', 'd_crystal', 'd_crystal', 'd_banner'], floor: ['g_runes', 'g_stain'] },
    { k: 'ruin', wall: ['d_pillarb', 'd_rubble', 'd_bones', 'd_obelisk'], floor: ['g_cracks', 'g_bones', 'g_rift'] }],
];
// the boss lair's pillars, and the decal under the boss, per zone
const DRESS_TALL = ['d_pillar', 'd_pillar', 'd_icepillar', 'd_pillar', 'd_obelisk'], DRESS_LAIR = [null, null, null, 'g_lava', 'g_runes'];
// how much of the bottom of each zone's lip tile (t{z}_ke) is the lit front edge, measured on the cut tiles
const CAP_LIP = [0.2, 0.2, 0.26, 0.19, 0.26];
// the camp painting's stations, entered by eye from screenshots: [tab, label, centre x %, centre y %, width %, height % of the scene, the system that must be open].
// The whole box is the button; its name plate hangs from its foot. A station whose system is not open yet is not there at all.
const CAMP_SPOTS = [['forge', 'Forge', 18, 27, 26, 30, 'forge'], ['trade', 'Trader', 80, 32, 33, 34, 'trade'], ['bag', 'Pack', 35, 46, 20, 14], ['stash', 'Stash', 13, 64, 25, 21], ['chron', 'Chronicle', 81, 60, 24, 27], ['hall', 'Trophies', 51, 24, 18, 16, '', 'feats']];   // 3.8: the eighth item names a modal (the trophy hall); shown only when the hall exists and holds a trophy

/* ---- refinement: tutorial, guide, feats ---- */
const VERSION = '3.13.0';
const GUIDE = [
  ['Controls', `<p><b>Touch.</b> Drag anywhere to move. Strike swings, the four runes are skills, Roll dodges, the flask heals. Tap the small map to enlarge it.</p><p><b>Keys.</b> WASD or arrows move, Space strikes, Shift rolls, 1 to 4 are skills, Q drinks, E takes stairs, B bag, C hero, K skills, Esc pauses.</p><p><b>Gamepad.</b> Left stick moves, A strikes, RT rolls, X Y B and RB are skills, LB drinks, D-pad up takes stairs, Start pauses. In menus the D-pad moves, A selects, B backs out and the bumpers change tab.</p>`],
  ['Fighting', `<p>Your hero strikes on their own when an enemy is in reach. Skills cost mana and have cooldowns. All damage, skills and minions included, comes from your weapon.</p><p><b>Roll</b> makes you untouchable for a moment and is ready again in about a second. A <b>red arc</b> warns that a monster is about to swing, a <b>red line</b> that it will charge, and a <b>circle on the ground</b> that a blast is coming.</p><p>The <b>flask</b> heals about half your life and cures poison and burning. It regains a charge every 14 kills and refills on each new floor.</p><p><b>Melee weapons</b> take 15% less damage and each swing that lands restores 2 mana.</p>`],
  ['Attributes', `<p>Attributes are quiet scaling. With <b>Auto</b> on (the switch in Hero) your points go where your build needs them.</p><p><b>Strength</b> raises sword, axe, mace and Might damage, and adds armor.</p><p><b>Dexterity</b> raises dagger, spear and Finesse damage, critical chance, attack speed and dodge.</p><p><b>Intellect</b> raises staff and Sorcery damage, and mana.</p><p><b>Vitality</b> raises life and Conjuring damage.</p><p>You gain 5 attribute points and 1 skill point a level, up to level 40. After that, experience earns paragon points with no limit.</p>`],
  ['Damage and ailments', `<p><b>Physical</b> damage is reduced by armor. The four elements are reduced by their resists, which cap at 75%, and armor also takes a third of its usual share off elemental hits.</p><p><b>Fire</b> sets enemies burning. <b>Cold</b> chills and slows; some skills freeze outright. <b>Lightning</b> shocks, so the enemy takes 25% more damage. <b>Poison</b> stacks and lingers.</p><p>Monsters use the same elements on you. Check a zone's monsters and bring the matching resist.</p>`],
  ['Loot', `<p>Gear comes in grades. <b>Common</b> is scrap. <b style="color:#6f9bff">Magic</b> has one stat line. <b style="color:#f4d24a">Rare</b> has two or three and is the backbone of your gear. <b style="color:#ff8b2b">Legendary</b> carries a power that changes how a skill works. <b style="color:#3fd070">Set</b> pieces join two schools when you wear them together.</p><p>Every piece says one word against what you wear: <b style="color:#8fdc4a">Upgrade</b>, <b style="color:#e8584a">Downgrade</b> or <b style="color:#e0b23c">Different</b>, which means it is your call. Under it are Damage and Toughness. Tap Details for the rest.</p><p>Each floor gives a handful of pieces, at least one of them Rare, mostly rolled for your hero. Legendaries come every few floors.</p>`],
  ['Forge and gems', `<p><b>Salvage</b> turns gear into materials; you can do it from the start and the materials keep. The <b>Forge</b> opens on floor 8. <b>Temper</b> adds 8% damage or armor a level, up to +10. <b>Reroll one stat line</b> swaps a line for another kind, and binds the piece to that one line. You can raise Common to Magic and Magic to Rare. These sit under Details on an item's card.</p><p><b>Reawaken</b> lifts a legendary or set piece to your current depth for a Soul Ember. <b>Recast</b> turns a set piece into another piece of its set.</p><p><b>Gems</b> drop from floor 11 and do the same in any socket: Ruby adds damage, Sapphire adds life, Emerald adds recovery. Three of a kind join into the next grade on their own. <b>Legendary gems</b> are bought and ranked up with rift shards.</p><p>The <b>gambler</b> (from floor 17) takes Arcane Dust for a mystery piece of the slot you name. He is for filling a slot, not for finding legendaries.</p>`],
  ['Skills and runes', `<p>You start with one skill. A second comes on floor 2, and from floor 3 you spend skill points in Skills. Points you earn before then are kept. Your own school is open from the start; the other three open on floor 10.</p><p>Skills rank up to 5. From floor 6 every active skill you know takes one of three <b>runes</b> that change its shape. Swap them any time you are out of a fight. <b>Respec</b> at camp is free: every attribute and skill point comes back.</p><p><b>Talents</b> open on floor 13: every five levels pick one of three, each with an upside and a cost, and swap freely at camp. <b>Attribute points</b> are spent for you as you level unless you switch Auto off in Hero.</p><p>A <b>legendary power</b> changes a skill's rules. Salvage a legendary to keep its power in the <b>Codex</b>, and bind one Weapon, Armor and Jewel power at camp for free. The slots open at floors 10, 15 and 25.</p>`],
  ['The dungeon', `<p>A boss guards every fifth floor. <b>Elites</b> carry one or two powers named in their title; <b>mini-bosses</b> carry three and guard the stairs.</p><p><b>Hoarders</b> flee with a sack of gold and vanish after 14 seconds. <b>Cursed chests</b> start three timed waves. <b>Shrines</b> grant a minute-long blessing. A <b>cracked wall</b> that glints hides a vault: strike it.</p><p>Spike plates flash red before they fire and hurt monsters too. Vents blast their zone's element. <b>Red barrels</b> explode.</p><p>Your deeds stand in the trophy hall. Open it from the camp, or from System.</p>`],
  ['Endgame', `<p><b>Keystones</b> drop from bosses on floor 10 and deeper, mini-bosses, elites and cursed chests. From floor 18 one opens a <b>rift</b>: four minutes to kill enough to draw out the Guardian and slay it. Sealing it in time pays rift shards and unlocks the next rank.</p><p>Killing the floor 20 boss unlocks <b>Dread</b>. Each tier gives monsters 45% more life and 22% more damage, and gives you more experience, gold and magic find, with loot three levels higher.</p><p>The <b>daily trial</b> (from floor 20) is one floor, laid out the same for everyone, with a mutator that changes each day. From floor 19 you pick an <b>Ember boon</b> before each floor of a descent. <b>Hardcore</b> heroes die for good.</p>`],
];
const TOUR = [
  ['The Last Fire', 'This is your camp. Nothing can hurt you here and the game saves on its own. Pick a floor and Descend whenever you are ready; you can always start from the deepest floor you have reached.'],
  ['Bounties', 'The Bounty board pays gold and materials for hunts, and progress counts on any floor. Claim the rewards here at camp.'],
  ['Your gear', 'Tap a piece in the Bag to see its card: one word says if it beats what you wear. Salvage what you do not need into materials; they keep for the Forge. The Stash keeps gear out of your bag.'],
  ['The camp grows', 'More opens as you go deeper: the Forge and the trader on floor 8, the Codex on floor 10, gems on floor 11, and more after that. Each one tells you in a sentence when it opens.'],
  ['Build your hero', 'Hero shows your attributes. Skills holds your skills: a second one comes on floor 2, and skill points open on floor 3. If you want the details, System has a full Guide.'],
];
const FEATS = [
  ['first', 'First Blood', 'Slay a monster.', () => P.kills >= 1], ['k1000', 'Reaper', 'Slay 1,000 monsters.', () => P.kills >= 1000], ['k5000', 'Plague', 'Slay 5,000 monsters.', () => P.kills >= 5000],
  ['boss', 'Bonebreaker', 'Slay a floor boss.', () => P.bossKills >= 1], ['f10', 'Deeper', 'Reach floor 10.', () => P.maxFloor >= 10], ['f21', 'Hellwalker', 'Pass floor 20.', () => P.maxFloor >= 21], ['f30', 'Abyssal', 'Reach floor 30.', () => P.maxFloor >= 30],
  ['l20', 'Seasoned', 'Reach level 20.', () => P.level >= 20], ['l40', 'Peerless', 'Reach the level cap.', () => P.level >= LVL_CAP], ['pg10', 'Paragon', 'Reach paragon 10.', () => P.pg.lvl >= 10],
  ['leg', 'Touched by Legend', 'Wear a legendary.', () => SLOTS.some(s => P.equip[s] && P.equip[s].rar === 3)], ['set', 'Full Regalia', 'Wear three pieces of one set.', () => { const st = G.st && G.st.sets; return !!st && Object.keys(st).some(k => st[k] >= 3); }],
  ['plus', 'Master Smith', 'Temper an item to +10.', () => SLOTS.some(s => P.equip[s] && P.equip[s].plus >= 10) || P.inv.some(i => i.plus >= 10)], ['gem', 'Flawless Eye', 'Own a Perfect gem.', () => Object.keys(P.gems).some(k => k.slice(-1) === '4')],
  ['hoard', 'Thief of Thieves', 'Catch a Hoarder.', () => P.cnt.hoard >= 1], ['vault', 'Secret Keeper', 'Open a hidden vault.', () => P.cnt.vault >= 1], ['curse', 'Cursebreaker', 'Break a cursed chest in time.', () => P.cnt.curse >= 1], ['mini', 'Namekiller', 'Slay 5 mini-bosses.', () => P.cnt.mini >= 5],
  ['rift', 'Riftsealer', 'Seal a rift in time.', () => P.riftMax >= 1], ['rift10', 'Riftwalker', 'Seal a rank 10 rift.', () => P.riftMax >= 10], ['dread', 'Unafraid', 'Unlock Dread.', () => P.dreadMax >= 1], ['daily3', 'Devoted', 'Clear the daily trial 3 days running.', () => P.daily.streak >= 3],
  ['hc10', 'Fearless', 'Reach floor 10 on a hardcore hero.', () => P.hc && P.maxFloor >= 10],
];

/* ---- 3.8 the trophy hall: twenty places, each earned from records the save already keeps. f: the feats it stands for, in level order (every feat is in exactly one).
   has(): earned at all (default: any of its feats). un: the system that must be open before the place is even named. zone: a boss the hero must have come near. n(): the count line. ---- */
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
// where each trophy stands on the hall painting: [x%, y% (where it stands: its base), width%]. Entered by eye from the painting (shots/scene-hall.jpg).
const HALL_SPOTS = { pages: [23, 26.5, 12], candles: [41, 26.5, 12], sparks: [59, 26.5, 12], laurel: [77, 26.5, 12],
  skulls: [17, 42.5, 11], depth: [33.5, 42.5, 11], legend: [50, 42.5, 11], regalia: [66.5, 42.5, 11], hammer: [83, 42.5, 11],
  gem: [17, 58, 11], hunt: [33.5, 58, 11], vault: [50, 58, 11], rift: [66.5, 58, 11], hc: [83, 58, 11],
  flame: [50, 67.25, 12], crown: [10, 76.5, 13], fang: [30, 76.5, 13], phylactery: [50, 76.5, 13], horn: [70, 76.5, 13], lantern: [90, 76.5, 13] };

/* ---- talents: one keystone of three every five levels. Each has an upside and a downside. ---- */
const TALENTS = [
  { lvl: 5, opts: [['brute', 'Brute', 'Strikes deal 25% more damage. Skills cost 20% more mana.'], ['stalwart', 'Stalwart', '+25% life. You move 8% slower.'], ['quickstep', 'Quickstep', 'Roll is ready twice as fast. You take 10% more damage.']] },
  { lvl: 10, opts: [['execute', 'Executioner', '+50% damage to enemies below 30% life, 15% less to those above 70%.'], ['secondwind', 'Second Wind', 'The flask holds 2 more charges, but each heals 25% less.'], ['momentum', 'Momentum', '+40% damage for 2s after a roll, 10% less the rest of the time.']] },
  { lvl: 15, opts: [['warded', 'Warded', '+25% to all resists. 20% less armor.'], ['bloodlust', 'Bloodlust', 'Every kill heals 4% of your life. Your life no longer regenerates.'], ['flow', 'Arcane Flow', 'Skills cost 40% less mana. Cooldowns are 15% longer.']] },
  { lvl: 20, opts: [['slayer', 'Giant Slayer', '+30% damage to elites, mini-bosses and bosses. 10% less to the rest.'], ['crowd', 'Crowd Breaker', '+25% damage with three or more enemies close, 15% less with fewer.'], ['glass', 'Glass Cannon', '+30% damage. 20% less life.']] },
  { lvl: 25, opts: [['thick', 'Thick Skin', 'Take 15% less damage. You move 10% slower.'], ['evasive', 'Evasive', '+15% chance to dodge. 20% less armor.'], ['retaliate', 'Retaliation', '+30% damage for 3s after you are hit. You take 10% more damage.']] },
  { lvl: 30, opts: [['overcharge', 'Overcharge', '+60% critical damage. 3% less critical chance.'], ['precision', 'Precision', '+10% critical chance. 30% less critical damage.'], ['relentless', 'Relentless', '+20% attack speed. Skills cost 25% more mana.']] },
  { lvl: 35, opts: [['soulfire', 'Soulfire', 'Cooldowns are 25% shorter. Skills cost 25% more mana.'], ['juggernaut', 'Juggernaut', '+40% armor. Your roll takes 50% longer to recover.'], ['warlord', 'Warlord', 'Your minions deal 40% more damage. You deal 15% less.']] },
  { lvl: 40, opts: [['undying', 'Undying', 'Once per floor, a killing blow leaves you at 30% life. The flask holds one less charge.'], ['avatar', 'Avatar', '+15% damage, +15% life and +8% move speed. The flask heals 30% less.'], ['conqueror', 'Conqueror', '+30% damage. You take 15% more damage.']] },
];
// Armor shown on the hero: material by item level, with legendary and set pieces in their own colors.
const GEAR_MAT = [[6, '#8a6a44', '#5e4630'], [12, '#8f98a3', '#5f6770'], [18, '#c3cfdc', '#7d8896'], [24, '#55648c', '#343f5e'], [30, '#c9a646', '#8a6e24'], [999, '#4a3350', '#2a1c30']];

/* ---- glossary: tap any stat or term in a menu to see what it means ---- */
const TIPS = {
  'toughness': ['Toughness', 'How much punishment you can take before dying. It is your Life, scaled up by armor, resistances, dodge and block, with recovery and move speed counted in. Item cards compare it against what you wear.'],
  'attack damage/s': ['Attack damage per second', 'What your basic strikes deal each second: weapon damage, times attack speed, with your attribute bonus and average critical hits counted in.'],
  'attack': ['Attack', 'Your basic strike damage per second. On an item card it shows how much the piece would raise or lower it.'],
  'skill power': ['Skill power', 'The base damage your skills and minions work from. It comes from your weapon\'s damage per hit, not its speed, so slow heavy weapons favor skills.'],
  'skills': ['Skills', 'On an item card: how much the piece would raise or lower your skill power, the number skills and minions scale from.'],
  'weapon damage': ['Weapon damage', 'The damage range of one hit with your weapon, before attribute and critical bonuses.'],
  'attacks/s': ['Attacks per second', 'How often you strike. It comes from the weapon type, attack speed bonuses and Dexterity.'],
  'attack speed': ['Speed', 'Raises how often you strike. Spinning blades, Whirlwind and your minions strike faster with it too.'],
  'critical chance': ['Critical chance', 'The chance for any hit, strike or skill, to be critical. Capped at 60%.'],
  'critical damage': ['Critical damage', 'How hard a critical hit lands compared with a normal one. 150% is the base.'],
  'life steal': ['Life steal', 'A share of the damage you deal, with strikes and skills but not minions, comes back as life. One hit can restore at most 8% of your life.'],
  'life per hit': ['Life per hit', 'Life restored each time a strike lands, however much damage it does.'],
  'cooldown': ['Cooldown reduction', 'Shortens the wait before a skill can be used again. Capped at 40%.'],
  'stun chance': ['Stun chance', 'The chance for a hit to stun an enemy for most of a second. Bosses shrug off much of it.'],
  'life regen': ['Life regeneration', 'Life restored every second, in and out of fights. Vitality adds to it.'],
  'mana regen': ['Mana regeneration', 'Mana restored every second. Intellect adds to it, and melee strikes that land restore 2 more.'],
  'life': ['Life', 'Your health, the red bar. At zero you die. It comes from level, Vitality and gear.'],
  'mana': ['Mana', 'Spent to use skills, the blue bar. It comes from level, Intellect and gear.'],
  'armor': ['Armor', 'Reduces physical damage, and takes a third of that share off elemental damage. The percentage shown is the cut against monsters on your current floor; the same armor is worth less the deeper you go. Capped at 75%.'],
  'dodge': ['Dodge', 'The chance to avoid a hit completely. Dexterity adds to it. Capped at 40%.'],
  'block': ['Block', 'With a shield, the chance to stop a hit completely. Capped at 50%.'],
  'close quarters': ['Close quarters', 'Fighting with a melee weapon means taking hits, so melee heroes take 15% less damage from everything.'],
  'thorns': ['Thorns', 'Physical damage dealt back to anything that hits you in melee.'],
  'fire resist': ['Fire resistance', 'Cuts fire damage by this percentage. Capped at 75%. The Hellforge, floors 16 to 20, is mostly fire.'],
  'cold resist': ['Cold resistance', 'Cuts cold damage by this percentage. Capped at 75%. The Frozen Vault, floors 11 to 15, is mostly cold.'],
  'lightning resist': ['Lightning resistance', 'Cuts lightning damage by this percentage. Capped at 75%. Goblin shamans use it, and the Abyss from floor 21 is full of it.'],
  'poison resist': ['Poison resistance', 'Cuts poison damage by this percentage. Capped at 75%.'],
  'all resist': ['All resistances', 'Adds to fire, cold, lightning and poison resistance at once.'],
  'resist': ['Resistances', 'Each one cuts damage of its element by that percentage, up to 75%. Armor does little against elements, so resistances matter more the deeper you go.'],
  'magic find': ['Magic find', 'Raises the odds that a drop is Magic, Rare, Legendary or a Set piece. It does not make more items drop.'],
  'gold find': ['Gold find', 'Raises how much gold monsters and chests drop.'],
  'move speed': ['Movement speed', 'How fast you walk. Capped at +60%.'],
  'movement': ['Movement speed', 'How fast you walk. Capped at +60%.'],
  'experience': ['Experience', 'Raises experience from kills. After level 40 it fills the paragon bar instead.'],
  'strength': ['Strength', 'Raises damage with swords, axes and maces and with Might skills, by 1% a point. Every 2 points add 1 armor.'],
  'dexterity': ['Dexterity', 'Raises damage with daggers and spears and with Finesse skills, by 1% a point. Also adds critical chance, attack speed and dodge.'],
  'intellect': ['Intellect', 'Raises damage with staves and with Sorcery skills, by 1% a point. Each point adds 3 mana and a little mana regeneration.'],
  'vitality': ['Vitality', 'Each point adds 6 life and a little life regeneration. Raises Conjuring and minion damage by 1% a point.'],
  'paragon': ['Paragon', 'After level 40, experience earns paragon levels with no limit. Each gives a point for Might, Vigor, Guard or Fortune, and they can be reset for free.'],
  'skill damage': ['Skill damage', 'Raises the damage of all skills and minions. It does not affect basic strikes.'],
  'might skills': ['Might skills', 'Raises the damage of Might skills, or adds a rank to each Might skill you have learned. Gear adds at most 2 ranks to a school.'],
  'finesse skills': ['Finesse skills', 'Raises the damage of Finesse skills, or adds a rank to each Finesse skill you have learned. Gear adds at most 2 ranks to a school.'],
  'sorcery skills': ['Sorcery skills', 'Raises the damage of Sorcery skills, or adds a rank to each Sorcery skill you have learned. Gear adds at most 2 ranks to a school.'],
  'conjuring skills': ['Conjuring skills', 'Raises the damage of Conjuring skills and minions, or adds a rank to each Conjuring skill you have learned. Gear adds at most 2 ranks to a school.'],
  '% critical': ['Critical', 'One stat for critical hits: each point is 1% more chance to land one and 4% more critical damage.'],
  '% speed': ['Speed', 'Raises how often you strike. Spinning blades, Whirlwind and your minions strike faster with it too.'],
  'damage': ['Damage', 'Raises all the damage you deal: strikes, skills and minions.'],
  'forge': ['Forge', 'Opens on floor 8. Where gear is improved: temper for raw power, reroll a stat line, add sockets, and reawaken legendaries. Tap a piece, then Details, to see what can be done to it.'],
  'gold': ['Gold', 'Buys gear and flask upgrades from the trader and pays for forge work. Sell gear at camp for more.'],
  'scrap': ['Scrap', 'Plain gear falls as scrap, and salvaging Magic gear gives more. The forge uses it for tempering.'],
  'arcane dust': ['Arcane Dust', 'Comes from salvaging Magic and Rare gear. Used to reroll stat lines and raise items, and the gambler takes it.'],
  'veiled crystal': ['Veiled Crystal', 'Comes from salvaging Rare gear and better. Used for sockets, rerolling lines on Rare items and the higher forge work.'],
  'soul ember': ['Soul Ember', 'Comes from salvaging Legendary and Set pieces. Reawakening a favorite to your current depth costs one.'],
  'keystone': ['Keystones', 'Dropped by bosses from floor 10, mini-bosses, elites and cursed chests. From floor 18 one opens a rift from camp.'],
  'rift shard': ['Rift shards', 'Earned by sealing rifts and clearing the daily trial. They buy legendary gems and rank them up.'],
  'item level': ['Item level', 'How deep an item comes from. Higher levels roll bigger damage, armor and stat lines.'],
  'legendary': ['Legendary', 'Orange gear with two strong stat lines and a power that changes how a skill works. The power is not counted in Damage or Toughness, so a new one always reads Different.'],
  'set': ['Set pieces', 'Green gear from floor 15. Each of the six sets joins two schools; wearing two and three pieces unlocks bonuses that change how skills work.'],
  'codex': ['Codex of Embers', 'Salvaging a legendary writes its power here for good. Bind one Weapon, one Armor and one Jewel power and they work whatever you wear. The slots open at floors 10, 15 and 25, and binding is free at camp.'],
  'iron skin': ['Iron Skin', 'A short blessing from some powers and sets: you take 30% less damage while it lasts.'],
  'rare': ['Rare', 'Yellow gear with two stat lines, three from floor 16. The backbone of your gear.'],
  'magic': ['Magic', 'Blue gear with one stat line: a small, clear bump.'],
  'common': ['Common', 'Plain gear with no stat lines. From floor 3 it falls as scrap. The forge can raise a piece to Magic.'],
  'socket': ['Sockets', 'From floor 11, holes that take gems. Gems come out for free, and they move across when you equip a replacement.'],
  'temper': ['Temper', 'Adds 8% damage or armor to an item per level, up to +10. Costs gold and scrap.'],
  'reroll': ['Reroll', 'Swaps one stat line you choose for another kind. After that, only that same line can be rerolled on the piece.'],
  'stat line': ['Stat lines', 'Swaps one stat line you choose for another kind. After that, only that same line can be rerolled on the piece.'],
  'reawaken': ['Reawaken', 'Lifts a Legendary or Set piece to your current depth so it never has to be retired. Costs a Soul Ember.'],
  'recast': ['Recast', 'Turns a Set piece into a different piece of the same set.'],
  'salvage': ['Salvage', 'Breaks an item into forge materials. Any gems in it come back to you.'],
  'upgrade': ['Upgrade', 'Green: on balance the piece gives at least 3% more Damage and Toughness than what you wear.'],
  'different': ['Different', 'Yellow: about the same as what you wear, or it carries or costs a legendary power or set piece, or it changes how you fight. Your call.'],
  'downgrade': ['Downgrade', 'Red: on balance the piece is at least 3% worse than what you wear.'],
  'ember-touched': ['Ember-touched', 'From floor 16, a piece can come Ember-touched: one of its stat lines is half again as strong.'],
  'recovery': ['Recovery', 'One stat for staying alive: each point gives a little life every second, life on every hit, and mana every second.'],
  'loot filter': ['Loot filter', 'Turns drops you do not want into scrap as they fall. It never hides a Legendary or a Set piece.'],
  'auto-equip': ['Auto-equip', 'Puts a piece on by itself only when it is no worse on Damage and on Toughness and better on one, and moves your gems across. It never costs you a power, a set piece or a locked piece.'],
  'respec': ['Respec', 'Free at camp: every attribute point, skill point and rune comes back for you to spend again.'],
  'locked': ['Lock', 'A locked piece cannot be salvaged or sold, and auto-equip will not replace it while you wear it.'],
  'talents': ['Talents', 'From floor 13, every five levels you choose one of three keystones. Each has an upside and a cost. Swap them freely at camp.'],
  'rune': ['Runes', 'From floor 6 every active skill you know takes one of three runes that change its shape. Swap them any time out of a fight.'],
  'dread': ['Dread', 'Unlocked by killing the floor 20 boss. Each tier gives monsters 45% more life and 22% more damage, and gives you more experience, gold, magic find and higher-level loot.'],
  'rift': ['Rifts', 'A timed floor opened with a keystone: kill enough to draw out the Guardian and slay it within four minutes. Sealing one pays rift shards and unlocks the next rank.'],
  'daily trial': ['Daily trial', 'From floor 20, one floor a day, laid out the same for everyone, with a mutator that changes daily. Clearing it pays rift shards.'],
  'bount': ['Bounties', 'Hunts that pay gold and materials. Progress counts on any floor, and a new one replaces each you claim.'],
  'hardcore': ['Hardcore', 'A hardcore hero dies for good. There is no second attempt.'],
  'stash': ['Stash', 'Storage at camp for gear you want to keep out of your bag.'],
  'flask': ['Flask', 'Heals about half your life over a moment and cures poison and burning. It regains a charge every 14 kills and refills on each new floor.'],
  'floor': ['Floors', 'Each floor is deeper and harder than the last. A boss guards every fifth. You can start a descent from any floor up to your deepest.'],
  'feats': ['Feats', 'One-time achievements. They are for bragging rights only.'],
  'monsters slain': ['Records', 'A running tally for this hero.'],
};

/* ---- the Codex: powers taken out of legendary items and kept for good. Three slots, one for each kind of item. ---- */
// [class, name, where its powers come from, max floor that opens the slot]
const CODEX_SLOTS = [['W', 'Weapon', 'from weapons, shields and tomes', 10], ['A', 'Armor', 'from helms, chests, gloves and boots', 15], ['J', 'Jewel', 'from amulets and rings', 25]];
function relicClass(power) { const L = LEGEND_BY_POWER[power]; if (!L) return null; const g = BASES[L.base].g; return g === 'A' || g === 'J' ? g : 'W'; }
