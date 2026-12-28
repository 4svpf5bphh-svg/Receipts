import { tagLineup } from './tag.js';
import { partner } from './table.js';
import { advantage, barred, file, usePaper } from './dirt.js';
import { askCount } from './guest.js';
import { chasing, complain } from './chase.js';
import { askHelp, available, willing } from './apollo.js';
// The four buttons. Every one of them says why you'd press it tonight, and the most pressing reason comes first.
import { chance, pick, roll } from './dice.js';
import { MOVES, taughtBy } from './moves.js';
import { npcs, SHOWS, T } from './table.js';
import {
  accuse, both, change, debt, even, favour, grudge, log, me, owe, oweFavour, promise, promised, receipt, settle, settled, spend, warm
} from './state.js';
import { boutOf, place, rival } from './booker.js';
import { callOut } from './backstage.js';
import { about, tellable, learn, tell } from './stir.js';
import { agrees, likely } from '../seats/mind.js';
import { TEMPER } from '../seats/temper.js';

const price = {
  clean: (S, x) => -8 + (receipt(S, x, 'you') ? 8 : 0),
  stay: () => -4,
  lie: (S, x) => T.lie - (S.people[x].agenda.k === 'maker' ? 10 : 0) + (boutOf(S, 'you').title ? 25 : 0),
  learn: (S, x) => 10 + (MOVES[taughtBy(x)].trust || 1) * 5,
  word: (S, x) => 13 + (me(S).marks['word' + x] ? 16 : 0),
  shot: (S) => 26 - Math.max(0, 6 - place(S, 'you')) * 4,
  borrow: (S, x) => (S.people[x].cash < T.borrow ? 99 : 13)
};
// A favour that they owe you gets you most things. It's worth thirty.
const BIG = ['lie', 'learn', 'word', 'shot'];
const shown = (S, x) => favour(S, x, 'you')?.why === 'photo';
const cost = (S, x, k) => price[k](S, x) - (favour(S, x, 'you') ? (BIG.includes(k) && shown(S, x) ? 200 : 30) : 0); // or two hundred, if there's a photograph
export function offers(S, x, id = 'you') {
  const p = me(S), b = boutOf(S, 'you'), mine = b && rival(b, 'you') === x;
  const blocked = chasing(S, x, id) && !shown(S, x);
  const talkable = (k) => ({ k, blocked: blocked && BIG.includes(k), odds: likely(S, x, cost(S, x, k)), fav: !!favour(S, x, 'you') && BIG.includes(k) });
  const hang = [{ k: 'hang' }];
  const business = [];
  if (b?.title && S.card.guest?.ref === x && !S.did.count) business.push({ k: 'count', hot: 1 });
  if (b?.third && (mine || b.third === x) && !S.did.pair) business.push({ k: 'pair', hot: 1 });
  if (available(S, x, id)) {
    const n = willing(S, x, id);
    business.push({ k: 'help', odds: n >= 0.75 ? 'yes' : n >= 0.45 ? 'maybe' : n ? 'doubt' : 'no', hot: n >= 0.45 });
  }
  if (S.card.mine !== 'quit' && mine && !b.third && !settled(S, b)) {
    if (b.lose === 'you') {
      if (!b.road && !b.contract && !promised(S, x, 'you', 'lie')) business.push({ ...talkable('lie'), hot: 1 });
      if (!promised(S, 'you', x, 'stay')) business.push({ k: 'pledge', odds: 'yes' });
    } else if (!promised(S, x, 'you', 'stay')) business.push({ ...talkable('stay'), hot: 1 });
  }
  if (mine && !b.third) {
    if (!promised(S, x, 'you', 'clean')) business.push({ ...talkable('clean'), hot: receipt(S, x, 'you') ? 1 : 0 });
  }
  const move = taughtBy(x);
  if (move && !p.moves.includes(move)) business.push({ ...talkable('learn'), move, hot: likely(S, x, cost(S, x, 'learn')) === 'yes' ? 1 : 0 });
  if (!S.finalist && S.champ === x && !mine && place(S, 'you') > 1 && !p.marks.said && !b.third && S.show < SHOWS.length && !SHOWS[S.show - 1].royal) business.push({ ...talkable('shot'), medical: !!barred(S, id), off: !!barred(S, id) });
  if (S.champ !== x || mine) business.push(talkable('word'));
  if (!business.length) business.push({ k: 'none', off: true });
  const stir = [{ k: 'rib' }];
  if (S.champ === x && !mine && S.called?.who !== 'you') stir.unshift({ k: 'challenge', hot: place(S, 'you') <= 4 ? 1 : 0 });
  else if (!mine && !S.feud) stir.unshift({ k: 'callout', hot: receipt(S, 'you', x) || (p.agenda.k === 'receipt' && p.agenda.who === x) ? 1 : 0 });
  stir.push({ k: 'set', y: about(S, id, x), hot: tellable(S, id, x) ? 1 : 0, off: !!S.did?.told });
  if (chasing(S, id, x) && !S.did.press) stir.splice(stir.findIndex(o => o.k === 'rib'), 1, { k: 'press' });
  const claim = receipt(S, id, x);
  if (claim && !S.did.collect && !mine && boutOf(S, x) && !boutOf(S, x).contract)
    stir.splice(0, stir.length - 1, { k: 'settle' }, ...stir.filter(o => o.k === 'press'));
  const money = [];
  const iOwe = debt(S, 'you', x), owesMe = debt(S, x, 'you');
  if (iOwe) money.push({ k: 'repay', n: iOwe, hot: 1, off: p.cash < iOwe });
  if (owesMe) money.push({ k: 'collect', n: owesMe, hot: 1 });
  if (receipt(S, x, 'you')) money.push({ k: 'sorry', n: T.fine, hot: iOwe ? 0 : 1, off: p.cash < T.fine });
  if (favour(S, x, 'you')) money.push({ k: 'callin', hot: 1 });
  if (S.people[x].cash < 25 && !owesMe && !iOwe) money.push({ k: 'lend', n: T.borrow, off: p.cash < T.borrow, hot: 1 });
  if (!iOwe) money.push({ ...talkable('borrow'), n: T.borrow });
  if (advantage(S, id, x)) money.unshift({ k: 'report' });
  if (file(S, id, x, 'letter')) money.unshift({ k: 'letter' }, { k: 'tell' });
  if ((p.items.photo || file(S, id, x, 'photo')) && !shown(S, x)) money.unshift({ k: 'photo', hot: 1 });
  if (p.items.cigars) money.push({ k: 'gift' });
  if (!money.length) money.push({ k: 'owe', off: true });
  return { hang, business: business.slice(0, 3).map(o => o.blocked ? { ...o, off: true, odds: 'no' } : o), stir: stir.slice(0, 3), money: money.slice(0, 3) };
}
// The one thing about them that's worth a label on their face tonight.
export function flag(S, x, id = 'you') {
  const b = boutOf(S, 'you');
  if (debt(S, 'you', x)) return 'owed';
  if (debt(S, x, 'you')) return 'owes';
  if (b && (b.third === x || rival(b, 'you') === x)) return 'match';
  if (tagLineup(S, id)?.partners.includes(x)) return 'tag';
  if (receipt(S, x, 'you')) return 'receipt';
  if (tellable(S, id, x) && !S.did?.told) return 'tell';
  if (favour(S, x, 'you')) return 'favour';
  const mv = taughtBy(x);
  if (mv && !me(S).moves.includes(mv) && ['yes'].includes(likely(S, x, cost(S, x, 'learn')))) return 'teach';
  if (S.people[x].cash < 25) return 'short';
  return null;
}

// Something they've heard. True, unless it's Silk, who's right about half the time.
export function rumour(S, x) {
  const list = [];
  const b = boutOf(S, 'you');
  const foe = b && rival(b, 'you');
  if (foe && foe !== x && b.lose === foe) list.push({ k: S.plans[foe] === 'shoot' ? 'shoot' : 'straight', who: foe, on: 'you', w: 5 });
  const t = S.card.bouts.at(-1);
  if (t.lose !== x && t.lose !== 'you') list.push({ k: S.plans[t.lose] === 'shoot' ? 'shoot' : 'straight', who: t.lose, on: t.win, w: S.plans[t.lose] === 'shoot' ? 3 : 1 });
  const digs = S.log.filter((e) => e.k === 'buried' && e.who === 'you' && e.by !== x && e.show >= S.show - 1);
  if (digs.length) list.push({ k: 'buried', who: digs.at(-1).by, w: 4 });
  // The others have been at it as well.
  for (const e of S.log.filter((q) => q.k === 'buried' && q.show >= S.show - 2 && S.people[q.who] && ![q.by, q.who].some((o) => o === x || !npcs(S).includes(o))).slice(-4)) list.push({ k: 'dig', who: e.by, on: e.who, w: 1.8 });
  for (const o of npcs(S)) {
    if (o === x) continue;
    if (S.like[x][o] >= 1 || TEMPER[x].scheme > 0.3) list.push({ k: 'agenda', who: o, w: 0.8 });
    const part = Object.keys(S.people[o].hurt).find((k) => S.people[o].hurt[k]);
    if (part) list.push({ k: 'hurt', who: o, part, w: o === foe ? 3 : 0.8 });
  }
  if (S.bribe && S.bribe !== 'you' && S.bribe !== x) list.push({ k: 'bent', who: S.bribe, w: 3 });
  let n = roll(S) * list.reduce((s, r) => s + r.w, 0), r = list[0];
  for (const l of list) if ((n -= l.w) < 0) { r = l; break; }
  r = { ...r };
  if (r.k === 'agenda') r.agenda = { ...S.people[r.who].agenda };
  if (x === 'silk' && partner(S) !== x && chance(S, 0.5)) {
    if (r.k === 'hurt') return r;
    r.fib = 1;
    if (r.k === 'shoot') r.k = 'straight';
    else if (r.k === 'straight') r.k = 'shoot';
    else if (['buried', 'bent', 'dig'].includes(r.k)) r.who = pick(S, npcs(S).filter((o) => ![x, r.who, r.on].includes(o)));
    else if (r.k === 'agenda') r.agenda = { k: pick(S, ['draw', 'steal', 'belt'].filter((k) => k !== r.agenda.k)) };
    log(S, { k: 'fib', by: x, about: r.who, what: r.k });
  }
  return r;
}

export function talk(S, x, k, id = 'you') {
  const p = me(S);
  S.met[x] = (S.met[x] || 0) + 1;
  const said = (kind, more = {}) => { S.said = { who: x, kind, k, r: Math.floor(roll(S) * 1000), ...more }; };
  const ask = (key) => {
    if (chasing(S, x, id) && BIG.includes(key) && !shown(S, x)) return false;
    const yes = agrees(S, x, cost(S, x, key));
    if (yes && BIG.includes(key) && shown(S, x)) (S.kept ??= {})[x + S.show] = true; // and they stick to it
    if (yes && key !== 'clean' && key !== 'stay' && key !== 'borrow') spend(S, x, 'you');
    log(S, { k: yes ? 'deal' : 'refused', a: 'you', b: x, what: key });
    return yes;
  };
  if (['letter', 'report', 'tell'].includes(k)) {
    usePaper(S, id, x, k);
    return said('paper');
  }
  if (k === 'count' && offers(S, x, id).business.some(o => o.k === k)) {
    S.did.count = true;
    return said('count', { good: askCount(S, id) });
  }
  if (k === 'settle' && offers(S, x, id).stir.some(o => o.k === k)) {
    S.did.collect = x;
    return said('settle');
  }
  if (k === 'press' && !S.did.press) {
    complain(S, id, x);
    S.did.press = true;
    return said('press');
  }
  if (k === 'pair') {
    if (!offers(S, x, id).business.some(o => o.k === k)) throw new Error('No deal');
    S.did.pair = x;
    return said('yes');
  }
  if (k === 'help') return said(askHelp(S, x, id) ? 'yes' : 'no');
  if (k === 'hang') {
    both(S, 'you', x, 1);
    change(S, 'you', 'burn', -4);
    const r = rumour(S, x);
    if (r?.k === 'agenda') (S.inside ??= {})[r.who] = { by: x, show: S.show, agenda: r.agenda };
    if (r) learn(S, id, r, x, !r.fib);
    return said('hang', { rumour: r });
  }
  if (k === 'clean' || k === 'stay') {
    if (!ask(k)) return said('no');
    promise(S, x, 'you', k);
    if (k === 'clean') promise(S, 'you', x, 'clean');
    // Their word is worth something. It isn't worth everything.
    if (k === 'stay' && S.plans[x] === 'shoot' && chance(S, TEMPER[x].loyal)) S.plans[x] = 'job';
    return said('yes');
  }
  if (k === 'pledge') {
    promise(S, 'you', x, 'stay');
    warm(S, x, 'you', 1);
    return said('yes');
  }
  if (k === 'lie') {
    if (x === 'apollo') throw new Error('It’s in the contract');
    if (!ask(k)) return said('no');
    promise(S, x, 'you', 'lie');
    return said('yes');
  }
  if (k === 'learn') {
    const move = taughtBy(x);
    if (!ask(k)) return said('no');
    p.moves.push(move);
    p.slots[MOVES[move].slot] = move;
    warm(S, x, 'you', 1);
    log(S, { k: 'learnt', by: x, move });
    return said('learnt', { move });
  }
  if (k === 'word') {
    if (!ask(k)) return said('no');
    p.marks['word' + x] = S.show;
    change(S, 'you', 'office', Math.round(5 + S.people[x].office / 18));
    return said('yes');
  }
  if (k === 'shot') {
    if (barred(S, id)) throw new Error('The booker has the report');
    if (!ask(k)) return said('no');
    p.marks.said = x; // for as long as it's theirs to promise
    return said('yes');
  }
  if (k === 'rib') {
    if (chance(S, 0.68)) {
      change(S, 'you', 'word', 4);
      change(S, 'you', 'burn', -8);
      warm(S, x, 'you', x === 'dutch' || x === 'presidente' ? 1 : -1);
      log(S, { k: 'rib', by: 'you', who: x });
      if (x !== 'dutch' && chance(S, 0.25)) accuse(S, 'you', 'rib', x, 1);
      return said('rib', { good: 1 });
    }
    change(S, 'you', 'word', -3);
    warm(S, x, 'you', -1);
    return said('rib', { good: 0 });
  }
  if (k === 'truth' || k === 'tale') return said('set', { e: tell(S, id, x, k) });
  if (k === 'callout') {
    S.feud = { a: 'you', b: x };
    change(S, 'you', 'over', 3);
    warm(S, x, 'you', -1);
    log(S, { k: 'callout', by: 'you', who: x });
    return said('callout');
  }
  if (k === 'challenge') {
    if (p.word >= 38 || p.over >= 35) {
      callOut(S);
      change(S, 'you', 'over', 2);
      warm(S, x, 'you', -1);
      log(S, { k: 'challenge', by: 'you', who: x });
      return said('challenge', { good: 1 });
    }
    change(S, 'you', 'word', -3);
    return said('challenge', { good: 0 });
  }
  if (k === 'repay') {
    const n = debt(S, 'you', x);
    change(S, 'you', 'cash', -n);
    settle(S, 'you', x);
    change(S, 'you', 'word', 4);
    warm(S, x, 'you', 1);
    log(S, { k: 'repaid', by: 'you', to: x, n });
    return said('repay', { n });
  }
  if (k === 'collect') {
    const n = debt(S, x, 'you');
    if (S.people[x].cash >= n && chance(S, 0.35 + TEMPER[x].loyal * 0.6)) {
      change(S, 'you', 'cash', n);
      change(S, x, 'cash', -n);
      settle(S, x, 'you');
      return said('collect', { n, good: 1 });
    }
    grudge(S, 'you', x, 'money');
    return said('collect', { n, good: 0 });
  }
  if (k === 'sorry') {
    change(S, 'you', 'cash', -T.fine);
    even(S, x, 'you');
    warm(S, x, 'you', 2);
    return said('sorry');
  }
  if (k === 'lend') {
    change(S, 'you', 'cash', -T.borrow);
    change(S, x, 'cash', T.borrow);
    owe(S, x, 'you', T.borrow);
    warm(S, x, 'you', 2);
    oweFavour(S, x, 'you', 'lent');
    return said('lend', { n: T.borrow });
  }
  if (k === 'borrow') {
    if (!ask(k)) return said('no');
    change(S, 'you', 'cash', T.borrow);
    change(S, x, 'cash', -T.borrow);
    owe(S, 'you', x, T.borrow);
    log(S, { k: 'lent', by: x, to: 'you', n: T.borrow });
    return said('yes', { n: T.borrow });
  }
  if (k === 'gift') {
    delete p.items.cigars;
    warm(S, x, 'you', 2);
    oweFavour(S, x, 'you', 'gift');
    return said('gift');
  }
  throw new Error('No such thing to say: ' + k);
}
