import { T, SEATS } from './table.js';
import { note, seatOf, trust } from './state.js';

export const pairKey = (a, b) => [a, b].sort().join('|');
export const rowMate = (S, a) => S.rows?.find((r) => r.a === a || r.b === a);
export const apart = (S, a, b) => {
  const row = rowMate(S, a);
  return !!row && (row.a === b || row.b === b);
};

export function startRows(S) {
  const { rowAt, rowNights, rowLimit } = T.social;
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
