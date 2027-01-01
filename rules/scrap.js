// The barn door and the bottom rope.
import { chance, clamp, pick } from './dice.js';
import { BARN, THREE as T, WORK } from './table.js';
import { add, end, finish, known } from './match.js';
import { fightOdds } from './endings.js';
import { change, fond, log, warm } from './state.js';
import { boutOf } from './booker.js';
import { doLay, layOdds, resolveNpcLay, startNpcLay } from './lay.js';

export function scramble(S) {
  const m = S.match;
  if (m.kind === 'barn') {
    m.phase = 'yard';
    m.spent = [];
    return add(S, 'bales');
  }
  const { id, x, third } = m;
  if (startNpcLay(S, m, add)) return;
  const deal = S.did.pair;
  if (deal) {
    m.friend = chance(S, trust(S, deal, id)) ? deal : null;
    if (WORK.on && m.friend) m.sentOut = deal === x ? third : x;
    log(S, { k: m.friend ? 'stoodBy' : 'doubleCross', by: deal, to: id });
    add(S, m.friend ? 'stoodBy' : 'doubleCross', { about: deal, and: deal === x ? third : x });
  }
  m.together = !m.friend && (!!deal || chance(S, together(S, id, x, third)));
  if (m.together) {
    add(S, 'double');
    change(S, id, 'body', -T.tired);
  }
  m.phase = 'rush';
  add(S, 'loose', { about: x, and: third });
}
export const together = (S, id, x, y) => clamp(T.pair + T.like * (fond(S, x, y) + fond(S, y, x) - fond(S, x, id) - fond(S, y, id)), 0, 1);
export const trust = (S, x, id) => clamp(T.deal + T.like * fond(S, x, id), 0, 1);

export function options(S) {
  const m = S.match;
  if (m.phase === 'yard') return [{ k: 'in' }, ...Object.keys(BARN).filter(k => !m.spent.includes(k)).map(k => ({ k, ...BARN[k] }))];
  if (m.phase === 'rush') return m.npcLay ? [{ k: 'save', p: T.save }, { k: 'wait', p: 0 }] : [{ k: 'save', p: T.save }, { k: 'steal', p: T.steal }, { k: 'wait', p: T.reach }];
  if (m.phase === 'three') {
    const edge = (m.friend ? T.edge : m.together ? -T.edge : 0) + (m.stole ? T.rush : 0);
    const pin = on => ({ k: on, p: clamp(fightOdds(S) + edge + (S.people[m.x].body - S.people[on].body) / T.body, T.rush, T.save) });
    return [{ k: 'booked' }, pin(m.x), pin(m.third), ...(WORK.on && !m.layTried ? [{ k: 'lay', ...layOdds(S, m, m.id) }] : [])];
  }
  return [];
}
function barn(S, o) {
  const m = S.match;
  if (o.k !== 'in') {
    const mine = chance(S, o.first);
    m.spent.push(o.k);
    m.meter += o.pop * known(S);
    change(S, m.id, 'body', mine ? -o.cost : -o.hit);
    change(S, m.x, 'body', mine ? -o.hit : -o.cost);
    add(S, o.k + (mine ? 'Mine' : 'Theirs'));
    m.down = mine ? m.x : m.id;
    if (m.spent.length < Object.keys(BARN).length) return;
  }
  add(S, m.down === m.id ? 'dragged' : m.down ? 'drag' : 'inside');
  m.inside = true;
  finish(S);
}

// Keep the cover and the count separate. The same cover can go either way.
function cover(S, by, on, save, kick) {
  const again = S.match.log.some(e => e.k === 'onTop' && e.by === by && e.on === on);
  add(S, 'onTop', { by, on, again });
  if (kick) return add(S, 'kickFree', { on });
  if (save) return add(S, 'leg', { by: save, again: S.match.log.some(e => e.k === 'leg' && e.by === save) });
  add(S, 'fallInThree');
  const m = S.match, b = boutOf(S, m.id);
  const shooter = by !== b.win ? by : on !== b.lose && by === m.id ? by : undefined;
  end(S, { winner: by, on, how: shooter ? 'shoot' : 'pin', shooter });
  if (!b.title) S.finalist = by;
}
export function scrap(S, k) {
  const o = options(S).find(q => q.k === k);
  if (!o) throw new Error('Too late for that');
  const m = S.match, { id, x, third: y } = m, b = boutOf(S, id);
  if (m.phase === 'yard') return barn(S, o);
  if (m.phase === 'three' && k === 'lay') return doLay(S, id, add, end);
  m.meter += T.noise * known(S);
  if (m.phase === 'rush') {
    if (m.npcLay) {
      if (k === 'save') change(S, id, 'body', -T.tired);
      return resolveNpcLay(S, k, o, add, end);
    }
    if (k === 'steal') {
      add(S, 'snatch', { and: y });
      m.stole = true;
      cover(S, id, y, chance(S, o.p) ? null : x);
    } else {
      const saved = chance(S, o.p);
      if (k === 'save') change(S, id, 'body', -T.tired);
      cover(S, x, y, saved && k === 'save' ? id : null, saved && k === 'wait');
    }
    if (!m.res) m.phase = 'three';
    return;
  }
  if (k === 'booked') {
    add(S, 'backUp');
    if (S.plans[b.lose] === 'shoot') {
      cover(S, b.win, b.lose, y);
      return cover(S, b.lose, b.win);
    }
    if (!chance(S, m.together ? T.pair : T.break))
      return cover(S, b.win, b.lose);
    cover(S, b.win, b.lose, y);
    return cover(S, y, b.win);
  }
  const out = k === x ? y : x;
  add(S, 'sendOut', { about: out, and: k });
  const win = chance(S, o.p);
  cover(S, id, k, win ? null : out);
  if (!win) {
    warm(S, out, id, -1);
    cover(S, out, pick(S, [id, k]));
  }
}
