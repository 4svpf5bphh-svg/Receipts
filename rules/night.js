import { T, PARTS } from './table.js';
import { ask, note, secret, change, seatOf, trust } from './state.js';
import { owes, pin, open } from './receipts.js';
import { elect, eligible } from './jobs.js';

export function rooms(S, p) {
  const mate = S.tonight.cars[p.id],
    free = [p.id, mate].includes(S.tonight.tin);
  const prices = { car: 0, bed: free ? 0 : T.bed };
  if (mate) prices.half = free ? 0 : T.half;
  return Object.fromEntries(Object.entries(prices).filter(([, n]) => n <= p.cash));
}
export function* night(S) {
  const plans = {},
    votes = {};
  for (const p of S.seats) {
    const prices = rooms(S, p);
    plans[p.id] =
      (yield ask(S, p.id, 'night', {
        prices,
        pack: S.day >= T.cars && p.aim !== 'company' && !p.caught,
        names: eligible(S, p.id)
      })) || {};
  }
  // The case on the bed is the one they arrived with. New packing is private.
  for (const p of S.seats) {
    const id = p.id,
      mate = S.tonight.cars[id],
      a = plans[id],
      prices = rooms(S, p);
    const shared = a.bed === 'half' && mate && plans[mate].bed === 'half' && 'half' in prices;
    const bed = shared ? 'half' : a.bed === 'bed' && 'bed' in prices ? 'bed' : 'car';
    note(S, [id], 'slept', { bed, mate: shared ? mate : null });
    if (bed !== 'car') {
      change(S, p, 'cash', -prices[bed], 'bed');
      for (const k of PARTS.slice()
        .sort((a, b) => p.body[a] - p.body[b])
        .slice(0, T.mend))
        if (p.body[k] < T.start.box) {
          p.body[k]++;
          p.changes.push({ day: S.day, k: 'body', why: k, n: 1 });
        }
    }
    if (shared) {
      trust(p, mate, T.trust.shared);
      if (a.look) {
        const q = seatOf(S, mate);
        p.cases[mate] = !!q.packed;
        note(S, [id], 'case', { who: mate, packed: !!q.packed, aim: q.aim, pick: q.pick });
        note(S, [mate], 'moved', { by: id });
        if (q.packed) owes(S, id, mate, 'case', false);
      }
    }
  }
  for (const p of S.seats) {
    const a = plans[p.id];
    if (p.aim !== 'company' && !p.caught && S.day >= T.cars && a.pack != null) p.packed = a.pack ? p.packed || S.day : 0;
    if (a.pin != null && open(S, p.id)[a.pin]?.day <= S.day) pin(S, p.id, a.pin);
  }
  for (const p of S.seats) {
    const ids = eligible(S, p.id),
      name = plans[p.id].vote;
    votes[p.id] =
      name === false ? null : ids.includes(name) ? name : ids.sort((a, b) => seatOf(S, b).word - seatOf(S, a).word)[0] || null;
  }
  secret(S, 'cases', { packed: Object.fromEntries(S.seats.map((p) => [p.id, p.packed])) });
  secret(S, 'votes', { votes });
  elect(S, votes);
}
