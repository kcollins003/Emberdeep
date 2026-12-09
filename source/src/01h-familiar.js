/* ============ 3.15 Familiars: words and tables (Fable). Logic lives in 03k-familiar.js. Numbers here are starting values for Opus to tune by measurement. ============ */
// A familiar is a creature that walks with the hero. It is not an item and takes no gear slot. One walks with you; the rest wait at camp.
// rar: how often a stray of this kind turns up (weights in FAM_RARITY). role: one word for the card. sig: the thing only this kind does.
// rest: the resting place drawn at camp for it. body: which accessory anchors to use (quad, bird, low).
const FAM_RARITY = { 0: ['Common', 60], 1: ['Uncommon', 27], 2: ['Rare', 10], 3: ['Fabled', 3] };   // name, weight
const FAM_KINDS = {
  hound:  { name: 'Hound',        rar: 0, role: 'Guard',     body: 'quad', sig: 'Takes a blow meant for you every {cd} seconds.',                         rest: 'a straw bed by the fire' },
  rat:    { name: 'Cave Rat',     rar: 0, role: 'Scavenger', body: 'low',  sig: 'Fetches gold and scrap from across the room, and sniffs out one hidden cache a floor.', rest: 'a nest in a split crate' },
  crow:   { name: 'Crow',         rar: 0, role: 'Scout',     body: 'bird', sig: 'Flies ahead: the next room is drawn on your map, and elites in it are marked. Marked foes take {v}% more damage.', rest: 'a perch on the stall post' },
  toad:   { name: 'Bog Toad',     rar: 1, role: 'Poisoner',  body: 'low',  sig: 'Spits every {cd} seconds: the target is poisoned and slowed.',             rest: 'a bucket of pond water' },
  fox:    { name: 'Ember Fox',    rar: 1, role: 'Burner',    body: 'quad', sig: 'Whatever strikes you is set alight. Its own bite burns.',                   rest: 'a den of furs under the forge' },
  owl:    { name: 'Barn Owl',     rar: 1, role: 'Sage',      body: 'bird', sig: 'Hoots every {cd} seconds: your next skill costs nothing and cools {v}% faster.', rest: 'a beam above the Chronicle' },
  wolf:   { name: 'Frost Wolf Cub', rar: 2, role: 'Hunter',  body: 'quad', sig: 'Bites chill. A chilled foe it bites again is frozen for a moment.',        rest: 'a hide rug away from the fire' },
  cat:    { name: 'Bone Cat',     rar: 2, role: 'Survivor',  body: 'quad', sig: 'Once a descent, a blow that would kill you leaves you at {v}% life instead. It wakes again at camp.', rest: 'a cushion on a barrel' },
  beetle: { name: 'Brass Beetle', rar: 2, role: 'Bulwark',   body: 'low',  sig: 'Every {cd} seconds it gives you a shell worth {v}% of your life. While the shell holds, it taunts.', rest: 'a warm flat stone' },
  drake:  { name: 'Drakeling',    rar: 3, role: 'Breath',    body: 'quad', sig: 'Breathes a cone of fire every {cd} seconds. Burning foes that die near it burst.', rest: 'a nest of coals in a brazier' },
};
// Temperament: one per familiar. Changes how it behaves, and one small number.
const FAM_TEMPER = {
  bold:  ['Bold',  'Charges first and fights far from you. Bites 15% harder.'],
  wary:  ['Wary',  'Stays at your heel. Its signature comes back 15% sooner.'],
  greedy:['Greedy','Wanders to anything that glitters. 10% more gold found.'],
  loyal: ['Loyal', 'Comes to your side when you are hurt. You take 4% less damage while it lives.'],
  feral: ['Feral', 'Picks the weakest foe and does not let go. 25% more damage to foes under half life.'],
  keen:  ['Keen',  'Watches what you watch. 6% more critical chance against its target.'],
};
// Traits: a familiar has 1 (Common), 2 (Uncommon) or 3 (Rare, Fabled). Drawn without repeats from its kind's list and the shared list.
const FAM_TRAITS = {
  // shared
  hardy:    ['Hardy',       'Comes back {v}% sooner when it falls.'],
  quick:    ['Quick',       'Moves and bites 15% faster.'],
  packmate: ['Pack-minded', 'Your other summons deal 8% more damage.'],
  nose:     ['Good Nose',   'Chests and caches show on the map from farther off.'],
  lucky:    ['Lucky',       'One find in twenty is one grade better.'],
  healer:   ['Licks Wounds','Out of a fight, you mend 1% of your life a second while it is near.'],
  hoarder:  ['Hoarder',     'Carries one extra flask charge for you.'],
  nightEye: ['Night-eyed',  'You see 1 tile farther in the dark.'],
  // by kind
  h_block:  ['Shield-trained', 'Its guard also stuns the attacker.',           'hound'],
  h_howl:   ['Howler',         'When it guards, foes nearby are slowed.',      'hound'],
  r_teeth:  ['Gnawer',         'Bites cut armour for 4 seconds.',              'rat'],
  r_key:    ['Light-fingered', 'Sometimes comes back with a keystone.',        'rat'],
  c_peck:   ['Eye-pecker',     'Marked foes miss one blow in five.',           'crow'],
  c_omen:   ['Omen-reader',    'Echoes and omens show on the map.',            'crow'],
  t_bloat:  ['Bloated',        'Its poison spreads when the target dies.',     'toad'],
  t_tongue: ['Long Tongue',    'Pulls a far foe to you every 12 seconds.',     'toad'],
  f_kindle: ['Kindler',        'Burning foes take 10% more from your skills.', 'fox'],
  f_trail:  ['Ember Trail',    'Leaves fire where it runs.',                   'fox'],
  o_wise:   ['Old and Wise',   'You gain 6% more experience.',                 'owl'],
  o_hush:   ['Silent Wings',   'Sleeping foes stay asleep until you strike.',  'owl'],
  w_pack:   ['Pack Call',      'Its howl hastes you for 3 seconds after a kill.', 'wolf'],
  w_rime:   ['Rime-coat',      'Foes that strike it are chilled.',             'wolf'],
  k_nine:   ['Nine Lives',     'Its rescue also makes you untouchable for 2 seconds.', 'cat'],
  k_claw:   ['Bleeder',        'Its claws open wounds that bleed.',            'cat'],
  b_spike:  ['Spiked Shell',   'The shell hurts whatever strikes it.',         'beetle'],
  b_roll:   ['Roller',         'Rolls through foes when you Roll.',            'beetle'],
  d_wing:   ['Fledged',        'Its breath reaches twice as far.',             'drake'],
  d_hoard:  ['Hoard-heart',    'Its breath is stronger the more gold you carry.', 'drake'],
};
// Coats: the look. Four per kind, picked at random; the last of each is rare (1 in 12) and only looks.
const FAM_COATS = {
  hound: ['Brindle', 'Black', 'Rust', 'Ash-white'], rat: ['Grey', 'Brown', 'Pied', 'Albino'], crow: ['Black', 'Hooded', 'Rook-grey', 'White'],
  toad: ['Moss', 'Mud', 'Banded', 'Golden'], fox: ['Red', 'Cinder', 'Cross', 'Silver'], owl: ['Barn', 'Tawny', 'Sooty', 'Snow'],
  wolf: ['Grey', 'Timber', 'Blue', 'Ghost'], cat: ['Tabby', 'Black', 'Calico', 'Bone-white'], beetle: ['Brass', 'Verdigris', 'Iron', 'Gilt'],
  drake: ['Rust', 'Slate', 'Moss', 'Ember'],
};
// Names: one drawn when it joins. The player can rename.
const FAM_NAMES = ['Burr', 'Tick', 'Soot', 'Nettle', 'Pip', 'Grub', 'Ash', 'Bramble', 'Flint', 'Midge', 'Thistle', 'Cob', 'Wick', 'Rook', 'Moss', 'Hob', 'Spindle', 'Clove', 'Dusk', 'Gristle', 'Fennel', 'Knuckle', 'Marrow', 'Sprat', 'Tallow', 'Vetch', 'Whin', 'Yarrow', 'Scrap', 'Button', 'Cinder', 'Dapple'];
// Bond: 1 to 10, earned by floors cleared together. Each level strengthens the signature. Bond 4 wakes its second trick; bond 7 lets it wear a second accessory.
const FAM_BOND = { max: 10, per: 0.09, trick: 4, slot2: 7, names: ['', 'Stray', 'Wary', 'Fed', 'Following', 'Trusting', 'Loyal', 'Bonded', 'Sworn', 'Inseparable', 'Yours'] };
// Accessories: loot. One worn (two at bond 7). type decides what it is for; "fits" names the kinds it sits best on (those get the effect at 125%).
const ACC_TYPES = {
  collar: { name: 'Collar',     does: 'bite',   fits: ['hound', 'wolf', 'cat'],   names: ['Rope Collar', 'Studded Collar', 'Spiked Collar', 'War Collar'] },
  cape:   { name: 'Cape',       does: 'guard',  fits: ['fox', 'cat', 'drake'],    names: ['Rag Cape', 'Oilcloth Cape', 'Quilted Cape', 'Mantle'] },
  lenses: { name: 'Lenses',     does: 'find',   fits: ['owl', 'crow', 'rat'],     names: ['Cracked Lenses', 'Smoked Lenses', 'Brass Goggles', "Seer's Glass"] },
  bell:   { name: 'Bell',       does: 'call',   fits: ['hound', 'beetle', 'toad'],names: ['Tin Bell', 'Brass Bell', 'Silver Bell', 'Knell'] },
  bags:   { name: 'Saddlebags', does: 'carry',  fits: ['rat', 'toad', 'beetle'],  names: ['String Bag', 'Saddlebags', 'Pannier', "Smuggler's Pack"] },
  charm:  { name: 'Charm',      does: 'spell',  fits: ['owl', 'fox', 'drake', 'crow'], names: ['Bone Charm', 'Knot Charm', 'Rune Charm', 'Star Charm'] },
};
// Plain lines an accessory can roll (Uncommon 1, Rare 2, Fabled 2). {v} scales with item level like other gear.
const ACC_LINES = {
  bite:  ['Its bite deals {v}% more damage.', ['collar', 'charm']],
  haste: ['It attacks {v}% faster.', ['collar', 'bell']],
  sig:   ['Its signature comes back {v}% sooner.', ['bell', 'charm', 'lenses']],
  tough: ['You take {v}% less damage while it lives.', ['cape', 'bell']],
  back:  ['It returns {v}% sooner when it falls.', ['cape', 'bags']],
  gold:  ['{v}% more gold found.', ['bags', 'lenses']],
  find:  ['{v}% better finds.', ['lenses', 'bags']],
  flask: ['Flasks mend {v}% more.', ['bags', 'cape']],
  xp:    ['{v}% more experience.', ['lenses', 'charm']],
};
// Synergy lines: Rare and Fabled accessories carry one. Each ties the familiar to something the hero does. type: which accessory types can carry it.
const ACC_SYN = {
  pounce:   ['When you Roll, it pounces on the nearest foe for a heavy bite.',                 ['collar', 'cape']],
  element:  ['Its bite carries the element of the weapon you hold.',                           ['collar', 'charm']],
  finish:   ['It leaps at any foe you bring under a fifth of its life.',                       ['collar']],
  cover:    ['While your barrier or shell holds, it cannot be hurt, and it bites 30% harder.', ['cape']],
  shadow:   ['After you Roll, it is unseen for 3 seconds and its next bite is a critical.',    ['cape']],
  avenge:   ['When you are struck for more than a tenth of your life, its signature is ready at once.', ['cape', 'bell']],
  rally:    ['When its signature fires, your other summons attack 25% faster for 4 seconds.',  ['bell', 'charm']],
  taunt:    ['Its bell draws foes off you for 2 seconds whenever you drink a flask.',          ['bell']],
  toll:     ['Every tenth kill, the bell tolls: foes near it are stunned.',                    ['bell']],
  spotter:  ['Foes you have not struck yet take a critical from your first blow.',             ['lenses']],
  appraise: ['It marks the best piece on the floor on your map.',                              ['lenses']],
  reader:   ['Reading an echo gives you and it a short blessing.',                             ['lenses', 'charm']],
  porter:   ['It carries one more flask charge, and brings it to you when you fall under a third of your life.', ['bags']],
  fence:    ['Scrap it fetches is worth double.',                                              ['bags']],
  quarter:  ['It keeps one piece of gear safe: that piece is never dropped or lost.',          ['bags']],
  conduit:  ['Each skill you cast charges it. At five charges its next bite strikes as your last skill did, at a third strength.', ['charm']],
  echo:     ['Its signature fires twice, the second at half strength.',                        ['charm']],
  might:    ['Your Might skills make it enrage: bigger, and 40% more bite, for 5 seconds.',    ['collar', 'charm']],
  finesse:  ['Your critical hits make it strike at once.',                                     ['collar', 'lenses']],
  sorcery:  ['Foes it has bitten take 12% more from your Sorcery.',                            ['charm', 'lenses']],
  conjure:  ['It counts as two summons for everything that counts summons, and your summons share its traits at half strength.', ['bell', 'charm']],
};
// Fabled accessories: named, one power each, found rarely. fits are still honoured.
const ACC_FABLED = [
  { name: 'The Kennelmaster’s Whistle', type: 'bell',   syn: 'rally',   extra: 'A second familiar from your camp walks with you at half strength.' },
  { name: 'Collar of the First Hound',  type: 'collar', syn: 'finish',  extra: 'Its guard, spit, hoot or breath, whatever it does, also bites.' },
  { name: 'Moth-eaten Banner',          type: 'cape',   syn: 'cover',   extra: 'When it falls, you are healed for a fifth of your life.' },
  { name: 'Glass of the Long Dark',     type: 'lenses', syn: 'appraise',extra: 'The whole floor is drawn when you arrive.' },
  { name: 'The Bottomless Satchel',     type: 'bags',   syn: 'porter',  extra: 'It picks up everything it passes, and salvages what your filter would hide.' },
  { name: 'Star-on-a-String',           type: 'charm',  syn: 'echo',    extra: 'It learns a third trick from another kind of familiar, chosen when you put it on.' },
  { name: 'Bell That Rang Once',        type: 'bell',   syn: 'toll',    extra: 'When you would die, it rings: every foe on screen is stunned for 3 seconds. Once a floor.' },
  { name: 'Hunter’s Hood',         type: 'cape',   syn: 'shadow',  extra: 'It strikes first: its first bite on any foe is a critical.' },
];
// Words on screen
const FAM_TXT = {
  title: 'Familiars', tab: 'Familiar', none: 'Nothing walks with you yet. Strays turn up below. Feed one and it may follow.',
  stray: 'A stray', strayHold: 'Hold to offer food', joined: '{name} follows you now.', full: 'Your camp can keep {n}. Let one go to take this one.',
  walk: 'Walk with me', rest: 'Rest at camp', release: 'Let it go', releaseAsk: 'Let {name} go? It will not come back.', rename: 'Rename',
  wear: 'Put on', takeOff: 'Take off', fitsWell: 'Fits well: 25% stronger on this kind.', bond: 'Bond', trick: 'Second trick', trickLocked: 'Wakes at bond {n}',
  down: '{name} is down. Back in {s} s.', unlock: ['Familiars', 'Some creatures down here will follow a hand that feeds them. One walks with you. The rest wait at camp.'],
  history: 'Together', hFloors: '{n} floors walked', hDeep: 'Deepest: floor {n}', hBoss: '{n} bosses brought down', hSaved: 'Saved you {n} times', hSince: 'With you since floor {n}',
  moved: 'Your {item} is now {name}, a familiar. It no longer takes your off-hand.',
  campRest: '{name} sleeps on {rest}.',
};
