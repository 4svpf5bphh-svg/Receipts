// A lumberjack match: everybody who isn't in it is standing round it, and they put you back in. Some of them take their time.
// It's the one night when it matters what all of them think of you, and what they think of whoever you've got.
import { clamp, shuffle } from './dice.js';
import { change, even, fit, fond, receipt } from './state.js';
import { JACKS, seats } from './table.js';
import { add, known, second } from './match.js';

const foe = (S, o, id) => !!receipt(S, o, id) || S.like[o][id] <= -2;
const pal = (S, o, id) => !foe(S, o, id) && fond(S, o, id) >= 1;
export function jacks(S, id) {
  const m = S.match, all = shuffle(S, seats(S).filter((o) => o !== id && o !== m.x && fit(S, o))), sides = [[], [], []];
  all.forEach((o, i) => sides[i % 3].push(o));
  m.sides = sides.filter((l) => l.length);
}
// Three sides to land on, and who's standing at each.
export const floors = (S, id) => S.match.sides.map((who, i) => ({ k: i, who, pals: who.filter((o) => pal(S, o, id)), foes: who.filter((o) => foe(S, o, id)), owed: who.filter((o) => receipt(S, o, id)) }));
const foot = (f, o) => f.owed.includes(o) ? -JACKS.owed : f.foes.includes(o) ? -JACKS.boot : f.pals.includes(o) ? JACKS.friend : 0;
const footsteps = (f) => f.who.map(o => foot(f, o));
export const squareWith = (S, f) => S.did.receipt ? undefined : f.owed[0];
export const floorBody = (S, f, id) => {
  const body = S.people[id].body;
  return footsteps(f).reduce((left, n) => clamp(left + n, 0, 100), body) - body;
};
export const floorPop = (f) => JACKS.pop + f.foes.length * JACKS.more;
export function land(S, k, id) {
  const f = floors(S, id)[k];
  if (!f) throw new Error('No such side');
  for (const n of footsteps(f)) change(S, id, 'body', n);
  const owed = squareWith(S, f);
  if (owed) { even(S, owed, id); S.did.receipt = true; }
  S.match.meter += floorPop(f) * known(S);
  const [x, l] = f.owed.length ? [f.owed[0], 'owed'] : f.foes.length ? [f.foes[0], 'boots'] : f.pals.length ? [f.pals[0], 'catch'] : [f.who[0], 'putback'];
  add(S, l, { about: x });
  second(S, f.pals.length >= f.foes.length);
}
// And in the second half, you can put them out. It's always the side that would enjoy it most.
export function outside(S, id) {
  const x = S.match.x, side = S.match.sides.map((who) => ({ who, foes: who.filter((o) => foe(S, o, x)) })).sort((a, b) => b.foes.length - a.foes.length)[0];
  return { ...side, id, pop: floorPop(side), body: -Math.min(S.people[x].body, JACKS.out + side.foes.length * JACKS.hit) };
}
export function putOut(S, id) {
  const m = S.match, o = outside(S, id);
  change(S, m.x, 'body', o.body);
  const owed = o.foes.find(f => receipt(S, f, m.x));
  if (owed && !S.did.receipt) { even(S, owed, m.x); S.did.receipt = true; }
  m.meter += o.pop * known(S);
  add(S, o.foes.length ? 'outto' : 'outno', { and: o.foes[0] || o.who[0] });
}
// If it turns into a real fight, they've all got an opinion.
export function sides(S, id) {
  const x = S.match.x, all = S.match.sides.flat(), d = (o) => fond(S, o, id) - fond(S, o, x);
  return { mine: all.filter((o) => d(o) >= 2).length, theirs: all.filter((o) => d(o) <= -2).length };
}
export function lean(S, id) {
  const n = sides(S, id);
  S.match.hand = clamp((n.mine - n.theirs) * JACKS.each, -JACKS.most, JACKS.most);
}
