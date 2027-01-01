import { offerFor } from '../mates/offers.js';
import { hasFriends } from '../mates/plus.js';
import { opponents } from '../mates/table.js';
import { view } from '../mates/view.js';

const SIMPLE = {
  aim: 'keep', cards: 'sit', 'bag-hold': 'hold', 'bag-take': 'next', 'bag-missing': 'answer',
  'studio-target': 'target', 'favour-target': 'target', 'favour-answer': 'next'
};

// The pages that only new tours have: a friend, a favour, the cards, the studio and the bag.
async function friendsPage({ kind, state, have, click, tried }) {
  const { tour, draft } = state;
  if (SIMPLE[kind]) { await click(SIMPLE[kind]); return true; }
  if (kind === 'card-hand') { await click('play', tour.show === 2 ? 'cheat' : 'fold'); return true; }
  if (kind === 'studio') {
    if (await have('studio-answer')) await click('studio-answer', 'attack');
    else await click('next');
    return true;
  }
  const me = tour.humans[0], v = view(tour, me);
  const once = key => tried[key] !== tour.turn && (tried[key] = tour.turn);
  const free = id => !v.roster[id].out && !opponents(v.myBout, me).includes(id);
  if (kind === 'first' && !v.me.out && draft.doctor !== 'out' && draft.funeral !== 'go') {
    if (await have('cards') && once('cards')) { await click('cards'); return true; }
    const who = draft.things.length < 2 && v.npcs.find(id => free(id) && !draft.things.some(t => t.who === id && t.k === 'hang'));
    if (who && tour.show !== 1 && once('hang')) { await click('who', who); return true; }
  }
  if (kind === 'person' && v.npcs.includes(state.screen.who) && !await have('group')) { await click('back'); return true; }
  if (kind === 'person' && draft.things.some(t => t.who === state.screen.who)) { await click('back'); return true; }
  if (kind === 'second') {
    const who = v.npcs.find(id => v.friendOffers[id]?.targets);
    if (who && !draft.pal && once('favour')) { await click('who', who); return true; }
    if (await have('bag') && once('bag')) { await click('bag'); return true; }
  }
  if (kind === 'second-person') { await click(await have('favour') ? 'favour' : 'back'); return true; }
  return false;
}

export async function newPage({ kind, state, have, click, tried }) {
  const { tour, draft } = state;
  if (!(tour.rules >= 2)) return false;
  if (hasFriends(tour) && await friendsPage({ kind, state, have, click, tried })) return true;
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
