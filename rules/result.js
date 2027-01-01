import { attempt } from './tricks.js';
import { advantage } from './dirt.js';
// What a result does to the two people in it, and to the belt. It's also how every match that you aren't in gets settled.
import { officiate } from './guest.js';
import { arrive, grantOdds } from './apollo.js';
import { chance, clamp, pick, roll } from './dice.js';
import { climbOdds, roofless } from './special.js';
import { contest, consequences, giveOffice, officeCost, usedChair } from './office.js';
import { OFFICE, YEAR, EVE, FALLS, ROPE, seats, SHOWS, STIR, T } from './table.js';
import { MOVES } from './moves.js';
import { STRAIN, TEMPER } from '../seats/temper.js';
import { accuse, careless, change, grudge, injure, log, me, odds, oweFavour, power, promised, warm, wrestleHurt } from './state.js';
import { rival } from './booker.js';
import { keeps } from '../seats/mind.js';
import { welcome, reception } from './halls.js';
import { COACH } from './shop.js';
import { pair } from './stir.js';
import { simWork, workAdjust } from './work.js';
import { beltPenalty } from './bag.js';

export function effort(S, id) {
  const p = S.people[id], part = p.fin ? MOVES[p.fin].part : STRAIN[id];
  if (!p.lasting?.[part]) return 1;
  if (chance(S, T.lasting.slip)) injure(S, id, part);
  return T.lasting.less;
}
const work = (id) => TEMPER[id].work;
// What a result does to the two of them. It's the same for you as it is for anybody.
export function settleBout(S, b, result) {
  officiate(S, b, result);
  const { winner, how, stars, shooter, gave, ...more } = result;
  const loser = b.third ? more.on : winner === b.a ? b.b : b.a, big = SHOWS[S.show - 1].big ? 1.5 : 1;
  const res = { show: S.show, a: b.a, b: b.b, winner, loser, booked: b.win, how, stars, title: !!b.title, pos: b.pos, shooter, gave, scout: S.card.scout, ...more };
  if (b.qualifier) {
    res.qualifier = true;
    S.people[winner].marks.summer = S.show;
  }
  if (b.third) {
    res.third = b.third;
    if (b.title && S.champ && ![winner, loser].includes(S.champ)) {
      res.claim = S.champ;
      S.people[S.champ].marks.rematch = S.show + 3;
      log(S, { k: 'claim', who: S.champ, by: winner });
    }
  }
  // As it was tonight. They might have learnt a new finisher by the time anybody reads this, or lost the belt.
  res.fin = S.people[winner].slots?.fin || S.people[winner].fin || null;
  const penalty = ['dq', 'count'].includes(how);
  if (penalty && S.show !== YEAR && b.title && loser === S.champ) res.held = 1;
  for (const id of [b.a, b.b, b.third].filter(Boolean)) {
    const p = S.people[id];
    const rawOver = ((stars - 2.4 - Math.max(0, p.over - 45) / T.expect) * 2.6 + (winner === id ? 1.6 : 0) + (b.pos === 4 ? 1.4 : 0)) * big;
    const rawWear = T.wear[b.pos] * (TEMPER[id]?.wears || 1) + (b.title && S.champ === id ? 4 : 0);
    const { over, wear } = workAdjust(S, b, id, rawOver, rawWear);
    if (more.kind !== 'quit' || how !== 'stop' || id !== loser) change(S, id, 'over', over);
    change(S, id, 'body', -wear);
    change(S, id, 'burn', T.tired + (S.champ === id ? 4 : 0));
    if (how === 'shoot' && !gave && winner === id && shooter === id) change(S, id, 'over', 6);
    if (id !== shooter) change(S, id, 'office', id === loser && how === 'pin' ? 3 : 2);
    if (stars >= 3.5) change(S, id, 'office', 2);
    reception(S, id, res);
  }
  if (shooter) {
    const other = b.third ? (shooter === b.win ? b.lose : b.win) : shooter === b.a ? b.b : b.a;
    if (gave) change(S, shooter, 'office', giveOffice(S, more.laid));
    else {
      const soft = ['dq', 'count', 'climb', 'corner'].includes(how); // nobody was made to look at the lights
      officeCost(S, shooter, more.quiet ? -ROPE.quiet : soft ? OFFICE.soft : OFFICE.hardCost, res);
      beltPenalty(S, shooter, res);
      if (!more.quiet) {
        change(S, shooter, 'word', soft ? -3 : -6);
        S.people[shooter].marks.refused = S.show;
        S.people[shooter].marks.times = (S.people[shooter].marks.times || 0) + 1;
      }
      if (!soft) accuse(S, shooter, b.third ? 'wrongFall' : 'shoot', other, 3);
      if (!(other === 'apollo' && winner === shooter && more.hands?.length) && how !== 'climb' && how !== 'corner') grudge(S, other, shooter, penalty ? 'dq' : 'shoot');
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
  if (promised(S, b.win, b.lose, 'lie') && winner === b.win && how !== 'tag') {
    // Gave their word that they'd lie down, and didn't.
    grudge(S, b.lose, b.win, 'lie', promised(S, b.win, b.lose, 'lie').n);
    accuse(S, b.win, 'word', b.lose, 2);
    log(S, { k: 'lied', by: b.win, to: b.lose });
  }
  if (b.title && how === 'stop' && S.champ === loser) res.dethroned = true;
  if (b.title && (!penalty || b.vacant || S.show === YEAR) && winner !== S.champ) crown(S, winner, S.champ || loser, how, b.vacant);
  // The champion's shoulders were down, and it wasn't for the belt. With four of them in it, it might not be the two who were booked.
  const [by, on] = how === 'tag' ? [more.by, more.on] : ['pin', 'shoot'].includes(how) ? [winner, loser] : [];
  if (!b.title && on && on === S.champ) {
    S.people[by].marks.pinned = { who: on, show: S.show };
    if (!more.tagged) log(S, { k: 'pinned', by, on });
  }
  consequences(S, b, res);
  S.results.push(res);
  return res;
}
export function crown(S, id, from, how, vacant) {
  if (!vacant && how !== 'shoot') S.people[from].marks.rematch = S.show + 3;
  if (S.champ) delete S.people[S.champ].marks.stood;
  delete S.people[id].marks.stood;
  // A shot that the old champion had promised went with the belt.
  for (const x of seats(S)) {
    const m = S.people[x].marks;
    if (m.said && x !== id) m.gone = { by: m.said, show: S.show };
    delete m.said;
  }
  S.champ = id;
  S.run = 0;
  S.wonAt = S.show;
  if (id === 'you') me(S).marks.won = 1;
  log(S, { k: 'crown', who: id, from: vacant ? null : from, how });
}
export function simulate(S, b) {
  const L = b.lose, W = b.win, pa = S.people[b.a], pb = S.people[b.b];
  for (const id of [W, L]) wrestleHurt(S, id);
  let r = { winner: W, how: 'pin' };
  const help = W === 'apollo' ? arrive(S, b) : null;
  const lay = promised(S, W, L, 'lie');
  if (!b.contract && lay && keeps(S, W)) r = { winner: L, how: 'shoot', shooter: W, gave: 1 };
  else if (S.plans[L] === 'shoot' && roofless(S, b.title)) r = { winner: chance(S, climbOdds(S, L, W)) ? L : W, how: 'climb', shooter: L };
  else if (S.plans[L] === 'shoot') {
    const p = odds(power(S, L) + advantage(S, L, W) + work(L) * 0.5 + (b.enforcer ? OFFICE.lift : -(S.people[L].marks.times || 0) * T.ready) + (S.bribe === L ? 10 : 0), power(S, W) + advantage(S, W, L) + work(W) * 0.5 - (S.people[W].marks.times || 0) * T.ready + (S.bribe === W ? 10 : 0));
    r = { winner: chance(S, b.enforcer ? contest(p) : help ? grantOdds(help, p) : p) ? L : W, how: 'shoot', shooter: L };
  } else if (!b.noDQ && !b.third && !usedChair(S, L) && S.show !== YEAR && !S.card.guest && b.title && !b.contract && !S.card.falls && L === S.champ && !S.card.cage && S.card.ref !== 'teddy' && TEMPER[L].loyal < 0.6 && chance(S, 0.35)) r = { winner: W, how: 'dq', shooter: L, chair: true };
  if (S.show === YEAR && b.title && S.trick?.by === L && !r.gave) r = attempt(S,L,W,S.trick.k);
  if (b.title && S.card.falls) {
    const other = rival(b, r.winner);
    r.kind = 'falls';
    r.pins = chance(S, FALLS.sweep) ? [r.winner, r.winner] : [other, r.winner, r.winner];
    for (const id of [W, L]) change(S, id, 'body', FALLS.long);
  }
  const m = (work(W) * effort(S, W) + work(L)) * 1.2 + (pa.over + pb.over) * 0.17 + b.pos * 1.5 + (welcome(S, b.a) + welcome(S, b.b)) / 2 + ([b.a, b.b].includes(S.coach) ? COACH.noise : 0) + (roll(S) - 0.5) * 18 - (r.how === 'dq' ? 12 : 0);
  for (const id of [b.a, b.b]) {
    const o = rival(b, id);
    if (pair(S, id, o)) change(S, id, 'body', -STIR.hurt);
    if (careless(S, id) && chance(S, careless(S, id))) {
      injure(S, o, pick(S, ['back', 'knees', 'neck']));
      grudge(S, o, id, 'hurt');
      accuse(S, id, 'reckless', o, 2);
    }
  }
  simWork(S, b);
  return settleBout(S, b, { ...r, ...help, stars: Math.round(clamp(m, 8, 98) / 10) / 2 });
}
