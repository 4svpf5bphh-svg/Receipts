// A match. Two rounds where you choose what to show them, then the finish, where somebody has to lie down.
import { chance, clamp, pick, roll } from './dice.js';
import { MOVES } from './moves.js';
import { SHOWS, T } from './table.js';
import { TEMPER } from '../seats/temper.js';
import {
  accuse, both, change, even, grudge, injure, isHurt, log, me, odds, oweFavour, power, promised, receipt, warm
} from './state.js';
import { boutOf, rival } from './booker.js';
import { keeps } from '../seats/mind.js';

const work = (id) => TEMPER[id].work;
export function startMatch(S) {
  const b = boutOf(S, 'you');
  const x = rival(b, 'you');
  const p = me(S);
  const m = (S.match = { x, phase: 'one', meter: 0, used: [], log: [], booked: b.win === 'you' ? 'win' : 'lose', title: !!b.title, pos: b.pos });
  m.meter = 5 + (p.over + S.people[x].over) * 0.12 + b.pos * 1.5 + (p.items.robe ? 4 : 0) + (p.items.tape ? 3 : 0) - (p.burn > 65 ? 5 : 0) - (p.hung ? 5 : 0);
  m.clean = !!promised(S, x, 'you', 'clean') || !!promised(S, 'you', x, 'clean');
  // Somebody with a receipt on you will use it, unless they gave their word.
  const angry = receipt(S, x, 'you') || S.like[x].you <= -3;
  m.stiffs = angry && !(promised(S, x, 'you', 'clean') && keeps(S, x)) && chance(S, 0.8);
  m.reckless = TEMPER[x].reckless || 0;
  add(S, 'bell');
}
function add(S, k, more = {}) {
  S.match.log.push({ k, r: Math.floor(roll(S) * 1000), ...more });
}
// What a move would do for you tonight, before you choose it. The screen shows all of this.
export function preview(S, id) {
  const mv = MOVES[id], p = me(S);
  const seen = T.seen[Math.min(2, p.used[id] || 0)];
  const liked = mv.style === S.card.style;
  const again = S.match?.used.includes(id) ? 0.5 : 1;
  let pop = mv.pop * seen * again * (liked ? T.taste : 1);
  if (mv.style === 'dirty') pop *= p.side === 'heel' ? 1.3 : liked ? 0.8 : 0.4;
  let risk = mv.risk * (p.hung ? 1.6 : 1) * (p.burn > 65 ? 1.4 : 1) * (S.match?.clean ? 0.5 : 1);
  if (mv.part && isHurt(S, 'you', mv.part)) {
    risk = Math.min(0.75, risk * 3 + 0.12);
    pop *= p.pilled ? 1 : 0.7;
  }
  return { pop: Math.round(pop), risk, liked, seen: seen < 1, hurt: !!mv.part && isHurt(S, 'you', mv.part), part: mv.part };
}
function theirTurn(S, n) {
  const m = S.match, x = m.x;
  if (m.stiffs && n === 1) {
    add(S, 'stiff');
    m.stiff = 1;
    change(S, 'you', 'body', -9);
    if (chance(S, 0.18)) hurtMe(S, 'neck');
    even(S, x, 'you');
    log(S, { k: 'stiff', by: x, on: 'you' });
    return;
  }
  if (m.reckless && !m.clean && chance(S, m.reckless)) {
    add(S, 'clumsy');
    hurtMe(S, pick(S, ['back', 'neck', 'knees']));
    m.meter -= 3;
    return;
  }
  m.meter += work(x) * 0.55;
  add(S, 'theirs', { n });
}
function hurtMe(S, part) {
  injure(S, 'you', part, chance(S, 0.3) ? 3 : 2);
  add(S, 'hurt', { part });
}
export function round(S, k) {
  const m = S.match, p = me(S), x = m.x;
  if (k === 'receipt') {
    add(S, 'receipt');
    change(S, x, 'body', -12);
    warm(S, x, 'you', -1);
    even(S, 'you', x);
    m.meter += 6;
    m.gave = 1;
  } else {
    const id = p.slots[k], mv = MOVES[id], v = preview(S, id);
    m.used.push(id);
    if (chance(S, v.risk)) {
      add(S, 'wrong', { id });
      m.meter += v.pop * 0.3;
      hurtMe(S, mv.part);
    } else {
      m.meter += v.pop;
      add(S, 'move', { id, v: v.liked ? 'liked' : v.seen ? 'seen' : 'ok' });
      if (mv.rest) change(S, 'you', 'body', mv.rest);
      if (mv.office) change(S, 'you', 'office', mv.office);
      if (mv.hit) change(S, x, 'body', -mv.hit);
      if (mv.bad && !m.clean && chance(S, mv.bad)) {
        injure(S, x, mv.part || 'back');
        grudge(S, x, 'you', 'hurt');
        accuse(S, 'you', 'reckless', x, 2);
        add(S, 'theyhurt');
      }
      if (mv.style === 'dirty') {
        m.dirty = 1;
        if (p.side === 'face') change(S, 'you', 'over', -2);
        // The referee's looking, or he isn't.
        const eye = { norris: 0.3, dot: 0.12, teddy: 0.03 }[S.card.ref] + (mv.dq - 0.05);
        if (!S.card.cage && S.bribe !== 'you' && chance(S, eye)) {
          add(S, 'caught');
          return end(S, { winner: x, how: 'dq' });
        }
      }
    }
  }
  if (S.card.ref === 'dot' && !S.card.cage && p.body < 12) {
    add(S, 'stopped');
    return end(S, { winner: x, how: 'stop' });
  }
  if (m.phase === 'one') {
    theirTurn(S, 1);
    m.phase = 'two';
  } else {
    theirTurn(S, 2);
    finish(S);
  }
}
// Somebody hits their finish, and then it's up to whoever is underneath.
function finish(S) {
  const m = S.match, b = boutOf(S, 'you');
  m.plan = S.plans[m.x];
  if (m.booked === 'win') {
    m.phase = 'cover';
    const id = me(S).slots.fin, v = preview(S, id);
    m.fin = v.pop;
    m.used.push(id);
    m.meter += v.pop;
    add(S, 'myfin', { id });
  } else if (promised(S, m.x, 'you', 'lie') && keeps(S, m.x)) {
    m.phase = 'gift';
    m.meter += 8;
    add(S, 'gift');
  } else {
    m.phase = 'under';
    m.meter += 7 + work(m.x) * 0.55;
    if (promised(S, m.x, 'you', 'lie')) m.crossed = 1;
    add(S, m.crossed ? 'crossfin' : 'theirfin');
  }
  m.b = b.pos;
}
const edge = (S) => ['work', 'spot', 'trick', 'fin'].reduce((t, k) => t + MOVES[me(S).slots[k]].edge, 0) * 0.55;
export function fightOdds(S, extra = 0) {
  const x = S.match.x;
  return odds(power(S, 'you') + edge(S) + extra + (S.bribe === 'you' ? 10 : 0), power(S, x) + work(x) * 0.5 + (S.bribe === x ? 10 : 0));
}
// What you can do at the end. Each one says what it would mean, and the odds if it turns into a fight.
export function endings(S) {
  const m = S.match, p = me(S), champ = m.title && S.champ === 'you';
  if (m.phase === 'gift') return [{ k: 'take' }, { k: 'refuse' }];
  if (m.phase === 'cover')
    return [{ k: 'cover' }, { k: 'hold' }, ...(!m.title || promised(S, 'you', m.x, 'lie') ? [{ k: 'give' }] : [])];
  const list = [{ k: 'stay' }, { k: 'kick', p: fightOdds(S) }];
  if (p.items.coins) list.push({ k: 'coins', p: fightOdds(S, 18) });
  if (p.items.razor) list.push({ k: 'bleed' });
  if (champ && !S.card.cage) list.push({ k: 'dq' });
  return list;
}
export function last(S, k) {
  const m = S.match, x = m.x, p = me(S);
  const fightIt = (starter, extra = 0) => {
    const win = chance(S, fightOdds(S, extra));
    m.meter += 6;
    add(S, starter === 'you' ? 'ikick' : 'theykick');
    add(S, 'fight');
    change(S, 'you', 'body', win ? -7 : -12);
    change(S, x, 'body', win ? -12 : -7);
    add(S, win ? 'fightwon' : 'fightlost');
    return end(S, { winner: win ? 'you' : x, how: 'shoot', shooter: starter });
  };
  if (k === 'cover' || k === 'hold') {
    if (k === 'hold') {
      m.meter -= 4;
      warm(S, x, 'you', -1);
    }
    if (m.plan === 'shoot') return fightIt(x, k === 'hold' ? 12 : 0);
    add(S, 'three');
    return end(S, { winner: 'you', how: 'pin' });
  }
  if (k === 'give') {
    add(S, 'gave');
    both(S, 'you', x, 2);
    if (!promised(S, 'you', x, 'lie')) oweFavour(S, x, 'you', 'gave');
    return end(S, { winner: x, how: 'shoot', shooter: 'you', gave: 1 });
  }
  if (k === 'take') {
    add(S, 'three');
    m.lay = 1;
    oweFavour(S, 'you', x, 'lie');
    log(S, { k: 'lay', by: x, to: 'you' });
    return end(S, { winner: 'you', how: 'shoot', shooter: x, gave: 1 });
  }
  if (k === 'refuse') {
    add(S, 'refused');
    warm(S, x, 'you', 1);
    return end(S, { winner: x, how: 'pin' });
  }
  if (k === 'stay' || k === 'bleed') {
    if (k === 'bleed') {
      add(S, 'bled');
      m.meter += 13;
      change(S, 'you', 'body', -8);
      if (--p.items.razor < 1) delete p.items.razor;
    }
    add(S, 'mythree');
    return end(S, { winner: x, how: 'pin' });
  }
  if (k === 'dq') {
    // He has to see it.
    const sees = { norris: 1, dot: 0.75, teddy: 0.35 }[S.card.ref];
    if (chance(S, sees)) {
      add(S, 'thrown');
      m.meter -= 8;
      return end(S, { winner: x, how: 'dq', shooter: 'you' });
    }
    add(S, 'unseen');
    add(S, 'mythree');
    return end(S, { winner: x, how: 'pin' });
  }
  if (k === 'coins') {
    delete p.items.coins;
    add(S, 'coins');
    if (!S.card.cage && S.bribe !== 'you' && chance(S, { norris: 0.45, dot: 0.2, teddy: 0.05 }[S.card.ref])) {
      add(S, 'caught');
      return end(S, { winner: x, how: 'dq', shooter: 'you' });
    }
    return fightIt('you', 18);
  }
  return fightIt('you');
}
function end(S, r) {
  const m = S.match, b = boutOf(S, 'you');
  const stars = Math.round(clamp(m.meter, 5, 100) / 10) / 2;
  m.phase = 'over';
  m.res = settleBout(S, b, { ...r, stars });
  const p = me(S);
  // The crowd remembers what it saw last time.
  for (const k in p.used) if (!m.used.includes(k)) p.used[k] = Math.max(0, p.used[k] - 1);
  for (const k of new Set(m.used)) p.used[k] = (p.used[k] || 0) + 1;
}
// What a result does to the two of them. It's the same for you as it is for anybody.
export function settleBout(S, b, { winner, how, stars, shooter, gave }) {
  const loser = winner === b.a ? b.b : b.a, big = SHOWS[S.show - 1].big ? 1.5 : 1;
  const res = { show: S.show, a: b.a, b: b.b, winner, loser, booked: b.win, how, stars, title: !!b.title, pos: b.pos, shooter, gave, scout: S.card.scout };
  for (const id of [b.a, b.b]) {
    const mine = id === 'you', p = S.people[id];
    let over = ((stars - 2.4) * 2.6 + (winner === id ? 1.6 : 0) + (b.pos === 4 ? 1.4 : 0)) * big;
    if (!mine) over = over * 0.5 + (TEMPER[id].over - p.over) * 0.08;
    change(S, id, 'over', over);
    change(S, id, 'body', -T.wear[b.pos] * (TEMPER[id]?.wears || 1) - (b.title && S.champ === id ? 4 : 0));
    change(S, id, 'burn', mine ? T.tired + (S.champ === id ? 4 : 0) : 6);
    if (how === 'shoot' && !gave && winner === id && shooter === id) change(S, id, 'over', 6);
    if (id !== shooter) change(S, id, 'office', id === loser && how === 'pin' ? 3 : 2);
    if (mine && stars >= 3.5) change(S, id, 'office', 2);
    if (!mine) change(S, id, 'office', (TEMPER[id].office - p.office) * 0.1);
  }
  if (shooter) {
    const other = shooter === b.a ? b.b : b.a;
    if (gave) change(S, shooter, 'office', S.asks?.k === 'nephew' ? 2 : -7);
    else {
      change(S, shooter, 'office', how === 'dq' ? -7 : -11);
      change(S, shooter, 'word', how === 'dq' ? -3 : -6);
      S.people[shooter].marks.refused = S.show;
      if (how !== 'dq') accuse(S, shooter, 'shoot', other, 3);
      grudge(S, other, shooter, how === 'dq' ? 'dq' : 'shoot');
      if (promised(S, shooter, other, 'stay')) {
        res.lied = 1;
        change(S, shooter, 'word', -6);
        warm(S, other, shooter, -2);
      }
    }
  } else if (how === 'pin') {
    change(S, loser, 'word', 1);
    if (promised(S, loser, winner, 'stay')) {
      warm(S, winner, loser, 1);
      oweFavour(S, winner, loser, 'stay');
      res.kept = 1;
    }
  }
  if (promised(S, b.win, b.lose, 'lie') && winner === b.win) {
    // Gave their word that they'd lie down, and didn't.
    grudge(S, b.lose, b.win, 'lie');
    accuse(S, b.win, 'word', b.lose, 2);
    log(S, { k: 'lied', by: b.win, to: b.lose });
  }
  if (b.title && (how === 'pin' || how === 'shoot') && winner !== S.champ) crown(S, winner, loser, how, b.vacant);
  S.results.push(res);
  return res;
}
export function crown(S, id, from, how, vacant) {
  if (!vacant && how === 'pin') S.people[from].marks.rematch = S.show + 3;
  if (S.champ) delete S.people[S.champ].marks.stood;
  delete S.people[id].marks.stood;
  S.champ = id;
  S.run = 0;
  S.wonAt = S.show;
  if (id === 'you') me(S).marks.won = 1;
  log(S, { k: 'crown', who: id, from: vacant ? null : from, how });
}
export function simulate(S, b) {
  const L = b.lose, W = b.win, pa = S.people[b.a], pb = S.people[b.b];
  let r = { winner: W, how: 'pin' };
  const lay = promised(S, W, L, 'lie');
  if (lay && keeps(S, W)) r = { winner: L, how: 'shoot', shooter: W, gave: 1 };
  else if (S.plans[L] === 'shoot') {
    const p = odds(power(S, L) + work(L) * 0.5 + (S.bribe === L ? 10 : 0), power(S, W) + work(W) * 0.5 + (S.bribe === W ? 10 : 0));
    r = { winner: chance(S, p) ? L : W, how: 'shoot', shooter: L };
  } else if (b.title && L === S.champ && !S.card.cage && S.card.ref !== 'teddy' && TEMPER[L].loyal < 0.6 && chance(S, 0.35)) r = { winner: W, how: 'dq', shooter: L };
  const m = (work(b.a) + work(b.b)) * 1.2 + (pa.over + pb.over) * 0.17 + b.pos * 1.5 + (roll(S) - 0.5) * 18 - (r.how === 'dq' ? 12 : 0);
  for (const id of [b.a, b.b]) {
    const o = rival(b, id);
    if (TEMPER[id].reckless && chance(S, TEMPER[id].reckless)) {
      injure(S, o, pick(S, ['back', 'knees', 'neck']));
      grudge(S, o, id, 'hurt');
      accuse(S, id, 'reckless', o, 2);
    } else if (receipt(S, id, o)) {
      change(S, o, 'body', -9);
      even(S, id, o);
    }
  }
  return settleBout(S, b, { ...r, stars: Math.round(clamp(m, 8, 98) / 10) / 2 });
}
