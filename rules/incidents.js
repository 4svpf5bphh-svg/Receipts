import { T } from './table.js';
import { ask, note, sealed, secret, throwFor, change, seatOf } from './state.js';
import { pick } from './dice.js';
import { shortage } from './house.js';

export function cover(S) {
  const draw = Math.min(S.bank, Math.max(0, -S.tin));
  S.tin += draw;
  S.bank -= draw;
}
// Public identifiers count only public events. No hidden rolls or intent on a page.
export function incident(S, job, near, culprit, details = {}) {
  const key = S.log.filter((x) => x.event.k === 'trouble').length;
  note(S, 'all', 'trouble', { key, job, near: near.filter(Boolean), ...details });
  secret(S, 'cause', { key, culprit });
}
export function officiate(S, card = {}, cards = {}) {
  const { ref } = S.tonight;
  const matches = S.tonight.matches.filter((m) =>
    m.kind !== 'cage' && (!sealed(m) || (cards[m.w]?.finish === 'self' && cards[m.l]?.finish === 'self')));
  const out = Object.fromEntries(matches.map((m) => [m.w, card[m.w]]));
  if (!ref) return out;
  if (!Object.values(card).some(Boolean) && matches.length && throwFor(S, 'shirt') < T.wrong) {
    const { w, l } = pick(matches, throwFor(S, 'which'));
    out[w] = pick([w, l], throwFor(S, 'side'));
  }
  for (const [w, forWhom] of Object.entries(out)) if (forWhom) incident(S, 'shirt', [ref], card[w] ? ref : null, { forWhom });
  return out;
}
export function* roadJobs(S) {
  const t = S.tonight,
    passenger = t.cars[t.tin];
  if (passenger && S.tin >= T.take[1] && (yield ask(S, passenger, 'dip', { owner: t.tin }))) shortage(S, passenger);
  if (t.keys) {
    const long = yield ask(S, t.keys, 'route');
    if (long || throwFor(S, 'snow') < T.wrong) {
      t.late = true;
      S.tin -= T.delay;
      cover(S);
      incident(S, 'truck', [t.keys], long ? t.keys : null);
    } else change(S, seatOf(S, t.keys), 'office', 1, 'truck');
  }
}
