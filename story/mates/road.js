import { ROADS } from '../../mates/road-table.js';
import { signed } from './changes.js';
import { name } from './words.js';
import { firstShelf } from './road-first.js';
import { secondShelf } from './road-second.js';

export const ROAD_WORDS = [firstShelf, secondShelf];
const labels = { over: 'Over', word: 'Word', office: 'Office', body: 'Body', burn: 'Burnout', cash: 'Money' };

const changes = values => Object.entries(values).map(([k, n]) => `${labels[k]} ${signed(n)}`).join(', ');

export function roadWords(v, choice, outcome) {
  const road = v.road;
  const row = ROAD_WORDS[v.shelf || 0][road.scene];
  const [title, art, story, active, quiet, good, bad, left] = row;
  const numbers = ROADS[road.scene][2];
  const choices = road.group ? [
    ['stand', active, 'Your mate’s answer stays sealed.'],
    ['leave', quiet, 'Your mate will hear what you did before the bell.']
  ] : [active, quiet].map((label, i) => {
    const option = numbers[i];
    const hint = option.chance
      ? `${Math.round(option.chance * 100)}% for ${changes(option.ok)}. Otherwise ${changes(option.fail)}.`
      : changes(option.ok) + '.';
    return [i, label, hint];
  });
  const result = road.group ? 'You’ll hear what the others said when you get back inside.' :
    choice === 1 ? left : outcome.passed ? good : bad;
  return { title, art, story: story.replace('{X}', () => name(v, road.who)), choices, result };
}

export function sharedNews(v, n) {
  const standing = n.stood.map(id => name(v, id));
  const leaving = n.left.map(id => name(v, id));
  if (n.outcome === 'together') return `${standing.join(' and ')} stood by you. You came away square.`;
  if (n.outcome === 'stoodBy') return `${leaving.join(' and ')} put it on you. You took a receipt.`;
  if (n.outcome === 'left') return `${standing.join(' and ')} ${standing.length ? 'stood by you. They have it down that you didn’t.' : 'heard what you said.'}`;
  return `${leaving.join(' and ')} looked after themselves as well. It cost all of you.`;
}
