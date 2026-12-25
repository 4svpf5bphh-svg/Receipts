// Midnight on New Year's Eve. The owner, a letter, and what everybody got.
import { NAMED, SPARE, T } from './table.js';
import { note, owing, seatOf, secret, staying } from './state.js';
import { shareOut } from './tin.js';

export const alive = (S) => S.end !== 'folded';
export const topBilling = (S, p) => p.over >= T.draw && staying(S).filter((id) => seatOf(S, id).over > p.over).length <= T.drawAhead;
// A Kingmaker has to have had a hand in it: they lost to them, they had the shirt, or they'd paid them to be there.
export const crowned = (S, p) =>
  S.nights.some((n) => n.results.some((r) => r.title && r.win === p.pick && n.day >= T.crown && !r.off && ([r.w, r.l].includes(p.id) || n.ref === p.id || p.helped >= n.day)));
export function aimed(S, p) {
  const went = S.gone === p.id,
    q = p.pick && seatOf(S, p.pick);
  if (went && S.left === p.pick && NAMED.includes(p.aim) && p.aim !== 'receipt') return false;
  switch (p.aim) {
    case 'climber':
      return went ? S.cargo.some((x) => x.k === 'belt') : S.belt === p.id && alive(S);
    case 'outlaw':
      return p.robs >= T.outlaw;
    case 'receipt':
      return p.caughtFor.includes(p.pick) || (went && S.left === p.pick) || (S.loser === p.pick && (S.pairVotes?.[p.id] || []).includes(p.pick));
    case 'kingmaker':
      return crowned(S, p);
    case 'shepherd':
      return p.gave >= T.fund && (S.gone === q.id ? S.clear : !owing(q));
    case 'lastrun':
      return !!p.great;
    case 'draw':
      return topBilling(S, p);
    case 'company':
      return !went && alive(S) && !p.signed && p.clean >= T.loyal;
  }
}
export const LEVELS = ['defeat', 'minor', 'victory', 'major'];
export function marks(S, p) {
  const went = S.gone === p.id,
    out = p.out_;
  const paid = went ? !!S.clear : !owing(p);
  const up = went || (alive(S) && S.loser !== p.id && !out);
  const aim = !!aimed(S, p);
  // If the company goes under, no letter comes. Nobody ever knows who signed.
  const sank = !alive(S) && !!p.signed && !p.owned && !went;
  return { paid, up, aim, sank, level: paid && up ? (aim ? 'major' : 'victory') : aim || sank ? 'minor' : 'defeat' };
}
// Dear Madam. The following no longer belong to you.
export function newYear(S) {
  if (alive(S)) {
    const read = S.seats.filter((p) => p.signed && !(p.owned && saved(S, p))).map((p) => p.id);
    for (const id of read) seatOf(S, id).out_ = true;
    const left = staying(S).filter((id) => !read.includes(id) && S.loser !== id);
    note(S, 'all', 'letter', { names: read, torn: S.seats.filter((p) => p.owned && !read.includes(p.id)).map((p) => p.id) });
    shareOut(S, left);
    S.end = 'over';
  } else note(S, 'all', 'shut', { fell: S.fell.map((f) => f.day) });
  for (const p of S.seats) p.marks = marks(S, p);
  secret(S, 'marks', { all: Object.fromEntries(S.seats.map((p) => [p.id, p.marks])) });
}
// Whoever has owned up has to win on the last night, or turn up for it when the other one doesn't.
function saved(S, p) {
  if (S.gone === p.id || !S.pair?.includes(p.id)) return false;
  const r = S.nights.at(-1).results.find((x) => x.kind === 'loser');
  if (!r) return false;
  return r.off ? !r.who.includes(p.id) : r.win === p.id;
}

// What goes with them into the spring. Whoever has gone is replaced by somebody who has been waiting for years.
export function carry(S) {
  const of = (f) => Object.fromEntries(S.seats.map((p) => [p.id, f(p)])),
    lost = [S.gone, S.loser, ...S.seats.filter((p) => p.out_).map((p) => p.id)].filter((id, i, all) => id && id !== 'you' && all.indexOf(id) === i);
  const spare = SPARE.filter((id) => !S.cast.includes(id)),
    swap = Object.fromEntries(lost.slice(0, spare.length).map((id, i) => [id, spare[i]]));
  return {
    cast: S.cast.map((id) => swap[id] || id), gone: S.gone, left: S.left, loser: S.loser, belt: swap[S.belt] ? null : S.belt, print: seatOf(S, 'you').print,
    burden: of((p) => p.burden), over: of((p) => Math.round((p.over + T.start.over) / 2)),
    debt: of((p) => Math.min(T.spring, S.gone === p.id && S.clear ? 0 : owing(p))), trust: of((p) => Object.fromEntries(Object.entries(p.trust).map(([k, n]) => [k, n / 2])))
  };
}
// The same people, eleven weeks later.
export function carried(S, c) {
  if (!c) return;
  S.belt = S.cast.includes(c.belt) ? c.belt : null;
  for (const p of S.seats) {
    if (!(p.id in c.over)) continue;
    Object.assign(p, { over: c.over[p.id], arrears: c.debt[p.id] });
    for (const id in p.trust) if (c.trust[p.id][id] != null) p.trust[id] = c.trust[p.id][id];
  }
}
