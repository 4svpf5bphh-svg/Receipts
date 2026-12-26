import { chance } from './dice.js';
import { QUIT as Q } from './table.js';
import { change, grudge, log, promised, receipt, warm } from './state.js';
import { fightOdds } from './endings.js';
import { add, end } from './match.js';

export function scoreToSettle(S, id, x) {
  return Number(!!receipt(S, x, id)) + Number(!!receipt(S, id, x));
}
export function enemy(S, id, free) {
  return free.filter(x => x !== id).sort((a, b) => scoreToSettle(S, id, b) - scoreToSettle(S, id, a)
    || S.like[a][id] - S.like[b][id])[0];
}
export function refusal(S) {
  const { id, x, owed } = S.match;
  return promised(S, x, id, 'stay') ? 0 : owed || receipt(S, x, id) ? Q.refuse : S.like[x][id] <= -2 ? Q.hate : 0;
}
export function holds(S) {
  const m = S.match;
  if (m.kind !== 'quit') return [];
  if (['arm', 'leg'].includes(m.phase)) return ['endure', 'turn', 'crawl'];
  if (m.phase === 'ask') return m.booked === 'win' ? ['ask'] : ['say', 'silent', 'force'];
  if (m.phase === 'refused') return ['hurt', 'stop'];
  return [];
}
export function quit(S, k) {
  if (!holds(S).includes(k)) throw new Error('No such hold');
  const m = S.match, { id, x } = m;
  if (['arm', 'leg'].includes(m.phase)) {
    const q = Q[k];
    change(S, id, 'body', q.body);
    change(S, id, 'over', q.over);
    m.meter += q.noise;
    add(S, m.phase + k);
    m.phase = m.phase === 'arm' ? 'leg' : 'ask';
    return;
  }
  const force = k === 'force', won = force ? chance(S, fightOdds(S)) : m.booked === 'win';
  const winner = won ? id : x, loser = won ? x : id;
  if (force) {
    change(S, id, 'body', Q.fight);
    change(S, x, 'body', Q.fight);
    add(S, 'wrench');
  }
  add(S, m.phase === 'refused' ? 'againMic' : force ? 'fightMic' : won ? 'theirMic' : 'yourMic');
  if (k === 'ask' && chance(S, refusal(S))) {
    add(S, 'wont');
    m.phase = 'refused';
    return;
  }
  const stop = k === 'silent' || k === 'stop';
  if (stop) {
    change(S, loser, 'body', Q.cost);
    change(S, loser, 'word', Q.word);
    if (chance(S, Q.lasting)) (S.people[loser].lasting ??= {}).neck = S.show;
    if (won) m.meter -= Q.flat;
    add(S, 'silent');
  } else {
    if (k === 'hurt' || force && won) {
      change(S, x, 'body', Q.hurt);
      grudge(S, x, id, 'quit');
      warm(S, x, id, -2);
    }
    change(S, loser, 'over', Q.say);
    if (!force) change(S, loser, 'office', Q.office);
    add(S, 'yield', { loser });
  }
  log(S, { k: 'answer', who: loser, silent: stop });
  const over = S.people[loser].over;
  end(S, { winner, how: stop ? 'stop' : 'quit', shooter: force ? id : undefined, forced: force || k === 'hurt' });
  if (stop) change(S, loser, 'over', over - S.people[loser].over);
}
