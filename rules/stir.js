// Telling one of them something about another. What they do about it, who else heard, and what comes back to you.
// Everything in here takes a seat, and never asks if there's a person in it.
import { chance, clamp, roll } from './dice.js';
import { npcs, PLAYER, SHOWS, STIR, tourOf } from './table.js';
import { accuse, change, grudge, log, oweFavour, receipt, tonight, warm } from './state.js';
import { met } from './booker.js';
import { tagLineup } from './tag.js';
import { since } from './agendas.js';
import { TEMPER } from '../seats/temper.js';

// Something you've been told that somebody else would want to know. `by` is doing it, and it's being done to `on`.
export function learn(S, id, r, from, fact = true) {
  const on = r.k === 'agenda' ? ['stop', 'receipt'].includes(r.agenda.k) && r.agenda.who : r.on;
  if (!['dig', 'shoot', 'agenda'].includes(r.k) || !on || on === id || on === r.who || on === from) return;
  S.known = (S.known || []).filter((q) => !(q.to === id && q.by === r.who && q.on === on));
  S.known.push({ to: id, by: r.who, on, k: r.k === 'agenda' ? 'aim' : r.k, from, fact, show: S.show });
}
const fresh = (S, q) => (q.k === 'shoot' ? q.show === S.show : q.k === 'aim' ? q.show >= since(S, q.by) : S.show - q.show <= 3);
export const known = (S, id, x) => (S.known || []).findLast((q) => q.to === id && q.on === x && S.people[q.by] && !S.people[q.by].out && fresh(S, q));

export function tellable(S, id, x) {
  const k = known(S, id, x);
  if (k?.k !== 'shoot') return k;
  const partners = tagLineup(S, PLAYER)?.partners;
  return partners?.includes(k.by) && partners.includes(k.on) ? null : k;
}
// Whose name comes up. One at a time: something you know, or else whoever's most in your way.
export function about(S, id, x) {
  const k = known(S, id, x), a = S.people[id].agenda, ok = (o) => o && o !== id && o !== x && !S.people[o].out;
  if (k) return k.by;
  const line = S.line.map((l) => l.id), man = a?.k === 'maker' ? a.who : null;
  // If you're near the front, it's whoever's just ahead of you. Otherwise it's the champion.
  const at = line.indexOf(id), ahead = at > 0 && at < 4 ? line[at - 1] : at === 0 ? line[1] : null;
  const list = [a?.k === 'stop' && a.who, !man && ahead, S.champ !== man && S.champ, S.receipts.findLast((r) => r.on === id && ok(r.by))?.by, ...line.filter((o) => o !== man), ...npcs(S)];
  return list.find(ok);
}
// Who's near enough to hear. It's the same all night, so you can go and do something else first.
export function ear(S, id, x, y) {
  const list = npcs(S).filter((o) => ![id, x, y].includes(o) && !S.people[o].out);
  const h = Math.abs(Math.imul((S.first ^ (S.show * 7919)) + npcs(S).indexOf(x) * 104729, 0x45d9f3b) >> 7);
  if (h % 10 < STIR.alone || !list.length) return null;
  const who = list[h % list.length], like = S.like[who];
  return { who, how: like[y] >= 1 && like[y] > like[id] ? 'tells' : like[y] <= -1 || like[id] >= 3 ? 'laughs' : TEMPER[who]?.scheme < 0.1 && TEMPER[who]?.temper < 0.4 ? 'lost' : 'asks' };
}
// Will they believe it? They go by what they think of you, and what they think of whoever it's about.
export function belief(S, id, x, y, k) {
  const lies = S.log.filter((e) => e.k === 'set' && e.by === id && e.said === 'tale' && tourOf(e.show) === tourOf(S.show)).length;
  return clamp(STIR.believe + S.like[x][id] * 0.06 - S.like[x][y] * 0.08 + (receipt(S, x, y) ? 0.12 : 0) - (receipt(S, x, id) ? 0.15 : 0) + (S.people[id].word - 45) / 220 + (k === 'truth' ? STIR.truth : 0) - lies * STIR.wolf, 0.05, 0.95);
}
const odds = (n) => (n >= 0.7 ? 'yes' : n >= 0.45 ? 'maybe' : n >= 0.25 ? 'doubt' : 'no');
export function tellings(S, id, x) {
  const y = about(S, id, x), k = tellable(S, id, x);
  return [k && 'truth', 'tale'].filter(Boolean).map((t) => ({ k: t, y, odds: odds(belief(S, id, x, y, t)), known: t === 'truth' ? k : null }));
}

// They've both found out that you made it up, or that you'd been told wrong.
function caught(S, id, x, y, e) {
  e.out = 1;
  grudge(S, x, id, 'tale');
  grudge(S, y, id, 'tales');
  change(S, id, 'word', -STIR.word);
  accuse(S, id, 'tales', y, 2);
}
const hears = (S, id, y, e) => {
  e.back = 1;
  grudge(S, y, id, e.said === 'tale' ? 'tales' : 'told');
};
export function tell(S, id, x, said) {
  const y = about(S, id, x), q = said === 'truth' ? tellable(S, id, x) : null, by = ear(S, id, x, y);
  if (S.did?.told || (said === 'truth' && !q)) throw new Error('Not now');
  (S.did ??= {}).told = 1;
  const real = !!q?.fact, yes = chance(S, belief(S, id, x, y, said));
  // The booker won't put the same two on for the belt three times running, or take it away from somebody that the champion's promised.
  const again = [x, y].includes(S.champ) && (met(S, x, y, 2) > 1 || npcs(S).concat(id).some((o) => S.people[o].marks.said === S.champ) || SHOWS[S.show - 1].royal);
  const way = !yes ? 'no' : TEMPER[x].way === 'ask' ? (real ? 'ring' : 'ask') : again ? 'booker' : TEMPER[x].way;
  const e = { k: 'set', by: id, who: x, on: y, said, what: q?.k, how: way === 'ring' && again ? 'booker' : way, lie: !real, r: Math.floor(roll(S) * 1000) };
  log(S, e);
  const it = S.log.at(-1);
  if (q) S.known = S.known.filter((o) => o !== q);
  if (yes) {
    grudge(S, x, y, 'heard');
    if (it.how !== 'ask' && said === 'truth') {
      oweFavour(S, x, id, 'told');
      warm(S, x, id, 1);
      change(S, id, 'word', STIR.honest);
    }
  } else if (!real && chance(S, STIR.checks)) hears(S, id, y, it);
  if (it.how === 'ask') caught(S, id, x, y, it);
  if (it.how === 'ring') change(S, y, 'office', -STIR.fuss);
  if (it.how === 'ring') (S.sets ??= []).push({ a: x, b: y, by: id, show: S.show + 1 });
  if (it.how === 'booker') {
    change(S, y, 'office', -STIR.office);
    if (y === S.champ) S.sour = { who: y, show: S.show + 1 };
    else S.people[y].marks.talked = S.show + 1;
  }
  if (by) {
    it.ear = by.who;
    it.heard = by.how;
    if (by.how === 'tells' && !it.back && !it.out) hears(S, id, y, it);
    if (by.how === 'asks' && !it.back && !it.out) S.hush = { by: by.who, on: y, to: id, said, show: S.show + 1 };
  }
  return it;
}
// Whoever overheard it has come to say so.
export function hushed(S, id, a) {
  const h = S.hush, e = S.log.findLast((q) => q.k === 'set' && q.by === id && q.show < h.show);
  S.hush = null;
  if (a === 'pay') {
    change(S, id, 'cash', -STIR.hush);
    change(S, h.by, 'cash', STIR.hush);
  }
  if (a === 'owe') oweFavour(S, id, h.by, 'hush');
  if (a === 'no') {
    hears(S, id, h.on, e);
    warm(S, h.by, id, -1);
  }
}
// The two of them are booked together, because of you.
export const pair = (S, a, b) => {
  const q = tonight(S);
  return !!q && [q.a, q.b].includes(a) && [q.a, q.b].includes(b);
};
// After the last match: how it went, and if they talked to each other afterwards.
export function cameOf(S) {
  const q = tonight(S);
  if (!q) return;
  S.sets = S.sets.filter((o) => o.show > S.show);
  const e = S.log.findLast((o) => o.k === 'set' && o.by === q.by && o.show === q.show - 1), r = S.results.find((o) => o.show === S.show && [o.a, o.b].includes(q.a) && [o.a, o.b].includes(q.b));
  if (!r) return;
  Object.assign(e, { met: S.show, won: r.winner, belt: r.title ? (S.log.some((o) => o.k === 'crown' && o.show === S.show) ? 2 : 1) : 0 });
  if (e.lie && chance(S, STIR.talk)) caught(S, q.by, q.a, q.b, e);
}
