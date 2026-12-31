import { offerFor } from '../mates/offers.js';

export async function newPage({ kind, state, have, click, tried }) {
  const { tour, draft } = state;
  if (!(tour.rules >= 2)) return false;
  if (kind === 'first' && !draft.offer && !draft.things.length) {
    const offer = offerFor(tour, tour.humans[0]);
    if (offer) { await click('who', offer.who); return true; }
  }
  if (kind === 'ref') {
    await click(await have('choose') ? 'choose' : 'back');
    return true;
  }
  if (kind === 'offer') {
    await click(await have('offer-answer') ? 'offer-answer' : 'back');
    return true;
  }
  if (kind === 'ringside') {
    await click('ringside-pick');
    return true;
  }
  if (kind === 'plan' && !tried.moves) {
    tried.moves = true;
    await click('moves');
    return true;
  }
  if (kind === 'moves') {
    await click('pick-move');
    await click('back');
    return true;
  }
  if (kind === 'road') {
    await click(await have('road-answer') ? 'road-answer' : 'next');
    return true;
  }
  return false;
}
