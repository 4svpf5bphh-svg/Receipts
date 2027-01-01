import { BAG } from '../../mates/plus.js';
import { bagHoldHint, holdLead, missingBagLine, takeLead } from '../../story/mates/bag.js';
import { name } from '../../story/mates/words.js';
import { backButton, control, goButton, mug, p, page } from './ui.js';

export function bagPage(v, draft, screen, write, move) {
  const i = v.shelf || 0;
  if (screen.page === 'bag-hold') {
    return page(screen.page, 'The belt in your bag', p(holdLead[i], 'say') +
      control('hold', '“Thirty dollars.”', bagHoldHint(v.bagOdds)) + control('give', 'Give it to him'), {
      hold: () => write({ ...draft, things: [...draft.things, { do: 'booker', k: 'bag' }] }, 'first'),
      give: () => move('booker')
    }, 'beltbag');
  }
  if (screen.page === 'bag-take') {
    return page(screen.page, 'Have the belt away', backButton('Everybody') + p(takeLead[i], 'say') +
      goButton('Back in'), { back: () => write({ ...draft, bagTake: false }, 'second'), next: () => move('second') }, 'beltbag');
  }
  const { suspects } = v.bagClue;
  const [a, b] = suspects.map(id => name(v, id));
  const answer = bagAnswer => write({ ...draft, bagAnswer }, 'first');
  return page(screen.page, 'It’s gone', p(missingBagLine(v), 'say') + p(`${a} and ${b} were seen by your car.`, 'dim') +
    control('answer', 'Leave the $20', 'It comes back. You won’t know who', 'pay', v.me.cash < BAG.theft.cash) +
    suspects.map(id => control('answer', `“Was it you, ${name(v, id)}?”`, 'Right, and they pay you. Wrong, and they’ll remember it', id, false,
      { pic: mug(v, id, 'tiny') })).join('') +
    control('answer', 'Tell the booker', 'Office −6. He finds it', 'booker'), { answer }, 'beltbag');
}
