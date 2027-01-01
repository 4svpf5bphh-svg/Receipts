import { pick, shuffle } from '../rules/dice.js';
import { AIMS, hasFriends } from './plus.js';
import { boutSeats, rngOf, showInfo } from './table.js';

const REASONS = ['loudest', 'money', 'clean', 'silver', 'friends', 'receipt', 'house', 'unseen'];

export function aimOptions(S, seat) {
  if (!hasFriends(S) || S.show !== 1 || S.visit !== 1) return [];
  const rng = rngOf(S.prevRoll, 'aim', seat);
  const target = pick(rng, S.humans.filter(id => id !== seat));
  return shuffle(rng, REASONS).slice(0, 2).map(key => key === 'receipt' ? { key, target } : { key });
}

export function chooseAims(S, sheets) {
  if (!hasFriends(S) || S.show !== 1) return;
  S.aims = Object.fromEntries(S.humans.map(seat =>
    [seat, aimOptions(S, seat)[sheets[seat]?.aim ?? 0]]));
}

function aimProgress(S, seat, aim) {
  const p = S.people[seat];
  const top = Object.values(S.people).sort((a, b) => b.over - a.over)[0];
  const lies = S.audit.lies.filter(lie => lie.by === seat);
  const owing = S.money.filter(loan => loan.from === seat).reduce((n, loan) => n + loan.n, 0)
    + (S.bills[seat] || []).reduce((n, bill) => n + bill.n, 0);
  const withYou = Object.keys(S.friends || {}).filter(who => S.friends[who] === seat);
  const matches = S.results.filter(result => boutSeats(result).includes(seat));
  const beat = matches.find(result => result.title && result.kind !== 'rope' && result.how !== 'chairDQ' &&
    result.winner === seat && result.win !== seat && boutSeats(result).includes(aim.target));
  const chance = aim.key === 'receipt' ? matches.findLast(result =>
    result.title && result.kind !== 'rope' && result.win !== seat && boutSeats(result).includes(aim.target)) : null;
  const made = matches.filter(r => r.stars >= AIMS.stars).length;
  const unseen = [...new Set(S.unseen?.[seat])];
  const guilty = S.guilty?.includes(seat) || false;
  switch (aim.key) {
    case 'loudest': return { done: p.over >= AIMS.loudest, n: p.over, who: top.id, quiet: top.over <= p.over };
    case 'money': return { done: p.cash >= AIMS.money && !owing, n: p.cash, owing };
    case 'clean': return { done: p.word >= AIMS.word && !lies.length, word: p.word, n: lies.length, found: lies[0]?.show };
    case 'silver': return { done: lies.length >= AIMS.lies && !guilty, n: lies.length, guilty };
    case 'friends': return { done: withYou.length >= AIMS.friends, n: withYou.length, who: withYou };
    case 'receipt': return { done: !!beat, show: beat?.show, chance: chance?.show ?? null };
    case 'house': return { done: made >= AIMS.matches, n: made };
    case 'unseen': return { done: unseen.length >= AIMS.unseen, n: unseen.length, what: unseen };
  }
}

export function aimView(S, seat) {
  if (!hasFriends(S)) return {};
  const options = aimOptions(S, seat).map(aim => ({ ...aim, ...aimProgress(S, seat, aim) }));
  const aim = S.aims?.[seat] || options[0];
  return { aimOptions: options, aim: aim ? { ...aim, ...aimProgress(S, seat, aim) } : null };
}

export function recordAimNight(S, court, results) {
  if (!hasFriends(S)) return;
  if (court?.guilty) (S.guilty ??= []).push(court.who);
  for (const seat of S.humans) {
    const match = results.find(r => boutSeats(r).includes(seat));
    if (!match) continue;
    if (S.refBought === seat) markUnseen(S, seat, 'ref');
    if (match.events.some(e => e.k === 'dirty' && e.by === seat && !e.seen)) markUnseen(S, seat, 'trick');
  }
}

export function markUnseen(S, seat, what) {
  ((S.unseen ??= {})[seat] ??= []).push(what);
}

export function closeAims(S) {
  if (!hasFriends(S)) return;
  S.end.aimTowns = Object.fromEntries(S.results.map(r => [r.show, showInfo(r.show).town]));
  S.end.aims = Object.fromEntries(S.humans.map(seat => [seat, aimView(S, seat).aim]));
}
