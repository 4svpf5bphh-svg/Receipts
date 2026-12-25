// The last thing at night. A bed, a case, and a telephone in the corridor.
import { PARTS, SHOWS, T } from './table.js';
import { change, heal, here, lot, note, others, seatOf, secret, sores, staying, throwFor } from './state.js';
import { caseContents } from './shop.js';
import { inspections } from './office.js';
import { bankIt } from './tin.js';
import { recast } from './week.js';

// A place mends if you leave it alone for a night.
export const rested = (S, id) => !S.nights.at(-1).results.some((r) => !r.off && [r.w, r.l].includes(id));
export const stuck = (S, id) => seatOf(S, id).late === S.day + 1;
export function* motel(S) {
  const people = here(S).filter((id) => !stuck(S, id)),
    xmas = !!SHOWS[S.day + 1].christmas;
  const got = yield {
    mode: 'sealed', name: 'motel',
    asks: Object.fromEntries(
      people.map((id) => {
        const p = seatOf(S, id),
          mate = S.tonight.cars[id];
        return [id, {
          ask: 'motel', mate: people.includes(mate) ? mate : null, rested: rested(S, id),
          beds: Object.keys(T.bed).filter((k) => p.cash >= T.bed[k]),
          call: S.day >= T.garage && !p.called ? staying(S).filter((x) => x !== id && !seatOf(S, x).known) : [],
          home: xmas
        }];
      })
    )
  };
  const bed = {};
  for (const id of people) {
    const p = seatOf(S, id),
      a = got[id] || {};
    if (a.pack === true && !p.packed) p.packed = S.day;
    if (a.pack === false && !p.locks) p.packed = 0;
    if (a.pack != null) secret(S, 'pack', { who: id, packed: !!p.packed });
    bed[id] = T.bed[a.bed] != null && p.cash >= T.bed[a.bed] ? a.bed : 'car';
    change(S, p, 'cash', -T.bed[bed[id]], 'bed');
    if (bed[id] === 'bed' && rested(S, id)) heal(S, p);
    if (bed[id] === 'car' && throwFor(S, 'stiff|' + id) < T.stiff) {
      const part = lot(S, PARTS.filter((k) => !p.body[k]), 'stiff|' + id)[0];
      if (part) {
        p.body[part] = 1;
        p.changes.push({ day: S.day, k: 'body', why: part, n: -1, stiff: true });
      }
    }
  }
  share(S, people.filter((id) => bed[id] === 'half'));
  for (const id of people) {
    const p = seatOf(S, id),
      who = got[id]?.call;
    if (!who || p.called || S.day < T.garage || who === id || !staying(S).includes(who)) continue;
    p.called = true;
    S.rang.push({ by: id, who });
    note(S, [id], 'rang', { who });
  }
  if (xmas) goHome(S, people.filter((id) => got[id]?.home));
}
// Half a room each. You see what they've got strapped up, and you see their case.
function share(S, half) {
  const c = S.tonight.cars,
    pairs = half.filter((id) => half.includes(c[id]) && id < c[id]).map((id) => [id, c[id]]);
  const rest = lot(S, half.filter((id) => !half.includes(c[id])), 'rooms');
  while (rest.length > 1) pairs.push([rest.pop(), rest.pop()]);
  for (const [a, b] of pairs)
    for (const [x, y] of [[a, b], [b, a]]) {
      const q = seatOf(S, y);
      note(S, [x], 'room', { who: y, packed: caseContents(S, q, 'room'), sores: sores(q) });
    }
  // An odd number, and the last one gets it all for half the money.
  for (const id of rest) {
    if (rested(S, id)) heal(S, seatOf(S, id));
    note(S, [id], 'room', { who: null });
  }
}
function goHome(S, want) {
  // There are only so many seats on the bus.
  S.home = lot(S, want, 'bus').slice(0, T.home.most);
  if (!S.home.length) return;
  for (const id of S.home) for (const part of sores(seatOf(S, id))) seatOf(S, id).body[part] = 0;
  note(S, 'all', 'home', { who: S.home, stayed: want.filter((x) => !S.home.includes(x)) });
  recast(S);
}

// What people find out before breakfast.
export function morning(S) {
  bankIt(S);
  inspections(S);
  for (const p of S.seats) {
    if (!p.packed || !here(S).includes(p.id)) continue;
    const eyes = others(S, p.id).filter((x) => throwFor(S, 'clue|' + p.id + '|' + x) < T.clue);
    if (eyes.length) note(S, eyes, 'sight', { who: p.id, packed: true });
  }
}
