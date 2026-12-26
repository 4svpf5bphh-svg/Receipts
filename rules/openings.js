import { pick } from './dice.js';

// The second half of a match starts with something in front of you, and one move that's only there because of it. The words are in story/openings.js.
// up: things have been going your way. Otherwise, they haven't. floor: it's outside the ring, so not in a cage, and not on a chain.
export const OPENINGS = {
  dive: { up: 1, floor: 1, slot: 'spot', style: 'air', pop: 20, risk: 0.1, part: 'knees' },
  punches: { up: 1, slot: 'spot', style: 'power', pop: 16, risk: 0 },
  rail: { up: 1, floor: 1, slot: 'trick', style: 'dirty', pop: 14, risk: 0, hit: 7, dq: 0.1 },
  spin: { up: 1, slot: 'spot', style: 'power', pop: 18, risk: 0.06, part: 'back' },
  wishbone: { up: 1, slot: 'work', style: 'ground', pop: 14, risk: 0, hit: 3 },
  ropesArms: { up: 1, slot: 'trick', style: 'dirty', pop: 15, risk: 0, hit: 6, dq: 0.08 },
  ear: { up: 1, slot: 'work', style: 'none', pop: 14, risk: 0 },
  sidestep: { up: 1, slot: 'work', style: 'air', pop: 13, risk: 0 },
  boots: { slot: 'spot', style: 'air', pop: 17, risk: 0.05, part: 'back', hit: 3 },
  outside: { floor: 1, slot: 'work', style: 'none', pop: 8, risk: 0, rest: 6 },
  comeback: { slot: 'spot', style: 'power', pop: 18, risk: 0 },
  beg: { slot: 'trick', style: 'dirty', pop: 15, risk: 0, hit: 5, dq: 0.04 },
  package: { slot: 'work', style: 'ground', pop: 14, risk: 0 },
  trade: { slot: 'work', style: 'power', pop: 14, risk: 0, hit: 3 }
};
// It goes by how the middle of the match went, and you won't see the same one twice until you've seen them all.
export function nextOpening(S, up, caged) {
  const seen = (S.opened ??= []), list = Object.keys(OPENINGS).filter((k) => !!OPENINGS[k].up === up && !(OPENINGS[k].floor && caged));
  if (list.every((k) => seen.includes(k))) S.opened = seen.slice(-4);
  const k = pick(S, list.filter((o) => !S.opened.includes(o)));
  S.opened.push(k);
  return k;
}
// How many times something has come up, so that the words can take turns. Every year starts from a different place.
export function told(S, key) {
  const t = (S.told ??= {}), from = [...key].reduce((n, c) => (n * 31 + c.charCodeAt(0) + (S.first || 0)) % 997, 7);
  t[key] = (t[key] ?? from) + 1;
  return t[key];
}
