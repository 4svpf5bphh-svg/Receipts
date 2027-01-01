import { AIM_HINT, AIM_LEAD, aimAdvice, aimStatus, aimWords } from '../../story/mates/aims.js';
import { backButton, control, mug, p, page, text } from './ui.js';

export function pickAim(v, draft, write, move, place) {
  return page('aim', 'What you’re really here for', backButton('Tonight’s card') +
    p(AIM_LEAD[v.shelf || 0], 'say') + p(AIM_HINT, 'dim') + v.aimOptions.map((aim, index) => {
      const [, label, hint] = aimWords(v, aim);
      return control('keep', label, hint, index, false, { pic: aim.target ? mug(v, aim.target, 'tiny') : '' });
    }).join(''), {
      back: () => move('card'),
      keep: choice => write({ ...draft, aim: Number(choice) }, 'first')
    }, place);
}

export function aimCard(v) {
  const [title, progress] = aimStatus(v, v.aim);
  const advice = aimAdvice(v, v.aim);
  return title ? `<div class="goal"><p class="lab">What you’re here for</p><b>${text(title)}</b>${p(progress)}${advice ? p(advice, 'small dim') : ''}</div>` : '';
}
