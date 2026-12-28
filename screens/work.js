// Behind the curtain: agreeing a plan before you walk out, and halfway when it comes due.
import { planChoices } from '../rules/work.js';
import { askWords, factLines, planChoiceLabel } from '../story/work.js';
import { slot } from '../story/match.js';
import { look, WHO } from '../story/people.js';
import { draw, face, head, place, ps, row, snd, warm } from './ui.js';
import { did, view } from './play.js';

export function planScreen(S) {
  place('curtain');
  warm(['ring']);
  const m = S.match, x = m.x, b = S.card.bouts.find(q => [q.a, q.b].includes(m.id));
  const facts = factLines(S);
  const opts = planChoices(S, m.id).map(o => row('p', ...planChoiceLabel(S, o), o.k, { hot: o.k === 'theirs' }));
  draw(
    head(slot(S, b), m.title ? 'For the belt' : '') +
    face(x, `<h3>${WHO[x].full}</h3><p class="say">${askWords(S)}</p>`, look(S, x)) +
    (facts.length ? `<div class="rem">${ps(facts)}</div>` : '') +
    `<div class="list">${opts.join('')}</div>`,
    { p: (k) => { view.out = S.show; snd.hit('bell'); return did({ do: 'round', k }); } },
    'full'
  );
}
