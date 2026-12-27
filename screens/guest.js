import { calls, top } from '../rules/guest.js';
import { booking, covering, shirt } from '../story/guest.js';
import { N } from '../story/people.js';
import { G, play } from '../solo/game.js';
import { go, stages } from './play.js';
import { back, draw, head, mug, place, row } from './ui.js';
import { count } from './count.js';

stages.shirt = (S, side) => {
  place('ring');
  const { a, b } = top(S);
  const title = head('The main event', 'For the belt') +
    `<div class="bout">${mug(a)}<div>${N(a)} against ${N(b)}</div>${mug(b)}</div><p class="say">${booking(S)}</p>`;
  const choices = calls(S);
  const options = !side ? [choices[0]] : side === top(S).win ? choices.filter(k => k === 'slow' || k === 'fastOther') :
    choices.filter(k => k === 'slowOther' || k === 'fast');
  draw(title + (side ? back('The count', 'again') + '<h2>' + N(side) + ' on top</h2>' : '<h2>You’re the referee</h2>') +
    '<div class="list">' + (side ? '' : [a, b].map(x => row('side', N(x) + ' on top', covering(x, x === a ? b : a), x)).join('')) +
    options.map(k => row('count', ...shirt(S, k), k)).join('') + '</div>', {
    side: x => stages.shirt(S, x), again: () => stages.shirt(S),
    count: async k => {
      play({ do: 'count', k });
      await count(G.S, title, 0, false, G.S.card.guest.log);
      return go();
    }
  });
};
