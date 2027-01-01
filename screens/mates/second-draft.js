import { CLOSER_RULES } from '../../mates/table.js';
import { lieChoice } from '../../mates/three-match.js';
import { envKey, finishOptions } from '../../mates/choices.js';

export function acceptedLetters(v, replies, except) {
  return v.incoming.filter(e => e.id !== except && replies[e.id] === 'yes');
}

export function planLocks(v, replies) {
  const promises = {};
  for (const env of acceptedLetters(v, replies)) {
    const { k, val } = envKey(env);
    if (k === 'stay' || k === 'kick' || k === 'lie') promises.finish = { env, value: k === 'stay' ? 'booked' : k === 'lie' ? lieChoice(v.myBout, env.from) : k };
    if (k === 'work' || k === 'vote') promises[k] = { env, value: val };
    if (k === 'ringside') promises.ringside = { env, value: env.from };
    if (k === 'ride') promises.ride = { env, value: env.from };
  }
  return promises;
}

export function reviseReply(v, d, e, reply) {
  const replies = { ...d.replies, [e.id]: reply };
  const lock = planLocks(v, replies);
  const next = { ...d, replies, plan: { ...d.plan } };
  if (lock.work && next.plan.work !== lock.work.value) delete next.plan.work;
  if (next.plan.finish && !finishOptions(v, replies).includes(next.plan.finish)) delete next.plan.finish;
  if (lock.vote && next.vote !== lock.vote.value) delete next.vote;
  if (lock.ringside && next.ringside !== lock.ringside.value) delete next.ringside;
  if (lock.ride && next.ride !== lock.ride.value) delete next.ride;
  return next;
}

export function projectedPlan(v, draft) {
  const lock = planLocks(v, draft.replies);
  const finish = finishOptions(v, draft.replies);
  const choice = draft.plan;
  const plan = {
    ...(v.rules >= CLOSER_RULES && v.myBout ? { moves: choice.moves || v.me.setMoves } : {}),
    work: lock.work?.value || choice.work || v.npcWork || 'crowd',
    rough: choice.rough || 'clean',
    finish: finish.includes(choice.finish) ? choice.finish : finish[0] || 'booked',
    cross: choice.cross || 'take'
  };
  return { lock, finish, plan, ride: lock.ride?.value ?? draft.ride, vote: lock.vote?.value ?? draft.vote ?? null };
}

export function visitSheet(v, draft) {
  const { lock, plan, ride, vote } = projectedPlan(v, draft);
  const replies = Object.fromEntries(v.incoming.map(e => [e.id, draft.replies[e.id]]));
  return { visit: 2, replies, vote, plan, bed: draft.bed, ride: ride ?? null, bill: draft.bill || 'cannot', ...(v.ringside ? { ringside: lock.ringside?.value ?? draft.ringside ?? 'fair' } : {}), ...(v.friendOffers && draft.pal ? { pal: draft.pal } : {}), ...(v.bagCanTake && draft.bagTake ? { bagTake: true } : {}) };
}
