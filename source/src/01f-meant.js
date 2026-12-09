/* ============ WHAT IT MEANT (3.12): four boards, four answers, the world after, the slates below, the bestiary, keepsakes ============ */

// ---- Fixed by the planner. The writer does not change these blocks. ----
// what proves what, as CLUE_FROM in 01e (any one source is enough)
const CLUE_FROM2 = {
  // II · What became of the Lantern Company?
  nine:     { from: { echo: 6 },  sym: 'p_lamp_lit', src: 'An echo, floor 6' },
  bell:     { from: { echo: 4 },  sym: 'p_bell', src: 'An echo, floor 4' },
  lost:     { from: { echo: 9 },  face: 'pell', src: 'An echo, floor 9' },
  rest:     { from: { roll: ['tam', 'wren', 'odo'] }, sym: 'p_bag', src: 'The Last Camp' },
  tied:     { from: { trace: ['camp.n6.1', 'camp.n6.2', 'camp.n5.1', 'camp.n5.2', 'camp.n4.1', 'camp.n4.2'] }, sym: 'q_bedroll_tied', alt: 'p_bag', src: 'A camp gone cold' },
  calling:  { from: { echo: 10 }, face: 'ysolde', src: 'An echo, floor 10' },
  // III · Why does it grow colder as you go down?
  debt:     { from: { echo: 11 }, face: 'wright', src: 'An echo, floor 11' },
  thirst:   { from: { echo: 12 }, sym: 'p_statue', src: 'An echo, floor 12' },
  taken:    { from: { trace: ['frost.a.1', 'frost.b.1'] }, sym: 'p_brazier', src: 'Seen in the Vault' },
  warm:     { from: { echo: 13 }, face: 'pell', src: 'An echo, floor 13' },
  hour:     { from: { echo: 14 }, sym: 'p_hourglass', src: 'An echo, floor 14' },
  door:     { from: { echo: 15 }, face: 'lich', src: 'An echo, floor 15' },
  // IV · Who chained the Flame?
  brand:    { from: { echo: 17 }, face: 'smithking', src: 'An echo, floor 17' },
  sold:     { from: { echo: 18 }, face: 'ysolde', src: 'An echo, floor 18' },
  link:     { from: { echo: 19, trace: ['extract.a.2', 'extract.b.2'] }, sym: 'q_chain_end', alt: 'x_chain', src: 'Seen in the Hellforge' },
  core:     { from: { trace: ['extract.a.1', 'extract.b.1'] }, sym: 'q_core', alt: 'p_anchor', src: 'Seen in the Hellforge' },
  yield:    { from: { echo: 20 }, sym: 'i_tome', src: 'An echo, floor 20' },
  name:     { from: { camp: ['d_arc3', 'd_e17', 'd_e18'] }, face: 'smith', src: 'Heard at the fire' },
  // V · What is the Flame for?
  below:    { from: { echo: 21 }, face: 'ysolde', src: 'An echo, floor 21' },
  emptied:  { from: { echo: 22, trace: ['still.a.1', 'still.a.2', 'still.b.1', 'still.b.2'] }, sym: 'd_idol', src: 'Seen in the Abyss' },
  argument: { from: { echo: 23 }, face: 'ysolde', src: 'An echo, floor 23' },
  bars:     { from: { trace: ['hatch.a.1', 'hatch.b.1'] }, sym: 'q_hatch', alt: 'g_grate', src: 'Seen in the Hellforge' },
  empty:    { from: { echo: 20, boss: 20, trace: ['hatch.b.2'] }, face: 'smithking', src: 'The Smith-Kings\' own word' },
  feed:     { from: { echo: 24, shard: ['k10'] }, sym: 'p_lamp_lit', src: 'An echo, floor 24' },
};
// boss: the floor whose boss holds the answer (Foreseen = named before it falls; for 25, before she first kneels)
const BOARDS2 = [
  { id: 'company', ch: 1, boss: 10, q: 'What became of the Lantern Company?', open: 2, clues: ['nine', 'bell', 'lost', 'rest', 'tied', 'calling'],
    answers: ['a_wenton', 'a_turned', 'a_brood', 'a_dragged'], right: 'a_wenton',
    proof: [['lost', 'calling'], ['rest', 'calling'], ['tied', 'calling'], ['lost', 'tied'], ['rest', 'tied']] },
  { id: 'cold', ch: 2, boss: 15, q: 'Why does it grow colder as you go down?', open: 2, clues: ['debt', 'thirst', 'taken', 'warm', 'hour', 'door'],
    answers: ['a_drawn', 'a_wrights', 'a_winter', 'a_out'], right: 'a_drawn',
    proof: [['debt', 'thirst'], ['debt', 'taken'], ['debt', 'door'], ['hour', 'thirst'], ['hour', 'taken'], ['hour', 'door']] },
  { id: 'chain', ch: 3, boss: 20, q: 'Who chained the Flame?', open: 2, clues: ['brand', 'sold', 'link', 'core', 'yield', 'name'],
    answers: ['a_smiths', 'a_keepers4', 'a_wrights4', 'a_captain'], right: 'a_smiths',
    proof: [['brand', 'sold'], ['brand', 'core'], ['brand', 'name'], ['yield', 'sold'], ['yield', 'core'], ['yield', 'name'], ['brand', 'yield']] },
  { id: 'lid', ch: 4, boss: 25, q: 'What is the Flame for?', open: 2, clues: ['below', 'emptied', 'argument', 'bars', 'empty', 'feed'],
    answers: ['a_cover', 'a_hearth', 'a_bottom', 'a_free'], right: 'a_cover',
    proof: [['below', 'emptied'], ['below', 'empty'], ['argument', 'emptied'], ['argument', 'empty'], ['bars', 'emptied'], ['bars', 'empty']] },
];
// where a truth is answered. scene: a scene recipe, inside its room. boss: that floor's boss, awake or with the hero in the lair. also: plain facts answered there too.
const INVOKE_AT = {
  company: { scene: 'camp', also: ['f_lost'] },
  cold:    { scene: 'frost' },
  chain:   { scene: 'extract', boss: 20 },
  lid:     { boss: 25 },
};
// who had slept at the dead camp on each floor it can stand on (roll ids, in roll order): 9, 9, 6, 5, 4
const CAMP_ALIVE = {
  6:  ['ysolde', 'pell', 'tam', 'wren', 'odo', 'corwin', 'sefa', 'brant', 'idony'],
  8:  ['ysolde', 'pell', 'tam', 'wren', 'odo', 'corwin', 'sefa', 'brant', 'idony'],
  10: ['ysolde', 'pell', 'corwin', 'sefa', 'brant', 'idony'],
  11: ['ysolde', 'pell', 'sefa', 'brant', 'idony'],
  13: ['ysolde', 'pell', 'brant', 'idony'],
};
const LIE_BY2 = { h_lie4: ['company'] };   // added to LIE_BY: the Chapter II truth also answers "they lost no one"
// lines an ending makes false: never picked while that ending stands
const END_RETIRE = { carry: ['m_idle1', 'm_idle7', 'd_idle3'], keep: ['h_end4', 'm_end', 'd_end', 'l_end'], kindle: ['m_idle1', 'm_idle7', 'd_idle3'] };
// the slates below the Flame: the first floor each may lie on. mark: not writing (the reader shows the hero's own noticing, unsigned)
const DEEP_AT = { n1: 26, n2: 27, n3: 28, n4: 29, n5: 31, n6: 32, n7: 33, n8: 34 };
const DEEP_MARK = ['n7', 'n8'];
// bestiary: the kinds, by the zone they are listed under; and how many kills teach the second line (default 50)
const BEST_ZONE = [['rat', 'skel', 'archer', 'zombie', 'bat', 'priest', 'necro'], ['spider', 'goblin', 'shaman', 'ogre', 'slime', 'bigslime', 'lurker', 'sapper', 'egg', 'hatchling', 'hoarder'],
  ['wolf', 'frozen', 'wraith', 'yeti', 'stalker'], ['imp', 'hound', 'demon', 'cultist', 'bloat'], ['shade', 'voidmage', 'horror', 'hollow']];
const BEST_AT = { priest: 25, hatchling: 30, cultist: 30, demon: 15, voidmage: 30, hollow: 9 };
// keepsakes on the camp painting. at: [x%, y% of the object's foot, width%]. when: the rule in section 11. atlas: tried first; pic: the fallback.
const KEEPSAKES = [
  { id: 'stone',   name: "Orrin's oath stone",     pic: 'p_grave',     at: [31, 71, 7], when: 'stone' },
  { id: 'bell',    name: 'The waking bell',        pic: 'p_bell',      at: [12, 87, 9], when: 'bell' },
  { id: 'lantern', name: "Ysolde's lantern",       atlas: 'tr_lantern', pic: 'p_lamp_lit', at: [36, 26, 7], when: 'lantern', glow: 1 },
  { id: 'record',  name: "The Archivist's record", pic: 'i_tome',      at: [74, 83, 6], when: 'record' },
  { id: 'link',    name: 'An opened link',         pic: 'q_chain_end', at: [22, 49, 6], when: 'link' },
];

// ---- The writer fills everything below. ----

// The Ledger's words for chapters II to V: a chip names a thing seen, never a conclusion.
const CLUE_LABEL2 = {
  nine: 'Nine lanterns', bell: 'The bell-warden\'s ledger', lost: 'Six, and five lanterns',
  rest: 'Three laid to rest', tied: 'Bedrolls never untied', calling: 'It calls the Captain',
  debt: 'A debt being collected', thirst: 'The frozen army', taken: 'No ash, no cinders',
  warm: 'Her bare, warm hands', hour: 'The stolen hour', door: 'The Archivist\'s door',
  brand: 'The bellows brand', sold: 'Milked like a cow', link: 'A hand-opened chain',
  core: 'So small a flame', yield: 'The yield ledger', name: 'Dagna\'s family trade',
  below: 'Not the bottom', emptied: 'The emptied, standing', argument: 'Every stair goes down',
  bars: 'Bars bent from below', empty: 'Sent back empty', feed: 'She feeds it',
};
const ANSWERS2 = {
  a_wenton: 'Left their dead, and went on', a_turned: 'Turned back, and never arrived',
  a_brood: 'The brood took all nine', a_dragged: 'The risen dead dragged them back',
  a_drawn: 'The dying Flame draws fire back', a_wrights: 'The Vaultwrights built it in ice',
  a_winter: 'The long winter, sinking down', a_out: 'The Flame has already gone out',
  a_smiths: 'The Smith-Kings, to sell its fire', a_keepers4: 'The Keepers, to keep it safe',
  a_wrights4: 'The Vaultwrights, to slow its dying', a_captain: 'Captain Varn, to keep it hers',
  a_cover: 'To cover what lies beneath', a_hearth: 'To warm the world above',
  a_bottom: 'Nothing, it is only the bottom', a_free: 'To be freed, and burn unowned',
};
const TRUTHS2 = {
  company: { t: 'The Company lost three in the caverns and went on down.',
    say: 'Entered and witnessed. Nobody turned them back, and nothing dragged them. They walked on with three places empty.' },
  cold: { t: 'The Flame is dying, and it is calling its fire home.',
    say: 'Entered and witnessed. No hearth above has failed. Each was lent, and the loan is being called.' },
  chain: { t: 'The Smith-Kings chained the Flame and sold its fire.',
    say: 'Entered and witnessed. The sellers are named. The account was open for an age, and nobody settled it.' },
  lid: { t: 'The Flame is a lid, and holds down what is under it.',
    say: 'Entered and witnessed. Every question in this book was a smaller way of asking this one.' },
};

// What the hero sees when a place answers.
const INVOKE_SAY = {
  company: {
    n9: 'Nine pale names, one to a place. All nine got up from here.',
    n6: 'Six names stand in pale light and go out. Three places have none.',
    n5: 'Five names burn pale, then go out. Four places stay dark.',
    n4: 'Four names, and they go out. This is the last camp there is.',
  },
  cold: 'The flame leans and runs down the cracks like water. Behind you, stone moves.',
  cold2: 'The flame pours into the floor. At the dead brazier, the ice lets go.',
  chain: 'The bellows turn over. Vessels darken, the small flame swells, every vent goes cold.',
};
// The last Smith-King, told to his face. He is proud of it.
const SMITH_NAMED = {
  first: ['Yes. My house chained it. Say it louder.', 'An age of warm halls. That was us.'],
  again: ['You said that before. It is still mine.', 'Naming the seller does not cheapen the goods.'],
};
// The Last Lantern, when the hero says it before she can.
const YSOLDE_NAMED = {
  first: ['So you know. And you came down all the same.', 'Someone had to feed it. By then, only I remained.', 'You still want it. Knowing changes nothing. No.'],
  again: ['You said this to me before. I remember it.', 'Knowing was never the hard part. Staying was.'],
};
// The dark, when a truth was carried to where it would have been answered, and kept.
const HOLLOW_ACCUSE2 = {
  company: 'You stood among their beds knowing the end. You said nothing. Neither did they.',
  cold: 'You watched a fire taken. You knew where it went, and you let it go.',
  chain: 'You stood in their works and knew whose they were. You kept their secret too.',
  lid: 'You knew what she sat on, and let her tell it. She was so tired.',
};

// The world after each ending.
const WORLD = {
  carry: {
    stair: 'You carried it up. This is the stair as you remember it. It stands open now.',
    camp: 'It burns high and takes no wood. Nobody sits as close as they did.',
    deep: 'It is darker here than you remember. Your light does not reach as far.',
  },
  keep: {
    stair: 'You are below, at the Flame. This is how you remember coming down to it.',
    camp: 'Banked low and tended each night. One place at it is kept, and empty.',
    watch: 'Nobody waits here. This is your place now. The Flame is low, and the dark is leaning in.',
    held: 'It held. The dark draws back a little. It will need holding again.',
  },
  kindle: {
    stair: 'It is done. You walk it again in memory, and it is quieter than it was.',
    camp: 'It burns steady. No wood has gone on it since, and none is needed.',
    still: 'It stands aside from you. It does not turn its head as you pass.',
    last: 'It is whole again, and I am under it. I have nothing more to say.',
    silent: 'and has said nothing since.',
  },
};
// The dark at the Last Fire, once the Flame has been carried up.
const CAMP_DARK = [
  'I can see your fire from here now. It is a pretty thing.',
  'I am not coming up. Between any two lamps, I am already there.',
  'The weight is off. I did not climb. I did not need to.',
  'So many hearths lit. Each one has an edge. I am the edge.',
  'It burns so well. Nobody feeds it. You have all noticed. So have I.',
  'You sit facing the fire. All of you do. Your backs are to me.',
];

// The camp after an ending. c: carry · k: keep · n: kindle. Under keep, nobody speaks to a hero who is there.
const MEANT_CAMP = [
  /* ---------------- Carry it up ---------------- */
  { id: 'ec_d1', who: 'dagna', t: 'The forge has never burned so well. I have not fed it since you came up.', more: 'Fire that asks for nothing. I was raised by people who sold it. I do not trust a gift.', pri: 7, if: { ended: 'carry' }, once: 1, after: 'd_end' },
  { id: 'ec_d2', who: 'dagna', t: 'There is hammering under the floor some nights. Slow, like a striker in no hurry. I have not gone to look.', pri: 2, if: { ended: 'carry' } },
  { id: 'ec_d3', who: 'dagna', t: 'Charcoal is cheap now and I cannot use it. The forge burns without. A smith should have to pay for her heat.', pri: 2, if: { ended: 'carry' } },
  { id: 'ec_m1', who: 'merrow', t: 'I found my candle. I sit the head of the stair at night now. Eighty years old, and a vigil of one.', more: 'Nothing has come up. I am not sure I would know it if it did.', pri: 7, if: { ended: 'carry' }, once: 1, after: 'm_end_carry' },
  { id: 'ec_m2', who: 'merrow', t: 'Some nights I hear a bell. Nobody is ringing one. I get up and look all the same. Old habit.', pri: 2, if: { ended: 'carry' } },
  { id: 'ec_m3', who: 'merrow', t: 'Every hearth lit, and nobody buys lamp oil. I am glad of it. I say so each morning, until it sounds true.', pri: 2, if: { ended: 'carry' } },
  { id: 'ec_l1', who: 'lucky', t: 'I am taking bets on how long the warm lasts. The odds I give are bad, and on purpose.', more: 'I do not want anyone winning that bet. Me least of all.', pri: 7, if: { ended: 'carry' }, once: 1, after: 'l_end' },
  { id: 'ec_l2', who: 'lucky', t: 'A fire that needs no wood. I have looked for the trick. I know tricks. I cannot find this one.', pri: 2, if: { ended: 'carry' } },
  { id: 'ec_l3', who: 'lucky', t: 'Warm nights, and nobody sleeps well. I deal cards till dawn. Business has never been better. I do not like that either.', pri: 2, if: { ended: 'carry' } },
  { id: 'ec_l4', who: 'lucky', t: 'I enter the lit hearths in the record now. At night something on the stair says Pell. I do not answer.', pri: 6, if: { ended: 'carry', lucky: 1 }, once: 1, after: 'c8' },

  /* ---------------- Keep the watch ---------------- */
  { id: 'ek_d1', who: 'dagna', t: 'I keep a blade oiled for you. You will not come for it. I oil it anyway. Good work.', more: 'I am talking to an empty seat. Merrow does it too. Neither of us mentions it.', pri: 7, if: { ended: 'keep' }, once: 1 },
  { id: 'ek_d2', who: 'dagna', t: 'I bank the forge now and make small things. Hinges. Needles. Less fire teaches you where the heat ought to go.', pri: 2, if: { ended: 'keep' } },
  { id: 'ek_d3', who: 'dagna', t: 'The fire is low and it does not go out. Somebody is holding the other end of that. I know who.', pri: 2, if: { ended: 'keep' } },
  { id: 'ek_m1', who: 'merrow', t: 'Every month I lower lamp oil down the stair on a rope. It has never come back with the oil on.', more: 'I set your place at the fire each night. If you can hear this: the oil is paid for.', pri: 7, if: { ended: 'keep' }, once: 1 },
  { id: 'ek_m2', who: 'merrow', t: 'A Keeper again, at the bottom of the stair. We were taught the watch does not end. I had thought ours did.', pri: 2, if: { ended: 'keep' } },
  { id: 'ek_m3', who: 'merrow', t: 'People bank their fires now, the way we trimmed the candles. A low flame lasts. I could have told them.', pri: 2, if: { ended: 'keep' } },
  { id: 'ek_l1', who: 'lucky', t: 'People ask me for odds on the one who stayed. I give none. Some things I will not make a book on.', pri: 7, if: { ended: 'keep' }, once: 1, after: 'l_end_keep' },
  { id: 'ek_l2', who: 'lucky', t: 'Nobody sits in that seat. I have had words with three travellers about it. I won two, and the third left.', pri: 2, if: { ended: 'keep' } },
  { id: 'ek_l3', who: 'lucky', t: 'Some nights I deal a hand to your place by mistake. I leave it face down.', pri: 2, if: { ended: 'keep' } },
  { id: 'ek_l4', who: 'lucky', t: 'I knew a warden once. I woke, and her lantern was on that post. I have not touched it.', pri: 6, if: { ended: 'keep', lucky: 1 }, once: 1, after: 'c8' },

  /* ---------------- Return the sparks ---------------- */
  { id: 'en_d1', who: 'dagna', t: 'I have begun to stamp my work. The family mark. I never once used it. It can go on things now.', pri: 7, if: { ended: 'kindle' }, once: 1, after: 'd_end_kindle' },
  { id: 'en_d2', who: 'dagna', t: 'Fire that owes nobody. I bought charcoal this morning and paid for it, and that was the whole of the bargain.', pri: 2, if: { ended: 'kindle' } },
  { id: 'en_d3', who: 'dagna', t: 'The steel takes the heat differently now. Evenly. I have had to learn my own forge again. I do not mind.', pri: 2, if: { ended: 'kindle' } },
  { id: 'en_m1', who: 'merrow', t: 'A woman came up the stair at dusk and bought lamp oil. Her coin was sixty years old. I kept it.', more: 'I knew her. She did not know me. I was a boy with a rope the last time.', pri: 7, if: { ended: 'kindle' }, once: 1, after: 'm_end' },
  { id: 'en_m2', who: 'merrow', t: 'The winters end again, and the young ones have stopped doubting me. I miss it a little. Nobody argues with me now.', pri: 2, if: { ended: 'kindle' } },
  { id: 'en_m3', who: 'merrow', t: 'I still light one candle a night. Not from fear now. A thing done for sixty years does not need a reason.', pri: 2, if: { ended: 'kindle' } },
  { id: 'en_l1', who: 'lucky', t: 'A woman with a lantern walked through camp at dusk. I did not look up from my cards. She did not stop.', pri: 7, if: { ended: 'kindle' }, once: 1, after: 'l_end' },
  { id: 'en_l2', who: 'lucky', t: 'I always gave nine to one the dark would have the last word. A last word means it stops. I paid out.', pri: 2, if: { ended: 'kindle' } },
  { id: 'en_l3', who: 'lucky', t: 'Warm halls, lit hearths, full purses. People bet worse when they are happy. I should have backed you from the start.', pri: 2, if: { ended: 'kindle' } },
  { id: 'en_l4', who: 'lucky', t: 'Sixty years, and I knew her step before she reached the fire. I let it go by. Then I fetched the ink.', pri: 6, if: { ended: 'kindle', lucky: 1 }, once: 1, after: 'c8' },
];

// Pell's closing page, one for each ending. {cls} = the hero's class.
const PELL_CLOSE = {
  carry: { title: 'Lantern Company, clerk\'s page, the hearths',
    t: 'The {cls} came up carrying it. Every hearth I can see from here is lit. Ours needs no wood, and burns better than I like. I find I look at the stair more than at the fire. So the record goes on. Someone must watch. Pell, clerk.' },
  keep: { title: 'Lantern Company, clerk\'s page, the first sent down',
    t: 'The {cls} did not come up. A lantern hangs on the post tonight, and I know it by its dents. I was asleep when it was hung, as before. The place at the fire is kept. The record goes on: a page a month, lowered with the oil. Pell, clerk.' },
  kindle: { title: 'Lantern Company, clerk\'s page, the last',
    t: 'The {cls} came up, and the fire burns steady and takes no wood. Dagna\'s forge owes nobody. At dusk a woman went through the camp with a lantern. I knew the step. I did not call out. I wrote this instead. Pell, clerk. The record is closed.' },
};
// Written under seven echoes, sixty years on. Each must read true unsigned. tn: echo 13 once he is named.
const ECHO_FIX = {
  6: { t: 'A boy stood there with the bell rope in his hands and watched us do it. The page did not write him down.' },
  7: { t: 'It was the last good night, all nine of us at one fire. Nobody knew to write that down.' },
  8: { t: 'Odo did say, later. I heard it. It was left out. Some things do not get entered in a book.' },
  9: { t: 'Lost is a tidy word. They could be heard for some time. Six of us kept walking.' },
  10: { t: 'None of the rest of us heard anything. We followed her anyway. That should have been written.' },
  12: { t: 'Not my page. But I saw it take one of ours, and this is how it takes. Between one step and the next.' },
  13: { t: 'The ink did not freeze as hard as that. The hand was shaking. It is easier to blame the ink.',
    tn: 'I wrote last page to make it true, and I climbed that night. The ink was not frozen. My hand shook.' },
};

// The slates below the Flame. Six are a sounder's report. The last two are not writing.
const DEEP_NOTES = {
  n1: { title: 'A slate, wedged in the stair wall', by: 'Hask, sounder',
    hook: 'A tradesman\'s report, scratched on slate. He was let down on a chain.',
    t: 'Hask, sounder, by order of the house. Let down through the hatch on the long chain, with lamp, plumb and slates. One slate to be left at each landing. First sounding: two hundred fathoms of line, all out. It has found no floor.' },
  n2: { title: 'A slate, set square on a landing', by: 'Hask, sounder',
    hook: 'He dropped a rivet, to hear how far down it goes.',
    t: 'Second landing. Dropped a rivet to hear the depth. Counted to a hundred, slowly. It did not land. I dropped another to be sure. No draught here. The line hangs dead straight and does not swing. Lamp good. Hask.' },
  n3: { title: 'A slate, propped where a lamp stood', by: 'Hask, sounder',
    hook: 'The sounder checks his lamp, and then checks the oil.',
    t: 'Third landing. The lamp burns as it should. It lights less. I can see the flame. I cannot see my hand held beside it. I have checked the oil, and the oil is not low. I enter this as a fault in the lamp. Hask.' },
  n4: { title: 'A slate, face up on a step', by: 'Hask, sounder',
    hook: 'A debtor\'s sum, set down for safe keeping. Part of it is missing.',
    t: 'Fourth landing. So as not to lose it, I set down what I owe, and to whom. To the house: I cannot bring the sum to mind. I owed it this morning. I have cut the place for it and left it empty. Hask.' },
  n5: { title: 'A slate, lying where the stair turns', by: 'the sounder',
    hook: 'This one is signed with his trade, and nothing else.',
    t: 'Fifth landing. I went to sign and there was no name to put. It was not taken. There is no place where it was. I am in no pain and no fear. I feel well. That is the report. The sounder.' },
  n6: { title: 'A slate, left under a hanging chain', by: 'the same hand, smaller',
    hook: 'The end of the report. It asks the house for one thing.',
    t: 'They are hauling the chain. They will look me over and find nothing wrong, and they will be right. Tell the house: do not send men to look. There is nothing to see. That is what is wrong with it.' },
  n7: { title: 'A slate, scored edge to edge', by: '',
    hook: 'No words on this one. Only strokes.',
    t: 'Strokes in fives, to the very edge. Whoever made them was not counting anything.' },
  n8: { title: 'A slate, smooth on both faces', by: '',
    hook: 'A slate with nothing on it. You look twice.',
    t: 'Blank on both faces. You are sure something was cut here, a moment ago.' },
};

// The bestiary. a: what a fighter says after the first kill. b: what many kills teach.
const BESTIARY = {
  // the Crypt
  rat: { a: 'Never one. They go for the ankles, and the bite stays sore long after the rat is dead.' },
  skel: { a: 'It walks at you without hurry and does not flinch. The blade is old. The edge is not.',
    b: 'Keepers, buried standing, woken by a bell. They are not hunting you. They are keeping an oath.' },
  archer: { a: 'It keeps its distance and takes its time. You hear the string before you feel the arrow.' },
  zombie: { a: 'Slow, and careless of what you cut off. It keeps coming until nothing is left to come.',
    b: 'Not Keepers. People who came down for the Flame, long before you. Some still carry a pack.' },
  bat: { a: 'Out of the dark at head height, then gone before the swing lands. Then back again.' },
  priest: { a: 'It hangs back and mutters, and the ones you cut down stop looking cut. Kill it first.',
    b: 'A Keeper chaplain. He mends the dead because tending them is still his office.' },
  necro: { a: 'It never fights you itself. It lifts a hand and the floor gives up bones.' },
  // the Gnawed Caverns
  spider: { a: 'Fast along the walls. The bite is nothing much, and then your arm goes heavy.' },
  goblin: { a: 'Small, quick, and never alone. They strike and scatter, and they laugh while they do it.',
    b: 'What they kill, they carry off. They keep none of it. Not one bone.' },
  shaman: { a: 'It hides behind the rest and throws lightning over their heads. Your teeth ache before it lands.' },
  ogre: { a: 'The club comes down slow and the floor jumps. Be somewhere else when it does.' },
  slime: { a: 'It does not chase so much as arrive. Where it touches, leather goes soft and skin goes worse.' },
  bigslime: { a: 'Cut it apart and you have made more of it. The pieces remember which way you went.' },
  lurker: { a: 'You do not see it. The floor is a floor, and then it has you by the leg.' },
  sapper: { a: 'It throws its fire in a pot, over walls, over its own kin. Listen for the fuse.' },
  egg: { a: 'Warm to the hand, like bread. It hears a footfall. Do not stand near it and think.' },
  hatchling: { a: 'No bigger than a hand, and already biting. They come out knowing where your boots end.',
    b: 'They never stray from the warm rock. Carry one a floor higher and it stops.' },
  hoarder: { a: 'It carries more than it can run with. It still knows the way out better than you.' },
  // the Frozen Vault
  wolf: { a: 'It waits until you look away, then comes straight. Where it bites, the mail freezes first.' },
  frozen: { a: 'Rime to the eyes, and still in step. Each blow you land rings like ice on a pond.',
    b: 'Keeper grey under the rime. An army of an older age, still marching down to end it.' },
  wraith: { a: 'It hangs where the cold is worst and throws more of it. Steel finds little to bite.',
    b: 'A Vaultwright who stayed to watch. Watching is all that is left of one.' },
  yeti: { a: 'Bigger than the door it came through. It is not angry. You are in its way.' },
  stalker: { a: 'A drift that was not there before. It lets you walk past, and takes you from behind.' },
  // the Hellforge
  imp: { a: 'It spits fire from somewhere high and shrieks when you close. It is never where it shrieked.' },
  hound: { a: 'You smell the scorch first. Then it is on you, all at once, and the teeth are hot.' },
  demon: { a: 'It does not hurry and it does not tire. Plate means nothing to those claws.',
    b: 'The Smith-Kings\' own household, an age at the forge. There is a crown\'s brand under the horn.' },
  cultist: { a: 'It will not fight you. It sings to the fire, and small things climb out to do it.',
    b: 'They pray to the forge. Their fathers were paid to stoke it.' },
  bloat: { a: 'It waddles at you, swollen tight. Whatever you do to it, do it from far off.' },
  // the Abyss
  shade: { a: 'Your blade goes half through nothing. It makes no sound at all, even when you kill it.',
    b: 'Something that died on this stair and stood up again, with nothing left in it.' },
  voidmage: { a: 'It stands very still and points. What comes from its hand is not fire and not cold.',
    b: 'One the forge sent below to look. He came back up. Nothing came back in him.' },
  horror: { a: 'Too many limbs, and it uses them all at once. It crosses a room before you have turned.' },
  hollow: { a: 'It has your face and your stance. It fights the way you did the day you died.',
    b: 'It does not hate you. It is what you left here, with the wanting taken out.' },
};

// Keepsakes at the camp. Said by nobody.
const KEEPSAKE_SAY = {
  stone: 'His oath is cut in it. Merrow stood it so that "turn back" faces the stair.',
  bell: 'You carried it up. Merrow will not ring it, and will not have it moved.',
  lantern: { keep: 'Lit. Somebody trims the wick each night, and it is not you.', other: 'Lit still. It was hung here once, in another telling of this.' },
  record: 'The last pages are frozen together. They will not turn, even this close to the fire.',
  link: 'One link, opened by hand. Dagna keeps it where she cannot see it from the anvil.',
};
