import { offerOptions, wordAbout } from '../../mates/offers.js';
import { name } from '../../story/mates/words.js';
import { offerLine, offerResult, offerYes } from '../../story/mates/offers.js';
import { backButton, control, goButton, mug, p, page, portrait } from './ui.js';

export function offerPage(v, draft, write, back, room) {
  const offer = v.offer;
  if (!offer) return back();
  const answer = draft.offer;
  const fact = offer.kind === 'tell' && offer.targets.includes(answer) ? wordAbout(v, offer, answer) : null;
  const rows = offerOptions(offer).map(key => {
    if (key === 'no') return control('offer-answer', 'Leave it', '', key);
    if (key === 'yes') return control('offer-answer', ...offerYes(offer), key);
    return control('offer-answer', name(v, key), '', key, false, { pic: mug(v, key, 'tiny') });
  }).join('');
  return page('offer', 'A word', backButton('Everybody') + portrait(v, offer.who) +
    p(answer ? offerResult(v, offer, answer, fact) : offerLine(v, offer), 'say') +
    (answer ? goButton('Back in', 'back') : rows), {
    back,
    'offer-answer': value => write({ ...draft, offer: value }, 'offer')
  }, room);
}
