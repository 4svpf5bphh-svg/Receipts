import { warnings } from '../rules/state.js';
import { and } from './people.js';
import { PART } from './moves.js';

export function warning(p) {
  const parts = warnings(p);
  return parts.length && `“You’ve wrestled once with that injury,” says the doctor. “Again and you’ll feel it all year.” He means your ${and(parts.map(k => PART[k]))}.`;
}
export const sit = S => ['Sit this one out', S.champ === 'you' ? 'You’ll lose the belt and tonight’s pay' : 'No pay. The crowd forgets you a little'];
export const permanent = p => Object.keys(p.lasting || {}).map(k =>
  `Your ${PART[k]} will hurt all year. Moves that use ${k === 'knees' ? 'them' : 'it'} get less noise and can go wrong.${p.treated === k ? ' The exercises help.' : ''}`);
