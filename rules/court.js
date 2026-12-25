// Anybody can call court, once. Whoever had the shirt tonight is the judge. It doesn't have to be right.
import { BIG, T } from './table.js';
import { change, fell, here, lot, note, page, sealed, seatOf, secret, staying, topOf, transfer, trust } from './state.js';
import { put } from './tin.js';
import { recast, shut } from './week.js';
import { stories } from './record.js';

const silly = ['bags', 'announce', 'robe', 'sweep', 'bath'];
// Only what's on the back of a poster is proof. Nobody can prove what was said by the boiler.
export const grievance = (pg, by, to) => pg.favours.find((f) => f.by === by && f.to === to && f.open && f.why === 'promise');
export const canCall = (S, id) =>
  S.day >= T.court.from && S.day < T.last && !seatOf(S, id).sued && here(S).length > 3 && !S.courts.some((c) => S.day - c.day < T.court.gap);
// What you could take somebody to court for. The first of these comes with proof.
export function charges(pg, who) {
  const out = [];
  if (grievance(pg, who, pg.id)) out.push('word');
  if (pg.log.some((e) => e.k === 'trouble' && ['ring', 'tag', 'car', 'left', 'shirt', 'truck'].includes(e.job) && e.near.includes(who))) out.push('hurt');
  if (pg.log.some((e) => (e.k === 'counted' && e.short && e.held.some((h) => h.id === who)) || (e.k === 'light' && e.by !== who)) || pg.held.some((h) => h.id === who)) out.push('tin');
  // Once everybody knows that somebody signed, there's nothing left to accuse them of. If they've been found guilty, it waits until they've done their time.
  const p = pg.seats.find((x) => x.id === who);
  return p.owned || p.known || p.alone >= pg.day ? out : [...out, 'signed'];
}
// Everything that one person could stand up and say about another. against: is it bad for them? A broken promise is only about promises.
const promises = ['word', 'lent', 'coffee'];
export function evidence(pg, who, { charge, by } = {}) {
  const out = [],
    add = (kind, against, when, more = {}) => {
      if (!out.some((f) => f.kind === kind && f.v === more.v && f.key === more.key)) out.push({ kind, against, when, ...more });
    };
  const nights = new Map(stories(pg, who).map((s) => [s.to, s.v]));
  for (const e of pg.log.slice().reverse()) {
    if (['sight', 'room', 'opened'].includes(e.k) && e.who === who && e.packed != null) add('case', e.packed, e.day, { v: e.packed });
    if (e.k === 'trouble' && ['ring', 'tag', 'car', 'left', 'shirt', 'truck'].includes(e.job) && e.near.includes(who)) add('saw', true, e.day, { key: e.key, job: e.job, victim: e.victim, part: e.part });
    if (e.k === 'flush' && e.who === who) add('flush', true, e.day);
    if (e.k === 'picture' && e.who === who && e.key != null) add('picture', true, e.day, { key: e.key, job: e.job });
    if (e.k === 'word' && e.from === who && ['kept', 'broken'].includes(e.fate)) add('word', e.fate === 'broken', e.day, { v: e.fate });
    if (e.k === 'return' && e.b === who && e.a === pg.id && ['kept', 'broken'].includes(e.state)) add('word', e.state === 'broken', e.day, { v: e.state });
    if (e.k === 'tinLoan' && e.by === who && e.to === pg.id) add('lent', false, e.day, { n: e.n });
    if (e.k === 'coffee' && e.by === who) add('coffee', false, e.day);
  }
  out.sort((a, b) => Number(b.kind === 'picture') - Number(a.kind === 'picture'));
  const said = [...new Set(nights.values())].filter((v) => v != null);
  if (said.length > 1) out.unshift({ kind: 'twice', against: true, v: said.slice(0, 2).sort((a, b) => a - b), when: pg.day });
  // Nobody can say how a night went until it has been.
  else if (said.length && (said[0] <= pg.day || pg.fell.some((f) => f.day === said[0]))) add('night', !said[0] || pg.fell.some((f) => f.day === said[0]), pg.day, { v: said[0] });
  // And what somebody could make up.
  add('case', true, pg.day, { v: true, made: true });
  if (charge === 'word') add('word', true, pg.day, { v: 'broken', made: true });
  add('word', false, pg.day, { v: 'kept', made: true });
  return out.filter((f) => (charge !== 'word' || promises.includes(f.kind)) && (by !== pg.id || f.against)).slice(0, 6);
}
// Nobody judges themselves. After the shirt it's whoever had the truck, and then whoever had the tin.
function judgeOf(S, who) {
  const t = S.tonight,
    can = (id) => id && id !== who && here(S).includes(id);
  const why = ['ref', 'keys', 'tin'].find((k) => can(t[k])) || 'left';
  return { judge: t[why] || here(S).find(can), why, shirt: t.ref || null };
}
export function* court(S, calls) {
  const list = lot(S, Object.keys(calls), 'court')
    .map((by) => ({ by, ...calls[by] }))
    .filter((c) => canCall(S, c.by) && c.who !== c.by && here(S).includes(c.who) && charges(page(S, c.by), c.who).includes(c.charge));
  if (!list.length) return;
  const weight = (c) => (c.charge === 'word' ? 10 : 0) + list.filter((x) => x.who === c.who).length;
  const [{ by, who, charge }, ...others] = list.sort((a, b) => weight(b) - weight(a));
  seatOf(S, by).sued = true;
  const proof = charge === 'word';
  S.courts.push({ day: S.day, by, who, charge });
  const chair = judgeOf(S, who),
    { judge } = chair;
  note(S, 'all', 'summons', { by, who, charge, proof, ...chair });
  // It's one case a night. Anybody else who was getting up hasn't used theirs.
  for (const c of others) note(S, [c.by], 'deferred', { who: c.who, charge: c.charge });
  const room = here(S).filter((id) => id !== who);
  const said = yield* sealed(S, 'plea', { [who]: { ask: 'plead', by, charge, proof, points: room } });
  const plea = ['own', 'point'].includes(said[who]?.plea) ? said[who].plea : 'deny',
    point = plea === 'point' && room.includes(said[who].point) ? said[who].point : null;
  note(S, 'all', 'plea', { who, plea: plea === 'point' && !point ? 'deny' : plea, point });
  let guilty = plea === 'own';
  if (!guilty) {
    const asks = {};
    for (const id of room) {
      const facts = evidence(page(S, id), who, { charge, by });
      if (facts.length) asks[id] = { ask: 'witness', by, who, charge, proof, facts };
    }
    const testimony = yield* sealed(S, 'hearing', asks);
    for (const id of lot(S, room, 'witnesses')) {
      const f = asks[id]?.facts[testimony[id]?.fact];
      if (!f) continue;
      const { made, ...fact } = f;
      note(S, 'all', 'witness', { by: id, who, ...fact });
      if (made) secret(S, 'perjury', { by: id, who, kind: f.kind });
    }
    const votes = yield* sealed(S, 'jury', Object.fromEntries(room.map((id) => [id, { ask: 'jury', by, who, charge, proof, point }])));
    const hands = Object.fromEntries(room.map((id) => [id, !!votes[id]?.guilty]));
    guilty = Object.values(hands).filter(Boolean).length > room.length / 2;
    note(S, 'all', 'verdict', { who, by, charge, guilty, hands });
    for (const id of room) if (hands[id]) trust(seatOf(S, who), id, T.trust.accused / 2);
  } else note(S, 'all', 'verdict', { who, by, charge, guilty, owned: true });
  const p = seatOf(S, who),
    q = seatOf(S, by);
  trust(p, by, T.trust.accused);
  secret(S, 'trial', { by, who, charge, guilty, signed: !!p.signed, tin: p.tinDebt });
  // Whoever gets everybody out of the bar for nothing pays for it.
  if (!guilty) {
    transfer(S, by, who, Math.min(T.court.fine, q.cash), 'wasted');
    return change(S, q, 'word', T.word.cleared, 'cleared');
  }
  change(S, p, 'word', plea === 'own' ? T.word.convicted + 1 : T.word.convicted, 'guilty');
  change(S, q, 'word', T.word.right, 'right');
  q.caughtFor.push(who);
  if (plea === 'own' && charge === 'signed') ownUp(S, who);
  // Six people have just said that somebody has signed. Nobody gives them a job after that, and nobody gets into a car with them.
  if (charge === 'signed') {
    p.alone = S.day + T.court.alone;
    for (const b of bills(S, who, by, judge)) paste(S, who, b);
  }
  const holds = [S.belt === who && 'belt', S.has.tin === who && 'tin', S.has.keys === who && 'keys'].filter(Boolean);
  const [bill] = bills(S, who, by, judge);
  const choices = ['fine', ...(holds.length ? ['strip'] : []), ...(bill ? ['poster'] : []), ...(charge !== 'word' || holds.length === 0 ? ['bar'] : []), ...lot(S, silly, 'silly').slice(0, 2)];
  const got = yield* sealed(S, 'sentence', { [judge]: { ask: 'sentence', by, who, charge, choices, holds, bill } });
  const what = choices.includes(got[judge]?.what) ? got[judge].what : choices[0];
  note(S, 'all', 'sentence', { judge, who, by, what, holds: what === 'strip' ? holds : [], ...(p.alone >= S.day ? { alone: p.alone } : {}) });
  if (what === 'poster') paste(S, who, bill);
  if (what === 'fine') {
    const n = Math.min(T.court.fine, p.cash);
    if (charge === 'word') transfer(S, who, by, n, 'fine');
    else {
      change(S, p, 'cash', -n, 'fine');
      put(S, n);
    }
  }
  if (what === 'strip') for (const k of holds) take(S, k, who, by);
  if (what === 'bar') p.barred = true;
  if (what === 'bar' || charge === 'signed') {
    for (const k of ['tin', 'keys']) if (S.has[k] === who) take(S, k, who, by);
    if (S.next?.ref === who) S.next.ref = replacement(S, who);
  }
  const f = S.favours.find((x) => x.by === who && x.to === by && x.open && x.why === 'promise');
  if (f) f.open = false;
}
// The posters that they're still on top of, and who would go on each of them instead. Whoever brought it up is first in the queue.
export function bills(S, who, by, judge) {
  const fans = staying(S).sort((a, b) => seatOf(S, b).over - seatOf(S, a).over || a.localeCompare(b));
  return BIG.filter((d) => d > S.day && !fell(S, d) && [topOf(S, d)?.a, topOf(S, d)?.b].includes(who)).flatMap((night) => {
    const busy = S.board.filter((r) => r.day === night).flatMap((r) => [r.a, r.b]);
    const now = [by, judge, ...fans].find((id) => id !== who && !busy.includes(id));
    return now ? [{ night, now }] : [];
  });
}
// A strip of paper with another name on it, over the top of theirs. Whatever was owed on that poster isn't owed any more.
function paste(S, who, { night, now }) {
  const x = topOf(S, night);
  x[x.a === who ? 'a' : 'b'] = now;
  x.from = null;
  x.was = who;
  if (S.next?.day === night) recast(S);
  note(S, 'all', 'pasted', { night, was: who, now });
}
const replacement = (S, who) => {
  const n = S.next,
    free = n.free.filter((x) => x !== who && !shut(seatOf(S, x), n.day));
  return free.find((x) => ![n.tin, n.keys, n.ref].includes(x)) || free[0] || n.free.find((x) => x !== who) || null;
};
export function take(S, k, who, by) {
  if (k === 'belt') S.belt = by;
  else {
    const to = replacement(S, who) || by;
    S.has[k] = to;
    if (S.next) S.next[k] = to;
    if (k === 'tin') S.held.push({ id: to, day: S.day });
  }
  note(S, 'all', 'taken', { what: k, who, to: k === 'belt' ? by : S.has[k] });
}
// Somebody who signed can say so. They give back the money, and they fight for their place on the last night.
export function ownUp(S, id) {
  const p = seatOf(S, id);
  if (!p.signed || p.owned || S.day >= T.last) return false;
  p.owned = S.day + (S.nights.at(-1)?.day === S.day ? 1 : 0); // the first night that he hasn't got you for
  const n = Math.min(p.cash, T.sign);
  change(S, p, 'cash', -n, 'ownedUp');
  if (n < T.sign) change(S, p, 'tinDebt', T.sign - n, 'ownedUp');
  put(S, n);
  change(S, p, 'word', T.word.owned, 'ownedUp');
  note(S, 'all', 'ownedUp', { who: id, night: p.first, afterShow: S.nights.at(-1)?.day === S.day });
  note(S, [id], 'returned', { paid: n, owe: T.sign - n });
  return true;
}
