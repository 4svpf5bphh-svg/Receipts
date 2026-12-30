import { name, who, vb } from './words.js';

export const ropeRule = 'Bull ropes. Four corners in order. Break the run and you both start again.';

const lines = [
  [
    'The man with the rope coils what’s left around his arm. The cowbell pulls it straight again.',
    'The rope goes tight enough to lift off the boards. Both pairs of boots stop.',
    'The first run gets as far as three. The return gets three as well.',
    'There’s one corner left. The rope is stretched from the far side, just clear of the mat.'
  ],
  [
    'The cowbell dips into the slack between them. They take the slack out before it can ring.',
    'The rope catches the light above the boards. Somebody’s pulled it taut from the other side.',
    'They go round three pads one way and three back. Neither can keep a hand on the last one.',
    'The last pad is shaking. There’s a yard of rope left between them.'
  ]
];

export function ropePage(v, bout, kind) {
  const [opening, middle, turn, last] = lines[v.shelf || 0];
  const bell = bout.events.filter(e => e.k === 'cowbell').map(e => {
    const nameOf = who(v, e.by, true);
    return `${nameOf} ${vb(nameOf, 'swings', 'swing')} the cowbell into ${who(v, e.on)}.`;
  });
  const winner = who(v, bout.winner, true);
  const ending = `${winner} ${vb(winner, 'touches', 'touch')} the fourth corner.`;
  if (kind === 'opening' || kind === 'title') {
    const watch = kind === 'title' ? `The referee ties one end to ${name(v, bout.a)} and the other to ${name(v, bout.b)}.` : opening;
    return { title: 'On the rope', lines: [watch] };
  }
  if (kind === 'middle') return { title: 'Pulling', lines: [middle, ...bell] };
  if (kind === 'turn') return { title: 'Round the posts', lines: [turn] };
  if (kind === 'title-cover') {
    const lead = v.shelf ? 'They have one pad left to find. Nobody in the front row is sitting back.' : 'The referee stands between two posts and looks along the rope towards the last one.';
    return { title: 'The last corner', lead, after: `${winner} ${vb(winner, 'reaches', 'reach')} the pad first.` };
  }
  if (kind === 'cover-final') return { title: 'The last corner', lead: last, after: '' };
  return { title: ending, lines: [] };
}

export const PULL = { clean: 'Drag them round', stiff: 'Let them drag you', dirty: 'Use the cowbell' };
export const PULL_NOTE = {
  clean: 'Noise +5, Body −3.',
  stiff: 'Noise −3. Six more power if you go for the last corner.',
  dirty: 'Nine off their Body. Over +3 for a heel, −4 for a babyface. A receipt comes due.'
};
