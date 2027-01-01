// A place beside the ring is a favour. Nobody pays until somebody turns up.
import { chasing } from './chase.js';
import { chance, clamp } from './dice.js';
import { partner, APOLLO, seats } from './table.js';
import { favour, fond, grudge, log, oweFavour, receipt, spend, warm } from './state.js';
import { boutOf, rival } from './booker.js';
import { got } from './agendas.js';
import { TEMPER } from '../seats/temper.js';

const due = (S, id) => (S.vows || []).filter(v => v.help && v.on === id && v.show <= S.show);
export function willing(S, by, id) {
  if (partner(S, id) === by) return 1;
  if (favour(S, by, id)?.why === 'photo') return 1;
  if (S.people.apollo && chasing(S, by, id)) return 0;
  return clamp(APOLLO.yes + fond(S, by, id) * APOLLO.like, 0, 1);
}
export function available(S, by, id) {
  const b = boutOf(S, id);
  return b?.win === 'apollo' && by !== id && by !== b.win && !S.people[by].out &&
    !favour(S, id, by) && !S.did?.asked?.includes(by) && due(S, id).length < APOLLO.max &&
    !due(S, id).some(v => v.by === by);
}
export function askHelp(S, by, id, answer) {
  if (!available(S, by, id)) throw new Error('No place in that corner');
  (S.did.asked ??= []).push(by);
  const yes = answer ?? chance(S, willing(S, by, id));
  if (yes) (S.vows ??= []).push({ by, on: id, show: S.show, help: 1, asked: true, word: answer === true });
  return yes;
}
// The same two places for everybody. Leave one free if they want to ask the player.
export function recruit(S, player) {
  const b = S.people.apollo && boutOf(S, 'apollo');
  if (!b || b.win !== 'apollo' || b.lose === player) return;
  const id = b.lose;
  const list = seats(S).filter(x => x !== player && available(S, x, id))
    .sort((a, b) => fond(S, b, id) - fond(S, a, id));
  const ask = S.invited !== S.show - 1 && available(S, player, id) && boutOf(S, player) && chance(S, willing(S, player, id));
  for (const x of list.slice(0, APOLLO.tries - Number(!!ask))) {
    if (due(S, id).length >= APOLLO.max - Number(!!ask)) break;
    askHelp(S, x, id);
  }
  if (ask && available(S, player, id)) S.did.invite = id;
  if (b.title && due(S, id).length) S.plans[id] = 'shoot';
}

export function arrive(S, b) {
  const id = rival(b, 'apollo'), hands = [], absent = [];
  const promised = due(S, id);
  for (const v of promised) {
    const x = v.by;
    if (hands.includes(x) || x === 'apollo' || hands.length === APOLLO.max) continue;
    const p = APOLLO.show + fond(S, x, id) * APOLLO.loyal;
    if (S.people[x].out || (v.asked && !v.word && favour(S, x, id)?.why !== 'photo' && !chance(S, p))) {
      absent.push(x);
      warm(S, id, x, -1);
      continue;
    }
    hands.push(x);
    if (v.asked) oweFavour(S, id, x, 'help');
    log(S, { k: 'caller', by: x, on: id, help: 1 });
  }
  S.vows = (S.vows || []).filter(v => !promised.includes(v));
  const enemy = seats(S).find(x => TEMPER[x] && x !== 'apollo' && x !== id && !S.people[x].out &&
    !hands.includes(x) && !absent.includes(x) && (receipt(S, x, id) || S.like[x][id] <= -3));
  const against = enemy && chance(S, APOLLO.enemy) ? enemy : null;
  if (against) log(S, { k: 'caller', by: against, on: 'apollo', help: 1 });
  return { hands, absent, against };
}
export const grantOdds = ({ hands = [], against }, p) => {
  const n = hands.length - Number(!!against);
  return n < 1 ? APOLLO.alone : (n === 1 ? APOLLO.one : APOLLO.two) + (p - 0.5) * APOLLO.edge;
};

// A night at the end of the tour to settle up. Refusing a call earlier has already cost a receipt.
export function leave(S) {
  if (!S.people.apollo) return;
  for (const f of S.favours.slice()) if (f.why === 'help' && f.show < S.show) {
    if (TEMPER[f.from]) {
      spend(S, f.from, f.to);
      if (chance(S, TEMPER[f.from].loyal)) warm(S, f.to, f.from, 1);
      else grudge(S, f.to, f.from, 'favour');
    }
  }
  if (S.champ === 'apollo') {
    S.champ = null;
    S.run = 0;
    S.returned = S.show;
  }
  const clear = q => !Object.values(q).includes('apollo');
  for (const k of ['money', 'favours', 'receipts', 'vows', 'promises', 'charges', 'known', 'sets', 'asked'])
    if (S[k]) S[k] = S[k].filter(clear);
  for (const k of ['feud', 'called', 'hush', 'heardFrom', 'sour', 'tip', 'lost'])
    if (S[k] && !clear(S[k])) S[k] = null;
  for (const id of seats(S)) {
    delete S.like[id].apollo;
    const m = S.people[id].marks;
    if (m.said === 'apollo') delete m.said;
    if (m.pinned?.who === 'apollo') delete m.pinned;
  }
  delete S.like.apollo;
  delete S.met.apollo;
  S.line = S.line.filter(q => q.id !== 'apollo');
  // Keep his score and aim for the last page, like the results in the paper.
  const { nights, agenda, before } = S.people.apollo;
  S.departed = { apollo: { nights, before, agenda, got: got(S, 'apollo'), show: S.show } };
  delete S.people.apollo;
  delete S.plans.apollo;
  for (const k of ['mic', 'off', 'coach', 'wound', 'bribe', 'heard', 'nod']) if (S[k] === 'apollo') S[k] = null;
}
