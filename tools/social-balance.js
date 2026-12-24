import { truthOf } from '../rules/talk.js';
import { report } from '../rules/social.js';
import { SEATS } from '../rules/table.js';

export const socialMeasures = () => ({
  departures: 0, success: 0, otherAway: 0, warned: 0, nights: 0, rows: 0, shut: 0,
  anyRow: 0, anyShut: 0, rowSeats: 0, rowPacked: 0, otherSeats: 0, otherPacked: 0, sameNightSeats: 0, sameNightPacked: 0,
  heard: 0, heardTrue: 0, sent: 0, changed: 0, gossip: 0
});

export function socialWatch(count, q, S) {
  if (q.seat !== 'you' || q.ask !== 'card') return;
  const ids = new Set(q.page.rows.flatMap((r) => [r.a, r.b]));
  count.nights++;
  count.rows += ids.size > 0;
  count.shut += ids.has('you');
  for (const id of SEATS) {
    const k = ids.has(id) ? 'row' : 'other';
    count[k + 'Seats']++;
    const packed = S.seats.some((p) => p.id === id && p.packed);
    count[k + 'Packed'] += packed;
    if (ids.size && k === 'other') {
      count.sameNightSeats++;
      count.sameNightPacked += packed;
    }
  }
}

export function countSocial(count, S) {
  const seen = S.log.filter(({ see }) => see === 'all' || see.includes('you')).map(({ event }) => event);
  const active = new Set();
  const involved = new Set();
  const rows = seen.filter((e) => e.k === 'row');
  const peace = seen.filter((e) => e.k === 'peace');
  for (const row of rows) {
    const madeUp = peace.find((e) => e.day >= row.day && e.day < row.until && [e.a, e.b].includes(row.a) && [e.a, e.b].includes(row.b));
    const last = Math.min(S.day, row.until - 1, madeUp?.day ?? Infinity);
    for (let day = row.day; day <= last; day++) {
      active.add(day);
      if (row.a === 'you' || row.b === 'you') involved.add(day);
    }
  }
  count.anyRow += active.size;
  count.anyShut += involved.size;
  const heard = S.secret.filter((e) => e.k === 'listen' && e.listener === 'you' && e.said.c);
  const words = new Set(heard.map((e) => e.said));
  const said = new Map(S.secret.filter((e) => e.k === 'said' && words.has(e.said)).map((e) => [e.said, truthOf(S, e)]));
  count.heard += heard.length;
  count.heardTrue += heard.filter((e) => said.get(e.said)?.true).length;
  count.gossip += seen.some((e) => report(e, 'you') && !e.deal && e.to !== 'you');
  const sent = S.relays.filter((m) => m.from === 'you');
  count.sent += sent.length;
  count.changed += sent.filter((e) => e.state !== 'carried').length;
  count.departures += !!S.gone;
  count.success += !!S.gone && S.good;
  if (S.gone && S.gone !== 'you') {
    count.otherAway++;
    count.warned += seen.some((e) => e.who === S.gone && e.packed && ['sight', 'case', 'inspection', 'hands'].includes(e.k)) ||
      heard.some((e) => e.said.c.k === 'case' && e.said.c.who === S.gone && e.said.c.v && said.get(e.said)?.true);
  }
}
