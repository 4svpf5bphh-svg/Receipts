// The night: money that was promised, and where everybody sleeps.
import { T, PARTS } from './table.js';
import { seatOf, note, owes, page, others, throwFor } from './state.js';
import { hash } from './dice.js';

const mend = p => { p.cut = false; p.cars = 0; for (const k of [...PARTS].sort((a, b) => p.body[a] - p.body[b]).slice(0, 2)) p.body[k] = Math.min(T.start.box, p.body[k] + 1); };

/* "I'll give you $10 after the show" */
export function* payUp(S) {
  for (const d of S.deals.filter(d => d.day === S.day)) for (const [from, to, term] of [[d.a, d.b, d.give], [d.b, d.a, d.want]]) {
    if (term.k !== 'after') continue;
    const p = seatOf(S, from), can = p.cash >= term.n, pays = yield { seat: from, ask: 'owed', page: page(S, from), to, n: term.n, can, deal: d.i };
    const ok = can && !!pays; if (ok) { p.cash -= term.n; seatOf(S, to).cash += term.n; }
    d.fate[from] = ok ? 'kept' : 'broken';
    note(S, [from, to], 'word', { from, to, term, fate: d.fate[from], deal: d.i });
    if (!ok) owes(S, to, from, { k: 'word', term });
  }
}

/* One question about sleep for each seat: { place: 'bed' | 'half' | 'car', with, or }. 'or' is where you go if they say no */
export function* sleep(S) {
  const plan = {}; for (const p of S.seats) plan[p.id] = (yield { seat: p.id, ask: 'night', page: page(S, p.id) }) || { place: 'car' };
  const pairs = [], busy = new Set();
  for (const id of S.seats.map(p => p.id).sort((a, b) => throwFor(S, 'room|' + a) - throwFor(S, 'room|' + b))) {
    const q = plan[id]; if (q.place !== 'half' || busy.has(id) || !others(id).includes(q.with) || busy.has(q.with) || seatOf(S, id).cash < T.half || seatOf(S, q.with).cash < T.half) continue;
    const yes = plan[q.with].place === 'half' && plan[q.with].with === id || (yield { seat: q.with, ask: 'room', page: page(S, q.with), from: id });
    if (yes) { pairs.push([id, q.with]); busy.add(id); busy.add(q.with); } else note(S, [id, q.with], 'noroom', { from: id, to: q.with });
  }
  for (const p of S.seats) {
    if (busy.has(p.id)) continue; let place = plan[p.id].place === 'half' ? plan[p.id].or || 'car' : plan[p.id].place;
    if (place === 'bed' && p.cash >= T.bed) { p.cash -= T.bed; mend(p); } else { place = 'car'; if (++p.cars >= 3) { p.cars = 0; p.body.back = Math.max(0, p.body.back - 1); } }
    note(S, 'all', 'slept', { who: p.id, place });
  }
  for (const [a, b] of pairs) {
    for (const id of [a, b]) { const p = seatOf(S, id); p.cash -= T.half; mend(p); note(S, 'all', 'slept', { who: id, place: 'half', with: id === a ? b : a }); }
  }
  for (const [a, b] of pairs) for (const [id, other] of [[a, b], [b, a]]) {
    if (!(yield { seat: id, ask: 'case', page: page(S, id), of: other })) continue;
    const q = seatOf(S, other); note(S, [id], 'aim', { who: other, aim: q.aim, pick: q.pick, src: 'saw' }); note(S, [other], 'moved', { by: id });
  }
}
/* anything that two people do is noticed by somebody else, once a day, for every seat alike */
export function overhear(S) {
  for (const p of S.seats) {
    const l = S.deals.filter(d => d.day === S.day && d.a !== p.id && d.b !== p.id); if (!l.length) continue;
    const d = l[Math.floor(throwFor(S, 'ear|' + p.id) * l.length)], first = hash(`${S.seed}|${S.day}|side|${p.id}`) < .5;
    note(S, [p.id], 'heard', { from: first ? d.a : d.b, to: first ? d.b : d.a, term: first ? d.give : d.want });
  }
}
