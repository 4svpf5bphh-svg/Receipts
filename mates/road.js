import { chance, pick } from '../rules/dice.js';
import { grudge, warm } from '../rules/state.js';
import { adjust } from './changes.js';
import { ROADS, SHARED } from './road-table.js';
import { CLOSER_RULES, rngOf, tourLength } from './table.js';

const pool = (story, used) => ROADS.flatMap(([kind], i) => kind === story && !used.includes(i) ? [i] : []);

export function setRoads(S, nights, roll) {
  if (!(S.rules >= CLOSER_RULES) || S.show === tourLength(S)) return;
  S.roads = {};
  S.roadUsed ??= {};
  for (const id of S.humans) {
    const group = [id, ...nights[id].company].sort();
    if (group.length < 2 || id !== group[0] || S.sharedRoad ||
        !chance(rngOf(roll, 'shared road', S.show, id), 0.4)) continue;
    const scene = pick(rngOf(roll, 'shared scene', S.show, id), pool('shared', []));
    S.sharedRoad = S.show;
    for (const mate of group) {
      S.roads[mate] = { scene, group, show: S.show };
      (S.roadUsed[mate] ??= []).push(scene);
    }
  }
  for (const id of S.humans) {
    if (S.roads[id]) continue;
    const rng = rngOf(roll, 'road', S.show, id);
    const night = nights[id];
    const used = (S.roadUsed[id] ??= []);
    const category = night.company.length || chance(rng, 0.22) ? 'drive' : night.bed;
    const matching = pool(category, used);
    const scene = pick(rng, matching.length ? matching : pool('drive', used));
    const who = ROADS[scene][1] ? pick(rng, S.npcs) : null;
    S.roads[id] = { scene, who, show: S.show };
    used.push(scene);
  }
}

export function roadOptions(road) {
  if (!road) return [];
  return road.group ? ['stand', 'leave'] : ROADS[road.scene][2].map((_, i) => i);
}

export function roadOutcome(road, answer, roll, seat) {
  if (!road || road.group) return { changes: [], passed: true };
  const options = ROADS[road.scene][2];
  const index = answer ?? options.length - 1;
  const option = options[index] || options.at(-1);
  const passed = !option.chance || chance(rngOf(roll, 'road choice', road.show, seat, index), option.chance);
  return { changes: Object.entries(passed ? option.ok : option.fail), passed };
}

export function applyRoad(S, seat, answer, roll) {
  const road = S.roads?.[seat];
  const { changes, passed } = roadOutcome(road, answer, roll, seat);
  for (const [stat, amount] of changes) adjust(S, seat, stat, amount, 'road');
  if (road?.who && answer === 0) warm(S, road.who, seat, passed ? 1 : -1);
}

export function applySharedRoad(S, sheets) {
  const first = S.humans.find(id => S.roads?.[id]?.group);
  if (!first) return;
  const group = S.roads[first].group;
  const stood = group.filter(id => sheets[id]?.road === 'stand');
  const left = group.filter(id => !stood.includes(id));
  for (const id of group) {
    const outcome = left.length === 0 ? 'together' : stood.length === 0 ? 'apart' : stood.includes(id) ? 'stoodBy' : 'left';
    for (const [stat, n] of Object.entries(SHARED[outcome])) adjust(S, id, stat, n, 'sharedRoad');
    S.notices[id].push({ k: 'road', outcome, stood: stood.filter(mate => mate !== id), left: left.filter(mate => mate !== id) });
  }
  for (const by of stood) for (const on of left) grudge(S, by, on, 'road');
}
