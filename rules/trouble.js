// Something goes wrong on the road. One of the two in the car decides who pays: themselves, or everybody.
import { T, SEATS } from './table.js';
import { ask, change, here, note, seatOf, secret, shuffle, throwFor, tick, trust } from './state.js';
import { cover, incident } from './incidents.js';
import { planFor } from './life.js';

const R = T.road;
export const canPay = (p, own) => (own.cash ? p.cash >= own.cash : own.over ? p.over >= own.over : !!p.body[own.body]);
export function* roadTrouble(S) {
  const t = S.tonight;
  if (planFor(S) === 'police' || t.late) return;
  for (const id of here(S)) {
    const mate = t.cars[id] || null;
    if (mate && SEATS.indexOf(mate) < SEATS.indexOf(id)) continue;
    const label = 'road|' + id;
    if (throwFor(S, label) >= R.chance) continue;
    const who = mate && throwFor(S, label + '|who') < T.halve ? mate : id,
      other = who === id ? mate : id,
      p = seatOf(S, who);
    // The truck can be late. A car can only cost money.
    const truck = [who, other].includes(t.keys);
    const free = Object.keys(R.kinds).filter((k) => !!R.kinds[k].truck === truck && !p.roads.includes(k));
    const kind = shuffle(free, S.seed + '|' + label)[0];
    if (!kind) continue;
    p.roads.push(kind);
    const { own } = R.kinds[kind],
      can = canPay(p, own);
    const a = yield ask(S, who, 'trouble', { kind, mate: other, own, can, truck });
    const self = can && a?.self === true;
    if (self) {
      if (own.body) tick(S, p, own.body);
      else for (const k of ['cash', 'over']) if (own[k]) change(S, p, k, -own[k], 'road');
      if (other) trust(seatOf(S, other), who, T.trust.kept);
    } else if (truck) {
      t.late = true;
      S.tin -= T.delay;
      cover(S);
      incident(S, 'truck', [t.keys], null, { road: true });
    } else {
      S.tin -= R.bill;
      cover(S);
      incident(S, 'road', SEATS.filter((x) => x === who || x === other), who, { n: R.bill, kind });
    }
    secret(S, 'road', { who, mate: other, kind, self });
    if (other) {
      note(S, [who, other], 'roadChoice', { who, self, kind, truck });
      yield ask(S, other, 'trouble', { kind, mate: who, own, truck, chose: self });
    }
  }
}
