import { T, SEATS } from './table.js';
import { note, seatOf, trust } from './state.js';

export const pairKey = (a, b) => [a, b].sort().join('|');
export const rowMate = (S, a) => S.rows?.find((r) => r.a === a || r.b === a);
export const apart = (S, a, b) => {
  const row = rowMate(S, a);
  return a !== b && !!row && (row.a === b || row.b === b);
};

export function dropRide(S, a, b) {
  if (S.tonight.cars[a] !== b) return;
  delete S.tonight.cars[a];
  delete S.tonight.cars[b];
  note(S, 'all', 'rideOff', { a, b });
  for (const d of S.deals.filter((d) => d.day === S.day && pairKey(d.a, d.b) === pairKey(a, b)))
    for (const [from, to, terms] of [[d.a, d.b, d.give], [d.b, d.a, d.want]]) {
      if (!terms.includes('ride')) continue;
      d.fate[from + 'ride'] = 'lapsed';
      note(S, [from, to], 'word', { from, to, term: 'ride', fate: 'lapsed' });
    }
}

export function startRows(S) {
  const { rowAt, rowNights, rowLimit } = T.social;
  for (const { a, b, until } of S.rows) if (until <= S.day) note(S, 'all', 'rowOver', { a, b });
  S.rows = S.rows.filter((r) => r.until > S.day);
  const pending = [];
  for (const a of SEATS) for (const b of SEATS) {
    if (a >= b) continue;
    const at = Math.min(seatOf(S, a).trust[b], seatOf(S, b).trust[a]);
    const key = pairKey(a, b);
    if (at > rowAt) delete S.rowsUsed[key];
    else if (!S.rowsUsed[key]) pending.push({ a, b, at, key });
  }
  for (const { a, b, key } of pending.sort((x, y) => x.at - y.at)) {
    if (S.rows.length >= rowLimit) break;
    if (rowMate(S, a) || rowMate(S, b)) continue;
    const row = { a, b, until: S.day + rowNights };
    S.rows.push(row);
    S.rowsUsed[key] = true;
    note(S, 'all', 'row', row);
    dropRide(S, a, b);
    for (const d of S.deals.filter((d) => d.day === S.day && pairKey(d.a, d.b) === key)) {
      d.row = true;
      for (const [from, to, terms] of [[d.a, d.b, d.give], [d.b, d.a, d.want]]) {
        for (const term of terms) if (d.fate[from + term] === 'pending') {
          d.fate[from + term] = 'lapsed';
          note(S, [from, to], 'word', { from, to, term, fate: 'lapsed' });
        }
      }
    }
  }
}

export function makePeace(S, a, b, runner) {
  if (!apart(S, a, b)) return false;
  S.rows = S.rows.filter((r) => r !== rowMate(S, a));
  for (const [id, other] of [[a, b], [b, a]]) {
    const p = seatOf(S, id);
    p.trust[other] = T.social.peace;
    trust(p, runner, T.social.thanks);
  }
  delete S.rowsUsed[pairKey(a, b)];
  note(S, 'all', 'peace', { a, b });
  note(S, [a, b, runner], 'peacemaker', { a, b, runner });
  return true;
}
