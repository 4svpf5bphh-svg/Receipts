import { studioLead, STUDIO_BUTTONS } from '../../story/mates/studio.js';
import { backButton, control, faces, goButton, p, page } from './ui.js';

export function studioPage(v, draft, screen, move, write) {
  const others = v.humans.filter(id => id !== v.seat);
  const answer = (k, on = null) => write({ ...draft, studio: { k, on } }, 'board');
  if (screen.page === 'studio-target') {
    return page(screen.page, STUDIO_BUTTONS.attack[0], backButton() +
      `<div class="mates${others.length === 3 ? ' three' : ''}" style="--mates:${others.length}">${faces(v, others, 'target')}</div>`, {
      back: () => move('studio'), target: on => answer('attack', on)
    }, 'studio');
  }
  return page('studio', 'The television studio', p(studioLead(v), 'say') +
    (v.studio.forced ? p('You’re in bed.') + goButton('The Board')
      : Object.entries(STUDIO_BUTTONS).map(([k, [label, hint]]) => control('studio-answer', label, hint, k)).join('')), {
    next: () => move('board'),
    'studio-answer': k => k === 'attack' && others.length > 1 ? move('studio-target') : answer(k, k === 'attack' ? others[0] : null)
  }, 'studio');
}
