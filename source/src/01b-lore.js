/* ============ STORY: the descent, its echoes, its omens and its endings ============ */
const LAST_FLOOR = 25, SPARK_MAX = 15;

// Shown once to every hero: what they were sent to do, and what to look for on the way down.
const CHARGE = [
  ['The charge', 'The hearths of the world are going out. Winters run long, and fires gutter that never guttered before. One fire still burns true: this one, at the mouth of the Emberdeep. The old tale says the First Flame fell down this pit, and that whoever carries it back up will light the world again.'],
  ['Twenty-five floors', 'That is how far down it lies. You are not the first to go. Look for what the others left behind: an echo on every floor, a scrap of someone\'s words. And watch for omens, floors where the pit itself does something strange and plays by its own rule.'],
  ['Sparks', 'Pieces of the Flame are scattered along the stair. The great beasts hold some. Omens hide others, for those who work out what the floor is asking. Each spark you carry makes you a little stronger. Keep them. They will matter at the bottom.'],
];

// Five chapters, one per zone. Each asks a question; the zone's boss holds the answer.
const CHAPTERS = [
  { n: 'I', name: 'The Crypt', from: 1, to: 5, q: 'Who sealed the stair?', a: 'His hands were burned to the bone long before he died. The Bone King was no king. He was Orrin, the first to go down for the Flame, and the first to decide that no one else should. Whatever he saw at the bottom, he came back and built an order of Keepers to hold the world away from it.' },
  { n: 'II', name: 'Gnawed Caverns', from: 6, to: 10, q: 'What became of the Lantern Company?', a: 'The brood nests where the rock is warm, and the rock is warm because something far below is burning. The Lantern Company came through here with nine lanterns and left with five. They did not turn back. By then their captain had begun to hear the Flame calling her by name.' },
  { n: 'III', name: 'The Frozen Vault', from: 11, to: 15, q: 'Why does it grow colder as you go down?', a: 'The Archivist kept the Vault\'s last record. The First Flame is dying, and as it dies it draws back every fire it ever lent. The hearths above are not failing. They are being called home. The cold is the Flame, taking a breath.' },
  { n: 'IV', name: 'The Hellforge', from: 16, to: 20, q: 'Who chained the Flame?', a: 'The Smith-Kings did. They built the forge around the First Flame and bled it for an age to light every hearth in the world. That is why it is dying. And their own ledgers admit what it was sitting on: something underneath that sends men back empty.' },
  { n: 'V', name: 'The Abyss', from: 21, to: 25, q: 'What is the Flame for?', a: 'It is a lid. Beneath it lies the Hollow, which is not a beast and not a god, only an absence that would like everything else to be absent too. The Flame was lit to hold it down. Ysolde Varn learned this sixty years ago, and stayed.' },
];

// One echo per floor, 1 to 24: [where it was found, what it says].
const ECHOES = {
  1: ['Carved above the first stair', 'Here the Stair begins. We who keep it ask one thing of you: turn back. The fire you have come for is not yours to carry.'],
  2: ['The Keepers\' rule, ninth line', 'A candle for each of our dead, kept lit by the living. When the candles outnumber the Keepers, the vigil will fail. We know this. We light them anyway.'],
  3: ['Scratched inside a coffin lid', 'They bury us standing, facing down the stair. A Keeper\'s watch does not end. It only gets quieter.'],
  4: ['The bell-warden\'s ledger', 'Rung once in my grandmother\'s time, when the goblins came up. Rung once in mine, when nine came down with lanterns and would not turn back. The dead rose both times. They did not stop the nine.'],
  5: ['The First Warden\'s oath', 'I, Orrin, went down for the Flame and came back without it. I have locked the stair behind me. Ask me why, and I will show you my hands.'],
  6: ['Lantern Company, clerk\'s page 1', 'Nine of us, nine lanterns. Captain Varn says the Keepers are a tomb guarding a hearth, and the world is too cold for manners. We broke their seal at dawn. I am to write everything down. Pell, clerk.'],
  7: ['Lantern Company, clerk\'s page 2', 'A good camp tonight. Tam sang. Wren shot a bat out of the air on a bet, and Odo cooked it, which we all regret. The rock is warm underfoot. The Captain says that means we are close. She says it every night.'],
  8: ['Lantern Company, clerk\'s page 3', 'The goblins do not eat what they kill down here. They carry it lower. Odo followed one a little way and came back grey. He will not say what the heap was for.'],
  9: ['Lantern Company, clerk\'s page 4', 'We lost Tam and Odo in the soft tunnels. The eggs hatch at a footfall. Wren would not leave them. Six of us now, and five lanterns.'],
  10: ['Lantern Company, clerk\'s page 5', 'The Captain has stopped saying we are close. She says it is calling her. Not the Company. Her. By her name.'],
  11: ['Vaultwright tablet, the first', 'We built in ice because ice remembers. Whoever comes after, read this and know: the cold is not weather. The cold is a debt being collected.'],
  12: ['Vaultwright tablet, the second', 'The Keepers of that age marched down to end it. We watched the frost take them between one step and the next. The Flame did that. It drank the warmth out of an army because it was thirsty.'],
  13: ['Lantern Company, clerk\'s last page', 'My ink freezes. Four of us. The Captain gave me her gloves and walks with her hands bare, and her hands are warm. I do not think I will write the next page. Pell.'],
  14: ['Vaultwright tablet, the third', 'We could not stop the Flame from dying, so we stole it an hour and locked the hour here. Inside it, nothing spends itself. It was the kindest thing we knew how to do. It was not enough.'],
  15: ['Cut into the Archivist\'s door', 'Every fire in the world is a thread, and all the threads run down. When it weakens, it pulls. Your hearths are not failing. They are being called home.'],
  16: ['In another hand: Ysolde Varn', 'Pell is gone, and I will not let the record stop. I am alone now. It is hot here, and I have not been warm in any way that mattered since the Vault. I can hear hammers.'],
  17: ['Branded on the bellows housing', 'BREATHE IT. BLEED IT. A hearth for every hall and a forge for every king. By order of the Smith-Kings.'],
  18: ['Ysolde Varn', 'They chained it. They built all of this to milk a fire like a cow, and every hearth I ever sat beside was lit with what they took. We were never given fire. We were sold it.'],
  19: ['Scratched beside an anchor', 'I broke one chain and it thanked me. I had not known it could. I am coming, I told it. I am coming to let you go. Y.'],
  20: ['The last Smith-King\'s ledger', 'Yield falls every year. We have lengthened the chains and deepened the bellows. Beneath the Flame the foundation is unsound. Do not send men to look. The last we sent came back empty.'],
  21: ['Ysolde Varn', 'There is no fire below the forge. I thought the Flame was the bottom of the world. It is the lid.'],
  22: ['Ysolde Varn', 'My lantern is the only light, and the dark leans on it. Things I killed an hour ago stand up at the edge of the glow, emptied. The dark does not hate us. It is simply not anything, and it would like us to stop being anything too.'],
  23: ['Ysolde Varn', 'I came to set it free. If I free it, the lid comes off. If I carry it up, the lid comes off. If I leave it chained, it dies, and the lid comes off slowly. I have walked every stair of this argument. They all go down.'],
  24: ['Ysolde Varn, last page', 'So I will stay and feed it. Oil first. Then the lantern. Then whatever of me will burn. If you are reading this, you came to take it, as I did. I will try to stop you. Forgive me. I have been alone with it a long time, and I no longer trust anyone who wants it.'],
};
const ECHO_COUNT = Object.keys(ECHOES).length;
// 3.8: whose face goes beside each echo, and each zone's boss (a picture only when the faces atlas is in)
const ECHO_FACE = { 1: 'keeper', 2: 'keeper', 3: 'keeper', 4: 'keeper', 5: 'orrin', 6: 'pell', 7: 'pell', 8: 'pell', 9: 'pell', 10: 'pell', 11: 'wright', 12: 'wright', 13: 'pell', 14: 'wright', 15: 'lich', 16: 'ysolde', 17: 'smithking', 18: 'ysolde', 19: 'ysolde', 20: 'smithking', 21: 'ysolde', 22: 'ysolde', 23: 'ysolde', 24: 'ysolde' };
const BOSS_FACE = ['boneking', 'brood', 'lich', 'pitlord', 'ysolde'];

// Omen floors: each plays by its own rule and hides one spark behind an optional goal.
const OMENS = {
  2: { id: 'vigil', name: 'The Vigil', lore: 'The Keepers kept a candle for every one of their dead. The candles are out, and the dark here is older than the stone.', rule: 'This floor is dark. Braziers stand unlit in its rooms: walk up to one to light it and push the dark back.', goal: 'Light every brazier.', done: 'The Vigil is kept. For one night the dead are counted, and at rest.' },
  4: { id: 'bell', name: 'The Waking Bell', lore: 'The dead on this floor are only sleeping. The Keepers hung a bell to wake them, should the stair ever be threatened. You are the threat.', rule: 'Everything here sleeps until you strike it or blunder into it, and the blow that wakes a sleeper hits twice as hard. Stand by the bell to ring it, and every sleeper on the floor comes for you at once. Loot is richer while it tolls.', goal: 'Ring the bell and outlive what answers.', done: 'You rang the bell and stood your ground. The dead lie down again.' },
  7: { id: 'camp', name: 'The Last Camp', lore: 'The Lantern Company made their last good camp here. Three of them never left the caverns. They have come back to the fire.', rule: 'Tam, Wren and Odo walk with you on this floor, and nothing can harm them. Somewhere here lie their remains. Stand beside one to lay that companion to rest: you lose their help, and they gain their peace.', goal: 'Lay all three to rest.', done: 'Tam, Wren and Odo are at rest. Their lantern is yours to carry.' },
  9: { id: 'hatch', name: 'The Hatchery', lore: 'The walls are soft here, and warm. Clutches line every room, and the things inside can feel a footstep.', rule: 'Egg clutches have tough shells and hatch if you linger near them, and a hatching wakes the clutches beside it. Break them first, from range or with a hard blow, and nothing comes out.', goal: 'Break clutches before they hatch.', done: 'Enough clutches broken before they woke. The nest will not recover.' },
  12: { id: 'host', name: 'The Stilled Host', lore: 'An army stands here in mid-stride under the ice: Keepers of an older age, and what they marched against. The frost took both in the same breath.', rule: 'Everything on this floor is frozen and cannot be harmed until your warmth wakes it. Walk close to a monster and it wakes hungry. Walk close to a frozen Keeper and it fights for you.', goal: 'Wake every Keeper.', done: 'The whole host woke and marched with you. Their war is finished at last.' },
  14: { id: 'hour', name: 'The Stilled Hour', lore: 'The Vaultwrights stole one hour from the dying Flame and locked it in this hall. You are standing inside it.', rule: 'Time moves only when you do. Stand still and everything stops: monsters, arrows, fire in the air. Your own wounds and cooldowns keep their own time.', goal: 'Find the hourglass and take the hour back.', done: 'You took the stolen hour back. It was never the Vaultwrights\' to keep.' },
  17: { id: 'bellows', name: 'The Bellows', lore: 'The forge still breathes. Every breath it draws comes back out as fire, through every hall at once.', rule: 'When the forge draws breath, get onto cold iron: the round plates set into the floor. Anything caught off a plate burns, and that includes the monsters.', goal: 'Let the forge kill twelve monsters for you.', done: 'Twelve burned by the forge that made them. It does not care whom it feeds on.' },
  19: { id: 'chain', name: 'The Chained Spark', lore: 'Four chains run out of this room into the dark. What they hold is small, and bright, and has been screaming for a very long time.', rule: 'Follow the chains to their anchors and break them. Each anchor broken makes you stronger on this floor. Elites guard them.', goal: 'Break all four anchors.', done: 'The last chain fell, and the spark came to your hand of its own accord.' },
  22: { id: 'unlit', name: 'The Unlit', lore: 'Below the forge there is no fire at all. What you carry is the only light on this floor, and it is hungry.', rule: 'Your light fades with time and is fed by kills. If it goes out, the dark drains your life. Dead lamps stand here and there: light one for a place to rest.', goal: 'Light all four lamps.', done: 'Four lamps burn where nothing has burned before.' },
  24: { id: 'fell', name: 'Those Who Fell', lore: 'Everyone who died on the stair is still here, emptied out and standing. Some of them are you.', rule: 'There are no beasts on this floor. Only Hollows: one for every death you have died, wearing your face.', goal: 'Put every Hollow down.', done: 'You have buried every self you left behind.' },
};
const OMEN_FLOORS = Object.keys(OMENS).map(Number);

// The Lantern Company's dead, who walk the Last Camp.
const COMPANY = {
  tam: ['Tam, shield-bearer', 'He held the tunnel mouth so the others could run. They ran. He is done holding it now.'],
  wren: ['Wren, the youngest', 'She would not leave the other two. Seventeen years old, and the best shot in the Company.'],
  odo: ['Odo, cook and chirurgeon', 'He went back for his kit. The kit is still here. So, until now, was he.'],
};

// The bottom of the stair.
const FINALE = {
  intro: 'She has kept it lit for sixty years. She will not hand it to a stranger.',
  lines: ['Another one, come to carry it up the stair.', 'I counted every step down. Did you?', 'Then show me you can hold what I could not.'],
  truth: '"It is a lid," she says. "Under it is the Hollow, and the Hollow is patient. I fed the Flame everything I had, and it was never enough, because they bled it for an age before I was born. I could keep it. I could never choose for it. You walked the whole stair to stand here. So choose."',
  after: 'The stair goes on below this floor, into the Hollow itself. Nothing down there has a name.',
};
const ENDINGS = {
  carry: { label: 'Carry it up', sub: 'What you were sent to do. The hearths of the world relight. The lid comes off.', title: 'Fire-Bringer', boon: '+10% to all damage', text: 'You carry the First Flame up twenty-five floors in your bare hands, and it does not burn you. Hearths catch in every hall you pass. Above, the long winter breaks in a single night. Below, something that has waited an age under a lid feels the weight come off. The world is warm. The stair is open. It will need watching.' },
  keep: { label: 'Keep the watch', sub: 'Take her place. The lid holds. The world stays cold, and learns to live with less.', title: 'Warden of the Flame', boon: '+10% life and +5% to all resistances', text: 'You send the truth up the stair with her journal, and you stay. The Flame steadies under a second pair of hands. Above, the fires burn low and do not go out, and people learn to bank them. Below, the lid holds. You sit where she sat. In time someone will come down for it. You hope they read the pages first.' },
  kindle: { label: 'Return the sparks', sub: 'Give back every piece that was taken from it.', title: 'Kindler', boon: '+10% damage and +10% life, and a flame that walks with you', text: 'You open your hands. Every spark you carried down, each one a piece of what the Smith-Kings took, goes home. The First Flame draws one breath and then does not need another. It burns whole, on its own light, as it did before anyone thought to sell it. The lid holds. The hearths above catch and stay lit, owing nothing. Ysolde watches for a long moment. Then she picks up her lantern and, for the first time in sixty years, starts up the stair.' },
};
const FINAL_BOSS = { name: 'Ysolde, the Last Lantern', spr: 'lantern', pal: { h: '#a89c94', f: '#e9c9a0', y: '#ffd27a', s: '#6f6660' }, hp: 50, dmg: 2.5, spd: 2.6, el: 'fire', scale: 2.3, r: 0.7, moves: ['volley', 'teleport', 'nova', 'gutter', 'slam', 'volley', 'summon'], summon: 'shade', pcol: '#ffd27a', ranged: 1, fin: 1 };

/* ---- art for the story's props and people ---- */
Object.assign(SPR, {
  echo: '......../.wwwww../.wkkkw../.wwwww../.wkkww../.wwwww../.wkkkw../.wwwww..',
  brazier: '...rr.../..ryyr../..yyyy../.mmmmmm./..mmmm../...mm.../..mmmm../.mm..mm.',
  bell: '..hhhh../...yy.../..yyyy../.yyyyyy./.yyyyyy./yyyyyyyy/...kk.../........',
  egg: '......../..ww..../.wwww.w./.wgwwwww/.wwwwwgw/..wwwwww/...www../........',
  anchor: '..mmmm../.mkmmkm./.mmmmmm./..mkkm../..mkkm../.mmmmmm./mmrmmrmm/mmmmmmmm',
  lamp: '...mm.../..mmmm../..myym../..myym../..mmmm../...mm.../...mm.../..mmmm..',
  hourglass: '.yyyyyy./.mwwwwm./..mwwm../...mm.../...mm.../..mwwm../.mwwwwm./.yyyyyy.',
  lantern: '..hhhh../.hhhhhh./.hfkfkh./..hffh../.shhhhy./.hhhhyyy/.hhhhhy./..hh.hh.',
  wisp: '......../...yy.../..yyyy../.yywwyy./.yywwyy./..yyyy../...yy.../........',
  grave: '......../..ssss../.ssssss./.sskkss./.ssssss./.sskkss./.ssssss./ssssssss',
});
Object.assign(SPR2, { lantern: { 7: '.hh..hh.' }, wisp: { 1: '....y...', 6: '..yy....' } });

const GHOST_PAL = { h: '#9fe0d0', f: '#d8fff0', b: '#6fc0b4', c: '#bfeee0', l: '#4f9a90', k: '#1c3a36' };
const ICE_PAL = { h: '#b8d8ec', f: '#d6ecf8', b: '#7fa8c8', c: '#9cc4e0', l: '#5f88a8', k: '#2a4458' };
const HOLLOW_PAL = { h: '#1a1326', f: '#6a5a8a', b: '#2a2040', c: '#3d3260', l: '#120c1c', k: '#c58cff' };
Object.assign(ALLY, {
  tam: { spr: 'hero', pal: GHOST_PAL, r: 0.32, spd: 4.5, aps: 0.9, scale: 1.05 },
  wren: { spr: 'hero', pal: Object.assign({}, GHOST_PAL, { h: '#d8fff0' }), r: 0.28, spd: 4.7, aps: 1.2, scale: 0.92 },
  odo: { spr: 'hero', pal: Object.assign({}, GHOST_PAL, { b: '#8fd8c0' }), r: 0.3, spd: 4.5, aps: 1.3, scale: 1 },
  keeper: { spr: 'hero', pal: { h: '#aab8c8', f: '#e0b08a', b: '#5f7fa0', c: '#3f5878', l: '#2a3a50' }, r: 0.3, spd: 4.4, aps: 1.1, scale: 1 },
  spark: { spr: 'wisp', pal: { y: '#ff9a3a', w: '#fff3b0' }, r: 0.25, spd: 5.2, aps: 1.5, scale: 0.8 },
});
Object.assign(MON, {
  egg: { name: 'Egg Clutch', spr: 'egg', pal: { w: '#d8d0a8', g: '#8fdc4a' }, hp: 1.1, dmg: 0, spd: 0, ai: 'egg', el: 'pois', r: 0.3, xp: 0.2 },
  hatchling: { name: 'Hatchling', spr: 'spider', pal: { b: '#b8c070' }, hp: 1.0, dmg: 0.7, spd: 4.3, ai: 'melee', el: 'pois', r: 0.2, xp: 0.3, scale: 0.65 },
  anchor: { name: 'Chain Anchor', spr: 'anchor', pal: { m: '#6a5a58', r: '#ff7a2f' }, hp: 5, dmg: 0, spd: 0, ai: 'still', el: 'fire', r: 0.42, xp: 2, scale: 1.25, res: { fire: 0.5 } },
  hollow: { name: 'Hollow', spr: 'hero', pal: HOLLOW_PAL, hp: 2.2, dmg: 1.25, spd: 3.7, ai: 'melee', el: 'phys', r: 0.32, xp: 4, pcol: '#c58cff' },
});

/* ---- the story in the game's reference text ---- */
GUIDE.splice(1, 0, ['The descent', `<p>Your charge is to reach the <b>First Flame</b> on floor 25. That is how the game is won, and what you do when you get there is your choice.</p><p>Every floor holds an <b>echo</b>: a few words someone left behind. Walk into it to read it. A pale arrow points to one when you are near.</p><p>Two floors in each zone are <b>omens</b>. An omen floor plays by its own rule, shown when you arrive, and hides a goal. Meeting the goal earns a <b>spark</b>.</p><p><b>Sparks</b> are pieces of the Flame. Bosses hold four, omens ten, and the last comes from finding every echo. Each gives +1% damage and life. The <b>Chronicle</b> tab keeps everything you find, and shows what is still missing and where.</p>`]);
Object.assign(TIPS, {
  'sparks': ['Sparks', 'Pieces of the First Flame. Four are held by the zone bosses, ten are hidden behind the goals of omen floors, and one comes from finding every echo. Each gives +1% damage and +1% life, for good.'],
  'echoes found': ['Echoes', 'A few words someone left on a floor. There is one on each of floors 1 to 24. Walk into it to read it; it is kept in your Chronicle.'],
  'omens seen': ['Omens', 'Two floors in each zone play by a rule of their own. The rule is shown when you arrive. Each omen also has a goal: meet it for a spark.'],
  'chronicle': ['Chronicle', 'Everything you have uncovered about the Emberdeep, chapter by chapter, and what is still missing.'],
  'ending chosen': ['Ending', 'What you chose at the First Flame. You can return to floor 25 and choose again.'],
});
FEATS.push(
  ['echo1', 'Listener', 'Find an echo.', () => Object.keys(P.story.e).length >= 1],
  ['omens', 'Omen-reader', 'Set foot on all ten omen floors.', () => Object.keys(P.story.o).length >= OMEN_FLOORS.length],
  ['echoes', 'Chronicler', 'Find every echo.', () => Object.keys(P.story.e).length >= ECHO_COUNT],
  ['won', 'The Bottom of the Stair', 'Reach the First Flame and choose.', () => !!P.story.end],
  ['kindle', 'Kindler', 'Return every spark to the First Flame.', () => P.story.end === 'kindle'],
);
