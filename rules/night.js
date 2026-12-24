import { apart } from './rows.js';
import { compareNotes } from './social.js';
import { nominate } from './court.js';
import { T, PARTS } from './table.js';
import { ask, isHome, note, secret, change, seatOf, trust } from './state.js';
import { owes, pin, open, catchOut } from './receipts.js';
import { settleLook } from './office.js';
import { caseContents } from './cupboard.js';
import { elect, eligible } from './jobs.js';

export function rooms(S, p) {
  if (p.carNight === S.day) return { car: 0 };
  const mate = S.tonight.cars[p.id],
    free = [p.id, mate].includes(S.tonight.tin);
  const prices = { car: 0, bed: free ? 0 : T.bed, ...(S.day >= T.cars ? { out: T.life.out } : {}) };
  if (mate && !apart(S, p.id, mate)) prices.half = free ? 0 : T.half;
  return Object.fromEntries(Object.entries(prices).filter(([, n]) => n <= p.cash));
}
export function* night(S) {
  const plans = {},
    votes = {};
  for (const p of S.seats) {
    if (isHome(S, p.id)) {
      plans[p.id] = {};
      continue;
    }
    const prices = rooms(S, p);
    plans[p.id] =
      (yield ask(S, p.id, 'night', {
        prices,
        court: T.court.includes(S.day),
        office: !p.called && S.day >= T.cars && S.day <= T.lastCall,
        pack: S.tonight.trial !== p.id && S.day >= T.cars && p.aim !== 'company' && !p.caught,
        names: eligible(S, p.id)
      })) || {};
  }
  // The case on the bed is the one they arrived with. New packing is private.
  for (const p of S.seats) {
    if (isHome(S, p.id)) {
      note(S, [p.id], 'slept', { bed: 'home', mate: null });
      continue;
    }
    const id = p.id,
      mate = S.tonight.cars[id],
      a = plans[id],
      prices = rooms(S, p);
    const shared = a.bed === 'half' && mate && plans[mate].bed === 'half' && 'half' in prices;
    const bed = shared ? 'half' : ['bed', 'out'].includes(a.bed) && a.bed in prices ? a.bed : 'car';
    if (bed === 'out') p.outside = S.day;
    note(S, [id], 'slept', { bed, mate: shared ? mate : null });
    if (bed !== 'car') change(S, p, 'cash', -prices[bed], bed);
    const woken = S.tonight.rib?.kind === 'call' && S.tonight.rib.victim === id;
    if (['bed', 'half'].includes(bed) && !woken) {
      for (const k of PARTS.slice()
        .sort((a, b) => p.body[a] - p.body[b])
        .slice(0, T.mend))
        if (p.body[k] < (p.treatment[k] ? T.lastTreatment - p.treatment[k] : T.start.box)) {
          p.body[k]++;
          p.changes.push({ day: S.day, k: 'body', why: k, n: 1 });
        }
    }
    let looked = false;
    if (shared) {
      compareNotes(S, id, mate);
      trust(p, mate, T.trust.shared);
      if (a.look) {
        const q = seatOf(S, mate);
        const packed = caseContents(S, q, 'room', [id]);
        if (packed !== null) {
          looked = true;
          p.cases[mate] = packed;
          note(S, [id], 'case', { who: mate, packed, ...(packed ? { aim: q.aim, pick: q.pick } : {}) });
          note(S, [mate], 'moved', { by: id });
          if (packed) owes(S, id, mate, 'case', false);
        } else note(S, [id], 'lockedCase', { who: mate });
      }
    }
    settleLook(S, p, a, looked);
  }
  for (const p of S.seats) {
    const a = plans[p.id];
    if (p.id !== S.tonight.trial && p.aim !== 'company' && !p.caught && S.day >= T.cars && a.pack != null)
      p.packed = a.pack ? p.packed || S.day : 0;
    if (a.pin != null && open(S, p.id)[a.pin]?.day <= S.day) pin(S, p.id, a.pin);
  }
  // Everyone packs before any office inspection. All requests use the same night's cases.
  for (const p of S.seats) {
    const id = plans[p.id].office;
    if (p.called || S.day < T.cars || S.day > T.lastCall || id === p.id || !S.seats.some((x) => x.id === id)) continue;
    const target = seatOf(S, id);
    p.called = true;
    const packed = caseContents(S, target, 'office', []);
    note(S, 'all', 'inspection', { by: p.id, who: id, packed });
    if (packed) {
      catchOut(S, id, [p.id]);
      change(S, p, 'word', 1, 'office');
      change(S, p, 'office', 1, 'office');
    } else {
      change(S, p, 'word', -T.penalty, 'office');
      trust(target, p.id, T.trust.betrayed);
      owes(S, id, p.id, 'named', true, { day: S.day });
    }
  }
  for (const p of S.seats) {
    const ids = eligible(S, p.id),
      name = plans[p.id].vote;
    votes[p.id] =
      name === false || isHome(S, p.id) ? null : ids.includes(name) ? name : ids.sort((a, b) => seatOf(S, b).word - seatOf(S, a).word)[0] || null;
  }
  secret(S, 'cases', { packed: Object.fromEntries(S.seats.map((p) => [p.id, p.packed])) });
  secret(S, 'votes', { votes });
  // Nobody can be tried on a night when they are at home.
  if (S.home) for (const a of Object.values(plans)) if (S.home.includes(a.nominate)) a.nominate = null;
  nominate(S, plans);
  elect(S, votes);
}
