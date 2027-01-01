import { validMoves } from './moves.js';
import { CLOSER_RULES, T, boutOf, isHuman } from './table.js';
import { ringsideFor } from './ringside.js';
import { checkSheetPayload } from './post.js';
import { canTakeBelt } from './bag.js';
import { canAskFavour } from './friends.js';
import { hasFriends } from './plus.js';
import { lockedFromReplies, replyOptions, validFinishOptions, validateVisit1 } from './choices.js';

export function validateVisit2(S, seat, sheet) {
  if (sheet === null) return;
  checkSheetPayload(sheet);
  if (sheet.visit !== 2) throw new Error('Expected visit 2 sheet');
  if (hasFriends(S) && sheet.bagTake !== undefined &&
      (sheet.bagTake !== true || !canTakeBelt(S, seat))) throw new Error('Cannot take belt');
  if (hasFriends(S) && sheet.pal !== undefined && !canAskFavour(S, seat, sheet.pal)) throw new Error('Bad favour');
  const p = S.people[seat];
  const incoming = S.envelopes.filter(e => e.to === seat);
  const incomingIds = new Set(incoming.map(e => e.id));
  const replies = sheet.replies || {};
  for (const k of Object.keys(replies)) {
    if (!incomingIds.has(k)) throw new Error(`Unknown envelope reply ${k}`);
  }
  const accepted = [];
  for (const e of incoming) {
    const r = replies[e.id];
    const opts = replyOptions(S, seat, e, accepted);
    if (!opts.includes(r)) throw new Error(`Invalid reply ${r} for envelope ${e.id}`);
    if (r === 'yes') accepted.push(e);
  }
  const locked = lockedFromReplies(S, seat, replies);
  if (S.court) {
    if (S.court.who === seat) {
      if (!['own', 'deny', 'drinks', ...(p.items?.card ? ['card'] : [])].includes(sheet.vote)) throw new Error('Invalid accused plea');
      if (sheet.vote === 'drinks' && p.cash < T.drinks) throw new Error('Not enough cash for drinks');
    } else if (S.court.by !== seat) {
      if (!['guilty', 'not'].includes(sheet.vote)) throw new Error('Invalid court vote');
      if (locked.vote && sheet.vote !== locked.vote) throw new Error('Vote must match accepted promise');
    }
  }
  const b = boutOf(S, seat);
  if (b && !p.out) {
    const pl = sheet.plan;
    if (!pl || typeof pl !== 'object') throw new Error('Missing match plan');
    if (S.rules >= CLOSER_RULES && !validMoves(p, pl.moves)) throw new Error('Unknown move');
    if (!['easy', 'crowd', 'allout'].includes(pl.work)) throw new Error('Bad work style');
    if (locked.work && pl.work !== locked.work) throw new Error('Work style must match accepted promise');
    if (!['clean', 'stiff', 'dirty'].includes(pl.rough)) throw new Error('Bad roughness');
    if (!validFinishOptions(S, seat, locked, replies).includes(pl.finish)) throw new Error('Invalid finish');
    if (!['hit', 'fight', 'take'].includes(pl.cross)) throw new Error('Bad cross response');
  }
  const ringside = ringsideFor(S, seat);
  if (ringside ? ![...ringside, 'fair'].includes(sheet.ringside) : sheet.ringside !== undefined) throw new Error('Bad ringside choice');
  if (locked.ringside && sheet.ringside !== locked.ringside) throw new Error('Ringside choice must match accepted promise');
  if (!['motel', 'car', 'bar'].includes(sheet.bed || 'car')) throw new Error('Bad bed choice');
  if (sheet.ride && (!isHuman(S, sheet.ride) && !S.npcs.includes(sheet.ride))) throw new Error('Bad ride');
  if (sheet.ride === seat) throw new Error('Cannot ride with self');
  if (sheet.bill && !['part', 'booker', 'cannot'].includes(sheet.bill)) throw new Error('Bad bill fallback');
}

export function validateSheet(S, seat, sheet) {
  if (S.visit === 1) return validateVisit1(S, seat, sheet);
  return validateVisit2(S, seat, sheet);
}
