import { moveBar, MOVE_SLOTS, setMoves } from '../../mates/moves.js';
import { moveHint, moveTitle } from '../../story/mates/moves.js';
import { backButton, goButton, p, page, pickBar } from './ui.js';

const labels = { work: 'The opening', spot: 'The big spot', fin: 'The finish' };
export function movesPage(v, draft, move, quiet) {
  const picks = draft.plan.moves || setMoves(v.me);
  const bars = MOVE_SLOTS.map(slot => pickBar('pick-move', labels[slot],
    moveBar(v.me, slot).map(key => [`${slot}:${key}`, moveTitle(key)]), `${slot}:${picks[slot]}`, moveHint(v, picks[slot]))).join('');
  return page('moves', 'Your moves', backButton('Your match') + p('These change the crowd and what it takes out of you. They never decide the winner.', 'small') +
    bars + goButton('Back to the plan', 'back'), {
    'pick-move': value => {
      const [slot, key] = value.split(':');
      move('moves', {}, { ...draft, plan: { ...draft.plan, moves: { ...picks, [slot]: key } } }, true);
    },
    back: () => move('plan')
  }, 'curtain', { quiet, keep: true });
}
