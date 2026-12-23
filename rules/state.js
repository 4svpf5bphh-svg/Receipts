// The whole world, and the page that each seat is allowed to see of it.
import { T, PARTS, SEATS, SHOWS, AIMS, NAMED } from './table.js';
import { hash, pick, shuffle, throwFor } from './dice.js';

export const seatOf = (S, id) => S.seats.find(p => p.id === id);
export const others = id => SEATS.filter(x => x !== id);

/* setup: { you: { name, aim, pick, burden } }. Anything that is left out is dealt */
export function newTour(seed, setup = {}) {
  const S = { v: 1, seed, day: 0, stage: 'morning', seats: [], log: [], deals: [], receipts: [], favours: [], secret: [], nights: [], tonight: null };
  for (const id of SEATS) {
    const key = `${seed}|start|${id}`, mine = setup[id] || {};
    const aim = mine.aim || pick(AIMS, hash(key + 'aim'));
    const body = Object.fromEntries(PARTS.map(p => [p, T.start.box]));
    const sore = pick(PARTS, hash(key + 'sore')); body[sore]--;               // nobody starts December new
    S.seats.push({
      id, name: mine.name || id, cash: T.start.cash, over: T.start.over, body, bag: {}, cut: false,
      aim, pick: NAMED.includes(aim) ? mine.pick || pick(others(id), hash(key + 'pick')) : null,
      burden: mine.burden || null, knows: id === 'you' ? null : pick(others(id).filter(x => x !== 'you'), hash(key + 'knows')),
      lost: 0, cars: 0, robs: 0, great: false, prints: [], jobs: [], met: [], out: false
    });
  }
  for (const p of S.seats) if (p.knows) note(S, [p.id], 'aim', { who: p.knows, aim: seatOf(S, p.knows).aim, pick: seatOf(S, p.knows).pick, src: 'saw' });
  return S;
}

/* see: 'all', or a list of seats. Nobody else's page will ever hold it */
export function note(S, see, k, what) { const e = { i: S.log.length, day: S.day, see, k, ...what }; S.log.push(e); return e; }
/* the truth, for the last page. No page holds it before then */
export function secret(S, k, what) { S.secret.push({ day: S.day, k, ...what }); }

const visible = (e, id) => e.see === 'all' || e.see.includes(id);
const copy = x => JSON.parse(JSON.stringify(x));

/* Everything that one seat knows. Seats decide from this and from nothing else */
export function page(S, id) {
  const me = seatOf(S, id);
  return copy({
    day: S.day, last: S.day === SHOWS.length - 1, me, luck: hash(`${S.seed}|${id}|${S.day}|luck`).toString(36),
    seats: S.seats.map(p => ({ id: p.id, name: p.name, over: p.over, lost: p.lost, cut: p.cut, robs: p.robs })),
    tonight: S.tonight, nights: S.nights,
    log: S.log.filter(e => visible(e, id)).map(({ see, ...e }) => e),
    deals: S.deals.filter(d => d.a === id || d.b === id).map(({ fate, ...d }) => ({ ...d, fate: id === d.a || id === d.b ? fate : null })),
    receipts: S.receipts.filter(r => r.by === id || (r.on === id && r.told)),
    favours: S.favours.filter(f => f.by === id || f.to === id)
  });
}
export const matchOf = (tonight, id) => tonight.matches.find(m => m.w === id || m.l === id) || null;
export const foeOf = (tonight, id) => { const m = matchOf(tonight, id); return m ? (m.w === id ? m.l : m.w) : null; };
export { throwFor, shuffle };

/* a box off a part. True if there was nothing left to take */
export function tick(p, part) { if (p.body[part] <= 0) return true; p.body[part]--; return false; }
export function lift(p, n) { p.over = Math.max(0, Math.min(T.overMax, p.over + n)); }
export function owes(S, by, on, why, told = true) { const r = { i: S.receipts.length, by, on, why, day: S.day, open: true, told }; S.receipts.push(r); note(S, told ? [by, on] : [by], 'receipt', { by, on, why }); return r; }

/* What anybody can see by looking: what somebody wants, if you can read it, or where it hurts. A few each day, and different ones for each seat.
   A knee is never shown on somebody who has been held down, because it would tell whoever held them that they had tried to get up */
export function look(S) {
  for (const p of S.seats) for (const q of S.seats) {
    if (p === q) continue; const h = hash(`${S.seed}|${S.day}|look|${p.id}|${q.id}`), held = S.log.some(e => e.k === 'match' && e.hold && e.l === q.id);
    const part = PARTS.find(k => q.body[k] < T.start.box && !(k === 'knee' && held));
    if (h < .3) note(S, [p.id], 'sight', { who: q.id, sight: { k: 'aim', aim: q.aim, pick: q.pick, who: q.id, day: S.day } });
    else if (h < .55 && part) note(S, [p.id], 'sight', { who: q.id, sight: { k: 'sore', part, who: q.id, day: S.day } });
  }
}
