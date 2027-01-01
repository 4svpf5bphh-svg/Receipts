import { agree, collectPrice, giveLift } from './cross.js';
import { CROSS, CAR, CAR_HELP, PLAYER, partner, tourOf } from './table.js';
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
  add('aim', { agenda: { ...p.agenda }, ...(target(p.agenda) ? { on: p.agenda.who } : {}) });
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
const target = a => ['receipt','stop'].includes(a?.k) ? a.who : undefined;
export function canTell(S, by, q) {
  if (!q || q.used || q.who !== partner(S, by)) return false;
  if (q.k !== 'aim') return true;
  const on = target(q.agenda);
  return !!on && on !== by && !!S.people[on];
}
export function sell(S, by, i) {
  const t = trip(S), q = t?.box[i];
  if (!canTell(S, by, q)) throw Error('No such confidence');
  if (q.k === 'aim') q.on = target(q.agenda);
  q.to = q.on && q.on !== by ? q.on : q.k === 'report' && isHurt(S, q.who, q.part) ? 'doctor' : 'office';
  collectPrice(S,by,q);
  disclose(S, by, q.who, q.k, q, true);
  q.used = S.show;
  split(S, by);
}
// Store the page when they ride. Opening a save or reading the box costs no story.
function conversation(S, t) {
  const fresh = t.box.filter(q => q.date === S.show);
  const pages = t.pages = [];
  const home = CAR_HELP.chance && t.rides >= CAR_HELP.rides && !t.home;
  if (home) t.home = S.show;
  if (t.rides === 1) pages.push(0);
  if (!t.confided && fresh.some(q => q.who === t.x)) {
    t.confided = S.show;
    pages.push(1);
  }
  if (t.learnt < S.show && !t.answered) {
    t.answered = S.show;
    pages.push(2);
  }
  if (fresh.some(q => q.who === PLAYER)) t.learnt ??= S.show;
  if (!pages.length && (S.roadLines || 0) < CAR.pages) {
    S.roadLines = (S.roadLines || 0) + 1;
    t.line = S.roadLines;
  } else delete t.line;
  return home || pages.length || t.line || fresh.length || t.seen === S.show;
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
  const stop = owner && !S.stopped;
  if (stop) {
    S.stopped = { owner, show: S.show, x, ...(S.people[owner].packetKind ? { kind: S.people[owner].packetKind } : {}) };
    if (!t.box.some(q => q.k === 'pills' && q.who === owner)) record(S, t, owner);
  }
  const read = conversation(S, t);
  if (stop) page(S, 'police');
  else if (read) page(S, 'box');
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
  delete S.people[q.owner].packetKind;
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
  if (S.car === 'box') return ['onward', ...trip(S).box.flatMap((q,i) => canTell(S, PLAYER, q) ? [String(i)] : [])];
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
