import { ROADS } from '../../mates/road-table.js';
import { roadOptions } from '../../mates/road.js';
import { signed } from './changes.js';
import { fillX } from './crossings.js';
import { name } from './words.js';
import { firstShelf } from './road-first.js';
import { secondShelf } from './road-second.js';

export const ROAD_WORDS = [firstShelf, secondShelf];
const LABEL = { over: 'Over', word: 'Word', office: 'Office', body: 'Body', burn: 'Burnout', cash: 'Money' };
const changes = values => Object.entries(values).map(([k, n]) => `${LABEL[k]} ${signed(n)}`).join(', ');
const hint = o => o.chance ? `${Math.round(o.chance * 100)}% for ${changes(o.ok)}. Otherwise ${changes(o.fail)}.` : `${changes(o.ok)}.`;
const and = names => names.length < 2 ? names[0] || '' : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

export function roadWords(v, choice, outcome) {
  const { road } = v;
  const [title, art, story, labels, results] = ROAD_WORDS[road.shelf][road.scene];
  const fill = line => road.who ? fillX(line, v, road.who) : line;
  const answers = ROADS[road.shelf][road.scene][2];
  const allowed = roadOptions(road, v.me?.cash);
  const choices = road.group ? [
    ['stand', labels[0], 'If everybody does, you all come out of it well. If they don’t, it costs you.'],
    ['leave', labels[1], 'If they stood by you, you’ll do better, and they’ll have a receipt.']
  ] : labels.map((label, i) => [i, fill(label), hint(answers[i]), !allowed.includes(i)]);
  const result = road.group ? 'You won’t know what anybody else said until you get to the hall.' : results[choice];
  return { title, art, story: fill(story), choices,
    result: fill(Array.isArray(result) ? result[outcome.passed ? 0 : 1] : result || '') };
}

// What the others said, once everybody’s in the building.
export function sharedNews(v, n) {
  const stood = and(n.stood.map(id => name(v, id)));
  const left = and(n.left.map(id => name(v, id)));
  if (n.outcome === 'together') return `${stood} stood by you, and you stood by them. Nobody had practised it.`;
  if (n.outcome === 'stoodBy') return `You stood by them. ${left} said that it was you. You’ve got a receipt for that.`;
  if (n.outcome === 'left') return `${stood} didn’t say a word about you. You did. There’s a receipt with your name on it.`;
  return `${left} said that it was you. You’d already said that it was them. It’s cost everybody.`;
}
