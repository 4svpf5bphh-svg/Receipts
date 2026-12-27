import { tricks } from './tricks.js';
import { advantage } from './dirt.js';
// How a match can end, when it's you that has to choose, and the odds of each.
import { grantOdds } from './apollo.js';
import { BASICS, MOVES, SLOTS } from './moves.js';
import { climbOdds, roofless, shut, weight } from './special.js';
import { contest, usedChair } from './office.js';
import { T, YEAR, OFFICE } from './table.js';
import { TEMPER } from '../seats/temper.js';
import { dashOdds } from './rope.js';
import { handOdds } from './tag.js';
import { me, odds, power, promised } from './state.js';

const work = (id) => TEMPER[id].work;
// The best that you know of each sort. It all comes back to you when it's real.
const edge = (S) => SLOTS.reduce((t, k) => t + Math.max(...(k === 'fin' ? [me(S).slots.fin] : [...me(S).moves, ...BASICS].filter((id) => MOVES[id].slot === k)).map((id) => MOVES[id].edge)), 0) * T.edge;
export function fightOdds(S, extra = 0) {
  const x = S.match.x;
  const bonus = S.match.enforcer === x ? OFFICE.lift : -(me(S).marks.times || 0) * T.ready;
  const p = odds(power(S, 'you') + edge(S) + advantage(S, S.match.id, x) + extra + bonus + (S.bribe === 'you' ? 10 : 0) + (S.match.hand || 0) + weight(S, 'you', x, S.match.title), power(S, x) + advantage(S, x, S.match.id) + work(x) * 0.5 - (S.people[x].marks.times || 0) * T.ready + (S.bribe === x ? 10 : 0));
  if (S.match.enforcer === x) return contest(p);
  return x === 'apollo' && S.match.booked === 'lose' ? grantOdds(S.match, p) : p;
}
// How often each of them would see a chair.
export const SEES = { norris: 1, dot: 0.8, teddy: 0.4 };
// What you can do at the end. Each one says what it would mean, and the odds if it turns into a fight.
export function endings(S, id = 'you') {
  const m = S.match, p = S.people[id], champ = m.title && S.champ === id;
  if (m.kind === 'quit') return [];
  if (m.phase === 'gift') return [{ k: 'take' }, { k: 'refuse' }];
  if (m.phase === 'cover')
    return [...tricks(S,id), { k: 'cover' }, ...(m.kind === 'rope' ? [] : [{ k: m.kind === 'tag' ? 'hand' : 'hold' }]), ...(m.x !== 'apollo' && (!m.title || promised(S, id, m.x, 'lie')) ? [{ k: 'give' }] : [])];
  if (m.kind === 'rope') return [{ k: 'stay' }, { k: 'kick', p: dashOdds(S, id) }];
  // Four's enough. Whoever has the coins in their hand would use them.
  if (m.kind === 'tag') return [{ k: 'stay' }, p.items.coins ? { k: 'coins', p: fightOdds(S, 18) } : { k: 'kick', p: fightOdds(S) }, { k: 'hand', p: handOdds(S, id) }, { k: 'walk' }];
  const list = [{ k: 'stay' }, { k: 'kick', p: fightOdds(S) }];
  if (roofless(S, m.title)) list.push({ k: 'climb', p: climbOdds(S, id, m.x) });
  if (p.items.coins) list.push({ k: 'coins', p: fightOdds(S, 18) });
  if (p.items.razor) list.push({ k: 'bleed' });
  if (champ && !m.noDQ && !usedChair(S, id) && S.show !== YEAR && !shut(S, m.title) && !['jacks', 'anywhere', 'falls', 'barn', 'triple'].includes(m.kind)) list.push({ k: 'dq', p: S.card.guest ? 0 : SEES[S.card.ref] < 1 ? SEES[S.card.ref] : 0 });
  return list.concat(tricks(S,id));
}
