// The morning: who wrestles whom, who has the shirt and the tin, and who is printed to win.
import { SHOWS } from './table.js';
import { note, seatOf, throwFor } from './state.js';

const pairsOf = ([a, b, c, d]) => [[[a, b], [c, d]], [[a, c], [b, d]], [[a, d], [b, c]]];

/* Every way of filling the card, and how unfair each one is. The fairest wins, and a lot settles the rest */
function fairest(S) {
  const all = S.seats, ways = [];
  for (const ref of all) for (const tin of all) {
    if (ref === tin) continue;
    const ring = all.filter(p => p !== ref && p !== tin);
    for (const pairs of pairsOf(ring)) {
      let cost = 0;
      for (const p of ring) cost += 6 * p.jobs.filter(j => j === 'ring').length;
      cost += 6 * ref.jobs.filter(j => j === 'shirt').length + 6 * tin.jobs.filter(j => j === 'tin').length + 3 * (ref.jobs.filter(j => j === 'tin').length + tin.jobs.filter(j => j === 'shirt').length);
      for (const [a, b] of pairs) { cost += 4 * a.met.filter(x => x === b.id).length; const x = a.prints.at(-1), y = b.prints.at(-1); if (x && x === y) cost += 2; }
      if (S.day === 0) cost += pairs.some(p => p.some(q => q.id === 'you') && p.some(q => q.id === 'vic')) ? 0 : 99;
      ways.push([cost + throwFor(S, `card|${ref.id}|${tin.id}|${pairs[0].map(p => p.id)}`), ref, tin, pairs]);
    }
  }
  return ways.sort((a, b) => a[0] - b[0])[0].slice(1);
}

/* Printed to win: whoever was printed to lose last time, then whoever is more over, then a coin. All of it is public */
function print(S, a, b) {
  const due = p => (p.prints.at(-1) === 'l' ? 4 : p.prints.at(-1) === 'w' ? -4 : 0) + p.over * .5 + throwFor(S, 'print|' + p.id);
  const w = due(a) >= due(b) ? a : b; return { w: w.id, l: (w === a ? b : a).id };
}

export function morning(S) {
  const [ref, tin, pairs] = fairest(S), show = SHOWS[S.day];
  const matches = pairs.map(([a, b]) => { a.met.push(b.id); b.met.push(a.id); return print(S, a, b); });
  matches.sort((x, y) => (seatOf(S, x.w).over + seatOf(S, x.l).over) - (seatOf(S, y.w).over + seatOf(S, y.l).over));
  for (const m of matches) { seatOf(S, m.w).prints.push('w'); seatOf(S, m.l).prints.push('l'); }
  for (const p of S.seats) p.jobs.push(p === ref ? 'shirt' : p === tin ? 'tin' : 'ring');
  S.tonight = { town: show.id, date: show.date, nut: show.nut, matches, ref: ref.id, tin: tin.id };
  note(S, 'all', 'board', { ...S.tonight });
}
export const jobOf = (tonight, id) => tonight.ref === id ? 'shirt' : tonight.tin === id ? 'tin' : 'ring';
