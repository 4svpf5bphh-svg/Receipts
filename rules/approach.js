// Somebody wants a word with you, before you've even got your coat off. At most one a night, and it's free.
import { chance, pick, roll, shuffle, weighted } from './dice.js';
import { npcs, T, tourOf } from './table.js';
import {
  both, change, debt, grudge, log, owe, oweFavour, promise, receipt, spend, warm
} from './state.js';
import { boutOf, rival } from './booker.js';
import { closest, onTour, wanted } from './tours.js';
import { TEMPER } from '../seats/temper.js';

export function approach(S, id) {
  const others = npcs(S).filter((o) => o !== id);
  const b = boutOf(S, id);
  if (!b || S.show === 1) return null;
  const p = S.people[id], day = onTour(S);
  // Things that only ever happen once.
  if (day === 1 && S.people.matron && !S.people.matron.before && tourOf(S.show) === 2) return { who: 'matron', k: 'meet' };
  if (day >= 3 && tourOf(S.show) > 1 && !p.turnAsked && !p.turned && closest(S, id) && chance(S, 0.6)) return { who: 'office', k: p.side === 'heel' ? 'turnface' : 'turnheel', x: closest(S, id) };
  if (tourOf(S.show) > 1 && !p.card && wanted(S, id) && chance(S, 0.7)) return { who: 'norris', k: 'card' };
  const x = rival(b, id), list = [];
  const like = (o) => S.like[o][id];
  if (b.win === id && !b.title && S.plans[x] === 'job') list.push([{ who: x, k: 'letme', n: 25 }, S.people[x].agenda.k === 'steal' ? 4 : 1.2]);
  if (b.title && b.lose === id && S.champ === id) list.push([{ who: x, k: 'easy' }, 4]);
  if (b.title && b.win === id && x === S.champ) list.push([{ who: x, k: 'lastnight', n: 40 }, 3]);
  if (receipt(S, x, id)) list.push([{ who: x, k: 'warning' }, 2.5]);
  if (S.heard) list.push([{ who: pick(S, others.filter((o) => o !== S.heard && like(o) >= 0 && TEMPER[o].loyal > 0.6)), k: 'told', x: S.heard }, 4]);
  for (const f of S.favours.filter((q) => q.from === id && S.show > q.show)) {
    const o = f.to;
    if (o === x && b.win === id) list.push([{ who: o, k: 'dueloss' }, 4]);
    else if (S.people[id].cash >= 20) list.push([{ who: o, k: 'duecash', n: 20 }, 3]);
    else list.push([{ who: o, k: 'dueword' }, 3]);
  }
  const poor = others.filter((o) => S.people[o].cash < 22 && !debt(S, o, id) && like(o) >= 0);
  if (poor.length && S.people[id].cash >= 30) list.push([{ who: pick(S, poor), k: 'loan', n: T.borrow }, 1.6]);
  const plotter = shuffle(S, others.filter((o) => o !== S.champ && TEMPER[o].scheme >= 0.3 && like(o) >= -1))[0];
  const target = S.champ === id ? S.line.find((l) => l.id !== plotter)?.id : S.champ;
  if (plotter && target && target !== plotter) list.push([{ who: plotter, k: 'plot', x: target }, 2]);
  if (S.people.chip && x === 'chip' && b.win === id) list.push([{ who: 'office', k: 'nephew' }, 4]);
  list.push([null, 1.2]);
  return weighted(S, list);
}
// What you can say back. The first is yes.
export const REPLIES = {
  letme: ['yes', 'no'], easy: ['yes', 'lie', 'no'], lastnight: ['yes', 'no'], warning: ['sorry', 'no'], told: ['thanks', 'back'],
  dueloss: ['yes', 'no'], duecash: ['yes', 'no'], dueword: ['yes', 'no'], loan: ['yes', 'no'], plot: ['yes', 'tell', 'no'], nephew: ['yes', 'no'],
  meet: ['let', 'take'], turnheel: ['yes', 'no'], turnface: ['yes', 'no'], card: ['keep', 'show', 'give']
};
export function reply(S, id, a) {
  const { who: x, k, n } = S.asks;
  const said = (good) => { S.said = { who: x, kind: 'approach', k: k + '.' + a, x: S.asks.x, r: Math.floor(roll(S) * 1000), good, n }; };
  if (k === 'letme' || k === 'dueloss') {
    if (a === 'yes') {
      promise(S, id, x, 'lie');
      if (k === 'letme') change(S, id, 'cash', n);
      else spend(S, id, x);
      warm(S, x, id, 1);
    } else if (k === 'dueloss') {
      spend(S, id, x);
      grudge(S, x, id, 'favour');
      change(S, id, 'word', -5);
    } else warm(S, x, id, -1);
  }
  if (k === 'easy') {
    if (a !== 'no') {
      promise(S, id, x, 'stay');
      warm(S, x, id, 1);
    }
  }
  if (k === 'lastnight') {
    if (a === 'yes') {
      promise(S, id, x, 'lie');
      change(S, id, 'cash', n);
    } else warm(S, x, id, -1);
  }
  if (k === 'warning' && a === 'sorry') {
    if (chance(S, 0.6)) {
      S.receipts = S.receipts.filter((r) => !(r.by === x && r.on === id));
      change(S, id, 'word', -1);
      return said(1);
    }
    return said(0);
  }
  if (k === 'told') {
    if (a === 'back') {
      grudge(S, id, S.asks.x, 'buried');
      change(S, S.asks.x, 'office', -5);
      warm(S, S.asks.x, id, -1);
    } else S.receipts.push({ by: id, on: S.asks.x, why: 'buried', show: S.show });
    both(S, id, x, 1);
  }
  if (k === 'duecash') {
    spend(S, id, x);
    if (a === 'yes') change(S, id, 'cash', -n);
    else {
      grudge(S, x, id, 'favour');
      change(S, id, 'word', -5);
    }
  }
  if (k === 'dueword') {
    spend(S, id, x);
    if (a === 'yes') {
      change(S, x, 'office', 6);
      change(S, id, 'office', -3);
    } else {
      grudge(S, x, id, 'favour');
      change(S, id, 'word', -5);
    }
  }
  if (k === 'loan') {
    if (a === 'yes') {
      change(S, id, 'cash', -n);
      change(S, x, 'cash', n);
      owe(S, x, id, n);
      warm(S, x, id, 2);
      oweFavour(S, x, id, 'lent');
    } else warm(S, x, id, -1);
  }
  if (k === 'plot') {
    const t = S.asks.x;
    if (a === 'yes') {
      change(S, t, 'office', -8);
      oweFavour(S, x, id, 'plot');
      warm(S, x, id, 1);
      log(S, { k: 'buried', by: id, who: t });
      if (chance(S, 0.3)) grudge(S, t, id, 'buried');
    } else if (a === 'tell') {
      warm(S, t, id, 2);
      oweFavour(S, t, id, 'told');
      grudge(S, x, id, 'told');
      grudge(S, t, x, 'buried');
    }
  }
  if (k === 'nephew') {
    if (a === 'yes') {
      promise(S, id, 'chip', 'lie');
      change(S, id, 'office', 7);
    } else change(S, id, 'office', -4);
  }
  if (k === 'meet') {
    warm(S, x, id, a === 'let' ? 1 : -1);
    change(S, id, a === 'let' ? 'body' : 'over', 3);
  }
  if (k === 'turnheel' || k === 'turnface') {
    S.people[id].turnAsked = S.show;
    if (a === 'yes') S.people[id].turning = S.asks.x;
    else change(S, id, 'office', -5);
  }
  if (k === 'card') {
    S.people[id].card = a;
    if (a === 'keep') change(S, id, 'burn', -10);
    if (a === 'show') {
      const good = chance(S, 0.65);
      change(S, id, 'office', good ? 12 : -8);
      return said(good);
    }
    if (a === 'give') {
      warm(S, 'colt', id, 3);
      oweFavour(S, 'colt', id, 'card');
      change(S, id, 'word', 5);
    }
  }
  said(1);
}
