import { hear } from './court.js';
import { T, SEATS } from './table.js';
import { ask, note, others, seatOf, secret, shuffle } from './state.js';
import { shake, valid } from './deals.js';
import { morningChoice } from './cupboard.js';
import { ride } from './cars.js';

export function claim(S, by, to, c) {
  if (!c || !SEATS.includes(c.who)) return;
  const problem = c.k === 'blame' && S.log.find((x) => x.event.k === 'trouble' && x.event.key === c.key)?.event;
  if (c.k === 'blame' && !problem) return;
  const p = seatOf(S, c.who);
  // Repetitions in this conversation are public to both parties. Keep the count with the original claim.
  const prior = S.log.filter(
    ({ event: e }) => e.k === 'claim' && e.by === by && e.to === to && e.c.k === c.k && e.c.v === c.v
  ).length;
  const said = note(S, [by, to], 'claim', { by, to, c, prior });
  let actual;
  if (problem) actual = { v: S.secret.find((x) => x.k === 'cause' && x.key === c.key).culprit || 'nobody' };
  if (c.k === 'aim') actual = { v: p.aim, pick: p.pick };
  if (c.k === 'bought') actual = { v: S.secret.some((e) => e.k === 'purchase' && e.who === p.id && e.item === 'case') };
  if (c.k === 'hatGift') actual = { v: S.secret.findLast((e) => e.k === 'hat' && e.day < S.day)?.gifts[p.id] || 0 };
  if (c.k === 'slate') actual = { v: !!p.slate };
  if (c.k === 'buried') actual = { v: S.secret.some((e) => e.k === 'recommend' && e.by === p.id && e.who === c.target && e.kind === 'bury') };
  if (c.k === 'officeUp') {
    const n = S.nights.findLast((n) => n.results.some((m) => [m.w, m.l].includes(p.id)));
    actual = { v: !!n && S.secret.some((e) => e.k === 'officeRequest' && e.who === p.id && e.day === S.nights.indexOf(n) + 1 && e.request.kind === 'up') };
  }
  if (c.k === 'case') actual = { v: !!p.packed };
  if (c.k === 'trust') actual = { v: seatOf(S, by).trust[c.who] >= 0 };
  const heard =
    SEATS.includes(c.src) &&
    S.log.some(
      ({ event: e }) =>
        e.k === 'claim' &&
        e.by === c.src &&
        e.to === by &&
        e.c.k === c.k &&
        e.c.key === c.key &&
        e.c.who === c.who &&
        e.c.v === c.v &&
        (e.c.pick ?? null) === (c.pick ?? null)
    );
  const saw =
    c.src !== 'saw'
      ? false
      : problem
        ? problem.near.length === 1 && problem.near[0] === by
        : by === p.id ||
          S.log.some(
            ({ see, event: e }) =>
              (see === 'all' || see.includes(by)) &&
              e.who === p.id &&
              ['sight', 'case', 'inspection'].includes(e.k) &&
              (c.k === 'aim' ? e.aim : c.k === 'case' && e.packed != null)
          );
  secret(S, 'said', { said, actual, source: c.src === 'saw' ? saw : SEATS.includes(c.src) ? heard : true });
}
export function truthOf(S, x) {
  const {
    said: { c, day },
    actual,
    source
  } = x;
  let fact = actual;
  if (c.k === 'plan') {
    const bout = S.secret.find((e) => e.day === day && e.k === 'cards' && [e.w, e.l].includes(c.who));
    const ref = S.secret.find((e) => e.day === day && e.k === 'shirt' && e.who === c.who);
    const took = S.secret.some((e) => e.day === day && e.k === 'took' && e.who === c.who);
    fact = {
      v: bout
        ? (bout.w === c.who ? bout.first : bout.second).finish
        : ref
          ? ref.bent
            ? 'bend'
            : 'straight'
          : took
            ? 'take'
            : 'count'
    };
  }
  if (source && c.k === 'plan' && c.who === x.said.by && c.v !== fact.v) {
    const after = S.log.slice(S.log.findIndex((y) => y.event === x.said) + 1);
    const changed = after.some(
      ({ event: e }) => e.k === 'deal' && e.day === day && (e.a === c.who ? e.give : e.b === c.who ? e.want : []).includes(fact.v)
    );
    if (changed) return { fact, source, changed, true: true };
  }
  return { fact, source, true: source && fact?.v === c.v && (c.pick ?? null) === (fact?.pick ?? null) };
}

// Offers always face the seat holding the question. Asking or telling keeps the hand open.
function* visit(S, a, b, opening, resume) {
  if (!resume) note(S, 'all', 'met', { a, b });
  let offer = opening,
    rounds = resume?.rounds ?? 0;
  for (;;) {
    const move = yield ask(S, a, 'talk', { to: b, offer, rounds, draft: resume?.draft });
    resume = null;
    if (move?.pause) return { offer, rounds, draft: move.draft };
    if (!move) return;
    if (move.ask) {
      const c = yield ask(S, b, 'question', { from: a, ...move.ask });
      if (c) claim(S, b, a, c);
      else note(S, [a, b], 'silent', { by: b, to: a, who: move.ask.who });
    } else if (move.tell) claim(S, a, b, move.tell);
    else if (move.yes && offer) {
      if (!shake(S, a, b, offer.give, offer.want)) note(S, [a, b], 'refused', { by: b, to: a, why: 'price' });
      return;
    } else if (move.offer && rounds <= T.counters) {
      const { give, want } = move.offer;
      if (!valid(S, a, b, give, want)) {
        note(S, [a, b], 'refused', { by: b, to: a, why: 'price' });
        return;
      }
      offer = { give: want, want: give };
      [a, b] = [b, a];
      rounds++;
    } else {
      if (offer) note(S, [a, b], 'refused', { by: a, to: b, why: move.no || 'price', rumour: move.rumour });
      return;
    }
  }
}
export function* talking(S) {
  const plans = {},
    pending = {},
    met = {},
    later = [];
  const order = shuffle(SEATS, S.seed + '|' + S.day + '|visits');
  for (const id of SEATS) {
    plans[id] = (yield ask(S, id, 'approach')) || {};
    pending[id] = [];
    met[id] = [];
  }
  for (const id of SEATS) if (plans[id].morning) yield* morningChoice(S, id, plans[id].morning);
  yield* hear(S);
  const free = (a, b) => others(a).includes(b) && !met[a].includes(b);
  const paused = {};
  function* meet(a, b, offer) {
    const key = a + '|' + b;
    const rest = yield* visit(S, a, b, offer, paused[key]);
    if (rest) {
      paused[key] = rest;
      return;
    }
    delete paused[key];
    met[a].push(b);
    met[b].push(a);
  }
  // Invitations are made before any car moves. A visitor waits for the other seat to open the door.
  if (S.day === T.first) order.sort((a, b) => Number(b === 'vic') - Number(a === 'vic'));
  const waiting = SEATS.some((x) => plans[x].wait);
  const occupied = () => Object.keys(S.tonight.cars).length > 0;
  for (const a of order) {
    const { to: b, offer, tell } = plans[a];
    if (!offer || !free(a, b) || pending[b].length >= T.visits) continue;
    if (waiting && occupied() && !plans[b].wait && offer.give.concat(offer.want).includes('ride')) {
      later.push({ a, b, offer, tell });
      continue;
    }
    if (tell && !plans[b].wait) claim(S, a, b, tell);
    pending[b].push({ from: a, offer });
    if (!plans[b].wait && valid(S, b, a, offer.give, offer.want)) yield* meet(b, a, offer);
  }
  const pairs = [];
  for (const a of order)
    for (const b of others(a))
      if (a < b && free(a, b)) {
        const score = Math.min(plans[a].rides?.[b], plans[b].rides?.[a]);
        if (!plans[a].wait && !plans[b].wait && score > 0) pairs.push({ a, b, score });
      }
  pairs.sort((x, y) => y.score - x.score);
  for (const { a, b } of pairs)
    if (!(waiting && occupied()) && ride(S, a, b)) {
      met[a].push(b);
      met[b].push(a);
      if (SEATS.some((x) => plans[x].wait)) break;
    }
  for (const id of SEATS) {
    const tried = new Set();
    for (;;) {
      const available = others(id).filter((x) => free(id, x));
      const visitors = pending[id].filter((x) => available.includes(x.from));
      const choice = yield ask(S, id, 'room', { available, visitors, tried: [...tried] });
      if (['mattress', 'alley'].includes(choice?.morning) && !tried.has(choice.morning)) {
        tried.add(choice.morning);
        yield* morningChoice(S, id, choice.morning);
        continue;
      }
      if (!available.includes(choice?.to)) break;
      const incoming = visitors.find((x) => x.from === choice.to);
      const resume = paused[id + '|' + choice.to];
      const offer = resume ? resume.offer : incoming?.offer;
      if (!resume && incoming && plans[choice.to].tell) claim(S, choice.to, id, plans[choice.to].tell);
      yield* meet(id, choice.to, offer && valid(S, choice.to, id, offer.want, offer.give) ? offer : null);
    }
  }
  for (const { a, b, offer, tell } of later)
    if (free(a, b) && pending[b].length < T.visits && valid(S, b, a, offer.give, offer.want)) {
      pending[b].push({ from: a, offer });
      if (tell) claim(S, a, b, tell);
      yield* meet(b, a, offer);
    }
  for (const { a, b } of pairs) if (free(a, b)) ride(S, a, b);
}
