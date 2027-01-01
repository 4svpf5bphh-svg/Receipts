import { CARD_BUTTONS, cardHandLines, cardTableLines } from '../../story/mates/cards.js';
import { backButton, control, p, page } from './ui.js';

export function cardsPage(v, draft, screen, move, write, canSit) {
  const back = () => move('first');
  if (!v.cards || !canSit) return back();
  if (screen.page === 'cards') {
    return page('cards', 'Cards', cardTableLines(v).map(line => p(line, 'say')).join('') +
      control('sit', 'Sit in', `$${v.cards.stake}`) + control('walk', 'Walk past'), {
      sit: () => move('card-hand'), walk: back
    }, 'cards');
  }
  return page('card-hand', 'Your hand', backButton('Cards') + cardHandLines(v).map((line, index) => p(line, index === 2 ? 'dim small' : 'say')).join('') +
    Object.entries(CARD_BUTTONS).map(([key, [label, hint]]) =>
      control('play', label, key === 'call' ? hint + v.cards.stake : hint, key)).join(''), {
    back: () => move('cards'),
    play: k => write({ ...draft, things: [...draft.things, { do: 'cards', k }] }, 'first')
  }, 'cards');
}
