import { T, SEATS } from './table.js';
import { ask, seatOf, look, secret } from './state.js';
import { morning } from './jobs.js';
import { talking } from './talk.js';
import { bell } from './cars.js';
import { fight, options } from './match.js';
import { count, payUp } from './house.js';
import { stubs } from './receipts.js';
import { calls } from './phone.js';
import { night } from './night.js';
import { ending } from './endings.js';

export function* tour(S) {
  for (; S.day <= T.last; S.day++) {
    stubs(S);
    morning(S);
    look(S);
    yield* talking(S);
    bell(S);
    const t = S.tonight,
      cards = {};
    for (const id of SEATS) {
      const q = ask(S, id, 'card'),
        allowed = options(q.page);
      const answer = (yield { ...q, allowed }) || {};
      cards[id] = Object.fromEntries(
        Object.entries(allowed).map(([k, list]) => [k, list.includes(answer[k]) ? answer[k] : list[0]])
      );
    }
    const over = t.matches.reduce((n, m) => n + seatOf(S, m.w).over + seatOf(S, m.l).over, 0);
    const results = t.matches.map((m) => fight(S, m, cards, cards[t.ref]?.[m.w]));
    secret(S, 'shirt', { who: t.ref, bent: results.some((r) => r.lean) });
    count(S, results, over, cards[t.tin]?.take);
    for (const id of SEATS) yield ask(S, id, 'show');
    if (S.tin >= 0) yield* payUp(S);
    S.nights[S.nights.length - 1] = { ...S.nights.at(-1), total: S.tin };
    for (const id of SEATS) yield ask(S, id, 'envelope');
    if (S.tin < 0) {
      S.end = 'under';
      break;
    }
    if (S.day === T.last) {
      S.end = 'stayed';
      break;
    }
    if (S.day >= T.cars) {
      for (const id of SEATS) yield ask(S, id, 'road');
      yield* calls(S);
      for (const id of SEATS) yield ask(S, id, 'outside');
      if (S.end) break;
    }
    yield* night(S);
  }
  return ending(S);
}
