import { who } from './words.js';

export const jacksRule = 'Lumberjack match. The wrestlers outside can put you back gently or make you sorry you went out. There’s no disqualification.';

const ROUND = [
  'They’re standing all the way round the ring with their arms folded. Whichever way you fall out, there’s somebody down there who knows you.',
  'You can get out of the ring, but you can’t get out of the match. They throw you back, like a small fish.'
];

function list(v, ids) {
  const names = [...ids].sort((a, b) => (b === v.seat) - (a === v.seat)).map((id, i) => who(v, id, i === 0));
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
}

export function ringsideAccount(v, choices) {
  const helpers = choices.filter(e => e.on);
  const lines = [...new Set(helpers.map(e => e.on))].map(id =>
    `${list(v, helpers.filter(e => e.on === id).map(e => e.by))} looked after ${who(v, id)}.`);
  const fair = choices.filter(e => !e.on).map(e => e.by);
  if (fair.length) lines.push(`${list(v, fair)} threw them both back the same.`);
  return lines.join(' ');
}

export function jackLines(v, r) {
  const account = ringsideAccount(v, r.events.filter(e => e.k === 'ringside'));
  return [ROUND[v.shelf || 0], account].filter(Boolean);
}
