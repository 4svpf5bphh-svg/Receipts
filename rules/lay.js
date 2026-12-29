// Lying down on purpose in the triple threat, both ways, and the sums behind it.
import { chance } from './dice.js';
import { PLAYER, scores, WORK, YEAR } from './table.js';
import { grudge, log, oweFavour, receipt, warm } from './state.js';
import { boutOf } from './booker.js';
import { ensureWork } from './work.js';

export function smellsRat(S, x, id = PLAYER) {
  if (receipt(S, x, id) || receipt(S, id, x)) return true;
  if (S.log.some(e =>
    (e.k === 'lied' && e.by === id && e.to === x) ||
    (e.k === 'work' && e.choices?.[id] === 'break' && [e.a, e.b].includes(x)) ||
    (e.k === 'set' && e.by === id && e.who === x && e.said === 'tale' && e.out)
  )) return true;
  return S.results.some(r => r.lied && r.shooter === id && [r.a, r.b, r.third].includes(x));
}

const refusals = S => [].concat(S.did?.pinmeRefused || []);

export function layOffers(S, x, id, b, business) {
  if (!WORK.on || !b?.third || ![b.a, b.b, b.third].includes(x)) return;
  if (S.did?.pinme && !S.did.pinme.refused) {
    const i = business.findIndex(o => o.k === 'pair');
    if (i >= 0) business.splice(i, 1);
    return;
  }
  if (!S.did?.pair && !refusals(S).includes(x)) business.push({ k: 'pinme', hot: 1 });
}

export function askPinMe(S, x, id = PLAYER) {
  const b = boutOf(S, id);
  if (!b?.third || ![b.a, b.b, b.third].includes(x)) throw new Error('No deal');
  const other = [b.a, b.b, b.third].find(o => o !== id && o !== x);
  const promisedOther = S.promises.some(p => p.show === S.show && [p.by, p.to].includes(x) && [p.by, p.to].includes(other));
  const likesMuchMore = (S.like[x]?.[other] || 0) - (S.like[x]?.[id] || 0) >= 3;
  if (promisedOther || likesMuchMore) {
    S.did.pinmeRefused = [...refusals(S), x];
    return { yes: false };
  }
  const rat = smellsRat(S, x, id);
  const likesOther = (S.like[x]?.[other] || 0) > (S.like[x]?.[id] || 0);
  const warned = likesOther && chance(ensureWork(S), WORK.lay.warn);
  S.did.pinme = { who: x, other, rat, likesOther, warned };
  return { yes: true, rat };
}

export function layTarget(S, m, id = PLAYER) {
  const foes = [m.x, m.third];
  const asked = S.did?.pinme?.who;
  if (asked && foes.includes(asked)) return { target: asked, other: foes.find(o => o !== asked) };
  const table = scores(S);
  const sorted = foes.slice().sort((a, b) =>
    (table[a]?.nights || 0) - (table[b]?.nights || 0) ||
    (S.like[b]?.[id] || 0) - (S.like[a]?.[id] || 0)
  );
  return { target: sorted[0], other: sorted[1] };
}

export function layOdds(S, m, id = PLAYER) {
  const { target, other } = layTarget(S, m, id);
  const asked = S.did?.pinme?.who === target;
  const rat = asked ? !!S.did.pinme.rat : smellsRat(S, target, id);
  const pCover = rat ? WORK.lay.rat : asked ? WORK.lay.asked : WORK.lay.cold;
  const sentOut = m.sentOut === other;
  const likesOther = asked && !!S.did.pinme.likesOther;
  const pSaveVisible = sentOut
    ? WORK.lay.out
    : likesOther
      ? (1 - WORK.lay.warn) * WORK.lay.save + WORK.lay.warn * WORK.lay.warned
      : WORK.lay.save;
  const pVisible = pCover * (1 - pSaveVisible);
  const bookedThis = m.win === target && m.lose === id;
  return { target, other, asked, rat, sentOut, pCover, pSaveVisible, pVisible, bookedThis };
}

export function laySum(S, leader, target, other) {
  const afterTonight = YEAR - S.show;
  const table = scores(S);
  const nL = table[leader]?.nights || 0;
  const nT = table[target]?.nights || 0;
  const nO = table[other]?.nights || 0;
  if (Object.entries(table).some(([k, p]) => k !== leader && (p.nights || 0) >= nL)) return null;
  if (nT + 1 + afterTonight >= nL) return null;
  if (nO + 1 + afterTonight < nL) return null;
  if (nO + afterTonight < nL) return { kind: 'safe', leader, target, other, gap: nL - nO };
  if (nO + afterTonight === nL && afterTonight === 1) return { kind: 'level', leader, target, other, gap: nL - nO };
  return null;
}

export function boardLaySum(S) {
  if (!WORK.on) return null;
  const b = S.card?.bouts.find(q => q.third && q.title);
  if (!b) return null;
  const table = scores(S);
  const trio = [b.a, b.b, b.third].sort((a, c) => (table[c]?.nights || 0) - (table[a]?.nights || 0));
  return laySum(S, trio[0], trio[2], trio[1]);
}

export function hearWarning(S, addBeat) {
  const deal = S.did?.pinme;
  if (deal?.warned && !S.match.log.some(e => e.k === 'layWarned'))
    addBeat(S, 'layWarned', { about: deal.who, and: deal.other });
}

export function doLay(S, id, addBeat, endMatch) {
  const m = S.match, b = boutOf(S, id), work = ensureWork(S);
  const info = layOdds(S, m, id);
  const { target, other, asked, sentOut, pCover, bookedThis } = info;
  if (asked) S.did.pinme.warned ??= !!S.did.pinme.likesOther && chance(work, WORK.lay.warn);
  const warned = asked && S.did.pinme.warned;
  const pSave = sentOut ? WORK.lay.out : warned ? WORK.lay.warned : WORK.lay.save;
  m.layTried = true;
  addBeat(S, 'layDown', { about: target, and: other });
  addBeat(S, 'layLook', { about: target, and: other });
  if (!chance(work, pCover)) {
    addBeat(S, 'layRefuse', { about: target, and: other });
    hearWarning(S, addBeat);
    grudge(S, other, id, 'lay');
    warm(S, other, id, -1);
    return;
  }
  addBeat(S, 'layCover', { about: target, and: other });
  if (chance(work, pSave)) {
    addBeat(S, 'laySaved', { about: target, and: other });
    addBeat(S, 'laySaw', { about: target, and: other });
    hearWarning(S, addBeat);
    grudge(S, other, id, 'lay');
    warm(S, other, id, -1);
    return;
  }
  const close = !sentOut;
  addBeat(S, 'layWon', { about: target, and: other, title: !!b.title });
  if (close) addBeat(S, 'layNear', { about: target, and: other });
  m.meter += WORK.lay.noise;
  oweFavour(S, target, id, 'lay');
  grudge(S, other, id, 'lay');
  warm(S, other, id, -1);
  if (chance(work, WORK.lay.court)) {
    S.charges.push({ show: S.show, who: id, k: 'lay', by: other, forWho: target, weight: 2 });
  }
  log(S, { k: 'layDown', by: id, to: target, other, close });
  endMatch(S, {
    winner: target, on: id,
    how: bookedThis ? 'pin' : 'shoot',
    ...(bookedThis ? {} : { shooter: id, gave: 1 }),
    laid: target, layOther: other
  });
  if (!b.title) S.finalist = target;
}

export function initNpcLay(S, id = PLAYER) {
  if (!WORK.on || S.work?.npcLayDone) return;
  const b = boutOf(S, id);
  if (!b?.third || !b.title || !S.champ || S.champ === id) return;
  const trio = [b.a, b.b, b.third];
  if (!trio.includes(S.champ)) return;
  const c = S.champ, other = trio.find(o => o !== id && o !== c);
  const against = (S.like[c]?.[id] || 0) <= -2 || (S.people[c].agenda?.k === 'stop' && S.people[c].agenda.who === id);
  if (!against || (S.like[c]?.[other] || 0) <= 0) return;
  const work = ensureWork(S);
  if (chance(work, WORK.lay.npc)) {
    work.npcLay = { show: S.show, by: c, to: other };
    work.npcLayDone = true;
  }
}

export function npcLayRumour(S, x, list) {
  if (!WORK.on) return;
  const n = S.work?.npcLay;
  if (n && n.show === S.show && x !== n.by) list.push({ k: 'npcLay', who: n.by, on: n.to, w: 6 });
}

export function startNpcLay(S, m, addBeat) {
  if (!WORK.on) return false;
  const n = S.work?.npcLay;
  if (!n || n.show !== S.show) return false;
  m.npcLay = { by: n.by, to: n.to };
  m.phase = 'rush';
  addBeat(S, 'npcLayDown', { about: n.by, and: n.to });
  return true;
}

export function resolveNpcLay(S, k, o, addBeat, endMatch) {
  const m = S.match, { id } = m, { by, to } = m.npcLay, b = boutOf(S, id);
  const saved = k === 'save' && chance(S, o.p);
  addBeat(S, 'onTop', { by: to, on: by, again: false });
  if (saved) {
    addBeat(S, 'leg', { by: id, again: false });
    m.npcLay = null;
    m.phase = 'three';
    return;
  }
  addBeat(S, 'fallInThree');
  m.meter += WORK.lay.noise;
  oweFavour(S, to, by, 'lay');
  grudge(S, id, by, 'lay');
  const booked = b.win === to && b.lose === by;
  log(S, { k: 'layDown', by, to, other: id, close: true });
  endMatch(S, {
    winner: to, on: by,
    how: booked ? 'pin' : 'shoot',
    ...(booked ? {} : { shooter: by, gave: 1 }),
    laid: to, layOther: id
  });
  if (!b.title) S.finalist = to;
}
