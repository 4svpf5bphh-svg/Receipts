import { partner, RETURN as R, CHASE } from './table.js';
import { change, even, fit, grudge, injure, log, oweFavour, promised, receipt, accuse } from './state.js';
import { chance } from './dice.js';
import { due } from './chase.js';
import { told } from './openings.js';
import { carHelp } from './car-help.js';

const waiting = (S, r) => S.vows?.some(v => !v.help && v.by === r.by && v.on === r.on);
function offer(S, r, x, where) {
  const i = told(S, 'receipt ' + where);
  S.returning = { ...r, cashOK: r.why === 'money', where, x, i, to: S.stage };
  S.stage = 'receipt';
}
export function inside(S, id) {
  const m = S.match;
  if (m.accident || m.log.some(e => e.k === 'paidBack') || m.phase === 'over' || m.gave || m.stiff || S.did.receipt || S.did.collect) return;
  for (const x of [m.x, m.third].filter(Boolean)) {
    if (promised(S, x, id, 'clean') || promised(S, id, x, 'clean')) continue;
    const claim = receipt(S, x, id);
    const shared = receipt(S, x, partner(S,id)) || receipt(S, id, partner(S,x));
    const r = receipt(S, id, x) || claim || (shared && { ...shared, source: shared.on, on: shared.by === id ? x : id });
    if (r && !waiting(S, r)) return offer(S, r, x, 'ring');
    if (!r && (S.like[x][id] <= R.temper || chance(S, R.stiffChance)))
      return offer(S, { by: x, on: id, why: 'stiff' }, x, 'ring');
  }
}
export function outside(S, id) {
  const m = S.match;
  if (!m || m.log?.some(e => e.k === 'paidBack') || m.res?.show !== S.show || S.did.receipt || m.gave || m.stiff) return;
  if (m.accident) return offer(S, { by: id, on: m.x }, m.x, 'chip');
  const other = r => r.by === id ? r.on : r.by;
  const claims = S.receipts.filter(r => [r.by, r.on].includes(id) && !waiting(S, r)
    && ![m.x, m.third].includes(other(r)) && S.people[other(r)] && fit(S, other(r)));
  claims.sort((a,b) => (b.weight || 0) - (a.weight || 0));
  const r = claims.find(q => q.by === id && S.did.collect === q.on) ||
    claims.find(q => q.show < S.show && (q.weight || due(S, q) || chance(S, R.outside)));
  if (r?.on === id && carHelp(S, id, 'body', Math.min(S.people[id].body, CHASE.collect))) {
    S.did.receipt = true;
    even(S, r.by, id);
    log(S, { k: 'paidBack', by: r.by, who: id, where: 'back', answer: 'helped', why: r.why });
  } else if (r) offer(S, r, other(r), 'back');
}
export function options(S, id) {
  const r = S.returning;
  if (r.where === 'chip') return ['accident', 'owed'];
  if (r.by === id) return ['stiff', 'proper', 'wait'];
  if (r.where === 'ring') return ['take', 'back', 'easy'];
  return ['take', 'back', 'owe', ...(r.cashOK !== false && S.people[id].cash >= R.pay ? ['pay'] : [])];
}
export function answer(S, id, k) {
  if (!options(S, id).includes(k)) throw new Error('No such answer');
  const { source, i, by, on, where, x, to, why } = S.returning, ring = where === 'ring';
  S.stage = to;
  S.returning = null;
  S.did.receipt = true;
  if (where === 'chip') {
    if (k === 'owed') grudge(S, id, x, 'hurt');
    return;
  }
  if (k === 'wait') return;
  if (ring) S.match.gave = true;
  if (k === 'pay') {
    change(S, id, 'cash', -R.pay);
    change(S, x, 'cash', R.pay);
  } else if (k === 'owe') oweFavour(S, id, x, 'collect');
  else if (k !== 'easy' || S.people[id].word < R.respect && S.like[x][id] < 0) {
    change(S, on, 'body', -(k === 'proper' ? R.proper : ring ? R.stiff : CHASE.collect));
    if (k === 'proper' && chance(S, R.mark)) injure(S, on, 'neck');
    if (k === 'take') change(S, id, 'word', R.witnessed);
    if (k === 'back') {
      change(S, by, 'body', -R.stiff);
      if (ring) S.match.meter -= R.noise;
      else if (chance(S, R.court)) accuse(S, id, 'reckless', x, 2);
    }
  }
  const open = k === 'back' && !ring;
  if (!open) even(S, by, source || on);
  if (ring && by !== id && k === 'take') S.match.log.push({ k: 'paidBack', by, on, index: i, why });
  log(S, { k: open ? 'unpaid' : 'paidBack', by, who: on, where, answer: k, why });
}
