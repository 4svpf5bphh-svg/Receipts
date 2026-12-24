import { compareNotes } from './social.js';
import { T } from './table.js';
import { note, others, seatOf, ask, trust } from './state.js';

export function greeting(S, who, from) {
  const pg = S.log.map(({ event }) => event);
  const earlier = pg.filter((e) => e.k === 'greeting' && e.who === who && e.from === from);
  const usable = (k) => !earlier.some((e) => e.key === k);
  const pair = (a, b) => [a, b].includes(who) && [a, b].includes(from);
  const met = pg.findLast((e) => e.k === 'met' && pair(e.a, e.b));
  const lastRow = pg.findLast((e) => ['rowOver', 'peace'].includes(e.k) && pair(e.a, e.b));
  const stole = (id) => pg.some((e) => e.k === 'match' && e.robbed && e.win === id && pair(e.w, e.l));
  const hurt = (a, b) => pg.some((e) => e.k === 'trouble' && e.job === 'drop' && e.near.includes(a) && e.victim === b);
  const checks = [
    ['over', () => lastRow && !earlier.some((e) => e.key === 'over' && e.day >= lastRow.day)],
    ['stole', () => usable('stole') && stole(who)],
    ['robbed', () => usable('robbed') && stole(from)],
    ['hurt', () => usable('hurt') && hurt(who, from)],
    ['sore', () => usable('sore') && hurt(from, who)],
    ['ourTin', () => usable('ourTin') && S.tonight.tin === who],
    ['theirTin', () => usable('theirTin') && S.tonight.tin === from],
    ['rode', () => usable('rode') && S.nights.at(-1)?.cars[who] === from],
    ['silence', () => usable('silence') && S.day - (met?.day || T.first) >= T.social.silence]
  ];
  const key = checks.find(([, ok]) => ok())?.[0];
  if (key) note(S, [who], 'greeting', { key, who, from });
}

export function carStoryIndex(pg, id, mate) {
  if (!mate || !T.keepsakes[mate]) return null;
  const n = (pg.before?.rides[id][mate] || 0) + pg.nights.slice(0, -1).filter((night) => night.cars[id] === mate).length;
  return n < T.social.stories ? n : null;
}
export function* roadTrip(S, id) {
  const mate = S.tonight.cars[id], story = carStoryIndex(S, id, mate);
  const p = seatOf(S, id);
  if (mate) compareNotes(S, id, mate);
  if (story === T.social.giftRide) {
    p.keepsakes[mate] = T.keepsakes[mate];
    note(S, [id, mate], 'keepsake', { from: mate, to: id });
  }
  const move = yield ask(S, id, 'road', { story });
  if (story === null) return;
  const reply = ['left', 'right'].includes(move?.reply) ? move.reply : null;
  if (reply && reply === T.roadReplies[mate][story]) trust(seatOf(S, mate), id, T.social.storyGood);
  yield ask(S, id, 'road', { story, reply });
}

export function prepareDeparture(S, id, mate) {
  const back = others(mate).filter((x) => x !== id && seatOf(S, x).trust[mate] > 0)
    .sort((a, b) => seatOf(S, b).trust[mate] - seatOf(S, a).trust[mate])[0] || null;
  if (back) note(S, [id, mate, back], 'rescued', { who: mate, by: back });
  else note(S, [id, mate], 'rescued', { who: mate, by: null });
}
