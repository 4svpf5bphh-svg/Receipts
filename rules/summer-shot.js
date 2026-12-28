import { barred } from './dirt.js';
import { fit } from './state.js';
import { JULY } from './table.js';

export const qualifierTonight = S => JULY.enabled && S.show === JULY.qualifier;
export const julyBoost = show => JULY.enabled && show >= JULY.announce && show < JULY.qualifier;
export const hasSummerShot = (S, id) => JULY.enabled && S.show === JULY.last && S.people[id].marks.summer === JULY.qualifier;
const eligible = (S, id) => id !== 'apollo' && fit(S, id) && !barred(S, id);
export function summerPromise(S) {
  return S.champ && S.line.find(({ id }) => eligible(S, id) && S.people[id].marks.said === S.champ)?.id;
}
export function summerCandidates(S, main) {
  return S.line.map(l => l.id).filter(id => !main.includes(id) && eligible(S, id)).slice(0, 2);
}
