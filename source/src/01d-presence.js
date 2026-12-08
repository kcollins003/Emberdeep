/* ============ PRESENCE (3.10): boss voices, scene traces, Ysolde ahead, provenance ============ */
// Text only. Shapes and limits are fixed by STAGE310.md section 5; test/presence.py enforces them.
// The coder reads this file and never edits its text.

// Fixed by the planner. The writer does not change this block.
const BOSS_VOICE = {
  5:  { name: 'Orrin', title: 'First Warden, the Bone King', face: 'orrin', kick: "the Bone King's answer", col: '#e6dfc8' },
  15: { name: 'The Archivist', title: 'Last of the Vaultwrights', face: 'lich', kick: "the Archivist's record", col: '#bfe8ff' },
  20: { name: 'The Last Smith-King', title: 'Tyrant of the Hellforge', face: 'smithking', kick: "the last Smith-King's ledgers", col: '#ffb060' },
  25: { col: '#ffd27a' },
};
// The writer fills everything below.

// What a boss says: one line under the banner, and short toasts in the fight. Eight words at most.
const BOSS_LINES = [
  /* ---- floor 5: a good man held by duty ---- */
  { id: 'o_first', b: 5, at: 'intro', t: 'Turn back. It is all I ask.', if: { first: 1 } },
  { id: 'o_died', b: 5, at: 'intro', t: 'You died here. I took no joy.', if: { diedMin: 1, diedMax: 2 } },
  { id: 'o_died3', b: 5, at: 'intro', t: 'Again. I am sorry. I will not move.', if: { diedMin: 3 } },
  { id: 'o_strong', b: 5, at: 'intro', t: 'You have grown. The lock has not changed.', if: { stronger: 1 } },
  { id: 'o_won', b: 5, at: 'intro', t: 'I fell. A Keeper\'s watch does not end.', if: { wonMin: 1 } },
  { id: 'o_known', b: 5, at: 'intro', t: 'I was first down. Let me be last.', if: { known: 1 } },
  { id: 'o_plain', b: 5, at: 'intro', t: 'The stair is locked. I am the lock.' },
  { id: 'o_mid', b: 5, at: 'mid', t: 'Nine passed me once. I still count them.' },
  { id: 'o_low', b: 5, at: 'low', t: 'My hands still hold. So does the lock.' },
  { id: 'o_fall', b: 5, at: 'fall', t: 'Then go. Remember that I asked.' },
  { id: 'o_fall2', b: 5, at: 'fall', t: 'Again I fall. Again I will stand.', if: { wonMin: 1 } },

  /* ---- floor 15: a witness ---- */
  { id: 'a_first', b: 15, at: 'intro', t: 'A warm one. I will write you down.', if: { first: 1 } },
  { id: 'a_died', b: 15, at: 'intro', t: 'I entered your death. Now a new line.', if: { diedMin: 1, diedMax: 2 } },
  { id: 'a_died3', b: 15, at: 'intro', t: 'Your page grows long. The ink is patient.', if: { diedMin: 3 } },
  { id: 'a_strong', b: 15, at: 'intro', t: 'You are stronger. I have amended the entry.', if: { stronger: 1 } },
  { id: 'a_won', b: 15, at: 'intro', t: 'You ended me. The record kept on.', if: { wonMin: 1 } },
  { id: 'a_known', b: 15, at: 'intro', t: 'I watched an army freeze. I only wrote.', if: { known: 1 } },
  { id: 'a_plain', b: 15, at: 'intro', t: 'The ice remembers. I keep its record.' },
  { id: 'a_mid', b: 15, at: 'mid', t: 'Lanterns crossed my ice. I wrote each one.' },
  { id: 'a_low', b: 15, at: 'low', t: 'I would sooner write you than end you.' },
  { id: 'a_fall', b: 15, at: 'fall', t: 'Write it down. Someone must write it down.' },
  { id: 'a_fall2', b: 15, at: 'fall', t: 'Go below the forge. My record stops there.', if: { wonMin: 1 } },

  /* ---- floor 20: proud, and sorry for nothing ---- */
  { id: 's_first', b: 20, at: 'intro', t: 'Another thief at my forge. State your price.', if: { first: 1 } },
  { id: 's_died', b: 20, at: 'intro', t: 'You paid before. The price has not fallen.', if: { diedMin: 1, diedMax: 2 } },
  { id: 's_died3', b: 20, at: 'intro', t: 'A bad debt. You keep coming due.', if: { diedMin: 3 } },
  { id: 's_strong', b: 20, at: 'intro', t: 'Better steel. I know whose fire tempered it.', if: { stronger: 1 } },
  { id: 's_won', b: 20, at: 'intro', t: 'You closed my account. I have reopened it.', if: { wonMin: 1 } },
  { id: 's_known', b: 20, at: 'intro', t: 'Hearths in every hall. A king did that.', if: { known: 1 } },
  { id: 's_plain', b: 20, at: 'intro', t: 'Cold halls begged for fire. I sold it.' },
  { id: 's_mid', b: 20, at: 'mid', t: 'Chains are honest work. Ask any smith.' },
  { id: 's_low', b: 20, at: 'low', t: 'The foundation is unsound. I built anyway.' },
  { id: 's_fall', b: 20, at: 'fall', t: 'Read my ledgers. Every line is paid for.' },
  { id: 's_fall2', b: 20, at: 'fall', t: 'You warmed at my fire too. Remember it.', if: { wonMin: 1 } },

  /* ---- floor 25: only for a hero who comes back ---- */
  { id: 'y_died', b: 25, at: 'intro', t: 'You came back. I hoped you would not.', if: { diedMin: 1, diedMax: 2 } },
  { id: 'y_died3', b: 25, at: 'intro', t: 'Again. You frighten me more than the dark.', if: { diedMin: 3 } },
  { id: 'y_strong', b: 25, at: 'intro', t: 'Stronger. Good. It will need strong hands.', if: { stronger: 1 } },
  { id: 'y_ended', b: 25, at: 'intro', t: 'You chose. I will hold you to it.', if: { ended: 1 } },
  { id: 'y_keep', b: 25, at: 'intro', t: 'You took the watch. Show me it holds.', if: { ended: 'keep' } },
];

// What the hero notices on a trace: [trace 1, trace 2] for each variant. Eight to fifteen words.
const SCENE_LINES = {
  coffin: {
    a: ['This one was not broken into. It was broken out of.', 'These are sealed from outside. Every one faces the same way: down.'],
    b: ['Whatever was kept here left no bones behind. Nothing ever lay in it.', 'The lid lies a long way from its coffin. Nobody lifted it off.'],
  },
  candle: {
    a: ['The wax is still soft. The wick is trimmed. Someone lit this today.', 'So many stubs. There cannot be so many hands left to light them.'],
    b: ['Every stand is full. This one had to go in front of them.', 'The oldest wax is black. Nobody alive lit that. The new one, then?'],
  },
  camp: {
    n9: ['Nine places round one fire. In sixty years the goblins have touched nothing.', 'All nine were slept in. Nobody rolled the bedding up that morning.'],
    n6: ['Laid out for nine. Only six have been used.', 'Three still tied shut. Set down in their places anyway, never opened.'],
    n5: ['Nine by the cold ashes. Five show the shape of a sleeper.', 'Four bundles, cords frozen in their knots. Carried all this way and never untied.'],
    n4: ['Room made for nine at a dead fire. Four lay down.', 'Five were never unpacked. Each was still given a spot by the fire.'],
  },
  heap: {
    a: ['None of them is eaten. They are laid out by size, like goods.', 'Warm air comes up through the grate. The drag marks go under it.'],
    b: ['Every head points at the shaft. Not one has been gnawed.', 'The rope is new. The bucket was never meant for water.'],
  },
  frost: {
    a: ['No ash in the bowl. This fire did not burn out. It was taken.', 'One pace of dry stone left. Somebody was measuring how fast it comes.'],
    b: ['Ice in the bowl and no cinders. Nothing put this out. Something drew it off.', 'One stride of bare floor left between frost and flame. Someone was watching it close.'],
  },
  extract: {
    a: ['So small a flame. All this iron, and it is no bigger than a fist.', 'This chain was not cut. Each link was opened, and by hand.'],
    b: ['Everything in this room feeds on something that would fit in a lantern.', 'No blade did this. The links were bent open by fingers, patiently.'],
  },
  hatch: {
    a: ['Chained and weighted from this side. The bars are bent from the other.', 'They piled their own anvils on it. Smiths, giving up their anvils.'],
    b: ['Locked down from above. Whatever bent these bars was pushing up.', 'A column of names sent down. Beside each, the same word: empty.'],
  },
  still: {
    a: ['The lamp is dry. They wait at the edge of where its light reached.', 'It does not turn. There is nothing behind the eyes to turn.'],
    b: ['No oil left in it. Their faces are still turned to where it shone.', 'From where they stand there is nothing to see. They look anyway.'],
  },
};

// The light that keeps ahead of you on floors 16 to 24, and the three notes it leaves.
const YSOLDE_AHEAD = {
  seen: 'A lantern, far ahead. It moves off as you come.',
  oil: 'Lamp oil, left for you',
  shards: [
    { id: 'y1', band: [16, 18], title: 'Pinned under a stone, the ink still wet',
      hook: 'Fresh ink, in a captain\'s hand. It is written to you.',
      t: 'I have counted your steps since the hammers. The oil is for your lamp. Burn it going up. Every death on this stair leaves something standing in the dark, and I will not help it to one more. Turn back. I know how that sounds, from me.' },
    { id: 'y2', band: [19, 21], title: 'Weighted with an open link of chain',
      hook: 'She is thinking of the ones she came down with.',
      t: 'You are still coming. So was I. Tam would have liked you. Wren would have bet on you, and my clerk would have written it all down. The Keepers asked me to turn back, and they were right to ask. I did not listen either. Take the oil.' },
    { id: 'y3', band: [23, 24], title: 'Folded small, where the light went out',
      hook: 'Her last note before the bottom. She asks nothing of you.',
      t: 'Here is oil, while I have it. I am tired, and I am afraid of what I will do when you come. I will do it. Better to fight you than to find you standing empty. I ask nothing of you. I promise nothing.' },
  ],
};

// One line of history for each legendary power. Who made it, carried it, lost it or sold it.
const PROVENANCE = {
  ember: 'A Keeper smith quenched it in candle wax. It never quite cooled.',
  widow: 'Made for a bride of the long winters. She outlived the groom by a night.',
  storm: 'Cut from a tree that lightning chose. The carver finished it and never climbed again.',
  grave: 'A sexton dug with it through the first long winter. The ground was hard. He was harder.',
  skull: 'A goblin chief carried it up the stair once. The bell was rung. It stayed.',
  reach: 'A Keeper held it at the first stair, and liked trouble kept well away.',
  briar: 'Grown, not forged, in a hedge round a hall the winter took. The hedge still stands.',
  frostheart: 'Dug out of the ice with a man still in it. He was not asked.',
  wind: 'A messenger wore them between the last lit halls. Nobody recalls him arriving late.',
  crown: 'The Hollow has no king. Somebody called it that to fetch a better price, and did.',
  thirst: 'A ring-fighter\'s wraps, from when there were crowds. The stains came with them.',
  second: 'Taken from a drowned man who was breathing again by morning. He sold it at once.',
  leechking: 'A moneylender\'s ring. His debtors buried him wearing it, then thought better of the waste.',
  echo: 'A Keeper copied the rule into it nightly. Some pages hold the same line over again.',
  avarice: 'Merrow sold it once and bought it back at a loss. He will not say why.',
  reaper: 'It took in the last good harvest before the winters lengthened. Nothing since has satisfied it.',
  gravity: 'Hammered from a fallen star. Every plough in the valley turned to face it.',
  banner: 'Blown when a hall of the long winters would not open its gates. Nobody answered. They held.',
  cyclone: 'A weaver\'s spindle, beaten into a blade the winter her loom was burned for warmth.',
  juggernaut: 'Smith-King plate, an age old. Each gate it met is scratched inside the breast.',
  bloodprice: 'Lucky won it at cards and lost it the same night. He blames the cards.',
  recall: 'Their owner left camp by night and was found at dawn, asleep where he started.',
  orbit: 'A juggler\'s trick ring from the fairs. The fairs stopped. The knives did not.',
  frenzy: 'Polished by a duellist who fought only his reflection, and lost count of the bouts.',
  caltrops: 'A poacher wore them in the lord\'s wood. The lord\'s men learned to walk behind him.',
  assassin: 'Thrown to open a feud nobody remembers the cause of. The feud outlasted both houses.',
  deathmark: 'A judge wore it to pass sentence. It was passed down, as sentences are.',
  split: 'Charcoal-burners carried it through the dry woods. Behind them the hills smoked for a season.',
  icebound: 'A glassblower\'s hood. Her last winter, the furnace went cold with the work still in it.',
  arcloop: 'Its pages were woven, not written. The weaver worked through storms and would not say why.',
  starfall: 'Sewn for a stargazer who counted the lights overhead. Each winter she counted fewer.',
  spellblade: 'Forged for a duellist who read at the table. He was never sure which fed him.',
  manashield: 'A scholar wore it through a siege. She finished her book. The city did not last.',
  legion: 'Cast from the same pour as the Keepers\' bell. The bellfounder kept the smaller for himself.',
  alpha: 'Pulled from a wolf that led its pack down the stair. None came back up.',
  soulbond: 'Quarried whole from under the camp. The masons heard it beating and kept cutting.',
  sacrifice: 'A chirurgeon\'s knife, kept for the cut that comes when the others have failed.',
  overseer: 'Worn by a foreman of the old works. His crews never saw him without it.',
  souls: 'A gravedigger took a ring from each he buried and melted them into this.',
  rimequake: 'A herdsman crossed a frozen lake in them. The lake still shows where he trod.',
  bonefall: 'Lifted off a Keeper who was buried standing. The grave was shallower afterwards.',
  warhorn: 'Carved by a hunter the wolves raised. When she sounded it, the hounds changed sides.',
  cinderwhirl: 'Worn by a smith\'s striker who danced at the anvil. The scorch marks are his own.',
  conductor: 'Copper from a bell tower that lightning found every summer. The ringers drew lots for it.',
  starwolf: 'Hunters of the high passes stitched them. They swore their dogs ran on after dying.',
  lastbreath: 'A potter sealed her last breath in clay. The clay got up before she was buried.',
  emberpact: 'Brothers swore on a dying hearth to keep it lit. The younger managed it alone.',
  emberstep: 'A fire-walker\'s boots from the midsummer fairs. There are no midsummers now. The boots remember.',
  echoroll: 'A tumbler kept his patter in it. He said every line again, in case of laughter.',
  shatterfang: 'Wren traded a good bowstring for it, and swore she had the better bargain.',
  thornhide: 'Skinned from a boar that died in a bramble. The tanner bled more than the boar.',
  collar: 'It was buckled on a lord\'s best hound. The hound came home alone, wearing it.',
  splitfire: 'A torchbearer\'s staff from the dawn the nine went down. It was lit from theirs.',
  cinderflask: 'Odo\'s, carried down sixty years ago. Whatever he kept in it, nobody asked for more.',
  glassember: 'Blown round a coal from the Last Fire. Dagna says the glass should not have held.',
  gravecleaver: 'A Keeper\'s axe for opening old graves to make room. The graves were seldom ready.',
  stormlash: 'A fisherman\'s spear from a coast of storms. He fished the lightning, the village said.',
};

// One line for each set.
const SET_PROVENANCE = {
  pyre: 'Worn by those who stood the night watch at the Last Fire. It was never left alone.',
  grave: 'A Keeper\'s burial harness. They were sworn in it, and stood up in it afterwards.',
  fool: 'A fool danced in it on a roof in a storm, for a bet. He collected.',
  blood: 'Hunters wore it the red night the herds did not come. They hunted something else.',
  night: 'Stitched by a tracker who slept among her dogs and woke before them.',
  archon: 'Robes of office from a city that froze with its council sitting. The council is sitting still.',
};
