// How the nine decide. They only go by what somebody in their boots would know.
import { chance, clamp, pick, roll, weighted } from '../rules/dice.js';
import { chasing, complain } from '../rules/chase.js';
import { ASK, CHASE, npcs, SHOWS, STIR } from '../rules/table.js';
import { both, change, heal, grudge, log, odds, power, receipt, tonight, warm } from '../rules/state.js';
import { got } from '../rules/agendas.js';
import { TEMPER } from './temper.js';

const aim = (S, x) => S.people[x].agenda;
// Will they lie down tonight? Worked out before the show, so that somebody can hear about it and tell you.
export function plan(S) {
  S.plans = {};
  for (const b of S.card.bouts) {
    const x = b.lose, o = b.win;
    if (x === 'you') continue;
    S.plans[x] = x !== 'apollo' && chance(S, wantsToShoot(S, x, o, b)) ? 'shoot' : 'job';
  }
}
function wantsToShoot(S, x, o, b) {
  const t = TEMPER[x], a = aim(S, x);
  let p = 0.02 + t.shoot * 1.3 + (b.title ? 0.05 : 0);
  if (b.title && S.champ === x) p += 0.22 + (a.k === 'hold' ? 0.12 : 0);
  else if (b.title) p += 0.08 + (a.k === 'belt' && !got(S, x) ? 0.2 : 0);
  if (a.k === 'steal' && !got(S, x)) p += 0.16;
  if (a.k === 'receipt' && a.who === o && !got(S, x)) p += 0.25;
  if (a.k === 'stop' && a.who === o && b.title) p += 0.3;
  if (a.k === 'shepherd' && a.who === o) p = 0;
  if (receipt(S, x, o)) p += 0.12;
  if (tonight(S)?.a === x && tonight(S).b === o) p += STIR.angry;
  if (S.like[x][o] >= 3) p *= 0.4;
  p *= 1.35 - t.loyal * 0.7;
  // Nobody picks a fight that they'd lose.
  p *= clamp(odds(power(S, x), power(S, o)) * 2, 0.35, 1.3);
  return clamp(p, 0, 0.75);
}
// Somebody has given their word. Do they keep it? It's settled once, on the night.
export function keeps(S, x) {
  S.kept ??= {};
  return (S.kept[x + S.show] ??= chance(S, 0.35 + TEMPER[x].loyal * 0.65 + S.like[x].you * 0.02));
}
// How much somebody wants to say yes to you, before the price.
export const goodwill = (S, x, to = 'you') => S.like[x][to] * 8 + S.people[to].word * 0.12 + TEMPER[x].loyal * 4 - (receipt(S, x, to) ? 18 : 0);
export const agreement = (S, x, price, id) => clamp(0.5 + (goodwill(S, x, id) - price) / ASK.spread, 0, 1);
export const agrees = (S, x, price, id = 'you') => goodwill(S, x, id) + (roll(S) - 0.5) * ASK.spread >= price;
export function likely(S, x, price, id = 'you') {
  const d = goodwill(S, x, id) - price;
  return d >= 7 ? 'yes' : d >= -4 ? 'maybe' : d >= -11 ? 'doubt' : 'no';
}

// What they get up to while you're looking the other way. One thing each.
export function politics(S) {
  for (const x of npcs(S)) {
    const p = S.people[x], t = TEMPER[x], a = aim(S, x);
    if (p.out) continue;
    if (chasing(S, x, S.race.leader) && chance(S, CHASE.press)) {
      complain(S, x, S.race.leader);
      continue;
    }
    const act = weighted(S, [['lobby', 0.3 + t.scheme * 0.4], ['bury', t.scheme * 0.8], ['mic', 0.25], ['pals', 0.45], ['rest', 0.5], ['ref', t.loyal < 0.75 ? 0.15 : 0]]);
    if (act === 'lobby') {
      p.marks.lobby = S.show;
      change(S, x, 'office', 2);
    }
    if (act === 'mic') {
      change(S, x, 'over', 2);
      S.mic = x;
    }
    if (act === 'pals') {
      const o = pick(S, npcs(S).filter((o) => o !== x && S.like[x][o] >= 0));
      if (o) both(S, x, o, 1);
    }
    if (act === 'ref' && SHOWS[S.show - 1].ref === 'teddy' && !S.bribe) {
      S.bribe = x;
      log(S, { k: 'bent', by: x });
    }
    if (act === 'bury') {
      const target = rivalOf(S, x, a);
      if (!target) continue;
      change(S, target, 'office', -5);
      log(S, { k: 'buried', by: x, who: target });
      if (chance(S, 0.3)) {
        if (target === 'you') S.heard = x;
        else grudge(S, target, x, 'buried');
      }
    }
  }
}
function rivalOf(S, x, a) {
  const line = S.line.map((l) => l.id), mine = line.indexOf(x);
  const list = [S.champ, ...line.slice(0, Math.max(1, mine))].filter((o) => o !== x && S.like[x][o] < 3);
  if (a.who && ['stop', 'receipt'].includes(a.k)) list.push(a.who, a.who);
  for (const o of ['you', ...npcs(S)]) if (receipt(S, x, o)) list.push(o, o);
  return list.length ? pick(S, list) : null;
}
import { partner } from '../rules/table.js';
export function vote(S, x, who, by, push) {
  if (x === who) return false;
  if (x === by) return partner(S,who) !== x;
  const n = 0.52 - (S.like[x][who] || 0) * 0.09 + (S.like[x][by] || 0) * 0.05 + (50 - S.people[who].word) / 220 + push;
  const yes = chance(S, clamp(n, 0.04, 0.96));
  if (partner(S, who) === x) return false;
  return partner(S, by) === x || yes;
}
export function whereTonight(S) {
  const out = { bar: [], motel: [], car: [] };
  for (const x of npcs(S)) {
    const p = S.people[x];
    out[chance(S, TEMPER[x].bar * (p.body < 40 ? 0.5 : 1)) ? 'bar' : p.cash < 10 && chance(S, 0.7) ? 'car' : 'motel'].push(x);
  }
  return out;
}
export function overnight(S) {
  for (const x of npcs(S)) {
    const p = S.people[x], bar = S.night?.bar.includes(x);
    change(S, x, 'body', (bar ? 9 : 14) - (S.champ === x ? 2 : 0));
    change(S, x, 'burn', bar ? -16 : -5);
    p.cash = clamp(p.cash + Math.floor(roll(S) * 16) - 5, 0, 160);
    heal(p, 1);
    if (p.out) p.out--;
  }
  for (const a of npcs(S)) for (const b of npcs(S)) if (a !== b && receipt(S, a, b) && S.show - receipt(S, a, b).show > 3) warm(S, a, b, 1);
}
