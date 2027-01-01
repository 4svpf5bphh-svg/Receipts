import { boutOf, place } from './booker.js';
import { chasing } from './chase.js';
import { chance } from './dice.js';
import { MOVES, taughtBy } from './moves.js';
import { favour, log, receipt, spend } from './state.js';
import { ASK, CHASE, PLAYER, T } from './table.js';
import { agrees, agreement, likely } from '../seats/mind.js';

const price = {
  clean: (S, x, id) => receipt(S, x, id) ? 0 : ASK.clean,
  stay: () => ASK.stay,
  lie: (S, x, id) => T.lie - (S.people[x].agenda.k === 'maker' ? ASK.maker : 0) + (boutOf(S, id)?.title ? ASK.title : 0),
  learn: (S, x) => ASK.lesson + (MOVES[taughtBy(x)].trust || 1) * ASK.trust,
  word: (S, x, id) => ASK.word + (S.people[id].marks['word' + x] ? ASK.repeat : 0),
  shot: (S, x, id) => ASK.shot - Math.max(0, ASK.near - place(S, id)) * ASK.place,
  borrow: (S, x) => S.people[x].cash < T.borrow ? ASK.broke : ASK.word
};
export const BIG = ['lie', 'learn', 'word', 'shot'];
export const shown = (S, x, id = PLAYER) => favour(S, x, id)?.why === 'photo';
export function leadFavour(S, x, id = PLAYER) {
  if (!chasing(S, x, id) || shown(S, x, id)) return null;
  if (!CHASE.favour || !favour(S, x, id)) return 'blocked';
  return S.did?.favours?.[x] || 'owed';
}
const cost = (S, x, k, id) => price[k](S, x, id) -
  (favour(S, x, id) ? BIG.includes(k) && shown(S, x, id) ? ASK.photo : ASK.favour : 0);
export function asking(S, x, k, id = PLAYER) {
  const lead = BIG.includes(k) ? leadFavour(S, x, id) : null;
  const price = cost(S, x, k, id);
  const p = lead === 'owed' ? Math.min(CHASE.favour, agreement(S, x, price, id)) : 0;
  const odds = lead ? p >= 0.5 ? 'maybe' : p ? 'doubt' : 'no' : likely(S, x, price, id);
  return { k, lead, price, p, odds, off: !!lead && !p, fav: BIG.includes(k) && !!favour(S, x, id) };
}
export const refusedAsk = (S, x, k, id) => BIG.includes(k) && !!leadFavour(S, x, id) && asking(S, x, k, id).off;
export function ask(S, x, k, id = PLAYER) {
  const offer = asking(S, x, k, id);
  if (offer.off) return false;
  const yes = offer.lead ? chance(S, offer.p) : agrees(S, x, offer.price, id);
  if (offer.lead) ((S.did ??= {}).favours ??= {})[x] = yes ? 'asked' : 'tried';
  if (yes && BIG.includes(k) && shown(S, x, id)) (S.kept ??= {})[x + S.show] = true;
  if (yes && !['clean', 'stay', 'borrow'].includes(k)) spend(S, x, id);
  log(S, { k: yes ? 'deal' : 'refused', a: id, b: x, what: k, ...(offer.lead ? { lead: true } : {}) });
  return yes;
}
