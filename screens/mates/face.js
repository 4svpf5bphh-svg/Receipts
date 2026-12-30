import { FACES } from '../../rules/table.js';
import { FACE, PICK } from '../../story/faces.js';
import { ownArt } from '../art.js';
import { backButton, goButton, p, page, text } from './ui.js';

export function faceSetup(draft, choose, back, done) {
  const ids = Array.from({ length: FACES }, (_, i) => `you${i + 1}`);
  const id = FACE[draft.face] ? draft.face : ids[parseInt(draft.seed.slice(0, 6), 16) % ids.length];
  const [title] = PICK.start;
  const image = key => `background-image:url(${text(ownArt(key))})`;
  const current = `<div class="who"><div class="face big" role="img" aria-label="${text(FACE[id].looks)}"><i style="${image(id)}"></i></div>
    <div>${p(FACE[id].line, 'say')}</div></div>`;
  const faces = `<div class="faces">${ids.filter(key => key !== id).map(key =>
    `<button data-a="face" data-v="${key}" aria-label="${text(FACE[key].looks)}" style="${image(key)}"></button>`).join('')}</div>`;
  page('face', '', backButton() + `<h2>${text(title)}</h2>` + p('Any of them can be a babyface or a heel.', 'dim') + current + faces +
    goButton('That’s me', 'me'), { back, face: choose, me: () => done(id) }, 'locker', { keep: true });
}
