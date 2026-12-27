import { agree, collectPrice, giveLift } from './cross.js';
import { CROSS, CAR, PLAYER, partner, tourOf } from './table.js';
import { both, change, even, grudge, isHurt, log, receipt, warm } from './state.js';
import { chance } from './dice.js';
import { disclose } from './dirt.js';

export const trip = S => partner(S) && S.trips?.at(-1);
export function cars(S) {
  // Old friends, the same agent, and the same sense of humour.
  S.pairs ??= [['vic','colt'], ['silk','chip'], ['dutch','presidente']];
}
function record(S, t, who) {
  const p = S.people[who], list = [];
  const add = (k, data = {}) => list.push({ who, k, ...data, date: S.show });
  if (p.packet) add('pills');
  for (const part of Object.keys({ ...p.hurt, ...p.lasting }))
    if (isHurt(S, who, part)) add('report', { part });
  for (const e of S.log) {
    if (e.by !== who || !S.people[e.who] || e.who === 'apollo') continue;
    if (e.k === 'set' && e.lie && !e.out && !e.back) add('lie', { on: e.who, about: e.on, when: e.show });
    if (['buried','pressure'].includes(e.k)) add('page', { on: e.who, when: e.show });
  }
  add('aim', { agenda: { ...p.agenda } });
  const key = ({date, when, ...rest}) => JSON.stringify(rest);
  const fresh = list.find(q => !t.box.some(f => key(f) === key(q)));
  if (fresh) {
    t.box.push(fresh);
    log(S, { k: 'confidence', fact: structuredClone(fresh) });
  }
}
export function split(S, by) {
  const t = trip(S), on = partner(S, by);
  if (by !== PLAYER) giveLift(S,t);
  t.end = S.show;
  t.by = by;
  S.pairs = S.pairs.filter(pair => !pair.includes(by));
  even(S, on, by);
  grudge(S, on, by, 'turn');
  receipt(S,on,by).weight = CROSS.receipt;
  both(S, by, on, -CAR.word);
  change(S, by, 'word', -CAR.word);
  log(S, { k: 'parted', by, who: on });
}
export function sell(S, by, i) {
  const t = trip(S), q = t?.box[i];
  if (!q || q.used || q.who !== partner(S, by)) throw Error('No such confidence');
  q.to = q.on && q.on !== by ? q.on : q.k === 'report' && isHurt(S, q.who, q.part) ? 'doctor' : 'office';
  collectPrice(S,by,q);
  disclose(S, by, q.who, q.k, q, true);
  q.used = S.show;
  split(S, by);
}
function share(S, t) {
  const x = t.x;
  t.rides++;
  t.miles += CAR.miles[(S.show - 1) % CAR.miles.length];
  S.heardFrom = { by: x, to: PLAYER };
  const p = S.people[x];
  if (!p.packet && (p.body < CAR.hurt || Object.values(p.hurt).some(Boolean)) && chance(S, CAR.keeps)) p.packet = S.show;
  if (t.rides % CAR.talk === 0) {
    record(S, t, x);
    record(S, t, PLAYER);
  }
  if (p.side !== S.people[PLAYER].side && chance(S, CAR.heat)) {
    change(S, PLAYER, 'word', -CAR.wrong);
    log(S, { k: 'seenCar', who: x });
    t.seen = S.show;
  }
  const owner = [PLAYER, x].find(id => S.people[id].packet);
  if (owner && !S.stopped) {
    S.stopped = { owner, show: S.show, x };
    if (!t.box.some(q => q.k === 'pills' && q.who === owner)) record(S, t, owner);
    return page(S, 'police');
  }
  const previous = S.trips.slice(0,-1).reduce((n,v)=>n+Math.max(0,v.rides-3),0);
  if (t.rides<=3 || t.rides+previous <= CAR.pages || t.box.some(q => q.date === S.show) || t.seen === S.show) page(S, 'box');
}
export function page(S, k) {
  S.car = k;
  S.stage = 'car';
}
export function journey(S) {
  cars(S);
  const x = S.night.mate, t = trip(S), tour = tourOf(S.show);
  log(S, { k: 'ride', who: x });
  if (t) {
    if (x === t.x) return share(S, t);
    if (S.night.rides.includes(t.x)) {
      t.left++;
      warm(S, t.x, PLAYER, -1);
      log(S, { k: 'leftCar', who: t.x, with: x });
    }
    return;
  }
  if (!x || x === 'apollo' || S.like[x][PLAYER] < 0 || S.trips?.some(v => v.x === x || tourOf(v.end) === tour)) return;
  const rides = S.log.filter(e => tourOf(e.show) === tour && (e.who === x || e.k === 'scene' && e.mate === x));
  const nights = new Set(rides.filter(e => e.k === 'ride' || e.k === 'scene').map(e=>e.show));
  if (!rides.some(e => e.k === 'askedCar') && nights.size >= CAR.ask) {
    log(S, { k: 'askedCar', who: x });
    page(S, 'offer');
  }
}
function stop(S, k) {
  const q = S.stopped, x = q.x;
  const by = q.owner === PLAYER ? x : PLAYER;
  if (by === x) k = chance(S, CAR.cover) ? 'mine' : S.like[x][PLAYER] > 0 ? 'quiet' : 'theirs';
  const misses = k === 'quiet' ? chance(S, CAR.quiet) ? null : q.owner : k === 'mine' ? by : q.owner;
  if (misses) S.people[misses].out = misses === PLAYER ? 1 : 2;
  if (misses === PLAYER) S.people[PLAYER].away = 'police';
  delete S.people[q.owner].packet;
  Object.assign(q, { by, k, misses });
  log(S, { ...q, answer: k, k: 'stopped' });
  if (k === 'mine') both(S, by, q.owner, CAR.wrong);
  page(S, 'result');
}
export function carChoices(S) {
  if (S.car === 'agree') return ['mine','theirs'];
  if (S.car === 'clue') return ['ask','onward'];
  if (S.car === 'offer') return ['yes','no'];
  if (S.car === 'police') return S.stopped.owner === PLAYER ? ['watch'] : ['mine','theirs','quiet'];
  if (S.car === 'box') return ['onward', ...trip(S).box.flatMap((q,i) => q.who !== PLAYER && !q.used ? [String(i)] : [])];
  return ['onward'];
}
export function drive(S, k) {
  if (!carChoices(S).includes(k)) throw Error('Not in this car');
  const x = S.night?.mate, was = S.car;
  S.stage = 'night';
  S.car = null;
  if (['clue','agree','reply'].includes(was)) {
    S.stage=S.eve ? 'eve' : S.carReturn;
    if (was==='agree') agree(S,k==='mine'?PLAYER:partner(S));
    if (k==='ask') page(S,'reply');
  } else if (was === 'offer' && k === 'yes') {
    S.pairs = S.pairs.filter(pair => !pair.includes(x));
    S.pairs.push([PLAYER,x]);
    const t = { x, start: S.show, rides: 0, miles: 0, left: 0, box: [] };
    (S.trips ??= []).push(t);
    share(S, t);
  } else if (was === 'police') stop(S, k);
  else if (was === 'result') page(S, 'box');
  else if (was === 'box' && k !== 'onward') {
    sell(S, PLAYER, Number(k));
    page(S, 'parted');
  }
}
