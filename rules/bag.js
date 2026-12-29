import { chance, clamp, pick, weighted } from './dice.js';
import { boutOf, place } from './booker.js';
import { change, fit, grudge, log, receipt, warm } from './state.js';
import { OFFICE, room, T, tourOf, YEAR } from './table.js';
import { PLUS, plusDraw, plusOn, plusState, tourDay } from './plus.js';

const B = PLUS.belt;
const CLUES = [['silk', 'dutch'], ['silk', 'chip'], ['vic', 'matron'], ['ox', 'matron'], ['birdie', 'dutch'], ['vic', 'chip']];
const HANDS = ['ox', 'rev', 'dutch', 'matron'];
const DRAW = { envelope: 1, ask: 2, hold: 3, missing: 4, motel: 5 };
const draw = (S, k) => plusDraw(S, B.salt ^ DRAW[k]);
const bagState = (S, id) => ((plusState(S).belts ??= {})[id] ??= {});
const bag = (S, id) => S.plus?.belts?.[id];
export const beltOwed = (S, id) => plusOn('bag') ? bag(S, id)?.owed || 0 : 0;
const free = (S, b, id, x) => !!S.people[x] && x !== id && ![b?.a, b?.b, b?.third, S.match?.mate].includes(x) && fit(S, x);

export function beltEnvelope(S, id, wage) {
  if (!plusOn('bag')) return;
  const owed = beltOwed(S, id);
  if (owed && tourDay(S) === PLUS.clock.last) {
    const all = S.people[id].office >= B.settleOffice;
    wage.beltSettle = all ? owed : Math.ceil(owed / 2);
    wage.beltAll = all;
    bagState(S, id).owed -= wage.beltSettle;
    change(S, id, 'cash', wage.beltSettle);
  }
  if (S.show !== YEAR && wage.champ && beltOwed(S, id) + wage.champ <= B.cap && chance(draw(S, 'envelope'), B.hold)) {
    const state = bagState(S, id);
    wage.beltHeld = wage.champ;
    wage.beltLine = state.envelopes || 0;
    state.envelopes = wage.beltLine + 1;
    state.owed = beltOwed(S, id) + wage.champ;
    wage.champ = 0;
  }
  if (S.show === YEAR && beltOwed(S, id)) {
    wage.beltLost = beltOwed(S, id);
    bagState(S, id).owed = 0;
  }
}

export function beltOffice(S, id) {
  const n = beltOwed(S, id);
  if (!n) return [];
  const state = bag(S, id), p = S.people[id], b = boutOf(S, id);
  const list = [{ k: 'beltMoney', n, p: B.ask + p.office * B.askOffice, off: state.asked === S.show, hot: 1 }];
  if (S.champ === id && b?.title && b.lose === id && !b.contract && !b.enforcer && state.held !== S.show) {
    list.push({ k: 'beltHold', n, p: clamp(B.delay + n * B.delayOwed - B.delayAgain * (state.tries || 0) +
      Math.trunc((p.office - B.settleOffice) / B.delayOffice), B.delayMin, B.delayMax), hot: 1 });
  }
  return list;
}

export function openBeltOffice(S, id, k) {
  const o = beltOffice(S, id).find(q => q.k === k);
  if (!o || o.off || S.time < 1) throw new Error('The booker is done with that');
  const state = bagState(S, id);
  S.time--;
  if (k === 'beltHold') {
    state.held = S.show;
    S.plus.page = { kind: 'beltHold', back: 'back', n: o.n, p: o.p, visit: state.visits || 0 };
    state.visits = (state.visits || 0) + 1;
  } else {
    state.asked = S.show;
    const good = chance(draw(S, 'ask'), o.p / 100);
    if (good) {
      change(S, id, 'cash', o.n);
      state.owed = 0;
    } else change(S, id, 'office', -B.askCost);
    const answer = good ? 'paid' : 'date';
    const times = (state.answers ??= {});
    S.plus.page = { kind: 'beltMoney', back: 'back', answer, n: o.n, visit: times[answer] || 0 };
    times[answer] = (times[answer] || 0) + 1;
  }
  S.stage = 'plus';
}

export function keepBelt(S, id, k) {
  const page = S.plus.page, state = bagState(S, id);
  if (k === 'give') return false;
  if (k !== 'hold') throw new Error('Hand it over or hold it up');
  const good = chance(draw(S, 'hold'), page.p / 100);
  state.tries = (state.tries || 0) + 1;
  state.owed = 0;
  if (good) {
    state.paid = { show: S.show, n: page.n };
    change(S, id, 'cash', page.n);
  } else {
    page.who = HANDS.find(x => free(S, boutOf(S, id), id, x) && !receipt(S, id, x));
  }
  page.answer = good ? 'paid' : 'taken';
  change(S, id, 'office', good ? -B.paidOffice : -B.seizedOffice);
  log(S, { k: 'beltHold', by: id, good, n: page.n });
  return true;
}

function refusedBelt(S, id, r) {
  const p = bag(S, id)?.paid;
  return plusOn('bag') && p?.show === S.show && r.title && r.booked !== id && r.shooter === id && !r.gave ? p : null;
}
export function beltPenalty(S, id, r) {
  if (!refusedBelt(S, id, r)) return;
  const short = Math.max(0, B.refusedOffice - S.people[id].office);
  change(S, id, 'office', -B.refusedOffice);
  if (short) r.short = (r.short || 0) + short * OFFICE.point;
}
export function beltRecovery(S, id, r, w) {
  const paid = refusedBelt(S, id, r);
  if (!paid) return;
  const state = bagState(S, id);
  w.beltPaid = paid.n;
  w.beltBack = Math.min(w.total, paid.n);
  state.recovered = (state.recovered || 0) + 1;
  w.total -= w.beltBack;
}

function suspectFact(S, id, x) {
  if (receipt(S, x, id)) return 'receipt';
  if (S.like[x][id] <= B.dislike) return 'dislikes';
  if (S.people[x].agenda?.k === 'steal') return 'belt';
  return place(S, x) ? 'line' : 'here';
}
export function openMissingBelt(S, id) {
  if (!plusOn('bag') || S.stage !== 'town' || S.champ !== id || S.wonAt >= S.show ||
    S.show < B.missingFrom || [PLUS.clock.last, PLUS.clock.studio].includes(tourDay(S)) || bag(S, id)?.missing) return;
  const b = boutOf(S, id), rng = draw(S, 'missing');
  const clues = CLUES.flatMap((pair, i) => pair.every(x => free(S, b, id, x)) ? [i] : []);
  if (!clues.length || !chance(rng, B.missing)) return;
  const clue = pick(rng, clues), pair = CLUES[clue];
  const facts = pair.map(x => suspectFact(S, id, x));
  const who = chance(rng, B.car) ? 'car' : weighted(rng, pair.map((x, i) => [x, ['line', 'here'].includes(facts[i]) ? 1 : B.suspectWeight]));
  bagState(S, id).missing = S.show;
  S.plus.page = { kind: 'beltMissing', back: 'town', clue, pair, facts, who, tried: [], line: pair.map(x => place(S, x)) };
  if (S.asks?.k !== 'shirt') S.asks = null;
  S.stage = 'plus';
}
export function missingChoices(S) {
  const q = S.plus.page;
  const choices = [...q.pair, 'car', 'booker'].filter(k => !q.tried.includes(k));
  return [...(S.time || !q.tried.length ? choices : []), 'without'];
}
export function findBelt(S, id, k) {
  const q = S.plus.page;
  if (!missingChoices(S).includes(k)) throw new Error('You can’t look there again');
  if (k !== 'without' && q.tried.length) S.time--;
  if (k === 'booker' || k === 'without') change(S, id, 'office', -B.replaceOffice);
  if (k === 'without') {
    change(S, id, 'over', -B.noBeltOver);
    bagState(S, id).return = { show: S.show, who: q.who };
  } else if (k === 'car' && k === q.who) change(S, id, 'word', -B.lostWord);
  else if (k === q.who) {
    q.friendly = S.like[k][id] > 0;
    grudge(S, id, k, 'beltBag');
  } else if (q.pair.includes(k)) warm(S, k, id, -B.wrong);
  q.last = k;
  if (k === q.who || ['booker', 'without'].includes(k)) q.answer = k;
  else q.tried.push(k);
}

export const beltReturned = (S, id) => plusOn('bag') && bag(S, id)?.return;
export function beltMotel(S, id) {
  return plusOn('bag') && S.champ === id && !S.people[id].dog && bag(S, id)?.desk !== tourOf(S.show) &&
    S.people[id].cash >= room(S, 'motel') * B.double;
}
export function putBeltDown(S, id) {
  if (!beltMotel(S, id) || S.night?.step !== 'where') throw new Error('The room isn’t on offer');
  const good = chance(draw(S, 'motel'), B.motel);
  bagState(S, id).desk = tourOf(S.show);
  if (good) change(S, id, 'over', B.motelOver);
  S.night.beltDesk = good ? 0 : room(S, 'motel') * B.double;
}
