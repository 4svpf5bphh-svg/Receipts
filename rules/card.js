import { morning } from './night.js';
import { callHome } from './requests.js';
import { officeHelp } from './car-help.js';
import { scheme } from './tricks.js';
import { beforeEve, meeting } from './cross.js';
import { barred } from './dirt.js';
import { stale } from './chase.js';
import { recruit } from './apollo.js';
import { PLAYER, seats, T, tourOf } from './table.js';
import { change, fit, log, me } from './state.js';
import { book, boutOf } from './booker.js';
import { plan, politics } from '../seats/mind.js';
import { approach } from './approach.js';
import { tip } from './later.js';
import { openTin, spendThings, walkies, wound } from './lots.js';
import { doctorAt } from './debts.js';
import { putOut } from './shop.js';
import { initNpcLay } from './lay.js';
import { openMissingBelt } from './bag.js';
import { prepareCards } from './cards.js';
import { openStudio } from './studio.js';
import { openAfternoon } from './afternoon.js';

// The start of a show: the booker makes the card, and everybody makes their minds up.
export function open(S, onRoad = false) {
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
  officeHelp(S, onRoad);
  book(S);
  spendThings(S);
  plan(S);
  initNpcLay(S, PLAYER);
  politics(S);
  recruit(S, PLAYER);
  meeting(S);
  scheme(S);
  tip(S);
  openTin(S);
  putOut(S, PLAYER);
  const p = me(S);
  S.time = p.terms?.late === S.show ? 1 : Math.max(1, T.things - (p.crew ? T.crew : 0));
  if (boutOf(S, PLAYER)) {
    S.asks = approach(S, PLAYER);
    S.stage = p.body < doctorAt(S, PLAYER) ? 'doctor' : 'town';
  } else {
    S.asks = null;
    S.stage = 'missed';
  }
  prepareCards(S, PLAYER);
  openStudio(S, PLAYER);
  openAfternoon(S, PLAYER);
  callHome(S);
  openMissingBelt(S, PLAYER);
}
export function strip(S) {
  const was = S.champ;
  log(S, { k: 'stripped', who: was });
  S.lost = { who: was, show: S.show, report: !!barred(S, was) };
  S.champ = null;
  S.run = 0;
  change(S, was, 'office', -8);
}

// The booker makes the next card before you've gone to bed, so the last thing you hear about tonight is who you've got tomorrow.
export function dawn(S) {
  const { scene, mate, with: bar, answer, lucky } = S.night;
  next(S, true);
  S.eve = { scene, mate, with: bar, answer, lucky, to: S.stage };
  S.stage = 'eve';
  beforeEve(S);
}
export function next(S, onRoad = false) {
  morning(S);
  // A month between Kettle Point and Halloway. Everyone gets the same rest.
  if (S.show === T.december.from) for (const x of seats(S)) change(S, x, 'body', T.december.rest);
  walkies(S);
  S.show++;
  S.night = null;
  open(S, onRoad);
}
export function sitOut(S) {
  me(S).out = 1;
  if (S.champ === PLAYER) strip(S);
  change(S, PLAYER, 'over', -4);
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

// Ignore two full evenings backstage in a row and the office notices, once a tour.
const quiet = S => S.time === T.things && !S.did?.told;
export const absent = (S, id) => quiet(S) && S.people[id].marks.quiet === S.show - 1 &&
  S.people[id].marks.absent !== tourOf(S.show);
export function backstage(S, id) {
  if (absent(S, id)) {
    change(S, id, 'office', -T.absent);
    S.people[id].marks.absent = tourOf(S.show);
  }
  if (quiet(S)) S.people[id].marks.quiet = S.show;
}
