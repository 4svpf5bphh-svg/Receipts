import { name } from '../../story/mates/words.js';
import { askedFavour, favourUnavailable, FRIEND_WORDS, friendDetails } from '../../story/mates/friends.js';
import { backButton, control, faces, goButton, p, page, portrait } from './ui.js';

export function friendNote(v, id) {
  return friendDetails(v, id).map(line => p(line, 'small dim')).join('');
}

export function favourButton(v, d, id) {
  const offer = v.friendOffers?.[id];
  if (!offer) return '';
  const [, label, hint] = FRIEND_WORDS[id];
  const why = d.pal ? `You’ve asked ${name(v, d.pal.who)} already.` : favourUnavailable(v, id, offer.why);
  return control('favour', label, why || hint, '', !!why);
}

export function favourPage(v, d, s, write, move, room) {
  const id = s.who;
  const offer = v.friendOffers?.[id];
  const back = () => move('second-person', { who: id });
  if (s.page === 'favour-target') {
    if (!offer?.targets?.length || d.pal) return back();
    return page(s.page, FRIEND_WORDS[id][1], backButton() +
      `<div class="mates${offer.targets.length === 3 ? ' three' : ''}" style="--mates:${offer.targets.length}">${faces(v, offer.targets, 'target')}</div>`, {
      back,
      target: on => write({ ...d, pal: { who: id, on } }, 'favour-answer', { who: id })
    }, room);
  }
  if (d.pal?.who !== id) return back();
  return page(s.page, '', portrait(v, id) + p(askedFavour(v, id), 'say') + goButton('Back in'), {
    next: () => move('second')
  }, room);
}
