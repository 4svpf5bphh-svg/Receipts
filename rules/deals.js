// What people promise each other during the day, apart from what's on the posters.
import { SHOWS, T } from './table.js';
import { foeOf, matchOf, missing, note, sealedName, seatOf, topOf, transfer, trust } from './state.js';
import { lendTin } from './tin.js';

export const cashOf = (k) => Number(k.replace(/\D/g, '')) || 0;
export const ringTerms = ['stay', 'up', 'light', 'care', 'wild', 'hurt', 'name', 'straight'];
const isTop = (S, id, day) => {
  const x = topOf(S, day);
  return !!x && [x.a, x.b].includes(id);
};
// Could they be given a job for tomorrow? The full card isn't up yet, but the posters, the injuries and the bans are.
function free(pg, id) {
  const p = seatOf(pg, id), day = pg.day + 1;
  return p && !p.barred && p.alone < day && !(pg.me ? p.next : missing(pg, id, day)) && !pg.board.some((r) => r.day === day && [r.a, r.b].includes(id));
}
const shunned = (pg, id) => seatOf(pg, id).alone >= pg.day;
// Everything that a could promise b today. It works from a page as well as from the season itself.
export function lines(pg, a, b) {
  const t = pg.tonight,
    p = pg.me ? (pg.me.id === a ? pg.me : null) : seatOf(pg, a),
    out = [],
    last = pg.day === T.last;
  const m = matchOf(t, a);
  if (foeOf(t, a) === b) out.push('care', 'wild', sealedName(m) ? 'name' : m.l === a ? 'stay' : 'light');
  // You can ask somebody to do as they're told tonight, or not to, when it's nothing to do with you.
  else if (m) {
    if (!sealedName(m) && m.l === a) out.push('stay', 'up');
    out.push('hurt');
  }
  if (t.ref === a && matchOf(t, b)) out.push('straight');
  if (pg.day >= T.cars && !last && !shunned(pg, a) && !shunned(pg, b)) out.push('ride');
  if (!last && free(pg, b)) out.push('tin');
  if (SHOWS[pg.day].bank) out.push('bank', 'keep');
  // After tag night it's the winners who choose the referee, so anybody who's on it might.
  if (!last && SHOWS[pg.day + 1].big && (pg.tonight.matches.some((x) => x.kind === 'tag') ? m?.kind === 'tag' : isTop(pg, a, pg.day + 1)) && free(pg, b)) out.push('shirt');
  if (pg.has.tin === a) for (const n of T.borrow) if (pg.tin == null || pg.tin >= n) out.push('loan' + n);
  for (const n of T.now) if (!p || p.cash >= n) out.push('now' + n);
  if (!last) out.push(...T.after.map((n) => 'after' + n));
  if (pg.favours.some((f) => f.by === b && f.to === a && f.open && f.why !== 'promise')) out.push('callin');
  return [...out, 'favour'];
}
export const sides = (d) => [[d.a, d.b, d.give], [d.b, d.a, d.want]];
const kind = (k) => k.replace(/\d/g, '').replace('keep', 'bank').replace(/hurt|wild/, 'care').replace('up', 'stay');
export function valid(pg, a, b, give, want) {
  if (!Array.isArray(give) || !Array.isArray(want) || (!give.length && !want.length)) return false;
  if (give.some((k) => !['care', 'wild', 'ride', 'tin'].includes(k) && want.includes(k))) return false;
  return sides({ a, b, give, want }).every(([x, y, terms]) => {
    const can = lines(pg, x, y);
    return terms.length <= T.terms && new Set(terms.map(kind)).size === terms.length && terms.every((k) => can.includes(k));
  });
}
const later = [...ringTerms, 'ride', 'tin', 'bank', 'keep', 'shirt'];
const owe = (S, by, to, deal) => S.favours.push({ by, to, why: 'deal', day: S.day, open: true, deal });
export function shake(S, a, b, give, want) {
  if (!valid(S, a, b, give, want)) return false;
  const d = { id: S.deals.length, day: S.day, a, b, give, want, fate: {} };
  for (const [x, y, terms] of sides(d))
    for (const k of terms) {
      const n = cashOf(k);
      let ok = true;
      if (k.startsWith('now')) transfer(S, x, y, n);
      if (k.startsWith('loan')) ok = lendTin(S, x, y, n, false);
      if (k === 'callin') Object.assign(S.favours.find((f) => f.by === y && f.to === x && f.open && f.why !== 'promise'), { open: false, used: d.id });
      if (k === 'favour') {
        // A favour bought with just a vote isn't owed until the vote is cast.
        const price = x === a ? want : give;
        if (price.length === 1 && price[0] === 'tin') {
          d.fate[x + k] = 'pending';
          continue;
        }
        owe(S, x, y, d.id);
      }
      d.fate[x + k] = later.includes(k) || k.startsWith('after') ? 'pending' : ok ? 'kept' : 'broken';
    }
  S.deals.push(d);
  // Whoever has done business with somebody in a title match has had a hand in it.
  for (const [x, y] of [[a, b], [b, a]]) if (S.tonight.matches.some((m) => m.title && [m.w, m.l].includes(y))) (seatOf(S, x).helped ??= []).push({ day: S.day, who: y });
  note(S, [a, b], 'deal', { a, b, give, want });
  return true;
}
export function settle(S, d, from, to, term, fate) {
  d.fate[from + term] = fate;
  if (term === 'tin' && d.fate[to + 'favour'] === 'pending') {
    d.fate[to + 'favour'] = fate === 'kept' ? 'kept' : 'lapsed';
    if (fate === 'kept') owe(S, to, from, d.id);
  }
  note(S, [from, to], 'word', { from, to, term, fate });
  const q = seatOf(S, to);
  if (fate === 'broken') {
    trust(q, from, T.trust.broken / 2);
    S.favours.push({ by: from, to, why: 'word', day: S.day, term, open: true });
  } else if (fate === 'kept') trust(q, from, T.trust.kept / 2);
}
// If what one of them promised never came up, the other one doesn't owe anything for it.
export function neverMind(S) {
  for (const d of S.deals.filter((d) => d.day === S.day))
    for (const [a, b, terms] of sides(d)) {
      if (!terms.length || !terms.every((k) => d.fate[a + k] === 'lapsed')) continue;
      for (const k of a === d.a ? d.want : d.give) {
        const f = k === 'favour' ? S.favours.find((x) => x.deal === d.id && x.open) : k === 'callin' ? S.favours.find((x) => x.used === d.id && !x.open) : null;
        if (f) f.open = k === 'callin';
        if (f || (k.startsWith('after') && d.fate[b + k] === 'pending')) settle(S, d, b, a, k, 'lapsed');
      }
    }
}
export const pending = (S) =>
  S.deals.filter((d) => d.day === S.day).flatMap((d) => sides(d).flatMap(([a, b, terms]) => terms.filter((k) => d.fate[a + k] === 'pending').map((k) => ({ d, a, b, k }))));
// Settle whatever a test can decide. A test says yes, no, or that nobody can tell.
export function settleWhere(S, terms, test) {
  for (const { d, a, b, k } of pending(S)) {
    if (!terms.includes(k) && !terms.includes(k.replace(/\d/g, ''))) continue;
    const got = test(a, b, k);
    settle(S, d, a, b, k, got == null ? 'unknown' : got === 'lapsed' ? 'lapsed' : got ? 'kept' : 'broken');
  }
}
export function settleRing(S) {
  const n = S.nights.at(-1);
  settleWhere(S, ringTerms, (a, b, k) => {
    if (k === 'straight') {
      const r = n.results.find((x) => [x.w, x.l].includes(b));
      if (n.ref !== a || !r || r.off) return 'lapsed';
      return r.stopped ? null : !r.lean || r.lean === b;
    }
    const r = n.results.find((x) => [x.w, x.l].includes(a));
    if (!r || r.off || r.stopped) return 'lapsed';
    if (k === 'hurt') return r.falls[r.w === a ? r.l : r.w].how === 'wrong';
    if (k === 'up') return r.robbed || r.tried ? true : false;
    if (k === 'care') return { safe: true, big: false }[r.falls[b].how] ?? null; // when it went wrong, nobody can say
    if (k === 'wild') return { big: true, safe: false }[r.falls[b].how] ?? null;
    if (k === 'light') return !r.hold;
    if (k === 'stay') return r.hold ? null : !r.robbed;
    return r.names?.[a] === b;
  });
}
