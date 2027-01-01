// After the bell: getting paid, the people you owe, where you sleep, who you ride with, and what happens on the way.
import { cars, journey } from './car.js';
import { BURNOUT, CAR, room, fuel, partner } from './table.js';
import { papers } from './dirt.js';
import { DIRT } from './table.js';
import { between, chance, clamp, pick, roll, shuffle } from './dice.js';
import { PLAYER, npcs, SHOWS, T } from './table.js';
import { dueBack, fits, road, short } from './later.js';
import {
  accuse, both, change, heal, debt, even, grudge, injure, log, me, oweFavour, receipt, settle
} from './state.js';
import { overnight, whereTonight } from '../seats/mind.js';
import { SCENES } from './scenes.js';
import { bedtime, take } from './lots.js';
import { GOODS } from './shop.js';
import { has, lost, nightly, PERK } from './debts.js';
import { openLate, openYard, wildBurnDue, wildMorning } from './wild.js';
import { beltEnvelope, beltRecovery, putBeltDown } from './bag.js';
import { studioBonus } from './studio.js';

export function wages(S) {
  const r = S.results.find((q) => q.show === S.show && (q.a === 'you' || q.b === 'you'));
  if (!r) {
    const w = { total: 0 };
    beltEnvelope(S, PLAYER, w);
    return w;
  }
  if (has(S, 'you', 'parents')) change(S, 'you', 'over', PERK.parents.over);
  const big = SHOWS[S.show - 1].big ? T.big : 1, p = me(S);
  const w = { base: Math.round(T.pay[r.pos] * big), stars: Math.round(r.stars * T.star * big), champ: S.champ === 'you' ? T.champ : 0, pictures: 0, dock: 0 };
  if (p.items.pictures) {
    w.pictures = Math.max(3, Math.round(p.over / 5));
    if (--p.items.pictures < 1) delete p.items.pictures;
  }
  if (r.shooter === 'you' && !r.gave && !r.quiet) w.dock = -Math.round(w.base / 2);
  beltEnvelope(S, PLAYER, w);
  const extra = studioBonus(S, PLAYER, w);
  if (extra) w.studio = extra;
  w.total = w.base + w.stars + w.champ + w.pictures + w.dock + extra;
  if (r.shooter === PLAYER && r.short) w.total += w.fine = -Math.min(w.total, r.short);
  if (lost(S, 'you', 'ex')) w.total += w.half = -Math.round(w.total * PERK.ex.half);
  beltRecovery(S, PLAYER, r, w);
  change(S, 'you', 'cash', w.total);
  return w;
}
export function openNight(S) {
  S.night = { ...whereTonight(S), id: 'you', step: 'where' };
  openYard(S, PLAYER);
}
// How you'd wake up after each, before anything happens on the road. The screen shows this, so it has to be right.
export function wakeUp(S, k) {
  const p = me(S), pill = p.pilled ? T.pill.after - p.pills * 5 : 0, c = (n) => clamp(n, 0, 100), more = bedtime(p, k);
  const bedBurn = c(p.burn + easeOf(S, k) + more.ease + nightly(S, 'you').burn);
  const morningBurn = c(c(bedBurn + (p.pilled ? 8 : 0)) + wildBurnDue(S));
  return {
    body: c(c(p.body + T.heal[k] + more.heal + nightly(S, 'you').body) + pill - (p.strapped === S.show ? DIRT.strap : 0)),
    burn: c(morningBurn + (p.dog ? GOODS.dog.ease : 0))
  };
}
// A night at the bar is less of a rest when you can't have what everybody else is having.
const easeOf = (S, k) => -BURNOUT.rest + (partner(S) ? -CAR.ease : 0) + (k === 'bar' && S.burden === 'drink' && !lost(S, 'you', 'drink') ? T.sober : T.ease[k]);
export function sleep(S, k) {
  const p = me(S), n = S.night;
  if (p.dog && k === 'motel') throw new Error('Not with a dog');
  if (k === 'beltDesk') {
    putBeltDown(S, PLAYER);
    k = 'motel';
  }
  n.where = k;
  change(S, 'you', 'cash', -(n.beltDesk ?? room(S, k)));
  const more = bedtime(p, k), extra = nightly(S, 'you');
  change(S, 'you', 'body', T.heal[k] + more.heal + extra.body);
  change(S, 'you', 'burn', easeOf(S, k) + more.ease + extra.burn);
  if (p.strapped === S.show) change(S, n.id, 'body', -DIRT.strap);
  if (more.own === 'blanket') take(p, 'blanket');
  n.snug = more.own;
  p.hung = 0;
  if (k === 'bar') {
    p.hung = 1;
    n.with = shuffle(S, n.bar).slice(0, 3);
    for (const x of n.with) both(S, 'you', x, 1);
  }
  // Three of them have room. Somebody from the bar offers first.
  const pool = shuffle(S, npcs(S).filter((x) => !S.people[x].out && !(receipt(S, x, 'you') && S.like[x].you < -1)));
  const first = pool.filter((x) => n.with?.includes(x) || S.like[x].you >= 2 || dueBack(S, { ...n, mate: x }).length);
  n.rides = [...new Set([...first, ...pool])].slice(0, 3);
  // And now and then the only seat left is next to somebody who can't stand you.
  const foe = npcs(S).find((x) => !S.people[x].out && !pool.includes(x));
  if (foe && chance(S, 0.5)) n.rides[Math.min(2, n.rides.length)] = foe;
  cars(S);
  const mate = partner(S);
  if (mate && !S.people[mate].out) n.rides = [...new Set([mate, ...n.rides])].slice(0, 3);
  const t=S.trips?.at(-1);
  if(t?.lift && t.end===S.show) n.rides=[...new Set([t.lift,...n.rides])].slice(0,3);
  n.step = 'ride';
  openLate(S, PLAYER);
}
export const crossed = (S, x) => S.people[x].side !== me(S).side;
export function ride(S, x) {
  const n = S.night, id = (n.id ??= 'you');
  n.mate = x === 'alone' ? null : x;
  // No money for petrol means that somebody else pays, or that you push.
  const broke = short(S, n.mate);
  if (broke && !n.mate) change(S, id, 'body', -6);
  change(S, id, 'cash', -fuel(S, n.mate));
  if (n.mate) {
    if (!broke) both(S, id, x, 1);
    change(S, id, 'burn', -2);
  }
  journey(S);
  n.scene = choose(S);
  if (SCENES[n.scene].who && SCENES[n.scene].who !== 'mate') n.cast = SCENES[n.scene].who;
  S.seen.push(n.scene);
  n.step = 'scene';
}
// A babyface and a heel in the same car is a story waiting for somebody to see it.
function choose(S) {
  const n = S.night, m = n.mate;
  const risky = (m && crossed(S, m)) || (n.where === 'bar' && n.with.some((x) => crossed(S, x)));
  const all = Object.keys(SCENES).filter((k) => fits(S, n, k)), list = all.filter((k) => !SCENES[k].kayfabe);
  const seen = all.filter((k) => SCENES[k].kayfabe);
  if (risky && seen.length && chance(S, 0.42)) return pick(S, seen);
  // Something that you started comes back first. Then whatever's between you and whoever is in the car.
  const back = dueBack(S, n), between = list.filter((k) => SCENES[k].between);
  if (back.length && chance(S, 0.75)) return pick(S, back);
  if (between.length && chance(S, 0.45)) return pick(S, between);
  // Then the ones about them, and the ones about where you slept.
  const rest = list.filter((k) => !SCENES[k].between), near = rest.filter((k) => SCENES[k].mate || SCENES[k].where);
  return near.length && chance(S, 0.7) ? pick(S, near) : rest.length ? pick(S, rest) : 'quiet';
}
export function scene(S, i) {
  const n = S.night, s = SCENES[n.scene], c = s.choices[i];
  if (road(S, c)) throw new Error('You can’t afford that');
  const lucky = c.odds === undefined ? null : chance(S, c.odds);
  const fx = { ...c.fx, ...(lucky === null ? {} : lucky ? c.win : c.lose) };
  n.answer = i;
  n.lucky = lucky;
  log(S, { k: 'scene', scene: n.scene, i, lucky, mate: n.mate });
  apply(S, fx, n.mate, n);
}
export function apply(S, fx, mate, n = {}) {
  const cast = (x) => (x === 'mate' ? mate : x === 'bar' ? n.with?.[0] : x);
  for (const k of ['over', 'office', 'word', 'body', 'burn', 'cash']) if (fx[k]) change(S, 'you', k, fx[k]);
  for (const [x, d] of Object.entries(fx.like || {})) if (cast(x)) both(S, 'you', cast(x), d);
  if (fx.owed && cast(fx.owed)) oweFavour(S, cast(fx.owed), 'you', 'road');
  if (fx.owe && cast(fx.owe)) oweFavour(S, 'you', cast(fx.owe), 'road');
  if (fx.receipt && cast(fx.receipt)) grudge(S, cast(fx.receipt), 'you', 'road');
  if (fx.even) even(S, cast(fx.even), n.id);
  // They pay you back what they've got, or you let them off.
  if (fx.collect || fx.forgive) {
    const x = cast(fx.collect || fx.forgive), owed = debt(S, x, n.id);
    if (fx.collect) {
      change(S, x, 'cash', -owed);
      change(S, n.id, 'cash', owed);
    }
    settle(S, x, n.id);
  }
  if (fx.taught) S.people[fx.taught].taught = S.show;
  if (fx.ask && mate) S.heardFrom = { by: mate, to: n.id };
  if (fx.pills) { me(S).packet = S.show; me(S).pills += fx.pills; }
  if (fx.hurt) injure(S, 'you', fx.hurt, 2);
  if (fx.charge) accuse(S, 'you', fx.charge, mate === 'dutch' ? 'birdie' : 'dutch', 2);
  if (fx.bill) S.bills.push({ who: fx.bill, n: between(S, 22, 34), due: S.show + 2, i: 0 });
  if (fx.out && me(S).items.card) {
    take(me(S), 'card');
    log(S, { k: 'bailed', who: n.id });
  } else if (fx.out) {
    me(S).out = 1;
    log(S, { k: 'cell', who: 'you' });
  }
  if (fx.mateBody && mate) change(S, mate, 'body', fx.mateBody);
  if (fx.mateOver && mate) change(S, mate, 'over', fx.mateOver);
}
export function morning(S) {
  const p = me(S);
  papers(S);
  overnight(S);
  if (p.pilled) {
    p.pilled = 0;
    change(S, 'you', 'body', T.pill.after - p.pills * 5);
    change(S, 'you', 'burn', 8);
    // Taken often enough, one morning you don't wake up in time.
    if (p.pills >= 3 && chance(S, 0.15 * (p.pills - 1))) {
      p.out = 1;
      p.slept = 1;
      log(S, { k: 'slept', who: 'you' });
    }
  }
  heal(p, S.night?.where === 'motel' ? 1 : S.show % 2);
  if (p.crew) p.crew--;
  wildMorning(S, PLAYER);
}
