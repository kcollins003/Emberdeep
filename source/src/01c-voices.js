/* ============ VOICES (3.9): hooks, the Hollow's whispers, the people at the fire, Lucky's bets ============ */
// Text only. Shapes and limits are fixed by STAGE39.md section 3; test/voices.py enforces them.
// The coder reads this file and never edits its text.

// One per echo: a teaser shown when the note is found. Never the note retold.
const ECHO_HOOKS = {
  1: 'Someone carved a request over the first stair. Only one.',
  2: 'The ninth line of the Keepers\' rule. It is about candles.',
  3: 'Scratches on the inside of a coffin lid. Words, not claw marks.',
  4: 'A ledger of every time the bell was rung. It is short.',
  5: 'The First Warden left an oath here. He offers to show you something.',
  6: 'A clerk\'s first page. Somebody was told to write everything down.',
  7: 'A clerk\'s page from a good night. There is singing in it.',
  8: 'The goblins carry their kills somewhere. One of the Company went to look.',
  9: 'The clerk\'s hand shakes on this page. The count has changed.',
  10: 'The Captain has stopped saying one thing and begun saying another.',
  11: 'A tablet cut in ice, addressed to whoever comes after. That is you.',
  12: 'The builders of this place watched an army die. They wrote how.',
  13: 'The clerk\'s last page. Something about a pair of gloves.',
  14: 'Something was stolen from the dying Flame and locked in this hall.',
  15: 'Cut into a door: where every fire in the world is going.',
  16: 'The record goes on in another hand. The clerk is not writing it.',
  17: 'Orders branded into the iron, in letters a hand high. Somebody was proud.',
  18: 'She found out where every hearth she ever sat beside got its fire.',
  19: 'Scratched beside an anchor: she broke something, and it answered.',
  20: 'A king\'s ledger. One entry says only: do not send men to look.',
  21: 'Two lines in her hand. She was wrong about the bottom of the world.',
  22: 'Her lantern is the only light. She writes what stands at its edge.',
  23: 'She walked every stair of an argument and wrote where each one ends.',
  24: 'Her last page. It is written to you, and it asks forgiveness.',
};

// Shown when a zone boss falls and its answer is ready to read.
const ANSWER_HOOKS = {
  5: 'The Bone King is down. Now you can ask who sealed the stair.',
  10: 'The brood is dead. The rock under the nest is warm. Ask why.',
  15: 'The Archivist kept one last record. It is yours to read now.',
  20: 'The forge has gone quiet. Its ledgers lie open, and they name names.',
};

// The floor's rule, plainly.
const OMEN_SHORT = {
  2: 'Dark floor. Walk up to a brazier to light it. Light them all.',
  4: 'Everything sleeps. Your waking blow hits double. The bell wakes every sleeper at once.',
  7: 'Three ghosts fight for you. Lay one to rest at its remains: it leaves.',
  9: 'Linger and clutches hatch. Break them first, from range or with a hard blow.',
  12: 'All is frozen until you come close. Monsters wake hungry. Keepers wake as friends.',
  14: 'Time moves only when you move. Stand still and everything stops.',
  17: 'When the forge draws breath, stand on a round iron plate or burn.',
  19: 'Follow the four chains to their anchors and break them. Each makes you stronger.',
  22: 'Your light fades. Kills feed it. If it goes out, the dark drains you.',
  24: 'No beasts here. Only Hollows, one for each death you died. Put them down.',
};

// What the dark says at a death. It never helps. Sometimes it lies (lie: what the line contradicts).
const HOLLOW = [
  { id: 'h_first', t: 'There you are. I wondered what your face would look like, emptied.', if: { first: 1, hc: 0 } },

  // general
  { id: 'h_g1', t: 'You fell. Most things do. I keep what falls.' },
  { id: 'h_g2', t: 'Rest. I held your place on the stair.' },
  { id: 'h_g3', t: 'I do not hate you. I would say so if I did.' },
  { id: 'h_g4', t: 'Death {n}. I am keeping count so that you need not.' },
  { id: 'h_g5', t: 'Go back up to your little fire. I will be here.' },
  { id: 'h_g6', t: 'Each time you leave a little more of yourself. I am not ungrateful.' },
  { id: 'h_g7', t: 'It was quiet for a moment, after. You noticed. You liked it.' },
  { id: 'h_g8', t: 'They will warm you and send you down again. They always do.' },
  { id: 'h_g9', t: 'I am not the thing that killed you. I am only what was underneath.' },
  { id: 'h_g10', t: 'Floor {f} keeps a part of you now. It will stand a long time.' },
  { id: 'h_g11', t: 'You were so loud coming down. Listen how still it is now.' },
  { id: 'h_g12', t: 'Nothing is asked of you here. Up there they are already asking.' },

  // by class
  { id: 'h_w1', t: 'So much iron, {cls}. It is only a heavier way to lie down.', if: { cls: 'warrior' } },
  { id: 'h_w2', t: 'You held your ground. It is my ground. Thank you for holding it.', if: { cls: 'warrior' } },
  { id: 'h_w3', t: 'Your arm tired before they did. I felt the moment it knew.', if: { cls: 'warrior' } },
  { id: 'h_w4', t: 'Strong hands. They opened all the same, at the end.', if: { cls: 'warrior' } },
  { id: 'h_r1', t: 'You are quick. I am already wherever you run to.', if: { cls: 'rogue' } },
  { id: 'h_r2', t: 'You like the shadows, {cls}. You have never asked whose they are.', if: { cls: 'rogue' } },
  { id: 'h_r3', t: 'So careful, so quiet. I am quieter. I have had longer to practise.', if: { cls: 'rogue' } },
  { id: 'h_r4', t: 'You slipped past so many. Not the last one. Never the last one.', if: { cls: 'rogue' } },
  { id: 'h_s1', t: 'You burn so brightly, {cls}. And then, all at once, you do not.', if: { cls: 'sorcerer' } },
  { id: 'h_s2', t: 'The words ran out before the dark did. They always will.', if: { cls: 'sorcerer' } },
  { id: 'h_s3', t: 'Your fire went out with you. For a breath, nothing here was lit.', if: { cls: 'sorcerer' } },
  { id: 'h_s4', t: 'You know so many names for power. I am what has none.', if: { cls: 'sorcerer' } },
  { id: 'h_c1', t: 'Your creatures stopped when you did. They did not grieve. I looked.', if: { cls: 'conjurer' } },
  { id: 'h_c2', t: 'You call things up to stand beside you. So do I.', if: { cls: 'conjurer' } },
  { id: 'h_c3', t: 'You were never alone down here, {cls}. Then, at the end, you were.', if: { cls: 'conjurer' } },
  { id: 'h_c4', t: 'The things you call have to come from somewhere. You never asked.', if: { cls: 'conjurer' } },

  // how it happened
  { id: 'h_again1', t: 'Floor {f} again. It knows your step by now.', if: { again: 2 } },
  { id: 'h_again2', t: 'The same floor. The same end. I do not tire of it.', if: { again: 3 } },
  { id: 'h_deep1', t: 'The deepest you have come. Closer to me. I feel every step.', if: { deeper: 1 } },
  { id: 'h_deep2', t: 'This far down, the stair keeps more of you. You are filling it.', if: { deeper: 1 } },
  { id: 'h_boss1', t: 'It was waiting for you. So was I. It is louder about it.', if: { boss: 1 } },
  { id: 'h_boss2', t: 'You woke something great, and it put you back to sleep.', if: { boss: 1 } },
  { id: 'h_omen1', t: 'The stair turned strange, and you did not turn with it.', if: { omen: 1 } },
  { id: 'h_omen2', t: 'This floor has its own way of things. Now you are one of them.', if: { omen: 1 } },
  { id: 'h_quick1', t: 'So soon. You had hardly arrived. I had hardly begun to wait.', if: { quick: 1 } },
  { id: 'h_quick2', t: 'Your foot was still warm from the stair above.', if: { quick: 1 } },
  { id: 'h_gold1', t: 'Your gold fell out of your hands. It is only heavy up there.', if: { gold: 1 } },
  { id: 'h_gold2', t: 'Gold on the stones. Nobody down here bends to pick it up.', if: { gold: 1 } },

  // milestones (exact counts)
  { id: 'h_m10', t: 'I have {n} of you now. They stand very well.', if: { dMin: 10, dMax: 10 } },
  { id: 'h_m25', t: '{n} of you. Enough to stand on every floor of the stair.', if: { dMin: 25, dMax: 25 } },
  { id: 'h_m50', t: '{n} deaths. You call it dying. I have come to call it visiting.', if: { dMin: 50, dMax: 50 } },
  { id: 'h_m100', t: '{n}. No one has given me so much of themselves. Not even her.', if: { dMin: 100, dMax: 100 } },

  // hardcore: gone for good
  { id: 'h_hc1', t: 'Nothing calls you back this time. Stay. There is room.', if: { hc: 1 } },
  { id: 'h_hc2', t: 'This one I keep whole. Nothing of you goes back up the stair.', if: { hc: 1 } },
  { id: 'h_hc3', t: 'You only had the one life. I will be careful with it.', if: { hc: 1 } },

  // rifts
  { id: 'h_rift1', t: 'Even here, off the stair, you find your way to me.', if: { rift: 1 } },
  { id: 'h_rift2', t: 'This place is a tear in things. I am what shows through.', if: { rift: 1 } },
  { id: 'h_rift3', t: 'Another door, not the stair. They all open onto me.', if: { rift: 1 } },

  // after an ending
  { id: 'h_end1', t: 'You chose, at the bottom. I felt it. I am still here.', if: { ended: 1 } },
  { id: 'h_end2', t: 'You stood over me and chose. Here you are again, all the same.', if: { ended: 1 } },
  { id: 'h_end3', t: 'You know what I am now. It has not made you harder to keep.', if: { ended: 1 } },
  { id: 'h_end4', t: 'She kept me company a long time. You only visit.', if: { ended: 1 } },

  // lies the echoes of floors 1 to 13 can catch
  { id: 'h_lie1', t: 'No one who went down this stair ever came back up. Ask anyone.', lie: 'Echo 5, the First Warden\'s oath: Orrin went down and came back.' },
  { id: 'h_lie2', t: 'The Keepers never asked you to turn back. They wanted you down here.', lie: 'Echo 1, carved above the first stair: the Keepers ask one thing, turn back.' },
  { id: 'h_lie3', t: 'The bell was never rung. The dead up there have always slept soundly.', if: { fMin: 4 }, lie: 'Echo 4, the bell-warden\'s ledger: the bell was rung twice and the dead rose both times.' },
  { id: 'h_lie4', t: 'The lantern-bearers lost no one. They went home whole. Only you fall.', if: { fMin: 6 }, lie: 'Echo 9, clerk\'s page 4: Tam and Odo were lost in the soft tunnels. Echo 4: they would not turn back.' },
];

const CAMP_PEOPLE = { dagna: { name: 'Dagna', role: 'the smith', face: 'smith' }, merrow: { name: 'Merrow', role: 'the trader', face: 'trader' }, lucky: { name: 'Lucky', role: 'the gambler', face: 'gambler' } };

const CAMP_LINES = [
  /* ---------------- Merrow, the trader ---------------- */
  // his arc: welcome; Keeper ways; the bell; it did not stop them
  { id: 'm_first', who: 'merrow', t: 'Another one for the stair. Sit a moment first. The fire costs nothing.', more: 'I am Merrow. I trade here. Dagna has the forge. The one in the gloves is Lucky.', pri: 9, if: { first: 1 }, once: 1 },
  { id: 'm_arc2', who: 'merrow', t: 'You have seen the coffins. Keepers are buried standing, facing down the stair. A watch does not end.', more: 'A candle for each of the dead, too. I still light one. Old habit.', pri: 7, if: { deepMin: 3 }, once: 1, after: 'm_first' },
  { id: 'm_arc3', who: 'merrow', t: 'The King is down, so I will say it. I rang a bell once, on that stair.', more: 'I was bell-warden. Sixty years ago nine came down with lanterns, and I pulled the rope.', pri: 7, if: { deepMin: 6 }, once: 1, after: 'm_arc2' },
  { id: 'm_arc4', who: 'merrow', t: 'The dead rose when I rang. They did not stop them. I have sold lamp oil here ever since.', more: 'A Keeper asks one thing. Turn back. I asked it with a bell, and was not heard.', pri: 7, if: { deepMin: 8 }, once: 1, after: 'm_arc3' },

  // deaths, by depth
  { id: 'm_d1', who: 'merrow', t: 'The top of the stair is the Keepers\' own ground. They guard it hardest. No shame in it.', pri: 5, if: { died: 1, diedF: [1, 2] } },
  { id: 'm_d2', who: 'merrow', t: 'The Crypt again. Those are the standing dead. They were good people once, and stubborn ones.', pri: 5, if: { died: 1, diedF: [3, 5] } },
  { id: 'm_d3', who: 'merrow', t: 'Below the Crypt I can tell you nothing. No Keeper I knew ever went so far.', pri: 5, if: { died: 1, diedF: [6, 10] } },
  { id: 'm_d4', who: 'merrow', t: 'There is frost in your hair. It is not winter frost. Sit closer than you think you need.', pri: 5, if: { died: 1, diedF: [11, 15] } },
  { id: 'm_d5', who: 'merrow', t: 'You smell of smoke that is not ours. I will not ask. Drink this first.', pri: 5, if: { died: 1, diedF: [16, 25] } },

  // deaths, by cause
  { id: 'm_s_skel', who: 'merrow', t: 'A skeleton. Then a Keeper put you down. They are only doing what they swore to.', pri: 6, if: { died: 1, slain: 'skeleton', diedF: [1, 5] } },
  { id: 'm_s_archer', who: 'merrow', t: 'The archers were the vigil\'s best. They never did learn to miss. Keep a wall between you.', pri: 6, if: { died: 1, slain: 'archer', diedF: [1, 5] } },
  { id: 'm_s_rat', who: 'merrow', t: 'Rats. They were in the Crypt before the Keepers were. They will be there after.', pri: 6, if: { died: 1, slain: 'rat' } },
  { id: 'm_s_bat', who: 'merrow', t: 'Bats. The vigil netted them off the candles every dusk. Nobody nets them now.', pri: 6, if: { died: 1, slain: 'bat', diedF: [1, 5] } },
  { id: 'm_s_trap', who: 'merrow', t: 'The traps are Keeper work. Set to turn people back, not to kill. They have grown old and mean.', pri: 6, if: { died: 1, slain: 'trap', diedF: [1, 5] } },
  { id: 'm_s_poison', who: 'merrow', t: 'Poison. I have a salve, at a price. For you, tonight, a lower one.', pri: 6, if: { died: 1, slain: 'poison' } },
  { id: 'm_s_king', who: 'merrow', t: 'The Bone King. He has stood there since before my grandmother\'s time. He does not tire.', pri: 6, if: { died: 1, slain: 'king' } },
  { id: 'm_dboss', who: 'merrow', t: 'The great ones do not sleep. I am sorry. I should have said so louder.', pri: 6, if: { died: 1, diedBoss: 1 } },

  // bosses
  { id: 'm_b5', who: 'merrow', t: 'The Bone King is down. In my lifetime. Forgive me, I need to sit.', more: 'We were taught nothing could put him down. We were taught a good many things.', pri: 8, if: { boss: 5 } },
  { id: 'm_b10', who: 'merrow', t: 'You carry the smell of a nest. Whatever it was, it is dead, and you are past all I know.', pri: 8, if: { boss: 10 } },
  { id: 'm_b15', who: 'merrow', t: 'Your pack is rimed white and you are smiling. Something large is dead down there. Good.', pri: 8, if: { boss: 15 } },
  { id: 'm_b20', who: 'merrow', t: 'Soot to the elbows, and burns I have no salve for. You won something terrible. Sit.', pri: 8, if: { boss: 20 } },

  // what the hero read
  { id: 'm_e1', who: 'merrow', t: 'Turn back. You read it, then. It is the whole of the Keepers\' teaching, and nobody heeds it.', pri: 6, if: { echo: 1 } },
  { id: 'm_e2', who: 'merrow', t: 'The candle rule. There came a year the candles outnumbered the Keepers. I remember the year.', pri: 6, if: { echo: 2 } },
  { id: 'm_e4', who: 'merrow', t: 'The bell ledger. I know every line of it. Please do not read it to me.', pri: 6, if: { echo: 4 } },
  { id: 'm_e5', who: 'merrow', t: 'Orrin\'s oath. Every Keeper learns it standing. None of us ever saw his hands.', pri: 6, if: { echo: 5 } },
  { id: 'm_e6', who: 'merrow', t: 'So you found their pages. Nine lanterns went down past me that dawn. I remember the light.', pri: 6, if: { echo: 6 } },

  // other news
  { id: 'm_omen', who: 'merrow', t: 'You look like someone who was set a riddle and answered it. The stair has a few.', pri: 5, if: { omen: 1 } },
  { id: 'm_leg', who: 'merrow', t: 'That is no common piece. I will not insult you with an offer. Not today.', pri: 5, if: { leg: 1 } },
  { id: 'm_deep', who: 'merrow', t: 'Further than last time. I can tell by how you look at the fire.', pri: 5, if: { newDeep: 1 } },
  { id: 'm_alive1', who: 'merrow', t: 'You walked back up. Few think to. It is the one thing the Keepers ever asked.', pri: 4, if: { alive: 1 } },
  { id: 'm_alive2', who: 'merrow', t: 'Back on your own feet. Then I can sell you something instead of sitting up with you.', pri: 4, if: { alive: 1 } },
  { id: 'm_deaths10', who: 'merrow', t: 'I have stopped counting your deaths. That is a kindness to us both.', pri: 4, if: { died: 1, deathsMin: 10 } },
  { id: 'm_deaths25', who: 'merrow', t: 'You keep waking here. I do not ask how. I would not like the answer.', pri: 4, if: { died: 1, deathsMin: 25 } },
  { id: 'm_betwon', who: 'merrow', t: 'Lucky lost a bet to you. Mark the day. I have known him a long while and seen it twice.', pri: 5, if: { betWon: 1 }, once: 1 },
  { id: 'm_conj', who: 'merrow', t: 'The Keepers woke their dead with a bell. You do it with a word. I do not judge.', pri: 3, if: { cls: 'conjurer' } },

  // after an ending
  { id: 'm_end', who: 'merrow', t: 'You went to the bottom and came back. Whatever you chose, you chose it awake. More than we did.', pri: 7, if: { ended: 1 }, once: 1 },
  { id: 'm_end_carry', who: 'merrow', t: 'The hearths are lit from here to the sea. And the stair stands open. Someone should watch it.', more: 'I am too old to stand a vigil. I find I am looking for my candle all the same.', pri: 8, if: { ended: 'carry' }, once: 1 },

  // idle
  { id: 'm_idle1', who: 'merrow', t: 'The fire is lower than it was last winter. Everyone pretends not to see.', pri: 2 },
  { id: 'm_idle2', who: 'merrow', t: 'I light one candle a night. There should be more. I am one old man.', pri: 1 },
  { id: 'm_idle3', who: 'merrow', t: 'Sixty winters I have sold rope and oil to people going down. I have bought very little back.', pri: 2 },
  { id: 'm_idle4', who: 'merrow', t: 'Take what you need on account, if you must. The dead do not settle debts, so come back.', pri: 1 },
  { id: 'm_idle5', who: 'merrow', t: 'Do not ask Lucky about the gloves. He will only make it a wager, and you will lose.', pri: 1 },
  { id: 'm_idle6', who: 'merrow', t: 'Dagna says little, and means it. Her work speaks. Listen to that.', pri: 1 },
  { id: 'm_idle7', who: 'merrow', t: 'When I was a boy the winters ended. I mention it because the young ones doubt me.', pri: 2 },
  { id: 'm_idle8', who: 'merrow', t: 'A good lamp, dry boots, and a reason to come back. I sell the first two.', pri: 2 },
  { id: 'm_idle9', who: 'merrow', t: 'The wind is off the pit tonight. Warm, and wrong. It was always so.', pri: 1 },
  { id: 'm_idle10', who: 'merrow', t: 'There is a line carved over the stair. I pass it every morning. I do not look up.', pri: 1 },

  /* ---------------- Dagna, the smith ---------------- */
  // her arc: the cold forge; pride in a tempered piece; my family sold fire; cannot look at what comes up
  { id: 'd_arc1', who: 'dagna', t: 'Dagna. The forge is cold until you bring me something worth heating. Do not bring me rubbish.', more: 'Go deeper. The good steel is lower down. So is everything that kills you.', pri: 6, if: { noforge: 1, visitsMin: 3 }, once: 1 },
  { id: 'd_arc2', who: 'dagna', t: 'The forge is lit. Hand me that. I will temper it properly, and you will feel the difference.', more: 'I do not sign my work. You will know it. It is the piece that does not fail.', pri: 7, if: { forge: 1, deepMin: 8 }, once: 1 },
  { id: 'd_arc3', who: 'dagna', t: 'People will tell you, so I will. My family sold fire, long ago. I am not proud of it.', more: 'Fire is not a thing you sell. My grandmother knew it and kept the name. I kept the hammer.', pri: 7, if: { deepMin: 10 }, once: 1, after: 'd_arc2' },
  { id: 'd_arc4', who: 'dagna', t: 'Take that off my bench. I know the mark on it. I have it on my own hammer.', more: 'I will work on it. I will not look at it. Do not ask me which is harder.', pri: 7, if: { deepMin: 16 }, once: 1, after: 'd_arc3' },

  // deaths, by depth
  { id: 'd_d1', who: 'dagna', t: 'Dead on the top floors. Your gear is fine. That tells me where the fault was.', pri: 5, if: { died: 1, diedF: [1, 2] } },
  { id: 'd_d2', who: 'dagna', t: 'Bone dust in every joint of that mail. Crypt work. Shake it out before it sets.', pri: 5, if: { died: 1, diedF: [3, 5] } },
  { id: 'd_d3', who: 'dagna', t: 'Something chewed that strap half through. I do not want to know what has teeth like that.', pri: 5, if: { died: 1, diedF: [6, 10] } },
  { id: 'd_d4', who: 'dagna', t: 'Steel goes brittle in that kind of cold. Yours rang wrong when you set it down. So did you.', pri: 5, if: { died: 1, diedF: [11, 15] } },
  { id: 'd_d5', who: 'dagna', t: 'That edge has been hotter than my forge runs. Nothing down there should burn that hot.', pri: 5, if: { died: 1, diedF: [16, 25] } },

  // deaths, by cause
  { id: 'd_s_goblin', who: 'dagna', t: 'Goblins. They hit low and often. Look at your greaves. No, look at them.', pri: 6, if: { died: 1, slain: 'goblin' } },
  { id: 'd_s_ogre', who: 'dagna', t: 'An ogre did that. You do not block an ogre. I cannot hammer that dent out of you.', pri: 6, if: { died: 1, slain: 'ogre' } },
  { id: 'd_s_ooze', who: 'dagna', t: 'Ooze eats the temper right out of steel. And skin. Scrub it off before you sit near me.', pri: 6, if: { died: 1, slain: 'ooze' } },
  { id: 'd_s_hound', who: 'dagna', t: 'Tooth marks, and scorched ones. A dog that burns. I would like to see its jaw. From here.', pri: 6, if: { died: 1, slain: 'hound' } },
  { id: 'd_s_flames', who: 'dagna', t: 'Burned. Leather shrinks, mail holds heat. You cooked in your own gear. I can fix the gear.', pri: 6, if: { died: 1, slain: 'flames' } },
  { id: 'd_s_breath', who: 'dagna', t: 'A forge breathed on you. No armour for that. Only standing somewhere else.', pri: 6, if: { died: 1, slain: 'breath' } },
  { id: 'd_s_frost', who: 'dagna', t: 'A frost wolf. The bite froze the mail before it broke it. Clever animal. I hate it.', pri: 6, if: { died: 1, slain: 'wolf' } },
  { id: 'd_s_skel', who: 'dagna', t: 'A skeleton, with a blade older than this camp. And it still held an edge. Good work, that.', pri: 6, if: { died: 1, slain: 'skeleton' } },
  { id: 'd_s_archer', who: 'dagna', t: 'The arrow came through at the shoulder seam. It is always the seam. Nobody pays for good seams.', pri: 6, if: { died: 1, slain: 'archer' } },
  { id: 'd_s_demon', who: 'dagna', t: 'Claw marks through plate. Through plate. I will be thinking about that all night.', pri: 6, if: { died: 1, slain: 'demon' } },
  { id: 'd_s_poison', who: 'dagna', t: 'Poison. Nothing I make stops that. It is the first honest thing a smith will tell you.', pri: 6, if: { died: 1, slain: 'poison' } },
  { id: 'd_dboss', who: 'dagna', t: 'You fought something that size with this. Brave. Stupid, too, but the brave part counts.', pri: 6, if: { died: 1, diedBoss: 1 } },

  // bosses
  { id: 'd_b5', who: 'dagna', t: 'You broke the Bone King. That crown was good work, whoever made it. I hope you dented it.', pri: 8, if: { boss: 5 } },
  { id: 'd_b10', who: 'dagna', t: 'Brood ichor, to the hilt. You killed the mother of them. Clean the blade before it pits.', pri: 8, if: { boss: 10 } },
  { id: 'd_b15', who: 'dagna', t: 'Your blade is frosted through, and it has not thawed by my fire. What did you kill?', pri: 8, if: { boss: 15 } },
  { id: 'd_b20', who: 'dagna', t: 'You smell like a forge ten times mine. Something big died in it. Do not tell me more.', pri: 8, if: { boss: 20 } },

  // what the hero read, far down
  { id: 'd_e17', who: 'dagna', t: 'You read what is branded on the iron down there. So. Now you know what my name is worth.', pri: 6, if: { echo: 17 } },
  { id: 'd_e18', who: 'dagna', t: 'Sold, not given. Yes. I grew up on the polite way of saying that.', pri: 6, if: { echo: 18 } },
  { id: 'd_e20', who: 'dagna', t: 'A ledger. Of course they kept a ledger. We always counted what we took.', pri: 6, if: { echo: 20 } },

  // other news
  { id: 'd_leg1', who: 'dagna', t: 'Let me see that. No. Let me hold it. I have not seen work like this outside a story.', pri: 5, if: { leg: 1 } },
  { id: 'd_leg2', who: 'dagna', t: 'That one I would not dare reforge. Some pieces come finished. Keep it oiled.', pri: 5, if: { leg: 1, forge: 1 } },
  { id: 'd_deep', who: 'dagna', t: 'Deeper again. The wear on your boots says so before you do.', pri: 5, if: { newDeep: 1 } },
  { id: 'd_omen', who: 'dagna', t: 'You have the look of someone who solved something. Hold on to it. Steel cannot do that for you.', pri: 5, if: { omen: 1 } },
  { id: 'd_alive1', who: 'dagna', t: 'Walked back with everything still strapped on. Good. Gear lasts longer on the living.', pri: 4, if: { alive: 1 } },
  { id: 'd_alive2', who: 'dagna', t: 'You came up on your feet. Then you can carry your own pack to the bench.', pri: 4, if: { alive: 1 } },
  { id: 'd_deaths5', who: 'dagna', t: 'You die a great deal. I say it as a smith, not a friend. It is hard on the rivets.', pri: 4, if: { died: 1, deathsMin: 5 } },
  { id: 'd_deaths10', who: 'dagna', t: 'I have patched that same tear so often I know it by feel. Try dying somewhere new.', pri: 4, if: { died: 1, deathsMin: 10, forge: 1 } },
  { id: 'd_betlost', who: 'dagna', t: 'You took Lucky\'s bet. Everyone does, once. He has never bet on anyone, only against.', pri: 5, if: { betLost: 1 } },
  { id: 'd_betwon', who: 'dagna', t: 'Lucky paid out? Then he is in a foul mood. Good. I will enjoy my supper.', pri: 5, if: { betWon: 1 } },
  { id: 'd_war', who: 'dagna', t: 'You carry a blade the way it wants carrying. That is rarer than you would think.', pri: 3, if: { cls: 'warrior' } },
  { id: 'd_rog', who: 'dagna', t: 'Light knives, kept sharp. I respect it. Most people come to me after the edge is gone.', pri: 3, if: { cls: 'rogue' } },
  { id: 'd_sor', who: 'dagna', t: 'You make fire with your hands. I was raised to distrust that. Old family habit.', pri: 3, if: { cls: 'sorcerer' } },
  { id: 'd_conj', who: 'dagna', t: 'Your helpers do not wear armour. I have nothing to sell them. I resent it a little.', pri: 3, if: { cls: 'conjurer' } },

  // after an ending
  { id: 'd_end', who: 'dagna', t: 'So it is done, one way or another. Sit. I will see to your gear. No charge today.', pri: 7, if: { ended: 1 }, once: 1 },
  { id: 'd_end_kindle', who: 'dagna', t: 'You gave it back. All of it. My family could have done that any year. They never did.', more: 'I lit the forge this morning and it owed nobody. I had to sit down.', pri: 8, if: { ended: 'kindle' }, once: 1 },

  // idle
  { id: 'd_idle1', who: 'dagna', t: 'Steel remembers every bad blow. So do I.', pri: 2 },
  { id: 'd_idle2', who: 'dagna', t: 'Keep it dry, keep it oiled, keep it between you and them. That is all I know.', pri: 2 },
  { id: 'd_idle3', who: 'dagna', t: 'Charcoal costs more each winter. The trees are not growing as they did. Nothing is.', pri: 1 },
  { id: 'd_idle4', who: 'dagna', t: 'Those gloves of Lucky\'s are fine old work, cut for a bigger hand. He will not let me see the stitching.', pri: 1 },
  { id: 'd_idle5', who: 'dagna', t: 'My mother said a smith should talk less than her hammer. I talk about as much.', pri: 1 },
  { id: 'd_idle6', who: 'dagna', t: 'Merrow gives credit. I do not. That is why his cart is old and my anvil is not.', pri: 2 },
  { id: 'd_idle7', who: 'dagna', t: 'I can tell what killed a man by his armour. I would sooner not have the practice.', pri: 2 },
  { id: 'd_idle8', who: 'dagna', t: 'This fire is not for cooking on. Lucky knows that. He does it anyway.', pri: 1 },
  { id: 'd_idle9', who: 'dagna', t: 'Bad steel fails once. Good steel warns you first. Learn the sound.', pri: 2 },
  { id: 'd_idle10', who: 'dagna', t: 'Do not lean on the anvil. It is not a table, and you are not as clean as you think.', pri: 1 },

  /* ---------------- Lucky, the gambler ---------------- */
  { id: 'l_first', who: 'lucky', t: 'Lucky. I take bets on who comes back. I have never yet bet on anyone. Nothing personal.', more: 'The gloves? Won them. Do not ask from whom. I would only lie, and well.', pri: 6, if: { visitsMin: 4 }, once: 1 },

  // deaths, by depth
  { id: 'l_d1', who: 'lucky', t: 'The top two floors. I had you down for the third. You have cost me a small sum.', pri: 5, if: { died: 1, diedF: [1, 2] } },
  { id: 'l_d2', who: 'lucky', t: 'The Crypt takes four in every nine. I have kept the tally a long time. You are ordinary.', pri: 5, if: { died: 1, diedF: [3, 5] } },
  { id: 'l_d3', who: 'lucky', t: 'The caverns. Warm underfoot, and you think that is a good sign. Everyone thinks that.', pri: 5, if: { died: 1, diedF: [6, 10] } },
  { id: 'l_d4', who: 'lucky', t: 'The cold floors. They take you slowly, then all at once. Sit near the fire.', pri: 5, if: { died: 1, diedF: [11, 12] } },
  { id: 'l_d13', who: 'lucky', t: 'That floor. No odds on that floor. Sit down and get warm.', more: 'I said no odds.', pri: 7, if: { died: 1, diedF: [13, 13] } },
  { id: 'l_d5', who: 'lucky', t: 'I have no book on floors that deep. Nobody does. You are off the edge of my sums.', pri: 5, if: { died: 1, diedF: [14, 25] } },

  // deaths, by cause
  { id: 'l_s_rat', who: 'lucky', t: 'A rat. I had nine to one on anything but a rat. You have ruined a careful man.', pri: 6, if: { died: 1, slain: 'rat' } },
  { id: 'l_s_bat', who: 'lucky', t: 'Bats. Nobody ever bets on bats. That is why I always cover them.', pri: 6, if: { died: 1, slain: 'bat' } },
  { id: 'l_s_spider', who: 'lucky', t: 'Spiders. Soft walls mean eggs, and eggs mean you stood too long. Everyone stands too long.', pri: 6, if: { died: 1, slain: 'spider', diedF: [6, 10] } },
  { id: 'l_s_goblin', who: 'lucky', t: 'Goblins. They come in nines when they come at all. Count them next time, for me.', pri: 6, if: { died: 1, slain: 'goblin' } },
  { id: 'l_s_ogre', who: 'lucky', t: 'An ogre. I would have paid to watch. I would have bet on the ogre, mind.', pri: 6, if: { died: 1, slain: 'ogre' } },
  { id: 'l_s_trap', who: 'lucky', t: 'A trap. The stair did it without lifting a claw. I admire a house that wins its own bets.', pri: 6, if: { died: 1, slain: 'trap' } },
  { id: 'l_s_poison', who: 'lucky', t: 'Poison is slow. It gives a man time to think what he should have wagered instead.', pri: 6, if: { died: 1, slain: 'poison' } },
  { id: 'l_s_skel', who: 'lucky', t: 'Bones got you. Nine of every nine end up as bones anyway. You are only early.', pri: 6, if: { died: 1, slain: 'skeleton' } },
  { id: 'l_s_wraith', who: 'lucky', t: 'An ice wraith. You cannot bleed it and it cannot be bought. I dislike both qualities.', pri: 6, if: { died: 1, slain: 'wraith' } },
  { id: 'l_dboss', who: 'lucky', t: 'You woke one of the big ones. I give long odds on those, and never lose.', pri: 6, if: { died: 1, diedBoss: 1 } },

  // floor 13, and the slip
  { id: 'l_13', who: 'lucky', t: 'You reached the thirteenth. I have nothing clever to say about it. Sit.', more: 'No. No bet. Not on that one.', pri: 8, if: { newDeep: 1, deepMin: 13, deepMax: 13 }, once: 1 },
  { id: 'l_cap1', who: 'lucky', t: 'The Captain used to say. No. A captain I knew used to say the odds are a kind of prayer.', pri: 3, if: { deepMin: 6 }, once: 1 },
  { id: 'l_cap2', who: 'lucky', t: 'You turned back. The Captain never. Never mind. You turned back, and that is worth a drink.', pri: 5, if: { alive: 1, deepMin: 9 }, once: 1, after: 'l_cap1' },

  // bosses
  { id: 'l_b5', who: 'lucky', t: 'The Bone King, dead. I gave nine to one against. Do not look so pleased, I had no takers.', pri: 8, if: { boss: 5 } },
  { id: 'l_b10', who: 'lucky', t: 'The brood mother, dead. I had no price for that. I never thought I would need one.', more: 'Good. That is all. Good.', pri: 8, if: { boss: 10 } },
  { id: 'l_b15', who: 'lucky', t: 'You are past any floor I keep odds on. I do not like having no odds. It feels like hoping.', pri: 8, if: { boss: 15 } },
  { id: 'l_b20', who: 'lucky', t: 'Soot on you, and something large dead behind you. I am running out of ways to bet against you.', pri: 8, if: { boss: 20 } },

  // other news
  { id: 'l_leg', who: 'lucky', t: 'That is worth more than my whole table. Care to stake it? No. Clever. I hate clever.', pri: 5, if: { leg: 1 } },
  { id: 'l_deep', who: 'lucky', t: 'A new floor. I had money against it. I have money against the next one too.', pri: 5, if: { newDeep: 1 } },
  { id: 'l_omen', who: 'lucky', t: 'You did something down there the stair did not expect. I know that look. It is bad for business.', pri: 5, if: { omen: 1 } },
  { id: 'l_alive', who: 'lucky', t: 'You walked up. Nobody pays out on that. A pity, because nobody expects it.', pri: 4, if: { alive: 1 } },
  { id: 'l_deaths9', who: 'lucky', t: 'Nine deaths. A round number, where I come from. Have a drink on the house. There is no house.', pri: 6, if: { died: 1, deathsMin: 9, deathsMax: 9 } },
  { id: 'l_deaths18', who: 'lucky', t: 'Twice nine times dead. I keep expecting to stop being surprised when you come back.', pri: 4, if: { died: 1, deathsMin: 18, deathsMax: 18 } },
  { id: 'l_betwon', who: 'lucky', t: 'You beat me. I am told it is good for the soul. I have not noticed any improvement.', pri: 5, if: { betWon: 1 } },
  { id: 'l_betlost', who: 'lucky', t: 'I won, then. I always feel worse than I expect to. Do not tell Dagna.', pri: 5, if: { betLost: 1 } },
  { id: 'l_rog', who: 'lucky', t: 'Quick hands. I had quick hands once. Now I only have careful ones.', pri: 3, if: { cls: 'rogue' } },
  { id: 'l_war', who: 'lucky', t: 'Big sword, big heart, big funeral. That is the usual order. Prove me wrong. I can afford it.', pri: 3, if: { cls: 'warrior' } },

  // after an ending
  { id: 'l_end', who: 'lucky', t: 'All the way down and back. I had good money against it. I have never been so glad to pay.', more: 'Do not tell anyone I said glad.', pri: 7, if: { ended: 1 }, once: 1 },
  { id: 'l_end_keep', who: 'lucky', t: 'You kept the watch, I hear. So somebody stayed. Good. Somebody ought to have.', pri: 8, if: { ended: 'keep' }, once: 1 },

  // idle
  { id: 'l_idle1', who: 'lucky', t: 'Nine to one against. I always give nine.', pri: 2 },
  { id: 'l_idle2', who: 'lucky', t: 'They are warm, that is why. Stop looking at my hands and look at your cards.', pri: 1 },
  { id: 'l_idle3', who: 'lucky', t: 'Too big? They fit the day I got them. I have shrunk. It happens to the lucky.', pri: 1 },
  { id: 'l_idle4', who: 'lucky', t: 'Nine cards, nine cups, nine tries. Everything worth counting comes in nines. Ask why and lose a coin.', pri: 1 },
  { id: 'l_idle5', who: 'lucky', t: 'I bet against everyone. That way I am never disappointed, only poorer or richer.', pri: 2 },
  { id: 'l_idle6', who: 'lucky', t: 'A lifetime of betting against the brave. They mostly die poor. It is a thin living.', pri: 2 },
  { id: 'l_idle7', who: 'lucky', t: 'Merrow and I do not talk about the old days. We have an arrangement. It is called silence.', pri: 1 },
  { id: 'l_idle8', who: 'lucky', t: 'Dagna will not play me. She says a smith who gambles ends up selling the anvil. Sensible. Dull.', pri: 1 },
  { id: 'l_idle9', who: 'lucky', t: 'Some floors kill more than others. Nine. Eleven. Twelve. I keep a list. I do not read it often.', pri: 1 },
  { id: 'l_idle10', who: 'lucky', t: 'Hope is a bad bet. It pays late, and it pays in the wrong coin.', pri: 2 },
  { id: 'l_idle11', who: 'lucky', t: 'I do not go down. Somebody has to stay up here and be wrong about you.', pri: 2 },
];

// Lucky's bets. {f} = the floor, {n} = the stake.
const BETS = {
  offer: [
    'Nine to one you never set foot on floor {f}. Costs you nothing.',
    '{n} of mine says you never reach floor {f}. Your purse stays shut.',
    'Floor {f}. You will not see it. I have money that says so.',
    'A small wager. You, floor {f}, this descent. I say no.',
    'I am betting against you reaching floor {f}. Prove an old man wrong.',
  ],
  take: [
    'Done. Try not to die before it gets interesting.',
    'Taken. I will keep the purse warm for you.',
  ],
  win: [
    'Floor {f}. Well. Take it, and do not gloat.',
    'You made floor {f}. I pay my debts. This one, anyway.',
    'There it is, floor {f}. Yours. I am almost not sorry.',
  ],
  lose: [
    'I did say. I take no pleasure in it. Some. A little.',
    'Floor {f} never saw you. I told it not to wait up.',
    'You owe me nothing. That is the kindness of betting against the dead.',
  ],
  back: [
    'Walked back before floor {f}. No bet, no shame. Sense is not a wager.',
    'You turned around. I do not pay for that, or mock it.',
  ],
  thirteen: [
    'Not that one. I do not bet on that floor. Fourteen, or nothing.',
    'I skip one floor in my book. Do not ask. Fourteen, then.',
  ],
  empty: ['Purse is empty today. You have cleaned me out. Come back tomorrow.'],
  early: [
    'Come back when you have seen floor three. I do not bet on infants.',
    'No odds for you yet. See three floors, then we will talk.',
  ],
};
