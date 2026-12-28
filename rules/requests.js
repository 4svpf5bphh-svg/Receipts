// A call the night before. An answer after the card is made, before the door opens.
import { CALL, PLAYER, firstOf, tourOf, WILD } from './table.js';
import { change, log } from './state.js';
import { boutOf, flip } from './booker.js';
import { doctorAt, missedRequest } from './debts.js';

export function callHome(S) {
  const p = S.people[PLAYER], day = S.show - firstOf(S.show);
  if (tourOf(S.show) < 2 || !p.terms || p.terms.lost || day > 1) return;
  if (!day) {
    S.request = { k:S.burden, due:S.show+1, to:S.stage };
    if (WILD.on && ['family', 'ex'].includes(S.burden) && S.wild?.photoOut && !S.wild.photoCall) {
      S.wild.photoCall = true;
      S.request.photo = true;
      change(S, PLAYER, 'burn', WILD.room.photoBurn);
    }
    log(S,{k:'notice',what:S.burden,due:S.request.due});
    S.stage = 'notice';
  } else if (S.request?.due === S.show) {
    const q = S.request, b = boutOf(S,PLAYER);
    q.to = S.stage;
    if (q.k === 'pills' && b) q.beat = b.win;
    if (q.k === 'business') S.card.exhibition = { against:PLAYER, school:true };
    S.stage = 'request';
  }
}
export function answers(S) {
  const q = S.request, p = S.people[PLAYER];
  if (q.to === 'missed') return ['visit','no'];
  const list = {
    pills:['change',...(!boutOf(S,PLAYER)?.contract && !boutOf(S,PLAYER)?.title ? ['rewrite'] : [])], family:['school','late'], ex:['late',...(p.items.card ? ['card'] : [])],
    drink:['shift'], parents:['drive'], business:['putOver','show']
  };
  return [...list[q.k],'no'];
}
export function decide(S,k) {
  const q = S.request, p = S.people[PLAYER];
  if (!answers(S).includes(k) || q.answer) throw Error('The call is over');
  S.stage = q.to;
  q.answer = k;
  if (k === 'card' && !--p.items.card) delete p.items.card;
  if (k === 'rewrite') {
    const b = boutOf(S,PLAYER);
    flip(b);
    S.plans[b.lose] = 'job';
    S.time = Math.max(0,S.time-1);
    if (['letme','lastnight','dueloss','nephew'].includes(S.asks?.k)) S.asks = null;
    change(S,PLAYER,'office',-CALL.rewrite);
  }
  if (k === 'late') S.time = 1;
  if (k === 'shift') change(S,PLAYER,'burn',CALL.shift);
  if (k === 'drive') {
    change(S,PLAYER,'burn',CALL.night);
    change(S,PLAYER,'body',-CALL.tired);
  }
  if (k === 'visit') change(S,PLAYER,'burn',CALL.shift);
  if (k === 'school') p.away='school';
  if (S.card.exhibition) {
    const match = S.card.exhibition;
    match.done = ['putOver','show'].includes(k);
    if (match.done) {
      match.studentWon = k === 'putOver';
      if (match.studentWon) change(S,PLAYER,'over',-CALL.favour);
      else change(S,PLAYER,'body',-CALL.wear);
      log(S,{k:'schoolBout',studentWon:match.studentWon});
    }
  }
  if (p.body < doctorAt(S,PLAYER) && S.stage === 'town' && ['show','drive'].includes(k)) S.stage='doctor';
  log(S,{k:'request',what:q.k,answer:k});
}
export function checkCall(S) {
  const q = S.request;
  if (q?.due !== S.show || !q.answer || q.done) return;
  q.done = true;
  const r = S.results.find(r => r.show === S.show && [r.a,r.b].includes(PLAYER));
  if (q.answer !== 'no' && (!['change','rewrite'].includes(q.answer) || r && r.winner !== q.beat)) return;
  change(S,PLAYER,'burn',CALL.guilt);
  q.result = missedRequest(S,PLAYER);
  log(S,{k:'missedCall',what:q.k,result:q.result});
}
