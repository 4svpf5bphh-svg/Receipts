// Deals: one line from each side. Some of it happens at once, and the rest is only somebody's word.
import { T } from './table.js';
import { note, owes, seatOf, matchOf, foeOf, secret, lift } from './state.js';

/* Every line that a could put in front of b tonight. Lines that tonight rules out are never offered */
export function lines(pg, a, b) {
  const t = pg.tonight, out = [], cash = a === pg.me.id ? pg.me.cash : Infinity, m = matchOf(t, a);
  if (foeOf(t, a) === b) { out.push({ k: m.l === a ? 'stay' : 'light' }, { k: 'care' }); }
  if (t.ref === a && matchOf(t, b)) out.push({ k: 'bend' }, { k: 'straight' });
  for (const n of T.now) if (cash >= n) out.push({ k: 'now', n });
  for (const n of T.after) out.push({ k: 'after', n });
  out.push({ k: 'favour' });
  if (pg.favours.some(f => f.by === b && f.to === a && f.open)) out.push({ k: 'callin' });
  if (pg.receipts.some(r => r.by === a && r.on === b && r.open)) out.push({ k: 'tear' });
  return out;
}
export const same = (x, y) => x.k === y.k && x.n === y.n;
export const isWord = term => ['stay', 'light', 'care', 'bend', 'straight', 'after', 'favour'].includes(term.k);
/* a deal has to have something in it that is about tonight, or about money */
export const sane = (give, want) => give.k !== want.k && !(['now', 'after'].includes(give.k) && ['now', 'after', 'favour'].includes(want.k)) && !(['now', 'after'].includes(want.k) && ['favour', 'callin'].includes(give.k)) && !(give.k === 'favour' && want.k === 'callin') && !['callin'].includes(want.k);
export const dealt = (S, a, b) => S.deals.some(d => d.day === S.day && (d.a === a && d.b === b || d.a === b && d.b === a));

export function shake(S, a, b, give, want) {
  const d = { i: S.deals.length, day: S.day, at: S.log.length, a, b, give, want, fate: {} };
  for (const [x, y, term] of [[a, b, give], [b, a, want]]) {
    const p = seatOf(S, x), q = seatOf(S, y);
    if (term.k === 'now') { p.cash -= term.n; q.cash += term.n; }
    if (term.k === 'favour') S.favours.push({ by: x, to: y, day: S.day, open: true });
    if (term.k === 'callin') S.favours.find(f => f.by === y && f.to === x && f.open).open = false;
    if (term.k === 'tear') S.receipts.find(r => r.by === x && r.on === y && r.open).open = false;
  }
  S.deals.push(d); note(S, [a, b], 'deal', { deal: d.i, a, b, give, want }); return d;
}
/* the two sides of a deal, as { from, to, term } */
export const sides = d => [{ from: d.a, to: d.b, term: d.give }, { from: d.b, to: d.a, term: d.want }];
export const wordsOf = (deals, day, from) => deals.filter(d => d.day === day).flatMap(d => sides(d).map(s => ({ ...s, deal: d }))).filter(s => s.from === from && isWord(s.term));

/* After the show, every promise about the night is settled. R is the result of each match, by seat */
export function settle(S, results) {
  for (const d of S.deals) {
    if (d.day !== S.day) continue;
    for (const s of sides(d)) {
      if (!['stay', 'light', 'care', 'bend', 'straight'].includes(s.term.k)) continue;
      const inRing = ['bend', 'straight'].includes(s.term.k) ? s.to : s.from, r = results.find(x => x.w === inRing || x.l === inRing), fate = verdict(s, r);
      d.fate[s.from] = fate.shown; if (fate.true !== fate.shown) secret(S, 'word', { from: s.from, to: s.to, term: s.term, kept: fate.true === 'kept' });
      note(S, [s.from, s.to], 'word', { from: s.from, to: s.to, term: s.term, fate: fate.shown, deal: d.i });
      if (fate.shown === 'broken') owes(S, s.to, s.from, { k: 'word', term: s.term });
    }
  }
}
/* When two people shook hands on it and both of them did what they said, everybody in the hall can tell */
export function together(S, results) {
  for (const r of results) {
    const d = S.deals.find(d => d.day === S.day && [d.a, d.b].includes(r.w) && [d.a, d.b].includes(r.l)); if (!d || r.robbed || r.hold || r.lean || r.down) continue;
    const said = sides(d).filter(s => ['stay', 'light', 'care'].includes(s.term.k)); if (!said.length || said.some(s => d.fate[s.from] !== 'kept')) continue;
    r.pts += T.word; r.true = true; lift(seatOf(S, r.l), 1); note(S, 'all', 'true', { w: r.w, l: r.l });
  }
}
function verdict({ from, to, term }, r) {
  const yes = b => { const f = b ? 'kept' : 'broken'; return { shown: f, true: f }; };
  if (term.k === 'care') return yes(r.card[from].treat === 'care');
  if (term.k === 'bend') return yes(r.lean === to);
  if (term.k === 'straight') return yes(!r.lean);
  if (r.down) return { shown: 'void', true: 'void' };
  if (term.k === 'light') return yes(!r.hold);
  return r.hold ? { shown: 'unknown', true: r.up ? 'broken' : 'kept' } : yes(!r.up);   // held down, so nobody will ever know
}
