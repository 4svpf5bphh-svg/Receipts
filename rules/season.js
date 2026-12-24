// The nights that come once in a season: tag night, the holiday, and the names for the last night.
// And what a season leaves behind for the next one.
import { T, SEATS, PARTS } from './table.js';
import { ask, change, here, isHome, note, others, partnerOf, seatOf, secret, shuffle, throwFor, tick, trust } from './state.js';
import { incident } from './incidents.js';
import { settle, sides } from './deals.js';
import { owes } from './receipts.js';

// Your partner reaches for you. A hand can be missed by accident, and from the seats it looks the same.
export function tags(S, cards) {
  const t = S.tonight;
  for (const id of SEATS) {
    const mate = partnerOf(t, id);
    if (!mate) continue;
    const left = cards[id].tag === 'let';
    const missed = left || throwFor(S, 'tag|' + id) < T.wrong;
    const p = seatOf(S, id),
      q = seatOf(S, mate);
    if (missed) {
      for (const k of ['neck', 'back']) tick(S, q, k);
      change(S, p, 'over', T.hotTag, 'hotTag');
      trust(q, id, T.trust.dropped);
      incident(S, 'tag', [id], left ? id : null, { victim: mate });
    } else trust(q, id, T.trust.small);
    for (const d of S.deals)
      if (!d.row && d.day === S.day)
        for (const [a, b, terms] of sides(d))
          if (a === id && b === mate && terms.includes('tag')) settle(S, d, a, b, 'tag', missed ? 'unknown' : 'kept');
  }
}

// Two can go home for the holiday. If more ask, he keeps the ones he likes least.
export function* holiday(S) {
  if (S.day !== T.christmas - 1) return;
  const asked = [];
  for (const id of SEATS) if ((yield ask(S, id, 'home', { due: T.due[T.christmas] })) === true) asked.push(id);
  const liked = shuffle(asked, S.seed + '|holiday').sort((a, b) => seatOf(S, b).office - seatOf(S, a).office);
  S.home = SEATS.filter((id) => liked.slice(0, T.home.most).includes(id));
  const refused = asked.filter((id) => !S.home.includes(id));
  secret(S, 'home', { asked, home: S.home });
  note(S, 'all', 'home', { home: S.home });
  for (const id of refused) note(S, [id], 'homeNo', { who: id });
  for (const id of SEATS) yield ask(S, id, 'home', { home: S.home, refused: refused.includes(id) });
}
export function* atHome(S) {
  for (const p of S.seats) {
    if (!isHome(S, p.id)) continue;
    for (let n = 0; n < T.home.mend; n++) {
      const k = PARTS.slice().sort((a, b) => p.body[a] - p.body[b]).find((x) => p.body[x] < (p.treatment[x] ? T.lastTreatment - p.treatment[x] : T.start.box));
      if (!k) break;
      p.body[k]++;
      p.changes.push({ day: S.day, k: 'body', why: k, n: 1 });
    }
    yield ask(S, p.id, 'home', { there: true });
  }
}

// Everybody writes one name. The two with the most are in Loser Leaves Town on the last night.
export function* naming(S) {
  if (S.day !== T.last - 1) return;
  const names = {},
    tally = {};
  for (const id of SEATS) {
    const who = (yield ask(S, id, 'names', { names: others(id) }))?.who;
    if (!others(id).includes(who)) continue;
    names[id] = who;
    tally[who] = (tally[who] || 0) + 1;
  }
  S.pair = shuffle(SEATS, S.seed + '|names')
    .sort((a, b) => (tally[b] || 0) - (tally[a] || 0) || seatOf(S, a).over - seatOf(S, b).over)
    .slice(0, T.pair);
  secret(S, 'names', { names });
  note(S, 'all', 'named', { pair: S.pair, tally });
  for (const id of SEATS) yield ask(S, id, 'names', { pair: S.pair, tally });
}

// What a finished season leaves behind. It goes into the setup of the next one, so a season's code still plays back.
export function carry(S) {
  const of = (f) => Object.fromEntries(S.seats.map((p) => [p.id, f(p)]));
  const half = (n) => Math.round(n * T.carry.trust * T.radix) / T.radix;
  return {
    print: S.seats[0].print,
    gone: S.gone || null,
    left: S.left || null,
    loser: S.loser || null,
    belt: S.belt,
    burden: of((p) => p.burden),
    trust: of((p) => Object.fromEntries(Object.entries(p.trust).map(([k, n]) => [k, half(n)]))),
    debt: of((p) => Math.min(T.carry.debt, S.gone === p.id && S.clear ? 0 : p.arrears + p.slate)),
    over: of((p) => Math.max(T.carry.least, Math.min(T.carry.most, Math.round((p.over + T.start.over) * T.carry.trust)))),
    learned: of((p) => p.learned.slice()),
    keepsakes: of((p) => ({ ...p.keepsakes })),
    // So that nobody hears the same story twice.
    scenes: of((p) => p.scenes.slice()),
    roads: of((p) => p.roads.slice()),
    rides: of((p) => S.nights.reduce((n, x) => (x.cars[p.id] ? { ...n, [x.cars[p.id]]: (n[x.cars[p.id]] || 0) + 1 } : n), {}))
  };
}
export function carried(S, c) {
  if (!c) return;
  S.spring = true;
  S.before = c;
  S.belt = c.belt;
  for (const p of S.seats) {
    Object.assign(p, {
      burden: c.burden[p.id],
      trust: { ...c.trust[p.id] },
      arrears: c.debt[p.id],
      over: c.over[p.id],
      learned: c.learned[p.id].slice(),
      keepsakes: { ...c.keepsakes[p.id] },
      scenes: c.scenes[p.id].slice(),
      roads: c.roads[p.id].slice()
    });
  }
  if (c.left) {
    const p = seatOf(S, c.left);
    // However well those two got on, nobody forgets being left at a garage.
    p.trust[c.gone] = Math.min(p.trust[c.gone], 0) + T.carry.left;
    owes(S, c.left, c.gone, 'left');
  }
  note(S, 'all', 'before', { gone: c.gone, left: c.left, loser: c.loser });
}
export function* welcome(S) {
  if (S.day === T.first && S.spring) for (const id of SEATS) yield ask(S, id, 'before');
}
