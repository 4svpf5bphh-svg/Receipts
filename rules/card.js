import { callHome } from './requests.js';
import { scheme } from './tricks.js';
import { meeting } from './cross.js';
import { barred } from './dirt.js';
import { stale } from './chase.js';
import { recruit } from './apollo.js';
import { PLAYER, T } from './table.js';
import { change, fit, log, me } from './state.js';
import { book, boutOf } from './booker.js';
import { plan, politics } from '../seats/mind.js';
import { approach } from './approach.js';
import { tip } from './later.js';
import { openTin, spendThings } from './lots.js';
import { doctorAt } from './debts.js';

// The start of a show: the booker makes the card, and everybody makes their minds up.
export function open(S) {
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
  meeting(S);
  scheme(S);
  tip(S);
  openTin(S);
  const p = me(S);
  S.time = p.terms?.late === S.show ? 1 : Math.max(1, T.things - (p.crew ? T.crew : 0));
  if (boutOf(S, PLAYER)) {
    S.asks = approach(S, PLAYER);
    S.stage = p.body < doctorAt(S, PLAYER) ? 'doctor' : 'town';
  } else {
    S.asks = null;
    S.stage = 'missed';
  }
  callHome(S);
}
export function strip(S) {
  const was = S.champ;
  log(S, { k: 'stripped', who: was });
  S.lost = { who: was, show: S.show, report: !!barred(S, was) };
  S.champ = null;
  S.run = 0;
  change(S, was, 'office', -8);
}
