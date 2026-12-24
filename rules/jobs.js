import { T } from './table.js';
import { here, sealed, seatOf, shuffle } from './state.js';
export const eligible = (pg, id) =>
  pg.seats
    .filter(
      (p) =>
        p.id !== id &&
        !p.caught &&
        p.id !== pg.tonight?.tin &&
        !p.missing &&
        !pg.pair?.includes(p.id) &&
        p.out !== pg.day + 1 &&
        !(T.titles.includes(pg.day + 1) && p.id === pg.belt)
    )
    .map((p) => p.id);
const lot = (S, ids, label) => shuffle(ids, S.seed + '|' + S.day + '|' + label);
export function elect(S, votes) {
  const tally = {};
  for (const id of Object.values(votes)) if (id) tally[id] = (tally[id] || 0) + 1;
  S.nextTin =
    lot(S, Object.keys(tally), 'votes').sort((a, b) => tally[b] - tally[a] || seatOf(S, b).word - seatOf(S, a).word)[0] || null;
}
export function morning(S) {
  const first = S.day === T.first,
    title = T.titles.includes(S.day),
    previous = S.tonight?.keys;
  // Nothing keeps those two out of the ring on the last night, and they can't have a job as well.
  const named = (S.day === T.last && S.pair) || [];
  const kind = S.day === T.barn ? 'barn' : S.day === T.tag ? 'tag' : null;
  const active = here(S).filter((x) => seatOf(S, x).out !== S.day && !named.includes(x));
  const tin = first
    ? lot(
        S,
        active.filter((x) => !['you', 'vic'].includes(x)),
        'hat'
      )[0]
    : active.includes(S.nextTin) && !seatOf(S, S.nextTin).caught && S.nextTin !== S.tonight?.tin && !(title && S.nextTin === S.belt)
      ? S.nextTin
      : lot(
          S,
          active.filter((id) => !seatOf(S, id).caught && S.tonight?.tin !== id && !(title && S.belt === id)),
          'reserve'
        )[0] || null;
  const keys =
    lot(
      S,
      active.filter(
        (x) =>
          x !== tin && x !== previous && !seatOf(S, x).caught && !(title && x === S.belt) && !(first && ['you', 'vic'].includes(x))
      ),
      'keys'
    ).sort((a, b) => seatOf(S, b).office - seatOf(S, a).office)[0] || null;
  const pool = [
    ...named,
    ...lot(
      S,
      active.filter((x) => x !== tin && x !== keys),
      'card'
    )
  ];
  const shirt = pool
    .filter((x) => !named.includes(x) && !(title && x === S.belt) && !(first && ['you', 'vic'].includes(x)))
    .sort((a, b) => seatOf(S, a).shirts - seatOf(S, b).shirts);
  let ref = pool.length > T.wrestlers ? shirt[0] : null;
  const ring = pool.filter((x) => x !== ref);
  if (kind && ring.length < T.wrestlers) {
    ring.push(...[keys, tin].filter(Boolean).slice(0, T.wrestlers - ring.length));
    ref = [tin, keys].find((id) => id && !ring.includes(id)) || null;
  }
  if (ref) seatOf(S, ref).shirts++;
  if (first) ring.sort((a, b) => Number(['you', 'vic'].includes(b)) - Number(['you', 'vic'].includes(a)));
  if (title) ring.sort((a, b) => Number(named.includes(b)) - Number(named.includes(a)) || Number(b === S.belt) - Number(a === S.belt) || seatOf(S, b).over - seatOf(S, a).over);
  const matches = [];
  const isTitle = (w, l) => title && matches.length === Number(!!named.length && !named.includes(S.belt)) && (!S.belt || [w, l].includes(S.belt));
  const desired = (id) => S.day !== T.barn && !named.includes(id) ? seatOf(S, id).booking?.kind : null;
  const clashes = (a, b) => desired(a) && desired(a) === desired(b);
  while (ring.length >= T.pair && matches.length < T.bouts) {
    if (clashes(ring[0], ring[1])) {
      const i = ring.findIndex((id) => !clashes(ring[0], id));
      if (i < 0) break;
      [ring[1], ring[i]] = [ring[i], ring[1]];
    }
    const [w, l] = lot(S, ring.splice(0, T.pair), 'book|' + matches.length).sort((a, b) => {
      const x = seatOf(S, a),
        y = seatOf(S, b);
      const rank = (id) => desired(id) === 'push' ? 1 : desired(id) === 'bury' ? -1 : 0;
      return rank(b) - rank(a) || Number(y.booked === 'lose') - Number(x.booked === 'lose') || y.over - x.over;
    });
    const m = { w, l, ...(named.includes(w) ? { kind: 'loser' } : kind ? { kind } : {}), title: isTitle(w, l) };
    matches.push(m);
    for (const id of [w, l]) {
      const p = seatOf(S, id);
      if (desired(id) && !--p.booking.left) p.booking = null;
    }
    seatOf(S, w).booked = sealed(m) ? null : 'win';
    seatOf(S, l).booked = sealed(m) ? null : 'lose';
  }
  // It takes four to make a tag match. With fewer it is an ordinary night.
  if (S.day === T.tag && matches.length < T.bouts) for (const m of matches) delete m.kind;
  S.tonight = { tin, keys, ref, matches, cars: {}, home: S.day === T.christmas ? S.home || [] : [], speech: first ? lot(S, [0, 1, T.pair], 'speech')[0] : null };
}
