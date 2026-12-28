// Wild night pages registry. Every number comes from WILD in rules/table.js.
import { chance, clamp } from './dice.js';
import { BURNOUT, tourOf, WILD, YEAR } from './table.js';
import { change, log, oweFavour, warm } from './state.js';

export const PAGES = {};

export const brawlOdds = (S, id) =>
  clamp(WILD.brawl.base + S.people[id].body * WILD.brawl.body, WILD.brawl.min, WILD.brawl.max);

const roomStep = (S) => WILD.room.steps[Math.min(S.wild?.rooms || 0, WILD.room.steps.length - 1)];
const okHost = (S, x) => !!S.people[x] && !S.people[x].out && S.champ !== x && !Object.values(S.people[x].hurt).some(Boolean);

function roomSetup(tour) {
  return (S, id) => {
    if (tourOf(S.show) !== tour) return null;
    let who = null;
    if (tour === 1) { if (S.people.silk?.out) return null; who = 'silk'; }
    if (tour === 2) { if (S.people.dutch?.out) return null; who = 'dutch'; }
    if (tour === 4) {
      who = okHost(S, 'chip') ? 'chip' : okHost(S, 'colt') ? 'colt' : null;
      if (!who) return null;
    }
    const weight = S.people[id].burn >= BURNOUT.frayed.at ? 2 : 1;
    const pillsLine = S.burden === 'pills' && !S.wild?.pillsLine;
    return { who, tour, weight, ...(pillsLine ? { pillsLine: true } : {}) };
  };
}
function roomChoices(S, w, id) {
  const step = roomStep(S), autumn = w.tour === 4;
  const missShow = S.show < YEAR - 1 ? step.wake : 0;
  const join = {
    k: 'in', wild: true,
    climber: S.people[id].burn >= BURNOUT.frayed.at && !missShow,
    cost: { body: WILD.room.body, burn: step.burn },
    owe: step.owe, missShow
  };
  const mid = autumn
    ? { k: 'sit', climber: true, cost: { ...WILD.room.sit }, favour: w.who }
    : { k: 'one', climber: true, cost: { ...WILD.room.one }, drink: S.burden === 'drink' };
  const shut = {
    k: 'shut', safe: true,
    ...(w.tour <= 2 ? { like: -1 } : {}),
    ...(autumn && S.champ !== w.who ? { hospitalOdds: WILD.room.hospital } : {})
  };
  return [join, mid, shut];
}
function roomResolve(S, w, c, id) {
  const R = WILD.room;
  if (c.k === 'in') {
    const first = !S.wild.rooms;
    S.wild.rooms++;
    change(S, id, 'body', c.cost.body);
    change(S, id, 'burn', c.cost.burn);
    for (let i = 0; i < c.owe.length; i++) S.wild.owe[i] = (S.wild.owe[i] || 0) + c.owe[i];
    if (c.missShow) S.wild.wake = c.missShow;
    let photo = false, packet = false;
    if (w.tour !== 4 && chance(S.wild, R.photo)) {
      log(S, { k: 'photo', who: id });
      photo = true;
    } else if (chance(S.wild, R.packet)) {
      S.people[id].packet = S.show;
      S.people[id].packetKind = 'wild';
      packet = true;
    }
    return { first, photo, packet };
  }
  if (c.k === 'one') {
    change(S, id, 'burn', c.cost.burn);
    change(S, id, 'word', c.cost.word);
    return { drink: !!c.drink };
  }
  if (c.k === 'sit') {
    change(S, id, 'burn', c.cost.burn);
    change(S, id, 'word', c.cost.word);
    oweFavour(S, w.who, id, 'room');
    S.wild.satWith = w.who;
    return {};
  }
  S.wild.shut = (S.wild.shut || 0) + 1;
  if (w.tour <= 2 && w.who) warm(S, w.who, id, -1);
  if (w.tour === 4) {
    const hospital = S.champ !== w.who && chance(S.wild, R.hospital);
    if (hospital) S.people[w.who].out = 2;
    return { hospital };
  }
  return {};
}
for (const tour of [1, 2, 3, 4]) {
  PAGES['room' + tour] = {
    when: 'late', where: ['motel', 'bar'],
    setup: roomSetup(tour), choices: roomChoices, resolve: roomResolve
  };
}
