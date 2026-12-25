// Somebody wants a word with you, before you've even got your coat off. At most one a night, and it's free.
import { chance, pick, roll, shuffle, weighted } from './dice.js';
import { NPCS, T } from './table.js';
import {
  both, change, debt, grudge, log, me, owe, oweFavour, promise, receipt, spend, warm
} from './state.js';
import { boutOf, rival } from './booker.js';
import { TEMPER } from '../seats/temper.js';

export function approach(S) {
  const b = boutOf(S, 'you');
  if (!b || S.show === 1) return null;
  const x = rival(b, 'you'), list = [];
  const like = (o) => S.like[o].you;
  if (b.win === 'you' && !b.title && S.plans[x] === 'job') list.push([{ who: x, k: 'letme', n: 25 }, S.people[x].agenda.k === 'steal' ? 4 : 1.2]);
  if (b.title && b.lose === 'you' && S.champ === 'you') list.push([{ who: x, k: 'easy' }, 4]);
  if (b.title && b.win === 'you' && x === S.champ) list.push([{ who: x, k: 'lastnight', n: 40 }, 3]);
  if (receipt(S, x, 'you')) list.push([{ who: x, k: 'warning' }, 2.5]);
  if (S.heard) list.push([{ who: pick(S, NPCS.filter((o) => o !== S.heard && like(o) >= 0 && TEMPER[o].loyal > 0.6)), k: 'told', x: S.heard }, 4]);
  for (const f of S.favours.filter((q) => q.from === 'you' && S.show > q.show)) {
    const o = f.to;
    if (o === x && b.win === 'you') list.push([{ who: o, k: 'dueloss' }, 4]);
    else if (me(S).cash >= 20) list.push([{ who: o, k: 'duecash', n: 20 }, 3]);
    else list.push([{ who: o, k: 'dueword' }, 3]);
  }
  const poor = NPCS.filter((o) => S.people[o].cash < 22 && !debt(S, o, 'you') && like(o) >= 0);
  if (poor.length && me(S).cash >= 30) list.push([{ who: pick(S, poor), k: 'loan', n: T.borrow }, 1.6]);
  const plotter = shuffle(S, NPCS.filter((o) => o !== S.champ && TEMPER[o].scheme >= 0.3 && like(o) >= -1))[0];
  const target = S.champ === 'you' ? S.line.find((l) => l.id !== plotter)?.id : S.champ;
  if (plotter && target && target !== plotter) list.push([{ who: plotter, k: 'plot', x: target }, 2]);
  if (S.people.chip && x === 'chip' && b.win === 'you') list.push([{ who: 'office', k: 'nephew' }, 4]);
  list.push([null, 1.2]);
  return weighted(S, list);
}
// What you can say back. The first is yes.
export const REPLIES = {
  letme: ['yes', 'no'], easy: ['yes', 'lie', 'no'], lastnight: ['yes', 'no'], warning: ['sorry', 'no'], told: ['thanks', 'back'],
  dueloss: ['yes', 'no'], duecash: ['yes', 'no'], dueword: ['yes', 'no'], loan: ['yes', 'no'], plot: ['yes', 'tell', 'no'], nephew: ['yes', 'no']
};
export function reply(S, a) {
  const { who: x, k, n } = S.asks;
  const said = (good) => { S.said = { who: x, kind: 'approach', k: k + '.' + a, x: S.asks.x, r: Math.floor(roll(S) * 1000), good, n }; };
  if (k === 'letme' || k === 'dueloss') {
    if (a === 'yes') {
      promise(S, 'you', x, 'lie');
      if (k === 'letme') change(S, 'you', 'cash', n);
      else spend(S, 'you', x);
      warm(S, x, 'you', 1);
    } else if (k === 'dueloss') {
      spend(S, 'you', x);
      grudge(S, x, 'you', 'favour');
      change(S, 'you', 'word', -5);
    } else warm(S, x, 'you', -1);
  }
  if (k === 'easy') {
    if (a !== 'no') {
      promise(S, 'you', x, 'stay');
      warm(S, x, 'you', 1);
    }
  }
  if (k === 'lastnight') {
    if (a === 'yes') {
      promise(S, 'you', x, 'lie');
      change(S, 'you', 'cash', n);
    } else warm(S, x, 'you', -1);
  }
  if (k === 'warning' && a === 'sorry') {
    if (chance(S, 0.6)) {
      S.receipts = S.receipts.filter((r) => !(r.by === x && r.on === 'you'));
      change(S, 'you', 'word', -1);
      return said(1);
    }
    return said(0);
  }
  if (k === 'told') {
    if (a === 'back') {
      grudge(S, 'you', S.asks.x, 'buried');
      change(S, S.asks.x, 'office', -5);
      warm(S, S.asks.x, 'you', -1);
    } else S.receipts.push({ by: 'you', on: S.asks.x, why: 'buried', show: S.show });
    both(S, 'you', x, 1);
  }
  if (k === 'duecash') {
    spend(S, 'you', x);
    if (a === 'yes') change(S, 'you', 'cash', -n);
    else {
      grudge(S, x, 'you', 'favour');
      change(S, 'you', 'word', -5);
    }
  }
  if (k === 'dueword') {
    spend(S, 'you', x);
    if (a === 'yes') {
      change(S, x, 'office', 6);
      change(S, 'you', 'office', -3);
    } else {
      grudge(S, x, 'you', 'favour');
      change(S, 'you', 'word', -5);
    }
  }
  if (k === 'loan') {
    if (a === 'yes') {
      change(S, 'you', 'cash', -n);
      change(S, x, 'cash', n);
      owe(S, x, 'you', n);
      warm(S, x, 'you', 2);
      oweFavour(S, x, 'you', 'lent');
    } else warm(S, x, 'you', -1);
  }
  if (k === 'plot') {
    const t = S.asks.x;
    if (a === 'yes') {
      change(S, t, 'office', -8);
      oweFavour(S, x, 'you', 'plot');
      warm(S, x, 'you', 1);
      log(S, { k: 'buried', by: 'you', who: t });
      if (chance(S, 0.3)) grudge(S, t, 'you', 'buried');
    } else if (a === 'tell') {
      warm(S, t, 'you', 2);
      oweFavour(S, t, 'you', 'told');
      grudge(S, x, 'you', 'told');
      grudge(S, t, x, 'buried');
    }
  }
  if (k === 'nephew') {
    if (a === 'yes') {
      promise(S, 'you', 'chip', 'lie');
      change(S, 'you', 'office', 7);
    } else change(S, 'you', 'office', -4);
  }
  said(1);

}
