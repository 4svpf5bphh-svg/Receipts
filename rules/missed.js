// A night when you aren't there. You still get to do one thing with it.
import { change, both } from './state.js';
import { npcs } from './table.js';
import { roll } from './dice.js';
import { rumour } from './talk.js';
import { learn } from './stir.js';

// Whoever thinks the most of you, and can get there.
export const visitor = (S, id) => npcs(S).filter((x) => !S.people[x].out).sort((a, b) => S.like[b][id] - S.like[a][id])[0];
export function missed(S, id, k) {
  if (!['who', 'ring', 'rest'].includes(k)) throw new Error('Not that');
  const said = (more) => { S.said = { who: id, kind: 'missed', k, r: Math.floor(roll(S) * 1000), away: S.people[id].away, ...more }; };
  if (k === 'who') {
    const x = visitor(S, id), r = rumour(S, x);
    both(S, id, x, 1);
    if (r) learn(S, id, r, x, !r.fib);
    return said({ who: x, rumour: r });
  }
  if (k === 'ring') change(S, id, 'office', 7);
  if (k === 'rest') {
    change(S, id, 'body', 10);
    change(S, id, 'burn', -10);
  }
  said();
}
