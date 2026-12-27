import { checkCall, decide } from './requests.js';
import { advice } from './tricks.js';
import { saveAim } from './history.js';
import { collect } from './chase.js';
import { calls, pickSide } from './guest.js';
import { close, turnPage } from './year.js';
import { leave, recruit } from './apollo.js';
import { PLAYER, seats, SHOWS, T, YEAR } from './table.js';
import { change, me, newYear } from './state.js';
import { book, boutOf, makeLine, place, rival } from './booker.js';
import { plan } from '../seats/mind.js';
import { endings, last, round, startMatch } from './match.js';
import { simulate } from './result.js';
import { offers, talk } from './talk.js';
import { booker, buy, mic, pill, referee, swap } from './backstage.js';
import { approach, replies, reply } from './approach.js';
import { plead, session } from './court.js';
import { aims, more, nextTour, rest, restOff, somebodyTurns, turnNow } from './tours.js';
import { coach, openEnvelopes, photo, rehome, seal, walkies, wound } from './lots.js';
import { cameOf } from './stir.js';
import { dueNow, firstBills, funeral, payBill, settleUp } from './debts.js';
import { royal, royalTonight, silentRoyal, startRoyal } from './royal.js';
import { missed } from './missed.js';
import { morning, openNight, ride, scene, sleep, wages } from './night.js';
import { open, strip } from './card.js';
export { strip };

export const newGame = (setup) => {
  const S = newYear(setup);
  firstBills(S, 'you');
  cars(S);
  open(S);
  return S;
};
function bell(S, id) {
  if (S.card.guest && boutOf(S, id).title) {
    for (const b of S.card.bouts.slice(0, -1)) {
      simulate(S, b);
      b.done = true;
    }
    pickSide(S);
  }
  startMatch(S, id);
  S.stage = 'match';
}
function others(S, me = 'you') {
  for (const b of S.card.bouts) if (b.a !== me && b.b !== me && !b.done) simulate(S, b);
  if (royalTonight(S)) silentRoyal(S, me);
  cameOf(S);
  settleCar(S);
  somebodyTurns(S);
  for (const id of seats(S)) if (S.people[id].turning) turnNow(S, id);
  if (S.champ) {
    S.people[S.champ].nights++;
    S.run++;
  }
  openEnvelopes(S);
  S.pay = wages(S);
  settleUp(S, me);
  checkCall(S);
  S.line = makeLine(S);
  S.stage = 'after';
  outside(S, me);
  if (!S.returning) for (const b of S.card.bouts) if (collect(S, b)) break;
}
function back(S) {
  Object.assign(me(S), { out: 0, slept: 0, away: null });
  others(S);
}
function afterwards(S) {
  S.court = session(S);
  S.stage = S.court ? 'court' : 'bills';
  if (!S.court) bills(S);
}
function bills(S) {
  S.stage = me(S).terms?.funeral ? 'funeral' : dueNow(S) ? 'bill' : SHOWS[S.show - 1].big ? 'end' : 'night';
  if (S.stage === 'end') saveAim(S, PLAYER);
  if (S.stage === 'end' && S.show === YEAR) close(S);
  else if (S.stage === 'end') leave(S);
  if (S.stage === 'night') openNight(S);
}
// The booker makes the next card before you've gone to bed, so the last thing you hear about tonight is who you've got tomorrow.
function dawn(S) {
  const { scene, mate, with: bar, answer, lucky } = S.night;
  next(S);
  S.eve = { scene, mate, with: bar, answer, lucky, to: S.stage };
  S.stage = 'eve';
  beforeEve(S);
}
function next(S) {
  morning(S);
  // A month between Kettle Point and Halloway. Everyone gets the same rest.
  if (S.show === T.december.from) for (const x of seats(S)) change(S, x, 'body', T.december.rest);
  walkies(S);
  S.show++;
  S.night = null;
  open(S);
}
export function sitOut(S) {
  me(S).out = 1;
  if (S.champ === 'you') strip(S);
  change(S, 'you', 'over', -4);
  book(S);
  wound(S);
  plan(S);
  if (S.people.apollo) {
    S.vows = (S.vows || []).filter(v => !v.asked);
    S.did = {};
    recruit(S, PLAYER);
  }
  S.log = S.log.filter(e => e.k !== 'keptWord' || e.show !== S.show || e.to !== PLAYER);
  S.asks = null;
}

import { beforeEve, settleCar } from './cross.js';
import { cars, drive } from './car.js';
import { answer, inside, outside } from './receipts.js';

export function act(S, a, id = 'you') {
  S.delta = null;
  if (a.do === 'ok' && S.said) {
    S.said = null;
    if (S.stage === 'bill' || S.stage === 'funeral') bills(S);
    if (S.stage === 'missed') back(S);
    if (S.stage === 'approach') S.stage = 'back';
    return S;
  }
  S.said = null;
  if (S.year) { turnPage(S, a, id); return S; }
  switch (S.stage + '.' + a.do) {
    case 'notice.ok': S.stage = S.request.to; break;
    case 'request.answer':
      decide(S,a.k);
      if (a.k === 'school') {
        sitOut(S);
        S.stage = 'missed';
      }
      break;
    case 'doctor.pill':
      pill(S);
      S.stage = 'town';
      break;
    case 'doctor.strap':
      change(S, 'you', 'body', 6);
      me(S).strapped = S.show;
      change(S, id, 'word', 2);
      S.stage = 'town';
      break;
    case 'town.out':
    case 'doctor.out':
      sitOut(S);
      S.stage = 'missed';
      break;
    case 'missed.ok':
      back(S);
      break;
    case 'missed.pass':
      missed(S, id, a.k);
      break;
    case 'town.in':
      S.stage = S.asks ? 'approach' : 'back';
      break;
    case 'approach.reply':
      if (!replies(S, S.asks).includes(a.v)) throw new Error('Not that answer');
      reply(S, id, a.v);
      break;
    case 'back.talk':
      // Telling somebody something only takes a minute. You can do it once a night.
      if (!['truth', 'tale'].includes(a.k)) {
        if (S.time < 1) throw new Error('No time left');
        S.time--;
      }
      if (a.k === 'photo') photo(S, id, a.who);
      else talk(S, a.who, a.k, id);
      break;
    case 'back.booker':
      if (S.time < 1) throw new Error('No time left');
      S.time--;
      booker(S, a.k);
      break;
    case 'back.mic':
      if (S.time < 1) throw new Error('No time left');
      S.time--;
      mic(S, a.k);
      break;
    case 'back.watch': advice(S,id,a.k); break;
    case 'back.ref':
      if (S.time < 1) throw new Error('No time left');
      S.time--;
      referee(S);
      break;
    case 'back.buy':
      buy(S, a.item);
      break;
    case 'back.bid':
      seal(S, id, a.n);
      break;
    case 'back.coach':
      coach(S, id);
      break;
    case 'back.dog':
      rehome(S, id);
      break;
    case 'back.swap':
      swap(S, a.move);
      break;
    case 'back.pill':
      pill(S);
      break;
    case 'back.bell':
      if (S.card.guest?.offer) {
        S.asks = { who: 'office', k: 'shirt' };
        S.stage = 'approach';
      } else bell(S, id);
      break;
    case 'match.round':
      if (['over', 'under', 'cover', 'gift'].includes(S.match.phase)) throw new Error('No more moves');
      {
        const first = ['one', 'arm'].includes(S.match.phase);
        round(S, a.k, id);
        if (first) inside(S, id);
      }
      break;
    case 'receipt.answer':
      answer(S, id, a.k);
      break;
    case 'match.last':
      if (!['under', 'cover', 'gift'].includes(S.match.phase) || !endings(S, id).some(o => o.k === a.k)) throw new Error('No such finish');
      last(S, a.k, id);
      break;
    case 'match.ok':
      if (S.match.phase !== 'over') throw new Error('It isn’t over');
      if (S.card.bouts.some(b=>b.road && !b.done && !b.title) && S.card.bouts.at(-1).title && [S.card.bouts.at(-1).a,S.card.bouts.at(-1).b].includes(id)) {
        S.card.bouts.find(b=>b.road).done=true;
        bell(S,id);
      } else if (S.card.guest?.ref === id) S.stage = 'shirt';
      else if (!royalTonight(S)) others(S);
      else {
        startRoyal(S, id);
        S.stage = 'royal';
      }
      break;
    case 'shirt.count':
      if (!calls(S).includes(a.k)) throw new Error('No such count');
      S.card.guest.call = a.k;
      others(S);
      break;
    case 'royal.do':
      royal(S, id, a.k);
      break;
    case 'royal.ok':
      if (!S.royal.done) throw new Error('It isn’t over');
      others(S);
      break;
    case 'after.ok': {
      const t = S.trips?.at(-1);
      if (t?.end === S.show && (t.by === t.x || t.broken)) S.stage = 'parting';
      else afterwards(S);
      break;
    }
    case 'parting.ok':
      afterwards(S);
      break;
    case 'court.plead':
      plead(S, a.k);
      break;
    case 'court.ok':
      S.court = null;
      bills(S);
      break;
    case 'bill.pay':
      payBill(S, a.k, id);
      break;
    case 'funeral.go':
    case 'funeral.stay':
      funeral(S, id, a.do === 'go');
      break;
    case 'car.drive': drive(S, a.k); break;
    case 'night.sleep':
      sleep(S, a.k);
      break;
    case 'night.ride':
      ride(S, a.who);
      break;
    case 'night.scene':
      scene(S, a.i);
      dawn(S);
      break;
    case 'eve.ok':
      S.stage = S.eve.to;
      S.eve = null;
      break;
    case 'night.ok': // only for a year that was saved before there was an eve
      next(S);
      break;
    case 'end.on': {
      if (!more(S)) throw new Error('That tour isn’t built yet');
      saveAim(S, id);
      const was = { ...me(S) };
      nextTour(S);
      S.delta = Object.fromEntries(['over', 'office', 'word', 'body', 'burn'].map((k) => [k, me(S)[k] - was[k]]).filter(([, d]) => d));
      firstBills(S, id);
      S.stage = 'home';
      break;
    }
    case 'home.rest':
      if (restOff(S, id, a.k)) throw new Error('Not that one');
      rest(S, id, a.k);
      S.aims = aims(S, id);
      S.stage = 'aim';
      break;
    case 'aim.keep':
      me(S).agenda = S.aims[a.i];
      S.aims = null;
      open(S);
      S.carReturn = S.stage;
      beforeEve(S);
      break;
    default:
      throw new Error('Not now: ' + S.stage + '.' + a.do);
  }
  return S;
}
export { offers, place, rival };
