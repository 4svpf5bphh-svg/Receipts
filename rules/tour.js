import { smallCourt, verdict, serve } from './court.js';
import { T, SEATS } from './table.js';
import { ask, here, seatOf, look, secret } from './state.js';
import { roadTrip } from './company-talk.js';
import { startRows } from './rows.js';
import { morning } from './jobs.js';
import { talking } from './talk.js';
import { bell } from './cars.js';
import { fight, options } from './match.js';
import { count, payUp } from './house.js';
import { officiate, roadJobs } from './incidents.js';
import { calls } from './phone.js';
import { night } from './night.js';
import { cupboard, photos, finishTreatment } from './cupboard.js';
import { bookSpecial } from './specials.js';
import { roadTrouble } from './trouble.js';
import { microphone, ribs, settleRib, letterOut, roadblock, alarm, scenes, bar } from './life.js';
import { officeMorning, requests, settleUps, recommendations, pickBookings, askForLoan, collectHat, crowd } from './office.js';
import { ending } from './endings.js';
import { atHome, carried, holiday, naming, tags, welcome } from './season.js';

export function* tour(S) {
  carried(S, S.carry);
  yield* welcome(S);
  for (; S.day <= T.last; S.day++) {
    letterOut(S);
    officeMorning(S);
    morning(S);
    startRows(S);
    serve(S);
    look(S);
    yield* talking(S);
    startRows(S);
    bell(S);
    bookSpecial(S);
    const favours = yield* requests(S);
    yield* recommendations(S);
    const t = S.tonight,
      cards = {},
      votes = {};
    for (const id of here(S)) {
      const q = ask(S, id, 'card'),
        allowed = options(q.page);
      const jury = !!t.trial && t.trial !== id;
      const answer = (yield { ...q, allowed, jury }) || {};
      if (jury) votes[id] = answer.jury === true;
      cards[id] = Object.fromEntries(
        Object.entries(allowed).map(([k, list]) => [k, list.includes(answer[k]) ? answer[k] : list[0]])
      );
    }
    const over = t.matches.reduce((n, m) => n + seatOf(S, m.w).over + seatOf(S, m.l).over, 0);
    const leans = officiate(S, cards[t.ref], cards);
    const covered = settleUps(S, favours, cards);
    const results = t.matches.map((m) => fight(S, m, cards, leans[m.w], covered.has(m.l)));
    tags(S, cards);
    const shirt = Object.fromEntries(t.matches.filter((m) => m.kind !== 'cage').map((m) => [m.w, cards[t.ref]?.[m.w] || null]));
    secret(S, 'shirt', { who: t.ref, bent: Object.values(shirt).some(Boolean), card: shirt });
    count(S, results, over, cards[t.tin]?.take);
    finishTreatment(S);
    for (const id of here(S)) yield ask(S, id, 'show');
    yield* verdict(S, votes);
    if (S.tin >= 0) yield* payUp(S);
    if (S.tin >= 0) yield* microphone(S);
    S.nights[S.nights.length - 1] = { ...S.nights.at(-1), total: S.tin, bank: S.bank };
    for (const id of here(S)) yield ask(S, id, 'envelope');
    yield* atHome(S);
    if (S.tin < 0) {
      yield* photos(S, cards);
      S.end = 'under';
      break;
    }
    yield* crowd(S, results);
    yield* pickBookings(S);
    yield* cupboard(S);
    yield* askForLoan(S);
    yield* collectHat(S);
    yield* roadJobs(S);
    yield* photos(S, cards);
    S.nights[S.nights.length - 1] = { ...S.nights.at(-1), total: S.tin, bank: S.bank, late: t.late };
    if (S.tin < 0) {
      S.end = 'under';
      break;
    }
    if (S.day === T.last) {
      S.end = 'stayed';
      break;
    }
    if (S.day >= T.cars) {
      for (const id of here(S)) yield* roadTrip(S, id);
      yield* roadTrouble(S);
      yield* roadblock(S);
      if (!S.tonight.late) yield* calls(S);
      for (const id of here(S)) yield ask(S, id, 'outside');
      if (S.end) break;
    }
    yield* smallCourt(S);
    yield* scenes(S);
    yield* ribs(S);
    yield* alarm(S);
    yield* holiday(S);
    yield* naming(S);
    yield* night(S);
    settleRib(S);
    yield* bar(S);
  }
  return ending(S);
}
