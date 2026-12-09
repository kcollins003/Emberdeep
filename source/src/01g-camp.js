/* ============ 3.13 The camp, warmer: words only (Fable). Logic lives in 03i-camp.js. Nothing here changes canon text. ============ */
// The receipt: the first line of "At the fire", what this run brought up. {…} tokens are filled by code. Four items at most, joined with ", ".
const RECEIPT = {
  lead: 'You came up with',                       // "You came up with level 14 (+1), +210 gold, 1 echo."
  level: 'level {n} (+{d})',                      // only when a level was gained
  gold: '+{n} gold',                              // gold earned on the run
  goldLost: '+{n} gold (−{l} dropped)',      // after a death, when gold was dropped
  floorNew: 'a first sight of floor {n}',
  boss: '{name} slain',
  legend: '{n} legendary', legends: '{n} legendaries',
  echo: '{n} echo', echoes: '{n} echoes',
  shard: '{n} shard', shards: '{n} shards',
  key: '{n} keystone', keys: '{n} keystones',
  bare: 'You came up with your life.',            // a live return with nothing to list
  bareDead: 'You came up with the lesson.',       // a death with nothing to list
};
// The fire burned low. Fed with one tap on the fire. 'low' lines are plain narration (no speaker). The rest are said by one of the three, chosen from those at the fire now.
// {d} = whole days away. Every line is glad or dry, never a scolding. Lucky's lines are for before he is named; after that only Dagna and Merrow speak here.
const FIRE_FED = {
  low: [
    'The wood catches. The dark steps back a pace.',
    'It takes. The three of them look up.',
    'Sparks go up the stair shaft and are gone.',
    'The heat finds your hands first.',
    'A split log, a breath, and it is a fire again.',
  ],
  hours: [
    { who: 'merrow', t: 'There you are. It went to coals a while back. It was only waiting.' },
    { who: 'dagna', t: 'Good. Put another on. My hands were going stiff.' },
    { who: 'lucky', t: 'I had you down as sleeping. Easiest coin I never collected.' },
  ],
  day: [
    { who: 'merrow', t: 'A day, near enough. It kept. It always keeps a little.' },
    { who: 'dagna', t: 'A day gone. Your edge held. I looked twice.' },
    { who: 'lucky', t: 'A day. I gave three to one you would be back by dark. Look at that.' },
  ],
  days: [
    { who: 'merrow', t: '{d} days. I kept your place by the fire. Nobody argued.' },
    { who: 'dagna', t: '{d} days. The stair went nowhere. Neither did we.' },
    { who: 'lucky', t: '{d} days. I had you dead on the second. Glad to lose that one.' },
  ],
  long: [
    { who: 'merrow', t: 'A long road back, was it? Sit. It takes the wood the same as ever.' },
    { who: 'dagna', t: 'I stopped counting. No matter. It lights the same.' },
    { who: 'lucky', t: 'I closed the book on you. Opening it again costs me nothing. Welcome back.' },
  ],
};
const FIRE_HINT = 'The fire has burned low. Tap it to put wood on.';   // shown once per hero, the first time it is low
const DESCEND_BAR = 'Descend · Floor {n}';
