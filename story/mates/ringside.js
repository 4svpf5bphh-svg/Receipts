import { name } from './words.js';

export const jacksRule = 'Lumberjack match. The wrestlers outside can put you back gently or make you sorry you went out. There’s no disqualification.';

export function ringsideAccount(v, choices) {
  const helpers = choices.filter(e => e.on);
  const groups = [...new Set(helpers.map(e => e.on))].map(id =>
    `${helpers.filter(e => e.on === id).map(e => name(v, e.by)).join(', ')} looked after ${name(v, id)}`);
  const fair = choices.filter(e => !e.on).map(e => name(v, e.by));
  if (fair.length) groups.push(`${fair.join(', ')} played it fair`);
  return groups.length ? `On the floor, ${groups.join('. ')}.` : '';
}

export function jackLines(v, r) {
  const choices = r.events.filter(e => e.k === 'ringside');
  const text = ringsideAccount(v, choices);
  return text ? [text] : [];
}
