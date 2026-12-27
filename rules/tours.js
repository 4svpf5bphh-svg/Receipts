// The gap between one tour and the next: who joins, what heals, what doesn't, and what somebody does with the time off.
// Everything in here takes a seat, and never asks if there's a person in it.
import { chance, clamp, pick, roll, shuffle } from './dice.js';
import { deal } from './agendas.js';
import { split } from './car.js';
import { HALF, partner, npcs, seats, SHOWS, T, TOUR, tourOf } from './table.js';
import { change, grudge, log, warm } from './state.js';
import { has, lost } from './debts.js';
import { LIKES, TEMPER } from '../seats/temper.js';

// Who turns up at the start of which tour.
const JOINS = { 2: ['matron'], 3: ['apollo'] };
const TURNERS = ['silk', 'colt', 'presidente', 'rev', 'dutch'];
export const REST = {
  home: { burn: -28, cash: -12, over: -2 },
  docks: { cash: 45, body: -14, word: 3 },
  school: { cash: -20, move: 'hook' },
  adverts: { over: 8, cash: 12, word: -5 }
};
// What a break would do to somebody, before they choose.
export function restPreview(S, id, k) {
  const copy = structuredClone(S);
  rest(copy, id, k);
  return copy.people[id];
}
export const more = (S) => S.show < SHOWS.length;
export function join(S, id) {
  const t = TEMPER[id];
  S.people[id] = {
    over: t.over, office: t.office, word: t.word, body: t.body, burn: 20, cash: t.cash, side: t.side,
    hurt: {}, nights: 0, slots: null, moves: [], used: {}, crew: 0, items: {}, out: 0, pills: 0, agenda: null, marks: {}
  };
  S.like[id] = {};
  for (const x of seats(S)) {
    S.like[id][x] = LIKES[id]?.[x] || 0;
    S.like[x][id] = LIKES[x]?.[id] || 0;
  }
}
// The belt, the money, the debts, the receipts, the favours and what everybody thinks of everybody all come with you.
export function nextTour(S) {
  S.show++;
  for (const id of JOINS[tourOf(S.show)] || []) join(S, id);
  if (S.people.apollo) S.people.apollo.loan = S.show + 2;
  Object.assign(S, { promises: [], charges: [], plans: {}, feud: null, called: null, heard: null, lost: null, vows: [], heardFrom: null, tip: null, nod: null, bribe: null, match: null, night: null, court: null, card: null, asks: null, said: null, delta: null, lastCourt: S.show - 1 });
  for (const id of seats(S)) {
    const p = S.people[id];
    if (!p.lasting?.[p.report]) delete p.report;
    Object.assign(p, { before: p.nights, body: 94, burn: Math.round(p.burn * 0.45), hurt: {}, worked: {}, used: {}, marks: p.marks.said ? { said: p.marks.said } : {}, out: p.away === 'knees' ? 1 : 0, crew: 0, hung: 0, pilled: 0, slept: 0, turned: 0, turnAsked: 0, turning: null, pills: Math.max(0, p.pills - 1) });
  }
  if (S.show === HALF) {
    S.dealt = S.show;
    for (const id of seats(S)) S.people[id].half = S.people[id].nights;
  }
  // Everybody goes back towards the middle, and the ones with a name go back towards the name.
  for (const id of seats(S).filter((x) => !TEMPER[x])) for (const [k, [to, by]] of Object.entries(T.fade)) S.people[id][k] = Math.round(S.people[id][k] + (to - S.people[id][k]) * by);
  for (const id of npcs(S)) {
    const p = S.people[id], t = TEMPER[id];
    p.over = clamp(Math.round(p.over + (t.over - p.over) * 0.4 + roll(S) * 6 - 3), 5, 95);
    p.office = clamp(Math.round(p.office + (t.office - p.office) * 0.4), 5, 95);
    p.body = clamp(Math.round(Math.max(60, t.body) + roll(S) * 8), 0, 100);
    p.cash = Math.max(p.cash, t.cash);
    // Whoever's just turned up joins in with what's left of this half.
    if (!p.agenda || S.show === HALF) p.agenda = deal(S, id, pick(S, t.agendas), !p.agenda);
  }
}
export const breakChoice = (S, id, k) => k === 'school' ? {
  ...REST.school, move: tourOf(S.show) === 4 ? 'hammerlock' : 'hook', cash: has(S, id, 'business') ? 0 : REST.school.cash
} : REST[k];
export function rest(S, id, k) {
  const r = breakChoice(S, id, k), p = S.people[id];
  if (!r) throw new Error('No such rest: ' + k);
  for (const s of ['over', 'word', 'body', 'burn', 'cash']) if (r[s]) change(S, id, s, r[s]);
  if (r.move && !p.moves.includes(r.move)) p.moves.push(r.move);
  if (k === 'home' && tourOf(S.show) === 3 && p.lasting) {
    // The joint still hurts. The exercises stop it giving way quite so often.
    p.treated = Object.keys(p.lasting)[0];
  }
  if (k === 'home' && tourOf(S.show) === 4 && p.lasting) {
    const part = Object.keys(p.lasting)[0];
    delete p.lasting[part];
    if (p.report === part) delete p.report;
    if (p.treated === part) delete p.treated;
  }
  p.rested = k;
}
// Not if you can't afford it, or you've done it, or there's nobody there any more.
export const restGone = (S, id, k) => (k === 'home' && lost(S, id, 'family')) || (k === 'school' && lost(S, id, 'business'));
export const restOff = (S, id, k) => restGone(S, id, k) || (S.people[id].cash < -breakChoice(S, id, k).cash) || (!!breakChoice(S, id, k).move && S.people[id].moves.includes(breakChoice(S, id, k).move));
// Two reasons to come back, and neither of them's the one that you had before.
export function aims(S, id) {
  const old = S.people[id].agenda?.k;
  return shuffle(S, ['steal', 'receipt', 'maker', 'company', 'money', 'scout', 'stop', 'stars'].filter((k) => k !== old)).slice(0, 2).map((k) => deal(S, id, k));
}

// What a town remembers about somebody: the last thing that they did there, and how much it helps.
export function memory(S, id, town = SHOWS[S.show - 1].town) {
  const r = S.results.findLast((q) => q.show < S.show && SHOWS[q.show - 1].town === town && [q.a, q.b, q.third].includes(id));
  if (!r) return null;
  const thrown = r.how === 'dq' && r.loser === id;
  const n = thrown ? (S.people[id].side === 'heel' ? 5 : -5) : clamp(Math.round((r.stars - 2.75) * 3), -5, 6);
  return { r, n, thrown };
}

// Turning. Whoever they turn on is a friend from their own side, and won't be one afterwards.
export const closest = (S, id) => npcs(S).filter((x) => x !== id && S.people[x].side === S.people[id].side && !S.people[x].out).sort((a, b) => S.like[b][id] - S.like[a][id])[0];
export function turnNow(S, id) {
  const p = S.people[id], x = p.turning;
  if (partner(S) && partner(S,id)===x && [id,x].includes(partner(S))) split(S,id);
  p.turning = null;
  p.turned = S.show;
  p.side = p.side === 'heel' ? 'face' : 'heel';
  change(S, id, 'over', 10);
  change(S, id, 'office', 5);
  change(S, x, 'body', -8);
  warm(S, x, id, -2);
  grudge(S, x, id, 'turn');
  log(S, { k: 'turn', who: id, on: x, to: p.side });
  // It's settled in the ring, at the next show.
  S.feud ??= { a: id, b: x };
}
// It isn't only you. Once in a tour, one of the others might do the same.
export function somebodyTurns(S) {
  if (tourOf(S.show) < 2 || onTour(S) !== 4 || !chance(S, 0.6)) return;
  const id = pick(S, TURNERS.filter((x) => S.people[x] && x !== S.champ && x !== partner(S) && !S.people[x].out && !S.people[x].turning));
  if (id) S.people[id].turning = closest(S, id);
}
// Has the man in the balcony seen enough to want a word?
export const wanted = (S, id) => S.results.some((r) => r.scout && [r.a, r.b].includes(id) && r.stars >= 3.5);
export const onTour = (S) => S.show - (tourOf(S.show) - 1) * TOUR;
