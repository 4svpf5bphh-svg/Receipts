// What a night on the road does. One table for each shelf: the entries match the scenes in story/mates/.
// [where you slept or who was in the car, who's in it, the answers]. The last answer is always the quiet one.
// who: 'x' is any computer wrestler, a name is only that one, and like is how much more or less they think of you.
const early = { burn: -3 };
const o = (ok, like = 0) => ({ ok, like });
const risk = (chance, ok, fail, like = 0) => ({ chance, ok, fail, like });

export const ROADS = [[
  ['bar', 'dutch', [o({ cash: -4, burn: -4 }, 1), o({ word: 2, body: -2 }), o(early)]],
  ['bar', '', [risk(0.6, { cash: 9 }, { cash: -6 }), o({ over: 2, cash: -2 }), o({ body: 2 })]],
  ['bar', 'silk', [o({ word: -2, cash: 5 }, 1), o({ word: 2 }, -1), o(early)]],
  ['bar', '', [o({ word: 3, burn: 4 }), o({ cash: -5, burn: -3 }), o({ body: 2 })]],
  ['bar', 'ox', [risk(0.55, { over: 4, body: -3 }, { body: -7 }), o({ burn: -3 }, 1), o({ body: 1 })]],
  ['motel', 'presidente', [o({ over: 3, body: -3 }, 1), o({ body: 3 }, -1)]],
  ['motel', '', [o({ cash: -3, word: 3 }), risk(0.6, { cash: 6 }, { word: -3 }), o({ body: 3 })]],
  ['motel', 'vic', [o({ word: 2, body: -3 }, 1), o({ body: 3, burn: -1 })]],
  ['motel', '', [o({ over: 3, body: -3 }), o({ body: 4 })]],
  ['motel', 'x', [o({ body: -4, office: 3 }), o({ cash: -4, burn: -3 }, 1), o({ body: 3 })]],
  ['car', '', [o({ cash: 6, body: -4 }), o({ body: 3 })]],
  ['car', 'vic', [o({ body: -3, burn: -3 }, 1), o({ body: 3 }, -1)]],
  ['car', '', [risk(0.65, { over: 4 }, { body: -4, burn: 2 }), o({ word: 2, body: -2 }), o({ body: 2 })]],
  ['car', 'x', [o({ cash: -4, office: 3 }), o({ word: 2, body: -3 }, 1), o({ body: 3 })]],
  ['drive', 'silk', [risk(0.6, { word: 3 }, { office: -3 }), o({ office: 2, burn: 2 }, -1), o(early)]],
  ['drive', 'ox', [o({ cash: -4, word: 2 }, 1), o({ burn: -2 })]],
  ['drive', '', [o({ office: 4, body: -4 }), risk(0.5, { cash: 8 }, { office: -3 }), o({ burn: -3 })]],
  ['drive', 'presidente', [o({ over: 4, burn: 3 }, 1), o({ burn: -3 }, -1)]],
  ['drive', '', [risk(0.65, { cash: 7, body: -3 }, { body: -6 }), o({ word: 2, burn: 2 }), o({ burn: -3 })]],
  ['drive', 'x', [o({ over: 3, burn: 3 }, 1), o({ body: 3 })]],
  ['shared'], ['shared'], ['shared']
], [
  ['bar', 'vic', [o({ word: 2, burn: 2 }, 1), o({ cash: -4, burn: -4 }, 1), o(early)]],
  ['bar', '', [o({ cash: 6, body: -3 }), o({ word: 2, cash: -2 }), o(early)]],
  ['bar', 'x', [risk(0.6, { over: 4 }, { over: -2, body: -3 }, 1), o({ burn: -3 })]],
  ['bar', '', [o({ office: 3, burn: 3 }), risk(0.55, { cash: 8 }, { office: -3 }), o({ body: 2 })]],
  ['bar', 'presidente', [o({ over: 3, cash: -4 }, 1), o({ word: 2 }, -1), o(early)]],
  ['motel', 'ox', [o({ word: 2, body: -3 }, 1), o({ body: 3 })]],
  ['motel', '', [risk(0.6, { cash: 7 }, { burn: 4 }), o({ cash: -3, burn: -4 }), o({ body: 3 })]],
  ['motel', 'silk', [o({ cash: -5, office: 3 }, 1), risk(0.5, { word: 4 }, { word: -2, body: -2 }, -1), o({ body: 3 })]],
  ['motel', '', [o({ word: 3, body: -3 }), o({ body: 3, burn: -1 })]],
  ['motel', 'dutch', [o({ body: -4, over: 3 }, 1), o({ body: 3 })]],
  ['car', '', [o({ cash: 5, burn: 3 }), o({ body: 3 })]],
  ['car', 'x', [o({ body: -4, word: 2 }, 1), o({ body: 3 }, -1)]],
  ['car', '', [o({ cash: -3, body: 6 }), risk(0.6, { office: 3 }, { burn: 4 }), o({ body: 2 })]],
  ['car', 'presidente', [o({ body: -3, over: 3 }, 1), o({ body: 3 })]],
  ['drive', 'dutch', [o({ body: -4, cash: 6 }, 1), o({ burn: -3 })]],
  ['drive', 'vic', [o({ burn: 3, word: 3 }, 1), risk(0.5, { burn: -5 }, { word: -2 }), o({ burn: -2 })]],
  ['drive', '', [o({ over: 4, body: -4 }), o({ office: 2, burn: 1 }), o({ burn: -3 })]],
  ['drive', 'silk', [risk(0.55, { cash: 9 }, { cash: -6 }, 1), o({ burn: -3 })]],
  ['drive', '', [o({ cash: -5, word: 4 }), risk(0.6, { over: 4 }, { word: -3 }), o({ body: 2 })]],
  ['drive', 'x', [o({ office: 3, burn: 3 }, -1), o({ word: 2, body: -2 }, 1), o({ burn: -3 })]],
  ['shared'], ['shared'], ['shared']
]];

export const SHARED = {
  together: { word: 2, burn: -4 },
  stoodBy: { cash: -5, burn: 3 },
  left: { cash: 5, word: -1 },
  apart: { word: -2, burn: 2 }
};
