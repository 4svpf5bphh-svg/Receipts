import { isStudio } from './studio.js';
import { chance, pick } from '../rules/dice.js';
import { grudge, warm } from '../rules/state.js';
import { adjust } from './changes.js';
import { ROADS, SHARED } from './road-table.js';
import { CLOSER_RULES, rngOf, tourLength } from './table.js';

// A scene about somebody who isn't on this tour can't happen.
const pool = (S, story, used) => ROADS[S.shelf || 0].flatMap(([kind, who], i) =>
  kind === story && !used.includes(i) && (!who || who === 'x' || S.npcs.includes(who)) ? [i] : []);
const sceneOf = road => ROADS[road.shelf][road.scene];

export function setRoads(S, nights, roll) {
  if (!(S.rules >= CLOSER_RULES) || S.show === tourLength(S)) return;
  S.roads = {};
  if (isStudio(S, S.show + 1)) return;
  S.roadUsed ??= {};
  for (const id of S.humans) {
    const group = [id, ...nights[id].company].sort();
    if (group.length < 2 || id !== group[0] || S.sharedRoad ||
        !chance(rngOf(roll, 'shared road', S.show, id), 0.4)) continue;
    const scene = pick(rngOf(roll, 'shared scene', S.show, id), pool(S, 'shared', []));
    S.sharedRoad = S.show;
    for (const mate of group) {
      S.roads[mate] = { scene, group, shelf: S.shelf || 0, show: S.show };
      (S.roadUsed[mate] ??= []).push(scene);
    }
  }
  for (const id of S.humans) {
    if (S.roads[id]) continue;
    const rng = rngOf(roll, 'road', S.show, id);
    const night = nights[id];
    const used = (S.roadUsed[id] ??= []);
    const category = night.company.length || chance(rng, 0.22) ? 'drive' : night.bed;
    const matching = pool(S, category, used);
    const scene = pick(rng, matching.length ? matching : pool(S, 'drive', used));
    const cast = ROADS[S.shelf || 0][scene][1];
    const who = cast === 'x' ? pick(rng, S.npcs) : cast || null;
    S.roads[id] = { scene, who, shelf: S.shelf || 0, show: S.show };
    used.push(scene);
  }
}

const price = option => Math.max(0, -(option.ok.cash || 0), -(option.fail?.cash || 0));

// The answers you can afford. The last one is always free.
export function roadOptions(road, cash = Infinity) {
  if (!road) return [];
  return road.group ? ['stand', 'leave'] : sceneOf(road)[2].flatMap((option, i) => price(option) <= cash ? [i] : []);
}

export function roadOutcome(road, answer, roll, seat) {
  if (!road || road.group) return { changes: [], passed: true };
  const options = sceneOf(road)[2];
  const index = answer ?? options.length - 1;
  const option = options[index] || options.at(-1);
  const passed = !option.chance || chance(rngOf(roll, 'road choice', road.show, seat, index), option.chance);
  return { changes: Object.entries(passed ? option.ok : option.fail), passed, like: option.like };
}

export function applyRoad(S, seat, answer, roll) {
  const road = S.roads?.[seat];
  const { changes, like } = roadOutcome(road, answer, roll, seat);
  for (const [stat, amount] of changes) adjust(S, seat, stat, amount, 'road');
  if (road?.who && like) warm(S, road.who, seat, like);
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

// How the computer's mates answer. The two at the ends are there to be measured.
const WORTH = { over: 1.6, word: 0.8, office: 1.4, body: 0.6, burn: -0.6, cash: 0.5 };
const worth = changes => Object.entries(changes || {}).reduce((sum, [k, n]) => sum + WORTH[k] * n, 0);
const expected = o => o.chance ? o.chance * worth(o.ok) + (1 - o.chance) * worth(o.fail) : worth(o.ok);

export function roadChoice(road, cash, style, sort, rng) {
  if (!road) return undefined;
  if (road.group) return style === 'roadBetray' || style === 'roadQuiet' || sort === 'snake' ? 'leave' : 'stand';
  const answers = roadOptions(road, cash);
  if (style === 'roadQuiet') return answers.at(-1);
  if (style === 'roadBest') return answers.sort((a, b) => expected(sceneOf(road)[2][b]) - expected(sceneOf(road)[2][a]))[0];
  return pick(rng, answers);
}
