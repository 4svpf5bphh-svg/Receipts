import { findBelt, keepBelt, openBeltOffice } from './bag.js';
import { cardsAct, openCards } from './cards.js';
import { studioAct } from './studio.js';
import { afternoonAct } from './afternoon.js';

export function plusAct(S, a, id) {
  if (S.stage === 'back' && a.do === 'booker' && ['beltHold', 'beltMoney'].includes(a.k)) {
    openBeltOffice(S, id, a.k);
    return true;
  }
  if (S.stage === 'back' && a.do === 'cards') {
    openCards(S, id);
    return true;
  }
  if (S.stage !== 'plus') return false;
  const q = S.plus.page;
  const close = () => {
    S.stage = q.back;
    delete S.plus.page;
  };
  if (q.answer && a.do === 'ok') close();
  else if (a.do === 'plus' && q.kind === 'afternoon') afternoonAct(S, id, a.k, close);
  else if (a.do === 'plus' && q.kind === 'studio') studioAct(S, id, a.k, close);
  else if (!q.answer && a.do === 'plus' && q.kind === 'cards') cardsAct(S, id, a, close);
  else if (!q.answer && a.do === 'plus' && q.kind === 'beltHold') {
    if (!keepBelt(S, id, a.k)) close();
  } else if (!q.answer && a.do === 'plus' && q.kind === 'beltMissing') findBelt(S, id, a.k);
  else throw new Error('That choice isn’t here');
  return true;
}
