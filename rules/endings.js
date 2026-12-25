// Midnight on New Year's Eve. The owner, a letter, and what everybody got.
import { NAMED, SPARE, T } from './table.js';
import { found, note, owing, seatOf, secret, staying } from './state.js';
import { shareOut } from './tin.js';

export const alive = (S) => S.end !== 'folded';
export const topBilling = (S, p) => p.over >= T.draw && staying(S).filter((id) => seatOf(S, id).over > p.over).length <= T.drawAhead;
// A Kingmaker has to have had a hand in it: they lost to them, they had the shirt, or they'd paid them to be there.
export const crowned = (S, p) =>
  S.nights.some((n) => n.results.some((r) => r.title && r.win === p.pick && n.day >= T.crown && !r.off && ([r.w, r.l].includes(p.id) || n.ref === p.id || p.helped?.some((x) => x.day === n.day && x.who === p.pick))));
// Winning it in the first week doesn't count. Everybody's still being told who wins.
export const champion = (S, p) => S.nights.some((n) => n.day >= T.climb && n.results.some((r) => r.title && !r.off && r.win === p.id));
export function aimed(S, p) {
  const went = S.gone === p.id,
    q = p.pick && seatOf(S, p.pick);
  if (went && S.left === p.pick && NAMED.includes(p.aim) && p.aim !== 'receipt') return false;
  switch (p.aim) {
    case 'climber':
      return champion(S, p) || (went && S.cargo.some((x) => x.k === 'belt'));
    case 'outlaw':
      return p.robs >= T.outlaw;
    case 'receipt':
      return p.caughtFor.includes(p.pick) || (went && S.left === p.pick) || (S.loser === p.pick && (S.pairVotes?.[p.id] || []).includes(p.pick));
    case 'kingmaker':
      return crowned(S, p);
    case 'shepherd':
      return p.gave >= T.fund && (S.gone === q.id ? !!S.clear : !owing(q) && inWork(S, q));
    case 'lastrun':
      return !!p.great;
    case 'draw':
      return topBilling(S, p);
    case 'company':
      return !went && alive(S) && !p.signed && p.clean >= T.loyal;
  }
}
// Whoever they wrote down has got a contract with somebody else.
export const bare = (S, p) => (p.sheet || []).some((id) => seatOf(S, id).out_);
export const inWork = (S, p) => alive(S) && S.loser !== p.id && !p.out_ && !bare(S, p);
export const LEVELS = ['defeat', 'minor', 'victory', 'major'];
export function marks(S, p) {
  const went = S.gone === p.id;
  const paid = went ? !!S.clear : !owing(p);
  const up = went || inWork(S, p);
  const aim = !!aimed(S, p);
  // If the company goes under, no letter comes, and nobody ever knows who signed. That's no help to somebody who's been found out.
  const sank = !alive(S) && !!p.signed && !p.owned && !went && !found(p);
  return { paid, up, aim, sank, level: paid && up ? (aim ? 'major' : 'victory') : aim || sank ? 'minor' : 'defeat' };
}
// Dear Madam. The following no longer belong to you.
export function newYear(S) {
  if (alive(S)) {
    const read = S.seats.filter((p) => p.signed && !(p.owned && saved(S, p))).map((p) => p.id);
    for (const id of read) seatOf(S, id).out_ = true;
    const left = staying(S).filter((id) => !read.includes(id) && S.loser !== id);
    note(S, 'all', 'letter', { names: read, sheets: Object.fromEntries(S.seats.filter((p) => p.sheet).map((p) => [p.id, p.sheet])), torn: S.seats.filter((p) => p.owned && !read.includes(p.id)).map((p) => p.id) });
    shareOut(S, left);
    S.end = 'over';
  } else note(S, 'all', 'shut', { fell: S.fell.map((f) => f.day) });
  for (const p of S.seats) p.marks = marks(S, p);
  secret(S, 'marks', { all: Object.fromEntries(S.seats.map((p) => [p.id, p.marks])) });
}
// Whoever has owned up has to win on the last night, or turn up for it when the other one doesn't.
function saved(S, p) {
  return S.gone !== p.id && !!S.pair?.includes(p.id) && !!S.loser && S.loser !== p.id;
}

// What goes with them into the spring. Whoever has gone is replaced by somebody who has been waiting for years.
export function carry(S) {
  const of = (f) => Object.fromEntries(S.seats.map((p) => [p.id, f(p)])),
    lost = [S.gone, S.loser, ...S.seats.filter((p) => p.out_).map((p) => p.id)].filter((id, i, all) => id && id !== 'you' && all.indexOf(id) === i);
  const spare = SPARE.filter((id) => !S.cast.includes(id)),
    swap = Object.fromEntries(lost.slice(0, spare.length).map((id, i) => [id, spare[i]]));
  return {
    cast: S.cast.map((id) => swap[id] || id), gone: S.gone, left: S.left, loser: S.loser, belt: swap[S.belt] ? null : S.belt, print: seatOf(S, 'you').print, first: (seatOf(S, 'you').sheet || []).map((id) => swap[id] || id)[0] || null,
    burden: of((p) => (p.alley ? 'pills' : p.burden)), over: of((p) => Math.round((p.over + T.start.over) / 2)),
    debt: of((p) => Math.min(T.spring, (S.gone === p.id && S.clear ? 0 : owing(p)) + (p.alley ? T.book : 0))), trust: of((p) => Object.fromEntries(Object.entries(p.trust).map(([k, n]) => [k, n / 2])))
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
