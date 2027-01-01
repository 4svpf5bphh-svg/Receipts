// The moves. slot: work, spot, trick or fin. style: what sort of crowd likes it. pop: how much.
// risk: how often it hurts you, and where. bad: how often it hurts them. edge: what it's worth when it turns into a real fight.
import { OPENINGS } from './openings.js';

export const MOVES = {
  headlock: { slot: 'work', style: 'ground', pop: 8, risk: 0, edge: 2 },
  grind: { slot: 'work', style: 'ground', pop: 16, risk: 0, edge: 8, rest: 5, from: 'vic' },
  hammerlock: { slot: 'work', style: 'ground', pop: 17, risk: 0, edge: 13, rest: 4, from: 'school' },
  hook: { slot: 'work', style: 'ground', pop: 14, risk: 0, edge: 16, from: 'school' },
  biceps: { slot: 'work', style: 'none', pop: 3, risk: 0, edge: 0, office: 4, from: 'chip' },
  strength: { slot: 'work', style: 'power', pop: 9, risk: 0, edge: 2, basic: 1 },
  wristlock: { slot: 'work', style: 'ground', pop: 8, risk: 0, edge: 2, basic: 1 },
  armdrag: { slot: 'work', style: 'air', pop: 9, risk: 0, edge: 2, basic: 1 },
  slam: { slot: 'spot', style: 'power', pop: 13, risk: 0.05, part: 'back', edge: 2 },
  dropkick: { slot: 'spot', style: 'air', pop: 13, risk: 0.05, part: 'knees', edge: 2, basic: 1 },
  backdrop: { slot: 'spot', style: 'power', pop: 13, risk: 0.04, part: 'back', edge: 2, basic: 1 },
  hiptoss: { slot: 'spot', style: 'ground', pop: 13, risk: 0.03, part: 'back', edge: 2, basic: 1 },
  german: { slot: 'spot', style: 'ground', pop: 22, risk: 0.07, part: 'back', bad: 0.05, edge: 9, from: 'birdie' },
  crossbody: { slot: 'spot', style: 'air', pop: 24, risk: 0.11, part: 'knees', edge: 3, from: 'colt' },
  moonsault: { slot: 'spot', style: 'air', pop: 32, risk: 0.18, part: 'knees', bad: 0.06, edge: 2, from: 'presidente', trust: 3 },
  rake: { slot: 'trick', style: 'dirty', pop: 10, risk: 0, hit: 10, dq: 0.12, edge: 3 },
  ropes: { slot: 'trick', style: 'dirty', pop: 10, risk: 0, hit: 7, dq: 0.09, edge: 3, basic: 1 },
  fingers: { slot: 'trick', style: 'dirty', pop: 10, risk: 0, hit: 8, dq: 0.06, edge: 3, basic: 1 },
  buckle: { slot: 'trick', style: 'dirty', pop: 12, risk: 0, hit: 9, dq: 0.14, edge: 3, basic: 1 },
  tights: { slot: 'trick', style: 'dirty', pop: 14, risk: 0, hit: 8, dq: 0.05, edge: 11, from: 'silk' },
  elbow: { slot: 'fin', style: 'power', pop: 12, risk: 0.03, part: 'back', edge: 3 },
  backslide: { slot: 'fin', style: 'ground', pop: 15, risk: 0, edge: 13, from: 'rev' },
  powerslam: { slot: 'fin', style: 'power', pop: 20, risk: 0.06, part: 'back', edge: 6, from: 'ox' },
  bridgepin: { slot: 'fin', style: 'ground', pop: 19, risk: 0, edge: 13, from: 'apollo', trust: 2 },
  sleeper: { slot: 'fin', style: 'dirty', pop: 18, risk: 0, edge: 14, from: 'matron', trust: 2 },
  splash: { slot: 'fin', style: 'air', pop: 24, risk: 0.08, part: 'knees', bad: 0.12, edge: 4, from: 'dutch' },
  lastbus: { slot: 'fin', style: 'power', pop: 22, risk: 0.03, part: 'back', edge: 11, from: 'raffle' },
  cradle: { slot: 'fin', style: 'ground', pop: 20, risk: 0, edge: 17, from: 'raffle' },
  weathercock: { slot: 'fin', style: 'air', pop: 29, risk: 0.05, part: 'knees', edge: 7, from: 'raffle' },
  quietword: { slot: 'fin', style: 'dirty', pop: 22, risk: 0, edge: 19, from: 'raffle' },
  // Only there when the match gives you one.
  ...OPENINGS
};
export const SLOTS = ['work', 'spot', 'trick', 'fin'];
export const first = { work: 'headlock', spot: 'slam', trick: 'rake', fin: 'elbow' };
// What everybody can do from their first day, besides what they start with.
export const BASICS = Object.keys(MOVES).filter((k) => MOVES[k].basic);
export const taughtBy = (id) => Object.keys(MOVES).find((k) => MOVES[k].from === id);
