import { T, PARTS, SEATS, AIMS, NAMED, BURDENS } from './table.js';
import { hash, pick, shuffle, throwFor } from './dice.js';
export { throwFor, shuffle };
export const seatOf = (S, id) => S.seats.find((p) => p.id === id);
export const others = (id) => SEATS.filter((x) => x !== id);
export const matchOf = (t, id) => t.matches.find((m) => m.w === id || m.l === id);
export const foeOf = (t, id) => {
  const m = matchOf(t, id);
  return m && (m.w === id ? m.l : m.w);
};
export const sealed = (m) => T.sealed.includes(m?.kind);
// On tag night the two who are booked to win are partners, and so are the two who are booked to lose.
export const partnerOf = (t, id) => {
  const m = matchOf(t, id),
    other = m?.kind === 'tag' && t.matches.find((x) => x !== m);
  return other ? (m.w === id ? other.w : other.l) : null;
};
export const isHome = (S, id) => !!S.home?.includes(id) && S.day === T.christmas;
export const here = (S) => SEATS.filter((id) => !isHome(S, id));
export const hurts = (p) => PARTS.reduce((n, k) => n + T.start.box - p.body[k], 0);
export const later = (day) =>
  Object.entries(T.due)
    .filter(([d]) => +d > day)
    .map(([, v]) => v);
export const balance = (p, day) => p.arrears + (p.slate || 0) + later(day).reduce((a, b) => a + b, 0);
export function choices(seed, id) {
  const key = seed + '|start|' + id;
  return shuffle(AIMS, key + '|aim')
    .slice(0, T.choices)
    .map((aim) => ({
      aim,
      pick: NAMED.includes(aim) ? pick(others(id), hash(key + '|' + aim)) : null
    }));
}
export function newTour(seed, setup = {}) {
  const S = {
    seed,
    day: T.first,
    tin: T.start.tin,
    belt: null,
    seats: [],
    log: [],
    secret: [],
    deals: [],
    rows: [],
    rowsUsed: {},
    relays: [],
    receipts: [],
    favours: [],
    nights: [],
    tonight: null,
    nextTin: null,
    bank: 0,
    end: null
  };
  for (const id of SEATS) {
    const roll = (label) => hash(seed + '|start|' + id + '|' + label);
    let mine = setup[id]?.aim ? setup[id] : pick(choices(seed, id), roll('keep'));
    const available = (aim) => S.seats.filter((p) => p.id !== 'you' && p.aim === aim).length < T.aimLimit;
    if (!available(mine.aim)) mine = { aim: pick(AIMS.filter(available), roll('redraw')) };
    const body = Object.fromEntries(PARTS.map((k) => [k, T.start.box]));
    body[pick(PARTS, roll('sore'))]--;
    S.seats.push({
      storyLuck: roll('story'),
      ...(id === 'you' ? { print: setup[id]?.print } : {}),
      id,
      body,
      aim: mine.aim,
      pick: NAMED.includes(mine.aim) ? mine.pick || pick(others(id), roll('pick')) : null,
      burden:
        id === 'presidente'
          ? pick(['family', 'ex', 'business'], roll('burden'))
          : setup[id]?.burden || pick(BURDENS, roll('burden')),
      cash: T.start.cash,
      over: T.start.over,
      word: T.start.word,
      office: T.start.office,
      lost: 0,
      dull: 0,
      scenes: [],
      roads: [],
      dared: false,
      outside: 0,
      shirts: 0,
      booked: null,
      booking: null,
      slate: 0,
      alignment: null,
      turned: false,
      out: 0,
      limp: 0,
      held: false,
      packed: 0,
      caught: false,
      caughtFor: [],
      called: false,
      sat: false,
      robs: 0,
      great: false,
      gave: 0,
      skim: 0,
      arrears: 0,
      late: false,
      trust: Object.fromEntries(others(id).map((x) => [x, 0])),
      cases: {},
      bag: {},
      keepsakes: {},
      learned: id === 'presidente' ? ['top'] : [],
      treatment: {},
      patched: null,
      changes: []
    });
  }
  S.carry = setup.carry || null;
  return S;
}
// Public events have no global serial numbers. Even gaps in them would reveal private events.
export function note(S, see, k, data) {
  const event = { day: S.day, k, ...data };
  S.log.push({ see, event });
  return event;
}
export function secret(S, k, data) {
  S.secret.push({ day: S.day, k, ...data });
}
// The log is append-only. Index visible events once for each reader.
const views = new WeakMap();
function visible(log, id) {
  if (!views.has(log)) views.set(log, {});
  const entry = (views.get(log)[id] ??= { cursor: 0, events: [] });
  while (entry.cursor < log.length) {
    const { see, event } = log[entry.cursor++];
    if (see === 'all' || see.includes(id)) entry.events.push(event);
  }
  return entry.events.slice();
}
export function page(S, id) {
  const p = seatOf(S, id),
    t = S.tonight;
  return {
    day: S.day,
    luck: hash(S.seed + '|' + S.day + '|' + id + '|luck').toString(T.radix),
    me: {
      ...p, booking: p.booking && { ...p.booking }, caughtFor: p.caughtFor.slice(), body: { ...p.body }, trust: { ...p.trust }, cases: { ...p.cases },
      scenes: p.scenes.slice(), roads: p.roads.slice(), bag: { ...p.bag }, keepsakes: { ...p.keepsakes }, learned: p.learned.slice(), treatment: { ...p.treatment }, changes: p.changes.slice()
    },
    seats: S.seats.map(({ id, over, word, caught, limp, out, alignment }) => ({
      id,
      over,
      word,
      alignment,
      caught,
      limp: limp === S.day,
      out: out === S.day,
      missing: out === S.day + 1
    })),
    tin: S.tin,
    bank: S.bank,
    belt: S.belt,
    tonight: t && { ...t, cars: { ...t.cars } },
    met: Object.keys(S.before?.rides[id] || {}),
    home: S.home || [],
    pair: S.pair || null,
    nights: S.nights.slice(),
    log: visible(S.log, id),
    rows: S.rows.slice(),
    deals: S.deals.filter((d) => d.a === id || d.b === id).map((d) => ({ ...d, fate: { ...d.fate } })),
    receipts: S.receipts.filter((r) => r.by === id || (r.told && r.on === id)).map(({ folded, ...r }) => ({ ...r, ...(folded && r.on === id ? { open: true } : {}) })),
    favours: S.favours.filter((f) => f.by === id || f.to === id).map((f) => ({ ...f }))
  };
}
export const ask = (S, id, k, extra) => ({ seat: id, ask: k, page: page(S, id), ...extra });
export function change(S, p, k, n, why) {
  const before = p[k];
  p[k] = Math.max(0, Math.min(k === 'cash' || k === 'arrears' ? Infinity : T.max, before + n));
  if (before !== p[k]) p.changes.push({ day: S.day, k, why, n: p[k] - before });
  if (k === 'word' && before !== p[k]) {
    const reason = {
      court: 'Wrestlers’ court',
      bank: 'Banked the tin',
      caught: 'Caught',
      wall: 'On the wall',
      office: 'Office inspection',
      robbed: 'Stolen finish',
      deal: 'Kept the deal',
      dropped: 'Careless move'
    }[why];
    if (reason) note(S, 'all', 'reputation', { id: p.id, reason, n: p[k] - before });
  }
}
export function tick(S, p, k) {
  if (p.body[k]) p.body[k]--;
  else p.out = S.day + 1;
  p.changes.push({ day: S.day, k: 'body', why: k, n: -1 });
}
export function trust(p, id, n) {
  p.trust[id] = Math.max(-T.trust.limit, Math.min(T.trust.limit, p.trust[id] + n));
}
export function look(S) {
  for (const p of S.seats)
    for (const q of S.seats) {
      const label = 'look|' + p.id + '|' + q.id;
      if (p === q || isHome(S, p.id) || isHome(S, q.id)) continue;
      const sign = q.packed && !q.caught && throwFor(S, label + '|case') < T.clue;
      if (!sign && throwFor(S, label) >= T.notice) continue;
      const h = throwFor(S, label + '|kind'),
        part = PARTS.find((k) => q.body[k] < T.start.box && !(k === 'knee' && q.held));
      let sight;
      if (h < T.sore) sight = part && { part };
      else if (h < T.short) sight = q.cash < (later(S.day - 1)[0] || 0) + q.arrears && { short: true };
      else if (h < T.aim) sight = { aim: q.aim, pick: q.pick };
      else if (q.packed) sight = { packed: true };
      if (sign) sight = { packed: true };
      if (sight) note(S, [p.id], 'sight', { who: q.id, ...sight });
    }
}
