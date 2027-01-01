import { afternoonBody, afternoonChoices } from '../rules/afternoon.js';
import { afternoonLabel, afternoonWords } from '../story/afternoon.js';
import { draw, head, place, ps, row } from './ui.js';
import { did } from './play.js';

export function afternoonPage(S) {
  const q = S.plus.page, p = S.people.you;
  place(q.tour === 3 ? 'fair' : 'afternoon');
  draw(head('The afternoon show') + ps(afternoonWords(S, q), 'say') + '<div class="list">' +
    afternoonChoices().map(k => row('k', ...afternoonLabel(p, q, k, k === 'no' ? null : afternoonBody(S, 'you', k)), k)).join('') +
    '</div>', { k: k => did({ do: 'plus', k }) });
}
