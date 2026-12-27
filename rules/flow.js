// One night after another. Everything that anybody does goes through act(), so that a phone, a test and a friend's phone all play the same game.
import { barred } from './dirt.js';
import { calls, pickSide } from './guest.js';
import { stale } from './chase.js';
import { close, turnPage } from './year.js';
import { leave, recruit } from './apollo.js';
import { PLAYER, seats, SHOWS, T, YEAR } from './table.js';
import { change, fit, log, me, newYear } from './state.js';
import { book, boutOf, makeLine, place, rival } from './booker.js';
import { plan, politics } from '../seats/mind.js';
import { endings, last, round, startMatch } from './match.js';
import { simulate } from './result.js';
import { offers, talk } from './talk.js';
import { booker, buy, mic, pill, referee, swap } from './backstage.js';
import { approach, replies, reply } from './approach.js';
import { plead, session } from './court.js';
import { aims, more, nextTour, rest, restOff, somebodyTurns, turnNow } from './tours.js';
import { tip } from './later.js';
import { coach, openEnvelopes, openTin, photo, rehome, seal, spendThings, walkies, wound } from './lots.js';
import { cameOf } from './stir.js';
import { doctorAt, dueNow, firstBills, funeral, payBill, settleUp } from './debts.js';
import { royal, royalTonight, silentRoyal, startRoyal } from './royal.js';
import { missed } from './missed.js';
import { morning, openNight, ride, scene, sleep, wages } from './night.js';

export const newGame = (setup) => {
  const S = newYear(setup);
  firstBills(S, 'you');
  open(S);
  return S;
};
// The start of a show: the booker makes the card, and everybody makes their minds up.
function open(S) {
  S.royal = null;
  if (S.vows) S.vows = S.vows.filter(v => !v.asked || v.show >= S.show);
  S.kept = {};
  S.did = {};
  S.heard = null;
  S.mic = null;
  S.promises = S.promises.filter((p) => p.show >= S.show);
  // A champion who can't get there, or can't stand up, isn't the champion.
  if (S.champ && (!fit(S, S.champ) || barred(S, S.champ))) strip(S);
  if (S.champ && S.run) change(S, S.champ, 'office', -stale(S));
  if (S.finalist && barred(S, S.finalist)) {
    S.withdrawn = S.finalist;
    S.finalist = null;
  }
  book(S);
  spendThings(S);
  plan(S);
  politics(S);
  recruit(S, PLAYER);
  tip(S);
  openTin(S);
  const p = me(S);
  S.time = p.terms?.late === S.show ? 1 : Math.max(1, T.things - (p.crew ? T.crew : 0));
  if (boutOf(S, 'you')) {
    S.asks = approach(S, 'you');
    S.stage = p.body < doctorAt(S, 'you') ? 'doctor' : 'town';
  } else {
    S.asks = null;
    S.stage = 'missed';
  }
}
export function strip(S) {
  const was = S.champ;
  log(S, { k: 'stripped', who: was });
  S.lost = { who: was, show: S.show, report: !!barred(S, was) };
  S.champ = null;
  S.run = 0;
  change(S, was, 'office', -8);
}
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
  somebodyTurns(S);
  for (const id of seats(S)) if (S.people[id].turning) turnNow(S, id);
  if (S.champ) {
    S.people[S.champ].nights++;
    S.run++;
  }
  openEnvelopes(S);
  S.pay = wages(S);
  settleUp(S, me);
  S.line = makeLine(S);
  S.stage = 'after';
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
      round(S, a.k, id);
      break;
    case 'match.last':
      if (!['under', 'cover', 'gift'].includes(S.match.phase) || !endings(S, id).some(o => o.k === a.k)) throw new Error('No such finish');
      last(S, a.k, id);
      break;
    case 'match.ok':
      if (S.match.phase !== 'over') throw new Error('It isn’t over');
      if (S.card.guest?.ref === id) S.stage = 'shirt';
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
    case 'after.ok':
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
      break;
    default:
      throw new Error('Not now: ' + S.stage + '.' + a.do);
  }
  return S;
}
export { offers, place, rival };
