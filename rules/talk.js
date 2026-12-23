// The day: one seat can go to one person, and two at most can come to it. Everything said is an offer, an answer, a question or a claim.
import { T, AIMS } from './table.js';
import { page, note, seatOf, others, throwFor, matchOf, secret } from './state.js';
import { dealt, lines, same, sane, shake } from './deals.js';

export function* talking(S) {
  const came = Object.fromEntries(S.seats.map(p => [p.id, 0]));
  let queue = S.seats.map(p => p.id).sort((a, b) => throwFor(S, 'turn|' + a) - throwFor(S, 'turn|' + b));
  const waited = new Set();
  while (queue.length) {
    const id = queue.shift(), free = others(id).filter(x => came[x] < T.visits);
    const go = yield { seat: id, ask: 'approach', page: page(S, id), free, last: waited.has(id) || !queue.length };
    if (go?.wait && !waited.has(id) && queue.length) { waited.add(id); queue.push(id); continue; }
    if (!go?.to || !free.includes(go.to)) continue;
    came[go.to]++; note(S, 'all', 'met', { a: id, b: go.to }); yield* visit(S, id, go.to);
  }
}

/* One visit. Whoever came can ask one thing, say one thing and offer one thing, in any order. A question never shuts the door */
function* visit(S, a, b) {
  const done = new Set();
  for (;;) {
    const mv = yield { seat: a, ask: 'move', page: page(S, a), to: b, done: [...done], dealt: dealt(S, a, b) };
    if (!mv || mv.do === 'leave' || done.has(mv.do)) return; done.add(mv.do);
    if (mv.do === 'ask') yield* question(S, a, b, mv);
    if (mv.do === 'tell') { claim(S, a, b, mv.claim); yield { seat: b, ask: 'told', page: page(S, b), from: a }; }
    if (mv.do === 'offer') yield* offer(S, a, b, mv.give, mv.want);
  }
}
function* question(S, a, b, { q, about }) {
  const c = yield { seat: b, ask: 'question', page: page(S, b), from: a, q, about };
  if (c) claim(S, b, a, { ...c, asked: { q, about } }); else note(S, [a, b], 'silent', { who: b, to: a, q, about });
}
const legal = (S, x, y, term) => lines(page(S, x), x, y).some(l => same(l, term));
function* offer(S, a, b, give, want) {
  if (dealt(S, a, b) || !sane(give, want) || !legal(S, a, b, give) || !legal(S, b, a, want)) return;
  note(S, [a, b], 'offer', { a, b, give, want });
  let asked = false;
  for (;;) {
    const r = yield { seat: b, ask: 'answer', page: page(S, b), from: a, give, want, asked };
    if (r?.ask && !asked) { asked = true; yield* question(S, b, a, r.ask); continue; }
    if (r?.yes) return void shake(S, a, b, give, want);
    if (r?.counter && sane(r.counter.give, want) && legal(S, a, b, r.counter.give)) {
      note(S, [a, b], 'counter', { a, b, give: r.counter.give, want });
      const y = yield { seat: a, ask: 'counter', page: page(S, a), from: b, give: r.counter.give, want };
      if (y?.yes) return void shake(S, a, b, r.counter.give, want);
    }
    return void note(S, [a, b], 'refused', { who: b, to: a, give, want, why: ['trust', 'price', 'aim'].includes(r?.no) ? r.no : 'price' });
  }
}

/* A claim: something that a seat says is so. It is written down with who said it. If it is true is written somewhere else */
const KINDS = ['plan', 'aim', 'word', 'did', 'nothing'];
export function claim(S, by, to, c) {
  if (!c || !KINDS.includes(c.k)) return;
  const e = note(S, [by, to], 'claim', { by, to, c: { k: c.k, who: c.who ?? by, v: c.v ?? null, to: c.to ?? null, term: c.term ?? null, pick: c.pick ?? null, src: c.src ?? null, asked: c.asked ?? null } });
  S.said = S.said || []; S.said.push({ i: e.i, day: S.day, by, to, c: e.c });
}
/* worked out only when the season is over, or when the show has shown it */
export function truthOf(S, said) {
  const { c, day, by } = said;
  if (c.k === 'aim') return AIMS.includes(c.v) ? seatOf(S, c.who).aim === c.v && (seatOf(S, c.who).pick ?? null) === (c.pick ?? null) : null;
  if (c.k === 'word') return S.deals.some(d => d.day <= day && [[d.a, d.b, d.give], [d.b, d.a, d.want]].some(([x, y, t]) => x === c.who && y === c.to && same(t, c.term)));
  if (c.k === 'plan') { const f = S.secret.find(x => x.k === 'finish' && x.day === day && (x.w === c.who || x.l === c.who)); if (f) return f.l === c.who ? (c.v === 'up') === f.up : (c.v === 'hold') === f.hold;
    const s = S.secret.find(x => x.k === 'shirt' && x.day === day && x.who === c.who); return s ? (c.v === 'straight') === !s.bent : null; }
  if (c.k === 'did') return S.secret.some(x => x.k === 'took' && x.who === c.who);
  return null;
}
export { matchOf, secret };
