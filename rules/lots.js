// Mrs Lamb's tin. One thing a show, one envelope each, and nobody knows what's in anybody else's until the last match is over.
// Everything in here takes a seat, and never asks if there's a person in it.
import { chanceOfFinish, choosePaper, file, handle, interested, price } from './dirt.js';
import { between, chance, pick, roll, shuffle } from './dice.js';
import { npcs, PLAYER, seats, tourOf, WILD } from './table.js';
import { change, favour, grudge, log, owe, receipt, spend, warm } from './state.js';
import { boutOf, flip } from './booker.js';
import { COACH, GOODS, LESSONS, LOTS, lotKind } from './shop.js';
import { TEMPER } from '../seats/temper.js';

export const take = (p, k) => { if (--p.items[k] < 1) delete p.items[k]; };
const keep = (p, k) => { p.items[k] = (p.items[k] || 0) + 1; };
export function openTin(S) {
  const slot = lotKind(S);
  S.sold = null;
  S.lot = null;
  if (!slot) return;
  const paper = !['watch', 'coach', 'lesson'].includes(slot) && choosePaper(S, slot);
  const k = paper?.k || (['watch', 'lesson'].includes(slot) ? slot : 'coach');
  const l = S.lot = { k, ...paper, min: Math.round(LOTS[k].min * price(S)), bids: {} };
  if (WILD.on && k === 'photo' && l.who === PLAYER && S.wild) S.wild.photoOut = true;
  if (k === 'bill') l.n = between(S, 8, 12) * 5;
  if (k === 'lesson') l.move = LESSONS[tourOf(S.show) - 1];
  const able = npcs(S).filter(x => interested(S, x, l.who) && !S.people[x].out && S.people[x].cash >= l.min);
  l.eyes = shuffle(S, able).sort((a, b) => worth(S, b) - worth(S, a)).slice(0, 4)
    .filter(x => x === l.who || chance(S, 0.55)).slice(0, 3);
}
// What it's worth to them, in dollars.
export function worth(S, x) {
  const l = S.lot, t = TEMPER[x], a = S.people[x].agenda.k, wants = ['belt', 'hold', 'draw'].includes(a), n = LOTS[l.k].worth * price(S);
  if (l.who === x) return n * 1.6;
  if (['page', 'letter', 'report'].includes(l.k)) return n;
  if (l.k === 'watch') return n + (wants ? 10 : 0) + (a === 'steal' ? -6 : 0);
  if (l.k === 'photo') return n + t.scheme * 22 + S.receipts.filter((r) => r.by === x).length * 4;
  if (l.k === 'bill') return l.n * 0.55;
  if (l.k === 'coach') return n + (wants ? 9 : 0);
  return n + (t.work < 13 ? 9 : 0);
}
// Your money goes in the envelope, so nobody can bid what they haven't got. You can change it until the bell.
export const most = (S, id) => S.people[id].cash + (S.lot.bids[id] || 0);
export function seal(S, id, n) {
  const l = S.lot;
  if (!l || (n && !interested(S, id, l.who))) throw new Error('Not you');
  if (n && (!Number.isInteger(n) || n < l.min || n > most(S, id))) throw new Error('Not that much');
  change(S, id, 'cash', (l.bids[id] || 0) - n);
  if (n) l.bids[id] = n;
  else delete l.bids[id];
}
// The last match is over, and she opens the tin.
export function openEnvelopes(S) {
  const l = S.lot;
  if (!l) return;
  S.lot = null;
  for (const x of l.eyes) {
    if (l.bids[x]) continue;
    const n = Math.min(Math.round(worth({ ...S, lot: l }, x) * (0.55 + roll(S) * 0.6)), Math.floor(S.people[x].cash * 0.8));
    if (n < l.min) continue;
    l.bids[x] = n;
    change(S, x, 'cash', -n);
  }
  const all = shuffle(S, seats(S).filter((x) => l.bids[x])).sort((a, b) => l.bids[b] - l.bids[a]);
  S.sold = { ...l, show: S.show, bids: all.map((x) => [x, l.bids[x]]), to: all[0] || null };
  for (const x of all.slice(1)) change(S, x, 'cash', l.bids[x]);
  if (all.length) hand(S, all[0]);
}
function hand(S, x) {
  const l = S.sold, p = S.people[x], theirs = !!TEMPER[x];
  log(S, { k: 'sold', who: x, what: l.k, subject: l.who, n: l.bids[0][1] });
  if (WILD.on && l.k === 'photo' && l.who === PLAYER && S.wild) S.wild.photoOut = true;
  if (l.who === x) return;
  if (l.who && ['page', 'report', 'letter', 'photo'].includes(l.k)) {
    if (l.k === 'photo' && theirs) {
      show(S, x, l.who);
      l.on = l.who;
    } else handle(S, x, l);
    return;
  }
  if (l.k === 'bill') {
    // Your own bill, bought by you, is only paid.
    if (l.who !== x) owe(S, l.who, x, l.n);
  } else if (l.k === 'lesson') {
    (S.lessons ??= []).push(l.move);
    p.moves.push(l.move);
    p.fin = l.move;
    if (theirs) change(S, x, 'over', 6);
    else p.slots.fin = l.move;
  } else if (l.k === 'photo' && theirs) {
    const a = p.agenda.who, sore = seats(S).filter((o) => receipt(S, x, o)), near = S.line.slice(0, 5).map((q) => q.id);
    l.on = pick(S, [...sore, ...sore, a, S.champ, ...near].filter((o) => o && o !== x));
    show(S, x, l.on);
  } else keep(p, l.k);
}
// No faces. Whoever you show it to owes you one, and they won't go back on it.
export function show(S, id, x) {
  S.favours = S.favours.filter((f) => !(f.from === x && f.to === id));
  S.favours.push({ from: x, to: id, why: 'photo', show: S.show });
  warm(S, x, id, -1);
}
export function photo(S, id, x) {
  const paper = file(S, id, x, 'photo');
  if (paper) S.people[id].papers = S.people[id].papers.filter(o => o !== paper);
  else {
    if (!S.people[id].items.photo) throw new Error('You haven’t got one');
    take(S.people[id], 'photo');
  }
  show(S, id, x);
  S.said = { who: x, kind: 'tin', k: 'photo' };
}
// There's only room for one coach outside.
export function coach(S, id) {
  const p = S.people[id];
  if (!p.items.coach || S.coach) throw new Error('Not tonight');
  take(p, 'coach');
  S.coach = id;
  change(S, id, 'over', COACH.over);
  if (!TEMPER[id]) S.said = { who: id, kind: 'tin', k: 'coach' };
}
// The others don't keep things for long. The card's made by now, and nobody has decided anything.
export function spendThings(S) {
  S.coach = S.wound = null;
  for (const x of npcs(S)) {
    const p = S.people[x], b = boutOf(S, x);
    if (!b || p.out) continue;
    const target = seats(S).find(y => favour(S, y, x)?.why === 'photo');
    if (target) {
      spend(S, target, x);
      change(S, x, 'office', Math.round(5 + S.people[target].office / 18));
      log(S, { k: 'wordFromPhoto', by: x, who: target });
    }
    if (p.items.coach && !S.coach) coach(S, x);
    if (!b.contract && p.items.watch && !S.wound && b.lose === x && (b.title || b.pos >= 2)) {
      take(p, 'watch');
      if (chance(S, chanceOfFinish(S, b, x, true))) {
        S.wound = x;
        p.marks.given = (p.marks.given || 0) + 1;
        flip(b);
      } else change(S, x, 'office', -2);
    }
  }
}
// If the card has to be made again, he's still wearing the watch.
export function wound(S) {
  const b = S.wound && boutOf(S, S.wound);
  if (b && !b.contract && b.lose === S.wound) flip(b);
}
// What a coach does to the noise. It's no help to whoever's in with them.
export const crowd = (S, id) => {
  const b = boutOf(S, id);
  return !S.coach || !b || ![b.a, b.b].includes(S.coach) ? 0 : S.coach === id ? COACH.noise : COACH.away;
};
// Your solicitor's card. Whoever took you to court pays for everybody's time.
export function dismissed(S, who, by) {
  const n = Math.min(GOODS.card.costs, S.people[by].cash);
  take(S.people[who], 'card');
  change(S, by, 'cash', -n);
  change(S, who, 'cash', n);
  if (chance(S, 0.35)) grudge(S, by, who, 'court');
}
// The dog. He eats before you do.
export function walkies(S) {
  for (const id of seats(S)) if (S.people[id].dog) {
    if (S.people[id].cash >= GOODS.dog.food) change(S, id, 'cash', -GOODS.dog.food);
    else change(S, id, 'body', -3);
    change(S, id, 'burn', GOODS.dog.ease);
  }
}
export function rehome(S, id) {
  if (!S.people[id].dog) throw new Error('What dog?');
  S.people[id].dog = 0;
  S.said = { who: 'dot', kind: 'tin', k: 'dog' };
}
// What a night in the car's worth, with whatever you've brought with you. The dog's warm, and he'd only have the blanket.
export const bedtime = (p, k) => {
  const own = k !== 'car' ? null : p.dog ? 'dog' : p.items.blanket ? 'blanket' : null;
  return own ? { own, heal: GOODS[own].heal, ease: own === 'dog' ? 0 : GOODS[own].ease } : { heal: 0, ease: 0 };
};
