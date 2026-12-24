import { T } from './table.js';
import { note, sealed, seatOf, matchOf, foeOf, partnerOf } from './state.js';
import { change } from './state.js';
import { open, owes } from './receipts.js';
import { ride, stranded } from './cars.js';
import { apart } from './rows.js';
import { eligible } from './jobs.js';

export const ringTerms = ['stay', 'light', 'care', 'bend', 'straight', 'name'];
export const cashOf = (k) => Number(k.replace(/\D/g, '')) || 0;
export function lines(pg, a, b) {
  if (apart(pg, a, b)) return [];
  const t = pg.tonight,
    out = [],
    p = pg.me?.id === a ? pg.me : !pg.me ? seatOf(pg, a) : null;
  if (foeOf(t, a) === b) {
    const m = matchOf(t, a);
    out.push(sealed(m) ? 'name' : m.l === a ? 'stay' : 'light', 'care');
    if (pg.day >= T.specialFrom && !T.sealed.concat('tag').includes(m.kind))
      out.push(...T.specials.filter((k) => !(k === 'collar' && m.title) && !pg.nights.some((n) => n.matches.some((x) => x.kind === k))));
  }
  if (partnerOf(t, a) === b) out.push('tag');
  if (t.ref === a && matchOf(t, b)?.kind !== 'cage' && matchOf(t, b)) out.push('bend', 'straight');
  if (pg.day >= T.cars && !t.cars[a] && !t.cars[b] && !stranded(t, a, b, pg)) out.push('ride');
  if (pg.day < T.last && eligible(pg, a).includes(b)) out.push('vote');
  if (T.list.includes(pg.day) && (!p || p.office > 0)) out.push('putInWord');
  if (t.trial && t.trial !== a) out.push('open', 'shut');
  if (t.trial !== a && open(pg, b, a).some((r) => r.why === 'case')) out.push('unpack');
  if (open(pg, a, b).length) out.push('tear', 'quiet');
  if (pg.favours.some((f) => f.by === b && f.to === a && f.open)) out.push('callin');
  for (const n of T.now) if (!p || p.cash >= n) out.push('now' + n);
  return out.concat(
    T.after.map((n) => 'after' + n),
    'favour'
  );
}
export const sides = (d) => [
  [d.a, d.b, d.give],
  [d.b, d.a, d.want]
];
export function promises(pg, id) {
  return pg.deals
    .filter((d) => !d.row && d.day === pg.day)
    .flatMap((d) =>
      sides(d)
        .filter(([a]) => a === id)
        .flatMap(([, to, terms]) => terms.map((k) => ({ k, to })))
    );
}
export function valid(pg, a, b, give, want) {
  if ((!give.length && !want.length) || give.some((k) => k !== 'care' && !T.specials.includes(k) && want.includes(k))) return false;
  const specials = give.concat(want).filter((k) => T.specials.includes(k));
  if (specials.length && (specials.length !== T.pair || specials[0] !== specials[1] || !give.includes(specials[0]) || !want.includes(specials[0])))
    return false;
  return sides({ a, b, give, want }).every(([x, y, terms]) => {
    const options = lines(pg, x, y);
    const kinds = terms.map((k) =>
      k.replace(/\d/g, '').replace('bend', 'straight').replace('quiet', 'tear').replace('open', 'shut')
    );
    return terms.length <= T.terms && new Set(kinds).size === terms.length && terms.every((k) => options.includes(k));
  });
}
export function transfer(S, a, b, n) {
  const p = seatOf(S, a);
  change(S, p, 'cash', -n, 'gave');
  change(S, seatOf(S, b), 'cash', n, 'given');
  if (p.pick === b) p.gave += n;
}
export function shake(S, a, b, give, want) {
  if (!valid(S, a, b, give, want)) return false;
  const d = { day: S.day, a, b, give, want, fate: {} };
  // Agreeing to tear up the very proof that buys unpacking spends it just once.
  const tears = new Map(sides(d).map(([x, y]) => [x, open(S, x, y)[0]]));
  const cases = new Map(sides(d).map(([x, y]) => [x, open(S, y, x).find((r) => r.why === 'case')]));
  for (const [x, y, terms] of sides(d))
    for (const k of terms) {
      if (k === 'unpack') {
        cases.get(x).open = false;
        seatOf(S, x).packed = 0;
        seatOf(S, y).cases[x] = false;
        note(S, [x, y], 'case', { who: x, packed: false, unpacked: true });
      }
      if (k === 'ride') ride(S, x, y);
      if (k.startsWith('now')) transfer(S, x, y, cashOf(k));
      if (k === 'tear') tears.get(x).open = false;
      if (k === 'callin') S.favours.find((f) => f.by === y && f.to === x && f.open).open = false;
      if (k === 'favour') S.favours.push({ by: x, to: y, open: true });
      d.fate[x + k] =
        ringTerms.includes(k) || T.specials.includes(k) || k.startsWith('after') || ['quiet', 'vote', 'open', 'shut', 'putInWord'].includes(k) ? 'pending' : 'kept';
    }
  S.deals.push(d);
  note(S, [a, b], 'deal', { a, b, give, want });
  return true;
}
export function settle(S, d, from, to, term, fate) {
  d.fate[from + term] = fate;
  note(S, [from, to], 'word', { from, to, term, fate });
  if (fate === 'broken') owes(S, to, from, 'word', true, { a: d.a, b: d.b, give: d.give, want: d.want, term, day: d.day });
}
export function verdict(k, r, to) {
  const yes = (b) => (b ? 'kept' : 'broken');
  if (k === 'care') return r.necks[to] === 'wrong' ? 'unknown' : yes(['small', 'big'].includes(r.necks[to]));
  if (k === 'light') return yes(!r.hold);
  if (k === 'stay') return (r.hold && !r.robbed) || r.lean === r.w ? 'unknown' : yes(!r.robbed);
  if (k === 'straight' && r.lean) return 'unknown';
  return yes(k === 'bend' ? r.lean === to : !r.lean);
}
