import { T } from './table.js';
import { ask, balance, note, change, secret, seatOf } from './state.js';
import { haul } from './cars.js';
import { aimed } from './endings.js';
import { catchOut } from './receipts.js';
export function phone(S, p) {
  const mate = S.tonight.cars[p.id],
    { value, cargo } = haul(S, p.id);
  const checks = {
    open: S.day >= T.phone && S.day <= T.lastCall,
    enough: value >= T.ask,
    passenger: !!mate,
    packed: !!p.packed && p.packed < S.day,
    call: !p.called && !p.caught
  };
  return {
    mate,
    value,
    cargo,
    checks,
    can: Object.values(checks).every(Boolean),
    clear: p.cash + value >= balance(p, S.day),
    good: aimed(S, p, mate, true)
  };
}
export function* calls(S) {
  const rang = [];
  for (const p of S.seats) {
    const options = phone(S, p);
    if (!options.can) continue;
    const answer = yield ask(S, p.id, 'ring', options);
    const yes = answer === true || !!answer?.ring;
    secret(S, 'phone', { who: p.id, mate: options.mate, yes, value: options.value, margin: answer?.margin ?? null });
    if (yes) rang.push(p.id);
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
    note(S, 'all', 'gone', { id, mate });
  }
}
