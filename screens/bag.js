import { missingChoices } from '../rules/bag.js';
import { holdLabel, holdResult, holdWords, missingLabel, missingWords } from '../story/bag.js';
import { look, N } from '../story/people.js';
import { btn, draw, face, head, mug, place, ps, row } from './ui.js';
import { did, home } from './play.js';

export function bagPage(S) {
  const q = S.plus.page;
  place(q.kind === 'beltMoney' ? 'office' : 'carnight');
  const go = () => { home(); return did({ do: 'ok' }); };
  const answer = k => did({ do: 'plus', k });
  if (q.kind !== 'beltMissing') {
    const h = q.kind === 'beltMoney' ? 'The booker' : 'The belt in your bag';
    return draw(head(h) + ps(q.answer ? [holdResult(q, S.show)] : holdWords(q, S.show), 'say') +
      (q.answer ? btn('ok', 'Go on') : `<div class="list">${holdLabel(q).map(([t, sub, k]) => row('k', t, sub, k)).join('')}</div>`), { ok: go, k: answer });
  }
  const words = ps(missingWords(q), 'say');
  const lead = q.pair.includes(q.last) ? face(q.last, `<h3>${N(q.last)}</h3>${words}`, look(S, q.last)) : words;
  if (q.answer) return draw(head('The belt') + lead + btn('ok', 'Go on'), { ok: go });
  const choices = missingChoices(S);
  return draw(head('Somebody’s had it') + lead +
    `<div class="list">${choices.filter(k => k !== 'without').map(k => {
      const [title, sub] = missingLabel(q, k);
      return row('k', title, q.tried.length ? sub + '. One thing before the bell.' : sub, k, {
        pic: q.pair.includes(k) ? mug(k, 'tiny', look(S, k)) : ''
      });
    }).join('')}</div>` +
    btn('k', ...missingLabel(q, 'without'), 'alt', 'without'), { k: answer });
}
