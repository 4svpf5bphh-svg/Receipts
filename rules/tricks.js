import { chance } from './dice.js';
import { TRICK, PLAYER, YEAR } from './table.js';
import { log } from './state.js';

export function tonightOnly(S, id) {
  return S.show === YEAR && S.champ === id && S.card.bouts.some(b => b.title && [b.a,b.b].includes(id));
}
export function scheme(S) {
  if (!tonightOnly(S,S.champ) || !S.champ) return;
  const b = S.card.bouts.at(-1);
  if (b.win !== S.champ || b.lose === PLAYER || !chance(S,TRICK.try)) return;
  S.trick = { by:b.lose, k:chance(S,TRICK.split) ? 'frame' : 'ankle' };
}
export function advice(S,id,k) {
  if (!tonightOnly(S,id) || S.guard || !['ankle','frame','safe'].includes(k) || !S.time) throw Error('Too late');
  S.guard = k;
  S.time--;
  log(S,{k:'watchFor',by:id,what:k});
}
export function tricks(S,id) {
  const m=S.match;
  if (!m.title || m.x===id || !tonightOnly(S,m.x)) return [];
  return ['frame','ankle'].map(k=>({k,p:TRICK[k]}));
}
export function attempt(S,by,champ,k) {
  const done = chance(S,TRICK[k]);
  return {winner:done?by:champ, shooter:by, how:done ? k==='frame'?'dq':'count' : 'pin', trick:k};
}
