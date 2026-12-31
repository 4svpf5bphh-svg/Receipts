// The entries match the order of the two shelves in story/mates/road.js.
const relax = (burn = -3) => ({ burn });
const engage = (ok, quiet, fail, chance) => [{ ok, fail, chance }, { ok: quiet }];
const compete = (stat, n, cost, fail, p = 0.65) =>
  engage({ [stat]: n, ...cost }, relax(), fail, p);

export const ROADS = [
  ['bar', true, compete('word', 3, { burn: 2 }, { word: -2, burn: 3 })],
  ['bar', false, engage({ cash: 5, burn: 3 }, relax(-4))],
  ['bar', true, engage({ over: 3, body: -2 }, relax())],
  ['bar', false, compete('office', 3, { body: -3 }, { body: -3, burn: 2 })],
  ['bar', false, engage({ cash: 4, body: -4 }, relax())],
  ['motel', true, engage({ word: 2, body: -3 }, relax())],
  ['motel', false, compete('cash', 6, { burn: 3 }, { cash: -3, burn: 3 })],
  ['motel', true, engage({ office: 2, cash: -3 }, { body: 3 })],
  ['motel', false, engage({ over: 3, burn: 3 }, relax())],
  ['motel', false, compete('word', 2, { body: -3 }, { word: -2, body: -3 }, 0.7)],
  ['car', false, engage({ cash: 5, body: -2 }, { body: 2, burn: -1 })],
  ['car', true, engage({ word: 2, burn: 2 }, relax())],
  ['car', false, compete('over', 3, { body: -4 }, { body: -3, burn: 1 })],
  ['car', true, engage({ office: 2, cash: -3 }, { body: 3 })],
  ['drive', true, compete('word', 3, { burn: 2 }, { word: -2, burn: 2 })],
  ['drive', true, engage({ body: 3, cash: -4 }, relax())],
  ['drive', false, engage({ office: 3, body: -4 }, { burn: -3 })],
  ['drive', true, engage({ cash: 5, burn: 2 }, relax())],
  ['drive', false, compete('cash', 6, { body: -3 }, { cash: -2, body: -3 })],
  ['drive', true, engage({ over: 3, burn: 2 }, { body: 2 })],
  ['shared', false, null], ['shared', false, null], ['shared', false, null]
];

export const SHARED = {
  together: { word: 2, burn: -4 },
  stoodBy: { cash: -5, burn: 3 },
  left: { cash: 5, word: -1 },
  apart: { word: -2, burn: 2 }
};
