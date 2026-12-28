import { boutOf } from './booker.js';
import { trip } from './car.js';
import { chance } from './dice.js';
import { change, fit, log, receipt } from './state.js';
import { CAR_HELP as H, CROSS, PLAYER } from './table.js';

export const helpKinds = ['cash', 'body', 'office'];
const booked = (S, x) => S.card ? boutOf(S, x) :
  S.results.some(r => r.show === S.show - 1 && [r.a, r.b, r.third].includes(x));
function letDown(S, t, id) {
  return t.left || t.letDown || receipt(S, t.x, id) ||
    S.log.some(e => e.by === id && e.to === t.x && ['lied', 'doubleCross'].includes(e.k)) ||
    S.results.some(r => r.lied && r.shooter === id && [r.a, r.b, r.third].includes(t.x));
}
// The offer has its own draw. It doesn't spend the rolls that decide what's already in motion.
export function carHelp(S, id, kind, need, road = false) {
  if (!H.chance || id !== PLAYER || need <= 0) return null;
  const t = trip(S), x = t?.x;
  if (!t || t.rides < H.rides || S.like[x][id] < CROSS.love || !fit(S, x) || !booked(S, x) || letDown(S, t, id)) return null;
  const before = S.trips.flatMap(t => t.help || []);
  if (before.length >= H.max || before.some(e => e.kind === kind) || S.show - before.at(-1)?.show < H.gap) return null;
  if (S.people[x][kind] < need) return null;
  const rng = S.first ^ Math.imul(S.show * helpKinds.length + helpKinds.indexOf(kind), H.salt);
  if (!chance({ rng }, H.chance)) return null;
  change(S, x, kind, -need);
  if (kind !== 'body') change(S, id, kind, need);
  const event = { show: S.show, k: 'carHelp', kind, who: x, n: need, ...(road ? { road: true } : {}) };
  (t.help ??= []).push(event);
  log(S, event);
  return event;
}
export function officeHelp(S, onRoad) {
  const x = trip(S)?.x, p = S.people[PLAYER];
  if (x && p.office < H.low && S.people[x].office > p.office) carHelp(S, PLAYER, 'office', H.office, onRoad);
}
