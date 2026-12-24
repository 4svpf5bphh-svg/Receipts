import { prepareDeparture } from './company-talk.js';
import { T } from './table.js';
import { ask, balance, note, change, secret, seatOf, trust } from './state.js';
import { haul } from './cars.js';
import { aimed } from './endings.js';
import { cover } from './incidents.js';
import { catchOut, owes } from './receipts.js';
export function phone(S, p) {
  const mate = S.tonight.cars[p.id],
    { value, cargo } = haul(S, p.id);
  const checks = {
    open: !S.tonight.late && S.day >= T.phone && S.day <= T.lastCall,
    enough: value >= T.ask(S.day, p.over),
    passenger: !!mate,
    packed: !!p.packed && p.packed < S.day,
    call: !p.called && !p.caught
  };
  const other = mate && seatOf(S, mate);
  const rich = !!mate && value >= Math.min(T.ask(S.day, p.over), T.ask(S.day, other.over));
  return {
    mate,
    value,
    cargo,
    checks,
    hot: checks.open && rich,
    bank: checks.open && p.id === S.tonight.tin && !p.called,
    sit: checks.open && rich && !p.sat,
    can: p.aim !== 'company' && Object.values(checks).every(Boolean),
    clear: p.cash + value >= balance(p, S.day),
    good: aimed(S, p, mate, true)
  };
}
export function* calls(S) {
  const choices = {},
    rang = [];
  for (const p of S.seats) {
    const q = phone(S, p);
    if (!q.hot && !q.bank) continue;
    const move = yield ask(S, p.id, 'ring', q);
    const action =
      q.can && (move === true || move?.ring || move === 'national')
        ? 'national'
        : q.bank && move === 'bank'
          ? 'bank'
          : q.sit && move === 'sit'
            ? 'sit'
            : 'coffee';
    choices[p.id] = { ...q, action, margin: move?.margin ?? null };
  }
  for (const [id, q] of Object.entries(choices)) {
    const p = seatOf(S, id),
      mate = q.mate,
      other = choices[mate]?.action;
    const blocked = q.action === 'national' && ['bank', 'sit'].includes(other);
    if (q.can)
      secret(S, 'phone', {
        who: id,
        mate,
        yes: q.action === 'national' && !blocked,
        blocked,
        action: q.action,
        value: q.value,
        margin: q.margin
      });
    if (blocked) {
      owes(S, mate, id, 'attempt', true, { day: S.day });
      note(S, [id, mate], 'blocked', { id, mate, by: other });
    } else if (q.action === 'national') rang.push(id);
    if (q.action === 'bank') {
      p.called = true;
      change(S, p, 'word', 1, 'bank');
      S.bank += S.tin;
      note(S, 'all', 'bank', { who: id, n: S.tin });
      S.tin = 0;
    }
    if (q.action === 'sit') {
      p.sat = true;
      if (other !== 'national') {
        change(S, p, 'word', -T.penalty, 'sat');
        trust(seatOf(S, mate), id, T.trust.betrayed);
        p.carNight = S.day;
        note(S, [id, mate], 'sat', { id, mate });
      }
    }
  }
  for (const id of rang) seatOf(S, id).called = true;
  if (rang.length > 1) {
    for (const id of rang) catchOut(S, id);
    note(S, 'all', 'engaged', { rang });
  } else if (rang.length) {
    const id = rang[0],
      p = seatOf(S, id),
      { mate, value, cargo, good, clear } = phone(S, p);
    Object.assign(S, { gone: id, left: mate, end: 'gone', value, cargo, good, clear });
    change(S, p, 'cash', value, 'gone');
    if (cargo.some((x) => x.k === 'tin')) S.tin = 0;
    if (cargo.some((x) => x.k === 'keys')) S.tin -= T.truck;
    if (cargo.some((x) => x.k === 'belt')) S.belt = null;
    cover(S);
    note(S, 'all', 'gone', { id, mate });
    prepareDeparture(S, id, mate);
  }
}
