import { adjust } from './changes.js';
import { even, grudge, receipt } from '../rules/state.js';
import { MT } from './table.js';

export const ropeNoise = plan => MT.rope.noise[plan.rough];

export function ropePull(S, by, on, plan, events) {
  if (plan.rough === 'clean') adjust(S, by, 'body', -MT.rope.dragCost, 'rope');
  else if (plan.rough === 'dirty') {
    adjust(S, on, 'body', -MT.rope.bellCost, 'cowbell');
    adjust(S, by, 'over', S.people[by].side === 'heel' ? MT.dirty.heelOver : MT.dirty.faceOver, 'cowbell');
    const held = receipt(S, by, on);
    if (held) even(S, by, on);
    else grudge(S, on, by, 'stiff');
    events.push({ k: 'cowbell', by, on });
  }
  return plan.rough === 'stiff' && plan.finish === 'kick' ? MT.rope.lastPower : 0;
}
