import { cardChoices } from '../rules/cards.js';
import { cardHand, cardLabel, cardResult, cardTable } from '../story/cards.js';
import { look } from '../story/people.js';
import { btn, draw, face, head, place, ps, row } from './ui.js';
import { did, home } from './play.js';

export function cardPage(S) {
  const q = S.plus.page, id = 'you';
  place('locker');
  const ask = k => did({ do: 'plus', k });
  if (q.answer) return draw(head('At the box') + ps(cardResult(S, q), 'say') + btn('ok', 'Go on'), { ok: () => { home(); return did({ do: 'ok' }); } });
  if (q.step === 'table') return draw(head('There’s a game going', '$' + q.stake + ' to sit in') + ps(cardTable(S, id, q), 'say') +
    row('k', 'Sit in', '$' + q.stake + ', and one of your things', 'sit') + row('k', 'Walk past', '', 'past'), { k: ask });
  const [hand, habit, room] = cardHand(q);
  return draw(head('Your hand') + ps([hand], 'say') + face(q.x, ps([habit], 'say'), look(S, q.x)) + ps([room], 'say') +
    '<div class="list">' + cardChoices(S, id, q).map(k => row('k', ...cardLabel(S, id, q, k), k)).join('') + '</div>', { k: ask });
}
