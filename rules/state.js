// What a season is made of, and what each seat is allowed to see of it.
import { AIMS, BIG, BURDENS, NAMED, PARTS, SEATS, SHOWS, T } from './table.js';
import { hash, pick, shuffle, throwFor } from './dice.js';
export { throwFor, shuffle, hash, pick };

export const seatOf = (S, id) => S.seats.find((p) => p.id === id);
export const lot = (S, list, label) => shuffle(list, S.seed + '|' + S.day + '|' + label);
export const matchOf = (t, id) => t?.matches.find((m) => m.w === id || m.l === id) || null;
export const foeOf = (t, id) => {
  const m = matchOf(t, id);
  return m ? (m.w === id ? m.l : m.w) : null;
};
// On tag night the two who are booked to win are partners, and so are the two who are booked to lose.
export const partnerOf = (t, id) => {
  const m = matchOf(t, id),
    other = m?.kind === 'tag' && t.matches.find((x) => x !== m);
  return other ? (m.w === id ? other.w : other.l) : null;
};
export const sealedName = (m) => ['barn', 'loser'].includes(m?.kind);
export const nameOf = (S) => S.seats.map((p) => p.id);
export const isHome = (S, id) => !!S.home?.includes(id) && !!SHOWS[S.day].christmas;
// Who is still with the company, and who is here today.
export const staying = (S) => nameOf(S).filter((id) => id !== S.gone);
export const here = (S) => staying(S).filter((id) => !isHome(S, id));
export const others = (S, id) => here(S).filter((x) => x !== id);
// Whoever was left at a garage, or broke down, gets there after the bell. There's nobody to talk to on the way.
export const about = (S) => here(S).filter((id) => seatOf(S, id).late !== S.day);
export const sores = (p) => PARTS.filter((k) => p.body[k]);
// Why somebody can't go on at the show on a given day. Null if they can.
export function missing(S, id, day = S.day) {
  const p = seatOf(S, id);
  if (S.gone === id) return 'gone';
  if (S.home?.includes(id) && SHOWS[day]?.christmas) return 'home';
  if (p.late === day) return 'late';
  if (p.out >= day && p.patched !== day) return 'hurt';
  return null;
}
// The big nights that are still to come, and how many have gone wrong.
export const ahead = (S, day = S.day) => BIG.filter((d) => d > day);
export const fell = (S, day) => S.fell.some((f) => f.day === day);
export const topOf = (S, day) => S.board.find((r) => r.day === day && r.top) || null;
export const owedBy = (S, id) => S.board.filter((r) => r.b === id);
export const owedTo = (S, id) => S.board.filter((r) => r.a === id);
export const owing = (p) => p.arrears + p.slate + p.tinDebt;

export function choices(seed, id, cast = SEATS) {
  const key = seed + '|start|' + id;
  return shuffle(AIMS, key + '|aim')
    .slice(0, 2)
    .map((aim) => ({ aim, pick: NAMED.includes(aim) ? pick(cast.filter((x) => x !== id), hash(key + '|' + aim)) : null }));
}
export function newSeason(seed, setup = {}) {
  const cast = setup.cast || SEATS;
  const S = {
    seed, cast, day: 1, seats: [], log: [], secret: [],
    board: [], fell: [], next: null, tonight: null, today: null, nights: [],
    lid: T.start.tin, tin: T.start.tin, bank: 0, held: [], banking: false, has: { tin: null, keys: null },
    belt: null, gone: null, left: null, home: null, pair: null, loser: null,
    deals: [], favours: [], courts: [], rang: [], end: null, astray: null,
    lead: setup.lead || null, carry: setup.carry || null
  };
  // Every big night is named to at least one of them, and two nights are named to two.
  const people = shuffle(cast, seed + '|asked');
  const nights = [...shuffle(BIG, seed + '|nights'), ...shuffle(BIG, seed + '|again')].slice(0, cast.length);
  // Everybody has somebody waiting for the money, and it's a different somebody.
  const moods = shuffle(cast.map((_, i) => (i + hash(seed + '|mood' + i)) / cast.length), seed + '|moods');
  const owes = (id) => setup[id]?.burden || setup.carry?.burden[id];
  const homes = shuffle(BURDENS.filter((b) => !cast.some((id) => owes(id) === b)), seed + '|homes');
  for (const id of cast) {
    const roll = (label) => hash(seed + '|start|' + id + '|' + label);
    let mine = setup[id]?.aim ? setup[id] : pick(choices(seed, id, cast), roll('keep'));
    const taken = (aim) => S.seats.filter((p) => p.aim === aim).length > 1;
    if (!setup[id]?.aim && taken(mine.aim)) mine = { aim: pick(AIMS.filter((a) => !taken(a)), roll('redraw')) };
    const body = Object.fromEntries(PARTS.map((k) => [k, 0]));
    body[pick(PARTS, roll('sore'))] = 1;
    S.seats.push({
      id, body,
      print: setup[id]?.print,
      aim: mine.aim,
      pick: NAMED.includes(mine.aim) ? mine.pick || pick(cast.filter((x) => x !== id), roll('pick')) : null,
      burden: owes(id) || homes.splice(Math.max(0, homes.findIndex((b) => id !== 'presidente' || !['pills', 'drink'].includes(b))), 1)[0] || 'family',
      cash: T.start.cash, over: T.start.over, word: T.start.word, office: T.start.office,
      mood: moods.pop(), // how restless they are this season. Only the computers use it
      night: nights[people.indexOf(id)], // the night he will ask them about. Nobody sees this until he does
      asked: 0, signed: 0, first: null, owned: false,
      packed: 0, known: false, locks: false, called: false, barred: false, sued: false, alone: 0,
      out: 0, late: 0, patched: 0, held: false,
      arrears: 0, slate: 0, tinDebt: 0, gave: 0, lost: 0, robs: 0, great: false, clean: 0, dipped: 0,
      trust: Object.fromEntries(cast.filter((x) => x !== id).map((x) => [x, 0])),
      caughtFor: [], bag: {}, learned: [], keepsakes: {}, scenes: [], roads: [], changes: [], outside: 0
    });
    // Her solicitor has changed the locks. Everything that they own is in that case, so it's always packed.
    const p = S.seats.at(-1);
    p.locks = p.burden === 'ex';
    p.packed = p.locks ? -T.last : 0;
  }
  return S;
}

// Public events have no serial numbers. Even gaps in them would reveal private events.
export function note(S, see, k, data) {
  const event = { day: S.day, k, ...data };
  S.log.push({ see, event });
  return event;
}
export const secret = (S, k, data) => S.secret.push({ day: S.day, k, ...data });
// The log only ever grows. Index it once for each reader.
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
// One seat's page. Nothing on it is anything that somebody sitting there couldn't know.
// Somebody that everybody thinks has signed: their case was opened and it was packed, or court said so.
export const found = (p) => !!p.known || p.alone > 0;
export function page(S, id) {
  const p = seatOf(S, id),
    t = S.tonight,
    n = S.next;
  return {
    id, day: S.day, cast: S.cast.slice(), here: here(S), staying: staying(S),
    luck: hash(S.seed + '|' + S.day + '|' + id + '|luck').toString(T.radix),
    seedLuck: hash(S.seed + '|' + id + '|always').toString(T.radix),
    me: { ...structuredClone(p), night: p.asked ? p.night : 0 },
    seats: S.seats.map(({ id, over, word, known, barred, owned, alone }) => ({
      id, over, word, known, barred, owned, alone, missing: missing(S, id), next: S.day < T.last ? missing(S, id, S.day + 1) : null
    })),
    lid: S.lid, bank: S.bank, banking: S.banking, held: S.held.slice(), has: { ...S.has },
    ...(S.has.tin === id ? { tin: S.tin } : {}),
    shelf: S.shelf || [], before: S.carry && { gone: S.carry.gone, left: S.carry.left, loser: S.carry.loser },
    belt: S.belt, gone: S.gone, left: S.left, home: S.home, pair: S.pair, loser: S.loser, end: S.end,
    board: S.board.map((r) => ({ ...r })), fell: S.fell.map((f) => ({ ...f })),
    tonight: t && { ...t, cars: { ...t.cars }, matches: t.matches.map((m) => ({ ...m })) },
    next: n && { ...n, matches: n.matches.map((m) => ({ ...m })) },
    today: S.today && {
      left: S.today.left[id] ?? 0,
      said: { ...S.today.said[id] },
      sealed: here(S).filter((x) => S.today.cards[x]),
      waiting: Object.values(S.today.inbox).flat().filter((q) => q.from === id).map(({ id, to, ask }) => ({ id, to, ask }))
    },
    nights: S.nights.slice(), log: visible(S.log, id),
    deals: S.deals.filter((d) => d.a === id || d.b === id).map((d) => ({ ...d, fate: { ...d.fate } })),
    favours: S.favours.filter((f) => f.by === id || f.to === id).map((f) => ({ ...f }))
  };
}

const floor = ['cash', 'arrears', 'slate', 'tinDebt'];
export function change(S, p, k, n, why) {
  const before = p[k];
  p[k] = Math.max(0, Math.min(floor.includes(k) ? Infinity : T.max, before + n));
  if (before === p[k]) return 0;
  p.changes.push({ day: S.day, k, why, n: p[k] - before });
  if (['word', 'over'].includes(k)) note(S, 'all', 'standing', { id: p.id, of: k, why, n: p[k] - before });
  return p[k] - before;
}
export function trust(p, id, n) {
  if (p.trust[id] != null) p.trust[id] = Math.max(-T.trust.limit, Math.min(T.trust.limit, p.trust[id] + n));
}
// A bad landing. On a place that is already sore, they miss the next show.
export function hit(S, p, part) {
  const worse = !!p.body[part];
  p.body[part] = 1;
  if (worse) p.out = Math.max(p.out, S.day + 1);
  p.changes.push({ day: S.day, k: 'body', why: part, n: -1, out: worse });
  return worse;
}
export function heal(S, p, n = 1) {
  const mended = lot(S, sores(p), 'heal|' + p.id).slice(0, n);
  for (const part of mended) {
    p.body[part] = 0;
    p.changes.push({ day: S.day, k: 'body', why: part, n: 1 });
  }
  return mended;
}
export function transfer(S, a, b, n, why = 'gave') {
  const p = seatOf(S, a),
    q = seatOf(S, b);
  change(S, p, 'cash', -n, why);
  change(S, q, 'cash', n, 'given');
  if (p.pick === b) p.gave += n;
}
// A stage where everybody has a question at the same moment. The answers can come in any order.
export function* sealed(S, name, asks) {
  if (!Object.keys(asks).length) return {};
  return yield { mode: 'sealed', name, asks };
}
// Something has gone wrong where everybody can see it. Only the secret list knows if anybody meant it.
export function trouble(S, job, near, culprit, details = {}) {
  const key = S.log.filter((x) => x.event.k === 'trouble').length;
  note(S, 'all', 'trouble', { key, job, near: near.filter(Boolean), ...details });
  secret(S, 'cause', { key, job, culprit: culprit || null });
  return key;
}
