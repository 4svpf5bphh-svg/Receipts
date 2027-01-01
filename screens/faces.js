// Picking your own face. The one you're looking at is large, and the rest are under it.
import { FACES } from '../rules/table.js';
import { G, play } from '../solo/game.js';
import { FACE, PICK } from '../story/faces.js';
import { ownArt, wear } from './art.js';
import { back, btn, draw, place, soon } from './ui.js';

const ALL = Array.from({ length: FACES }, (_, i) => 'you' + (i + 1));
export const warmFaces = () => soon(ALL.map(ownArt));
// `now` is the face you've got. If you haven't one, the year's own number decides which is on top, so that it isn't always the same.
export function pick({ now, seed = 0, why, leave, done, skip }) {
  const list = [...ALL], [h, t] = PICK[why];
  const swap = (k) => { const i = list.indexOf(k); [list[0], list[i]] = [list[i], list[0]]; };
  swap(FACE[now] ? now : ALL[Math.abs(seed) % ALL.length]);
  const show = (again) => {
    const [top, ...rest] = list;
    draw(back(...leave[0]) + `<h2>${h}</h2><p class="dim">${t}</p><div class="who"><div class="face big" role="img" aria-label="${FACE[top].looks}"><i style="background-image:url(${ownArt(top)})"></i></div>` +
      `<div><p class="say">${FACE[top].line}</p>${btn('me', 'That’s me')}${skip ? btn('skip', 'Stay as you are', '', 'alt') : ''}</div></div>` +
      `<div class="faces">${rest.map((k) => `<button data-a="face" data-v="${k}" aria-label="${FACE[k].looks}" style="background-image:url(${ownArt(k)})"></button>`).join('')}</div>`, {
      back: leave[1], face: (k) => { swap(k); show(true); }, me: () => done(top), skip
    }, again ? 'full quiet' : 'full');
  };
  place('locker');
  show();
}
// For a year that's already going.
export function change(why, leave, then) {
  const S = G.S, set = (k) => { play({ do: 'face', k }); wear(k); then(); };
  pick({ now: S.people.you.face, seed: S.first, why, leave, done: set, skip: why === 'late' ? () => set('') : null });
}
