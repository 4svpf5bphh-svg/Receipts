import { afterwards, ringNews } from './ring-news.js';
import { name, who, vb } from './words.js';

export const ropeRule = 'Bull ropes. Four corners in order. Break the run and you both start again.';

const prose = [
  {
    opening: 'It’s a cow’s rope, and there’s still some cow on it. There’s one end each.',
    middle: 'It’s hard to get away from somebody when you’re tied to them. In the front row, a few of the wives look at a few of the husbands.',
    turn: 'One, and two, and three. Then the rope goes tight, and it’s back to the beginning.',
    last: 'There’s one corner left. There are two of you reaching for it, and there’s only the one rope.',
    ends: '{A} has got one end of a rope, and {B} has got the other. Neither of them asked for it.',
    won: 'It takes you longer to get the knot undone than it did to win.',
    lost: 'You’ve still got hold of your end. Nobody’s come to ask for it.',
    watched: 'They’ve got three corners each. They’re both lying down, and they’re both still pulling.'
  },
  {
    opening: 'The referee ties the knots, and then looks at them as if somebody else had.',
    middle: 'The bell in the middle goes every time that somebody moves. Out behind the hall, something with horns looks up.',
    turn: 'It’s like watching two people walk one dog. They get as far as the third post, and the dog changes its mind.',
    last: 'It’s the last corner. You can see the stitching on the pad.',
    ends: 'They tie one end to {A}, and the other end to {B}. It’s a bit like a wedding.',
    won: 'You look back along the rope, to see who’s on the end of it.',
    lost: 'You were half a yard short. You’d been half a yard short all night.',
    watched: 'There’s one pad left. The whole hall’s leaning towards it.'
  }
];

export function ropePage(v, bout, kind) {
  const set = prose[v.shelf || 0];
  const bell = bout.events.filter(e => e.k === 'cowbell').map(e => {
    const swinger = who(v, e.by, true);
    return `${swinger} ${vb(swinger, 'swings', 'swing')} the cowbell into ${who(v, e.on)}.`;
  });
  const winner = who(v, bout.winner, true);
  if (kind === 'title') return { title: 'On the rope', lines: [set.ends.replace('{A}', name(v, bout.a)).replace('{B}', name(v, bout.b))] };
  if (kind === 'opening') return { title: 'On the rope', lines: [set.opening] };
  if (kind === 'middle') return { title: 'Pulling', lines: [set.middle, ...bell] };
  if (kind === 'news') return { title: 'Off the plan', lines: ringNews(v, bout, 'news') };
  if (kind === 'payback') return { title: 'And back again', lines: ringNews(v, bout, 'payback') };
  if (kind === 'turn') return { title: 'Round the posts', lines: [set.turn, ...ringNews(v, bout, 'kick')] };
  if (kind === 'title-cover') return { title: 'The last corner', lead: set.watched, after: `${winner} ${vb(winner, 'reaches', 'reach')} the pad first.` };
  if (kind === 'cover-final') return { title: 'The last corner', lead: set.last, after: '' };
  return { title: `${winner} ${vb(winner, 'touches', 'touch')} the fourth corner.`, lines: [bout.winner === v.seat ? set.won : set.lost, ...ringNews(v, bout, 'result'), ...afterwards(v, bout)] };
}

export const PULL = { clean: 'Drag them round', stiff: 'Let them drag you', dirty: 'Use the cowbell' };
export const PULL_NOTE = {
  clean: 'Noise +5, Body −3.',
  stiff: 'Noise −3. Six more power if you go for the last corner.',
  dirty: 'Nine off their Body. Over +3 for a heel, −4 for a babyface. A receipt comes due.'
};
