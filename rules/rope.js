// A bull rope match: the two of you are tied together, and the first to touch all four corners wins. Nobody has to be beaten.
// You can drag them round. Or you can let them drag you, and touch each corner on the way past, which nobody notices until it's too late.
import { chance, clamp } from './dice.js';
import { change, warm } from './state.js';
import { ROPE } from './table.js';
import { add, end, finish, known } from './match.js';

// The same things get said, but it's a corner, and not a count of three.
export const ROPED = { three: 'ropethree', mythree: 'ropelost', gave: 'ropegave', refused: 'roperefused' };
const left = (S, id) => (S.people[id].body - S.people[S.match.x].body) / ROPE.by;
export const pulls = (S, id) => [
  { k: 'haul', p: clamp(ROPE.haul + left(S, id), 0.15, 0.88), pop: 14 },
  { k: 'follow', p: ROPE.sly, pop: 8 },
  { k: 'cowbell', pop: S.people[id].side === 'heel' ? 15 : 10 }
];
export function pull(S, k, id) {
  const m = S.match, o = pulls(S, id).find((q) => q.k === k), x = m.x;
  if (!o) throw new Error('Not on a rope');
  const good = !o.p || chance(S, o.p);
  m.meter += o.pop * known(S) * (good ? 1 : 0.6);
  add(S, good ? k : k + 'no');
  if (k === 'haul') {
    change(S, id, 'body', ROPE.tired);
    m.lead += good ? 1 : -1;
  }
  if (k === 'follow') {
    change(S, id, 'body', 3);
    if (good) m.sly++;
    else m.lead--;
  }
  if (k === 'cowbell') {
    change(S, x, 'body', -ROPE.bell);
    if (S.people[id].side === 'face') change(S, id, 'over', -2);
    warm(S, x, id, -1);
  }
  if (m.go++ > 1) finish(S);
}
// The last corner. It goes by who's ahead, and by who's got the most left.
export const dashOdds = (S, id) => clamp(ROPE.dash + S.match.lead * ROPE.lead + S.match.sly * ROPE.touched + left(S, id) + (S.match.hand || 0) / 100, 0.08, 0.8);
const keepOdds = (S, id) => clamp(dashOdds(S, id) + 0.3, 0.2, 0.92);
// If you've been touching them on the way past, it looks as if you just happened to be nearer.
export const quiet = (S) => S.match.sly > 0;
export function dash(S, id, starter) {
  const m = S.match, mine = starter === id, win = chance(S, mine ? dashOdds(S, id) : keepOdds(S, id));
  m.meter += 7;
  if (mine) add(S, 'reach');
  add(S, mine ? (win ? (quiet(S) ? 'slydash' : 'dash') : 'dashno') : win ? 'held' : 'robbed');
  return end(S, { winner: win ? id : m.x, how: 'corner', shooter: starter, quiet: mine && quiet(S) ? 1 : 0 });
}
// How many each of you has, for the words. Whoever's meant to win is always one short.
export const counted = (S) => clamp(2 + (S.match.booked === 'win' ? -S.match.lead : S.match.lead), 0, 3);
