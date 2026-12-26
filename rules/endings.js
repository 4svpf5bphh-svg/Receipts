// How a match can end, when it's you that has to choose, and the odds of each.
import { BASICS, MOVES, SLOTS } from './moves.js';
import { climbOdds, roofless, shut, weight } from './special.js';
import { T, tourOf } from './table.js';
import { TEMPER } from '../seats/temper.js';
import { me, odds, power, promised } from './state.js';

const work = (id) => TEMPER[id].work;
// The best that you know of each sort. It all comes back to you when it's real.
const edge = (S) => SLOTS.reduce((t, k) => t + Math.max(...(k === 'fin' ? [me(S).slots.fin] : [...me(S).moves, ...BASICS].filter((id) => MOVES[id].slot === k)).map((id) => MOVES[id].edge)), 0) * 0.55;
export function fightOdds(S, extra = 0) {
  const x = S.match.x;
  return odds(power(S, 'you') + edge(S) + extra - (me(S).marks.times || 0) * T.ready + (S.bribe === 'you' ? 10 : 0) + (S.match.hand || 0) + weight(S, 'you', x, S.match.title), power(S, x) + work(x) * 0.5 + T.hungry[tourOf(S.show) - 1] * 0.75 + (S.bribe === x ? 10 : 0));
}
// How often each of them would see a chair.
export const SEES = { norris: 1, dot: 0.8, teddy: 0.4 };
// What you can do at the end. Each one says what it would mean, and the odds if it turns into a fight.
export function endings(S) {
  const m = S.match, p = me(S), champ = m.title && S.champ === 'you';
  if (m.phase === 'gift') return [{ k: 'take' }, { k: 'refuse' }];
  if (m.phase === 'cover')
    return [{ k: 'cover' }, { k: 'hold' }, ...(!m.title || promised(S, 'you', m.x, 'lie') ? [{ k: 'give' }] : [])];
  const list = [{ k: 'stay' }, { k: 'kick', p: fightOdds(S) }];
  if (roofless(S, m.title)) list.push({ k: 'climb', p: climbOdds(S, 'you', m.x) });
  if (p.items.coins) list.push({ k: 'coins', p: fightOdds(S, 18) });
  if (p.items.razor) list.push({ k: 'bleed' });
  if (champ && !shut(S, m.title)) list.push({ k: 'dq', p: SEES[S.card.ref] < 1 ? SEES[S.card.ref] : 0 });
  return list;
}
