// Everything before the bell that isn't talking to a wrestler: the booker, the microphone, the referee, Mrs Lamb and the fire door.
import { chanceOfFinish } from './dirt.js';
import { chance, roll } from './dice.js';
import { MOVES } from './moves.js';
import { burnout, JULY, PLAYER, T, TOUR } from './table.js';
import { GOODS, putOut, stock } from './shop.js';
import { take } from './lots.js';
import { accuse, change, even, log, me, settled, warm } from './state.js';
import { boutOf, flip, place, rival } from './booker.js';
import { plan } from '../seats/mind.js';
import { julyBoost } from './summer-shot.js';
import { beltOffice } from './bag.js';

const say = (S, who, kind, k, more = {}) => { S.said = { who, kind, k, r: Math.floor(roll(S) * 1000), ...more }; };

export function bookerOffers(S) {
  const p = me(S), b = boutOf(S, 'you'), did = S.did || {};
  const list = [];
  if (S.champ !== 'you') list.push({ k: 'belt', n: place(S, 'you'), off: !!did.belt, hot: !did.belt && place(S, 'you') <= 3 ? 1 : 0 });
  if (!b.road && !b.contract && b.lose === 'you' && !settled(S, b)) {
    if (p.items.watch) list.push({ k: 'watch', hot: 1, p: chanceOfFinish(S, b, PLAYER, true) });
    else if (!b.asked) list.push({ k: 'finish', odds: finishOdds(S, b), hot: b.title ? 1 : 0 });
  }
  if (p.items.cigars) list.push({ k: 'cigars', n: p.marks.smoked || 0, hot: p.marks.smoked ? 0 : 1 });
  list.push({ k: 'errand', off: !!did.errand });
  const belt = beltOffice(S, PLAYER);
  if (!belt.length && !S.bills.some((x) => x.who === 'booker')) list.push({ k: 'advance', n: T.advance });
  return [...belt, ...list].slice(0, 4);
}
function finishOdds(S, b) {
  const p = finishChance(S, b);
  return p > 0.6 ? 'yes' : p > 0.35 ? 'maybe' : p > 0.15 ? 'doubt' : 'no';
}
const finishChance = (S, b) => chanceOfFinish(S, b, PLAYER);
export function booker(S, k) {
  const p = me(S), b = boutOf(S, 'you');
  if (bookerOffers(S).find((o) => o.k === k)?.off) throw new Error('He’s heard that once tonight');
  (S.did ??= {})[k] = 1;
  if (k === 'belt') {
    p.marks.lobby = S.show;
    if (JULY.lobby && julyBoost(S.show)) p.marks.julyLobby = S.show;
    const n = place(S, 'you');
    const need = n === 1 ? 'next' : p.over < 45 && p.over <= p.office ? 'crowd' : p.office < 50 ? 'trust' : 'wait';
    change(S, 'you', 'office', 2);
    if (n <= 3 && n > 1 && chance(S, 0.5)) {
      p.marks.stood = 1;
      return say(S, 'office', 'booker', k, { n, need: 'soon' });
    }
    return say(S, 'office', 'booker', k, { n, need });
  }
  if (k === 'finish' || k === 'watch') {
    b.asked = 1;
    if (k === 'watch') take(p, 'watch');
    if (chance(S, chanceOfFinish(S, b, PLAYER, k === 'watch'))) {
      flip(b);
      S.promises = S.promises.filter((q) => q.show !== S.show || q.k === 'clean' || ![b.a, b.b].includes(q.by)); // it's all off
      p.marks.given = (p.marks.given || 0) + 1; // he won't keep doing it
      // They had one plan, and now they've got to make another.
      const old = S.plans;
      plan(S);
      for (const x in old) if (x !== b.lose) S.plans[x] = old[x];
      warm(S, b.lose, 'you', -1);
      return say(S, 'office', 'booker', k, { good: 1 });
    }
    change(S, 'you', 'office', -2);
    return say(S, 'office', 'booker', k, { good: 0 });
  }
  if (k === 'cigars') {
    delete p.items.cigars;
    // The first box is a present. After that, he knows what it's for.
    change(S, 'you', 'office', [11, 6, 3][Math.min(2, p.marks.smoked || 0)]);
    p.marks.smoked = (p.marks.smoked || 0) + 1;
    return say(S, 'office', 'booker', k);
  }
  if (k === 'errand') {
    change(S, 'you', 'office', 6);
    change(S, 'you', 'word', -2);
    change(S, 'you', 'body', -3);
    return say(S, 'office', 'booker', k);
  }
  if (k === 'advance') {
    change(S, 'you', 'cash', T.advance);
    S.bills.push({ who: 'booker', n: T.owed, due: S.show + 2 });
    change(S, 'you', 'office', -3);
    return say(S, 'office', 'booker', k, { n: T.advance });
  }
  throw new Error('The booker doesn’t do that: ' + k);
}

export function micOffers(S) {
  const b = boutOf(S, 'you'), x = rival(b, 'you');
  const list = [{ k: 'sell', who: x, hot: b.title ? 1 : 0 }];
  if (S.champ && S.champ !== 'you' && x !== S.champ && S.called?.who !== 'you') list.push({ k: 'call', who: S.champ, hot: place(S, 'you') <= 5 ? 1 : 0 });
  const r = S.receipts.filter((q) => q.by === 'you').at(-1);
  if (r) list.push({ k: 'truth', who: r.on, hot: 1 });
  // You get one go with it each night.
  return S.did?.mic ? list.map((o) => ({ ...o, off: true, hot: 0 })) : list;
}
export const micChance = p => 0.55 + p.over / 220 - burnout(p.burn).mic;
export function mic(S, k) {
  const o = micOffers(S).find((q) => q.k === k), p = me(S);
  if (!o || o.off) throw new Error('You’ve had your go');
  (S.did ??= {}).mic = 1;
  const good = chance(S, micChance(p));
  log(S, { k: 'mic', by: 'you', who: o.who, how: k });
  if (k === 'sell') {
    change(S, 'you', 'over', good ? 5 : 1);
    change(S, 'you', 'office', 1);
  }
  if (k === 'call') {
    change(S, 'you', 'over', good ? 4 : 0);
    if (good) callOut(S);
    else change(S, 'you', 'word', -2);
  }
  if (k === 'truth') {
    change(S, 'you', 'over', 7);
    change(S, 'you', 'office', -5);
    change(S, o.who, 'over', -5);
    change(S, o.who, 'word', -6);
    warm(S, o.who, 'you', -2);
    even(S, 'you', o.who);
    accuse(S, 'you', 'truth', o.who, 2);
  }
  say(S, 'you', 'mic', k, { good: good || k === 'truth' ? 1 : 0, x: o.who, side: p.side });
}
// Asking for it in front of everybody works best the first time.
export function callOut(S) {
  const m = me(S).marks;
  m.calls = (m.calls || 0) + 1;
  S.called = { who: 'you', show: S.show, n: Math.round((S.show <= TOUR ? T.january : T.callout) / (0.5 + m.calls / 2)) };
}
export function referee(S) {
  const r = S.card.ref, p = me(S);
  if (S.card.guest && boutOf(S, PLAYER)?.title) throw new Error('Wrong referee');
  if (r === 'teddy') {
    if (S.bribe && S.bribe !== 'you') return say(S, 'teddy', 'ref', 'taken');
    if (p.cash < 15) throw new Error('He’s dearer than that');
    change(S, 'you', 'cash', -15);
    S.bribe = 'you';
    return say(S, 'teddy', 'ref', 'bought');
  }
  if (r === 'dot') {
    change(S, 'you', 'burn', -4);
    p.minded = S.show;
    change(S, 'you', 'body', 5);
    return say(S, 'dot', 'ref', 'dot');
  }
  change(S, 'you', 'word', 2);
  return say(S, 'norris', 'ref', 'norris');
}
export function buy(S, item) {
  const p = me(S), g = GOODS[item];
  if (!g || item === 'strap' && p.strapped === S.show || p.cash < g.price || p.items[item] || item === 'dog' && p.dog || !stock(S).includes(item)) return false;
  putOut(S, PLAYER);
  change(S, 'you', 'cash', -g.price);
  if (item === 'strap') {
    change(S, 'you', 'body', 6);
    p.strapped = S.show;
  } else if (item === 'dog') p.dog = S.show;
  else p.items[item] = g.uses || 1;
  if (item === 'tape') change(S, 'you', 'over', 5);
  if (item === 'robe') change(S, 'you', 'over', 4);
  return true;
}
// It works. That's what's wrong with it.
export function pill(S) {
  const p = me(S);
  change(S, 'you', 'cash', -T.pill.cost);
  p.pilled = 1;
  p.packet = S.show;
  p.pills++;
  change(S, 'you', 'body', Math.max(12, T.pill.lift - p.pills * 4));
  say(S, 'pills', 'pill', 'took', { n: p.pills });
}
export const hurting = (p) => p.body < 50 || Object.values(p.hurt).some(Boolean);
export function swap(S, id) {
  const p = me(S);
  if (p.moves.includes(id)) p.slots[MOVES[id].slot] = id;
}
