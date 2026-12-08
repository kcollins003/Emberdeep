/* ============ THE COMPANY (3.11): the roll, the shards, the Ledger, Invoke, Pell ============ */

// ---- Fixed by the planner. The writer does not change these blocks. ----
// how: 'met' (first meeting on floor 25) · 'named' (Lucky named) · 'rest' (laid to rest on floor 7) · 'token' (found on floor f)
// face: a cell of the faces atlas. sym: the picture when there is no face, and on the floor for a token. alt: the picture when sym is missing.
const ROLL = [
  { id: 'ysolde', name: 'Ysolde Varn', role: 'captain',                 how: 'met',   f: 25, face: 'ysolde', sym: 'p_lamp_lit' },
  { id: 'pell',   name: 'Pell',        role: 'clerk',                   how: 'named', f: 0,  face: 'pell',   sym: 'k_quill',  alt: 'i_tome' },
  { id: 'tam',    name: 'Tam',         role: 'shield-bearer',           how: 'rest',  f: 7,  face: 'tam',    sym: 'i_shield' },
  { id: 'wren',   name: 'Wren',        role: 'best shot, the youngest', how: 'rest',  f: 7,  face: 'wren',   sym: 'k_string', alt: 'i_ring' },
  { id: 'odo',    name: 'Odo',         role: 'cook and chirurgeon',     how: 'rest',  f: 7,  face: 'odo',    sym: 'k_knife',  alt: 'i_dagger_l' },
  { id: 'corwin', name: 'Corwin',      role: 'lamp-man',                how: 'token', f: 11, sym: 'k_flask',  alt: 'q_oil',    token: 'An empty oil flask',        place: 'path' },
  { id: 'sefa',   name: 'Sefa',        role: 'pathfinder',              how: 'token', f: 12, sym: 'k_bird',   alt: 'i_amulet', token: 'A brass bird on a cord',     place: 'deadend' },
  { id: 'brant',  name: 'Brant',       role: 'pack-man',                how: 'token', f: 11, sym: 'k_boots',  alt: 'i_boots',  token: 'A pair of boots, set down',  place: 'start' },
  { id: 'idony',  name: 'Idony',       role: "the Captain's second",    how: 'token', f: 15, sym: 'k_sword',  alt: 'i_sword',  token: 'A sword across a threshold', place: 'door' },
];
const LEDGER_FIXED = { wrong: 'These traces do not establish that.', nothing: 'Nothing answers.', stale: 'Nothing new to set beside this yet.' };
// what proves what. from: any one source is enough.
//   echo: n (found and read) · trace: [ids] · shard: [ids] (read) · boss: f (answer read) · roll: id · camp: [line ids heard] · flag: a key of P.story.lg
const CLUE_FROM = {
  oath:     { from: { echo: 5 }, sym: 'c_key', src: 'An echo, floor 5' },
  coffin:   { from: { trace: ['coffin.a.1', 'coffin.a.2', 'coffin.b.1', 'coffin.b.2'], shard: ['k01'] }, sym: 'q_coffin_open', alt: 'p_grave', src: 'Seen in the Crypt' },
  standing: { from: { echo: 3 }, sym: 'q_coffin', alt: 'p_grave', src: 'An echo, floor 3' },
  warning:  { from: { echo: 1 }, sym: 'p_stairs', src: 'An echo, floor 1' },
  candle:   { from: { echo: 2, trace: ['candle.a.1', 'candle.a.2', 'candle.b.1', 'candle.b.2'] }, sym: 'q_candle_one', alt: 'd_candles', src: 'Seen in the Crypt' },
  hands:    { from: { boss: 5 }, face: 'orrin', src: "The Bone King's answer" },
  lastpage: { from: { echo: 13 }, sym: 'k_quill', alt: 'i_tome', src: 'An echo, floor 13' },
  gloves:   { from: { shard: ['k04', 'k06', 'k08'] }, sym: 'i_gloves', src: 'A torn page' },
  atfire:   { from: { flag: 'gl' }, face: 'gambler', src: 'Heard at the fire' },
  nines:    { from: { camp: ['l_d2', 'l_s_rat', 'l_s_goblin', 'l_s_skel', 'l_b5', 'l_deaths9', 'l_deaths18', 'l_idle1', 'l_idle4', 'l_idle9'] }, sym: 'p_coin', src: 'Heard at the fire' },
  thirteen: { from: { camp: ['l_13', 'l_d13'], flag: 'n13' }, sym: 'p_stairs', src: 'Heard at the fire' },
  captain:  { from: { camp: ['l_cap1', 'l_cap2'] }, face: 'ysolde', src: 'Heard at the fire' },
};
// open: 2 = any two clues held; 'gloves' = echo 13 read + flag gl + a glove shard read. boss: the floor whose name the truth reveals.
const BOARDS = [
  { id: 'orrin', ch: 0, boss: 5, q: 'Who sealed the stair?', open: 2, clues: ['oath', 'coffin', 'standing', 'warning', 'candle', 'hands'],
    answers: ['a_orrin', 'a_keepers', 'a_king', 'a_company'], right: 'a_orrin', proof: [['oath', 'coffin'], ['oath', 'hands'], ['coffin', 'hands']] },
  { id: 'pell', ch: -1, q: 'Who is Lucky?', open: 'gloves', clues: ['lastpage', 'gloves', 'atfire', 'nines', 'thirteen', 'captain'],
    answers: ['a_pell', 'a_keeper', 'a_tam', 'a_nobody'], right: 'a_pell', proof: [['lastpage', 'gloves']] },
];
const FACT_FROM = { f_back: 5, f_asked: 1, f_bell: 4, f_lost: 9 };   // fact id -> the echo that gives it
// which truths and facts answer which lie (the first one the hero owns is used)
const LIE_BY = { h_lie1: ['orrin', 'pell', 'f_back'], h_lie2: ['f_asked'], h_lie3: ['f_bell'], h_lie4: ['f_lost', 'pell'] };
// 01c lines the reveal makes false: never picked again once Lucky is named
const PELL_RETIRE = ['l_first', 'l_cap1', 'l_cap2', 'm_idle5', 'd_idle4', 'l_idle3'];
// shards: band = floors it may lie on · at: 'monster' | 'deadend' | 'wall' · glove: carries the glove trail · face: faces atlas cell or null
const SHARD_AT = {
  k01: { band: [1, 5],   at: 'wall',    face: 'keeper' },
  k02: { band: [2, 4],   at: 'monster', face: 'keeper' },
  k03: { band: [9, 10],  at: 'deadend', face: 'ysolde' },
  k04: { band: [6, 9],   at: 'monster', face: 'pell', glove: 1 },
  k05: { band: [11, 15], at: 'wall',    face: 'wright' },
  k06: { band: [11, 14], at: 'deadend', face: 'pell', glove: 1 },
  k07: { band: [13, 14], at: 'monster', face: null },
  k08: { band: [16, 19], at: 'monster', face: 'ysolde', glove: 1 },
  k09: { band: [16, 20], at: 'wall',    face: null },
  k10: { band: [21, 24], at: 'deadend', face: 'ysolde' },
};

// ---- The writer fills everything below. ----

// The roll. detail: the person, alive. fate: how they ended (also the hook when a token is found). gone: Pell's line before he is named.
const ROLL_TEXT = {
  ysolde: { detail: 'She slept in her gloves and counted every step down. Nobody ever asked her what the count was for.',
    fate: 'Ysolde is alive. She has fed the Flame for sixty years. Her lantern is still lit.' },
  pell: { detail: 'He wrote everything down, even the week\'s pay he lost to Wren on a bet.',
    fate: 'Pell came back up the stair alone. He has sat at the Last Fire ever since.',
    gone: 'The Captain wrote: Pell is gone.' },
  tam: { detail: 'He sang at every camp. The others pretended to mind, and went quiet the night he did not.',
    fate: 'Tam set his shield across the mouth of the soft tunnel. The others got clear.' },
  wren: { detail: 'She bet on everything: the stew, the bats, how many steps to the next landing. She usually collected.',
    fate: 'Wren stayed in the soft tunnels with Tam and Odo, her bowstring still in her hand.' },
  odo: { detail: 'Cook and chirurgeon, with one knife for both trades. He cooked the bat. Nobody forgave him.',
    fate: 'Odo turned back for his kit. His knife lay with it, clean and put away.' },
  corwin: { detail: 'He trimmed the nine wicks and counted the lanterns aloud each night. He said nine long after it was not.',
    fate: 'Corwin sat down by his empty flask to trim a wick, and did not get up.' },
  sefa: { detail: 'She chalked a small bird at every turning, to find the way home. She wore the same bird in brass.',
    fate: 'Sefa walked first, as always, her brass bird at her throat. The frost took her mid-stride.' },
  brant: { detail: 'The strongest, and he carried the most. He could not read, so Pell read him his sister\'s letter every week.',
    fate: 'Brant died climbing, his boots set side by side. The cloak over him was not his.' },
  idony: { detail: 'Twenty years at the Captain\'s side, and the only one who called her Ysolde. She mended everyone\'s boots.',
    fate: 'Idony held the door, sword across the sill, so Ysolde could pass. She did not follow.' },
};
const ROLL_BOON = { name: 'The Ninth Lantern', t: 'Nine went down, and nine are written. Their light goes with you.' };

// Ten scraps, each in one hand.
const SHARDS = {
  k01: { title: 'Wedged behind a coffin in the rank', by: 'a Keeper of the first age',
    hook: 'A Keeper of the first age remembers one burial.',
    t: 'Six of us carried the First Warden to his place in the rank. Six was five too many. The coffin weighed nothing. We did not speak of it. We set it standing with the rest, facing down the stair, and we sealed it anyway.' },
  k02: { title: 'A loose leaf from the bell ledger', by: 'the bell-warden\'s hand, unsigned',
    hook: 'The bell-warden left something out of his ledger.',
    t: 'Not for the ledger. I rang it. I was nineteen. The ledger says the dead did not stop the nine, and that is true. It does not say the warden stood at the head of the stair and did not go down after them either.' },
  k03: { title: 'An order slip, folded small', by: 'the Captain\'s hand, signed Y.V.',
    hook: 'An order to the shield-bearer, written before the soft tunnels.',
    t: 'Tam. Take the soft tunnel first, and take your shield. Hold its mouth. If the eggs wake, the rest of us go round by the other way and you follow when you can. I know what I am asking. So do you. Burn this. Y.V.' },
  k04: { title: 'Torn from the clerk\'s book', by: 'the clerk\'s hand, unsigned',
    hook: 'The clerk lost a bet, and tore the page out.',
    t: 'Not for the record. Wren bet me a week\'s pay that the Captain sleeps in her gloves. I looked. She does. They are fine old work, her mother\'s, cut big even for her. Wren wants it in coin. I am tearing this page out before the Captain reads it.' },
  k05: { title: 'Scratched on the back of a tablet', by: 'a Vaultwright, off the record',
    hook: 'A Vaultwright wrote on the back what the front leaves out.',
    t: 'The tablet says we watched the frost take the army. One of us did not only watch. She ran out onto the ice with a brazier in her arms. The frost took her too, brazier and all. We voted, and left her off the tablet. I voted with them.' },
  k06: { title: 'A second page, torn out and folded', by: 'the clerk\'s hand, less steady',
    hook: 'The clerk wrote once more after his last page.',
    t: 'I wrote last page on the other one so that it would be true. The Captain\'s gloves are on my hands and they swallow them. The others are asleep. The stair up is behind me. I keep turning to look at it. I am looking at it now.' },
  k07: { title: 'Cut into a strip of boot leather', by: 'Idony, who did not write',
    hook: 'The Captain\'s second wrote one thing down, and only one.',
    t: 'I do not write. Pell writes. We woke on the thirteenth to two places empty. Ysolde looked at them as long as it takes to lace a boot. She did not look for tracks. She said one word, gone, and we walked. What I think is mine. Idony.' },
  k08: { title: 'Ysolde Varn, on a scorched leaf', by: 'Ysolde Varn',
    hook: 'She thinks of her clerk\'s cold hands.',
    t: 'I gave my clerk my gloves on the thirteenth. My mother\'s, cut big. He would not take his Captain\'s gloves until I made it an order. My hands have not been cold since the Vault. His always were. I hope they are warm, wherever they are.' },
  k09: { title: 'Scratched on a lump of slag', by: 'a forge hand, unnamed',
    hook: 'A forge hand kept a count the kings did not.',
    t: 'The kings\' book will say they stopped sending men to look below. They did not stop. They stopped sending free men. Now it is whoever owes. My brother owed two winters of coal. He came up the hatch on his own feet and has not known me since.' },
  k10: { title: 'Ysolde Varn, a page kept back', by: 'Ysolde Varn, not for the record',
    hook: 'The reason she gives the pages is not the only one.',
    t: 'I tell the pages I stay to feed it. Most nights that is true. Some nights the reason is smaller. I counted every step down. I cannot climb them again past nine empty places. Do not put this with the rest.' },
};

// The Ledger's own words: dry and exact.
const CLUE_LABEL = {
  oath: 'The First Warden\'s oath', coffin: 'The empty coffin', standing: 'Buried standing', warning: 'The carved warning',
  candle: 'The kept candle', hands: 'His burned hands',
  lastpage: 'The last page', gloves: 'The Captain\'s gloves', atfire: 'Lucky\'s gloves',
  nines: 'He counts in nines', thirteen: 'No bet on thirteen', captain: 'He says "the Captain"',
};
const ANSWERS = {
  a_orrin: 'Orrin, who guards it still', a_keepers: 'The Keepers, after their founder died',
  a_king: 'A king, buried with his crown', a_company: 'The Lantern Company, behind them',
  a_pell: 'Pell, the Company\'s clerk', a_keeper: 'A Keeper who left the vigil',
  a_tam: 'Tam, who held the tunnel', a_nobody: 'A gambler, and nothing more',
};
const TRUTHS = {
  orrin: { t: 'Orrin sealed the stair. He is the one who guards it still.',
    say: 'Entered and witnessed. You hold his name now. It weighs little, and it is not nothing.' },
  pell: { t: 'Lucky is Pell, clerk of the Lantern Company.',
    say: 'Entered and witnessed. One more of the nine is accounted for. The fire will be quieter tonight.' },
};
const FACTS = { f_back: 'One came back up.', f_asked: 'The Keepers asked.', f_bell: 'The bell was rung.', f_lost: 'The Company lost its own.' };

// Orrin, called by his name. Two are said, in either order; every one leaves the fight standing.
const BOSS_NAMED = [
  { id: 'o_named1', b: 5, at: 'named', t: 'Orrin. Yes. He swore, and I keep it.' },
  { id: 'o_named2', b: 5, at: 'named', t: 'You know me. Then you know I stay.' },
  { id: 'o_named3', b: 5, at: 'named', t: 'You felled Orrin before. The oath got up.', if: { wonMin: 1 } },
  { id: 'o_named4', b: 5, at: 'named', t: 'I struck you down before. I still must.', if: { diedMin: 1 } },
];

// The dark, answered: it concedes, and is not ashamed.
const HOLLOW_FIX = {
  h_lie1: 'One came back. I grant it. You have seen what it made of him.',
  h_lie2: 'They asked. Once, in stone. I have never needed to ask anything twice.',
  h_lie3: 'It was rung. The dead got up, and stopped no one. You are here.',
  h_lie4: 'They lost theirs. One soft tunnel at a time. I only had to wait.',
};
// The dark, when a truth was held and not spoken.
const HOLLOW_ACCUSE = {
  orrin: 'You knew his name. You carried it past him and said nothing. I noticed.',
  pell: 'You know who sits at your little fire. I lied about him. You let me.',
  fact: 'You had read the words. I unsaid them, and you let them lie.',
};

// The camp, after a naming.
const COMPANY_CAMP = [
  { id: 't_teach', who: 'merrow', t: 'You have named a true thing. The Keepers taught that a name is for saying aloud. Some places answer it.', pri: 9, if: { truthAny: 1 }, once: 1 },

  // the confession: one beat a visit, in order. No joke before the last.
  { id: 'c1', who: 'lucky', t: 'Yes. Pell, clerk to the Lantern Company. Nobody has said it in sixty years. No wager. Sit down.', pri: 8, if: { lucky: 1 }, once: 1 },
  { id: 'c2', who: 'lucky', t: 'The gloves are the Captain\'s. I never won them. She put them on me on the thirteenth floor and told me to keep writing.', pri: 8, if: { lucky: 1 }, once: 1, after: 'c1' },
  { id: 'c3', who: 'lucky', t: 'I could not go one more floor. I went up in the night, against her order, while they slept. I did not see her face.', pri: 8, if: { lucky: 1 }, once: 1, after: 'c2' },
  { id: 'c4', who: 'lucky', t: 'Brant climbed with me. I had not asked. On the way he wanted his sister\'s letter read once more. I read it walking.', pri: 8, if: { lucky: 1 }, once: 1, after: 'c3' },
  { id: 'c5', who: 'lucky', t: 'Brant died on the eleventh, at the foot of the stair. I sat with him one night. I left him my cloak and kept climbing.', pri: 8, if: { lucky: 1 }, once: 1, after: 'c4' },
  { id: 'c6', who: 'lucky', t: 'Merrow was at the top, nineteen, the bell rope still in his hands. Sixty years, and neither of us has said one word of it.', pri: 8, if: { lucky: 1 }, once: 1, after: 'c5' },
  { id: 'c7', who: 'lucky', t: 'I bet against everyone who goes down. A man who has money against you never has to hope for you.', pri: 8, if: { lucky: 1 }, once: 1, after: 'c6' },
  { id: 'c8', who: 'lucky', t: 'I stopped writing the day I came up. Today I asked Merrow for ink. Nine to one he charges me for it.', pri: 8, if: { lucky: 1 }, once: 1, after: 'c7' },

  // Merrow's side
  { id: 'cm1', who: 'merrow', t: 'He told you, then. I have known since the dusk a clerk came up that stair alone, in gloves too big.', pri: 7, if: { lucky: 1 }, once: 1, after: 'c2' },
  { id: 'cm2', who: 'merrow', t: 'Two men who ran, he up and I not down. We have shared this fire sixty years and never said so.', pri: 7, if: { lucky: 1 }, once: 1, after: 'c4' },
  { id: 'cm3', who: 'merrow', t: 'I do not judge it. I rang a bell and stayed where I stood. He at least had been down there.', pri: 7, if: { lucky: 1 }, once: 1, after: 'c6' },
  { id: 'cm4', who: 'merrow', t: 'He asked me for ink. I had some. I bought it the week he came up, and have kept it sixty years.', pri: 7, if: { lucky: 1 }, once: 1, after: 'c8' },

  // Dagna takes it the way she takes everything
  { id: 'cd1', who: 'dagna', t: 'A clerk, then. He is still Lucky to me. He still cooks on my fire, and I still tell him not to.', pri: 6, if: { lucky: 1 }, once: 1, after: 'c3' },

  // Pell on his dead: one memory of each, alive
  { id: 'pr_corwin', who: 'lucky', t: 'Corwin counted the lanterns aloud every night. He went on saying nine when there were five. None of us had the heart to correct him.', pri: 6, if: { lucky: 1, roll: 'corwin' }, once: 1 },
  { id: 'pr_sefa', who: 'lucky', t: 'Sefa chalked a bird at every turning, so we could find the way home. I followed her birds up. Every one was still there.', pri: 6, if: { lucky: 1, roll: 'sefa' }, once: 1 },
  { id: 'pr_brant', who: 'lucky', t: 'Brant could carry any two of us and could not read. I read him his sister\'s letter every week. I still have it by heart.', pri: 6, if: { lucky: 1, roll: 'brant' }, once: 1, after: 'c5' },
  { id: 'pr_idony', who: 'lucky', t: 'Idony mended my boots twice and never mentioned it. She stayed with the Captain. That is all I know, and all I will ask.', pri: 6, if: { lucky: 1, roll: 'idony' }, once: 1 },

  // idle, once the telling is done: a clerk again
  { id: 'l2_idle1', who: 'lucky', t: 'I wear the Captain\'s gloves still. Sixty years, and they have never fitted. I have stopped expecting them to.', pri: 2, if: { lucky: 1 }, after: 'c8' },
  { id: 'l2_idle2', who: 'lucky', t: 'I will not ask what you find below the thirteenth. I do not want to be told. Bring yourself back instead.', pri: 2, if: { lucky: 1 }, after: 'c8' },
  { id: 'l2_idle3', who: 'lucky', t: 'A clerk counts what is there. A gambler counts what is not. I was better at the first, once.', pri: 2, if: { lucky: 1 }, after: 'c8' },
  { id: 'l2_idle4', who: 'lucky', t: 'Merrow would not take a coin for the ink. Nine to one, and I lost. It is good to lose.', pri: 2, if: { lucky: 1 }, after: 'c8' },
];

// What the clerk writes, once he writes again. {cls} = the hero's class.
const PELL_PAGES = [
  { id: 'p1', title: 'Lantern Company, clerk\'s page, begun again',
    t: 'Sixty years since the last. My hand has forgotten the pen and the gloves do not help. So, plainly. A {cls} went down the stair this morning. I did not see how far. Back at the fire by dark, and breathing. It is enough to write. Pell, clerk.' },
  { id: 'p2', title: 'Lantern Company, clerk\'s page, the second',
    t: 'I keep the count of the {cls}\'s descents as I kept ours: day, hour down, hour back. I still lay a bet at the fire, from habit. I no longer write the odds in the margin. The margin is clean, and I can look at it. Pell, clerk.' },
  { id: 'p3', title: 'Lantern Company, clerk\'s page, the third',
    t: 'The {cls} is back at the fire again tonight. I do not know how this record ends. I did not know the last time either, and I left before it did. This time I mean to be sitting here with the pen when it does. Pell, clerk.' },
];

// His bets, after. {f} = the floor, {n} = the stake. Same rules, other words.
const BETS_PELL = {
  offer: [
    'I still say you will not see floor {f}. I would like to lose.',
    '{n} against you reaching floor {f}. Take it from me, if you can.',
    'Floor {f}. My coin says no. The rest of me is not asked.',
  ],
  take: [
    'Taken. Come back and collect it yourself.',
    'Done. I will keep your winnings by the fire.',
  ],
  win: [
    'Floor {f}. Yours, every coin. I have seldom paid out so gladly.',
    'You made floor {f}. Here. Losing sits better with me than it did.',
  ],
  lose: [
    'I was right about floor {f}. A poor thing to be right about.',
    'You owe me nothing. I only wish I had been wrong.',
  ],
  back: ['Turned back before floor {f}. No bet. I am the last to fault it.'],
  thirteen: [
    'Not the thirteenth. You know why now. Fourteen, or nothing.',
    'I still skip that floor in my book. You have read the reason. Fourteen.',
  ],
  empty: ['Nothing left to stake today. You have emptied me. I do not mind it.'],
};
