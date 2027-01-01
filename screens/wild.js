// Screens for the wild side of 1984.
import { wildChoices } from '../rules/wild.js';
import { hasFace } from './art.js';
import { wildChoiceText, wildFace, wildHead, wildOutcomeText, wildPlace, wildView } from '../story/wild.js';
import { nextTown } from './after.js';
import { did, stages } from './play.js';
import { look } from './town.js';
import { btn, draw, face, head, place, ps, row } from './ui.js';

stages.wild = (S) => {
  const w = S.night.wild;
  place(wildPlace(S, w));
  const who = wildFace(S, w);
  const top = head(wildHead(w), `Next: ${nextTown(S)}`);
  if (w.step === 'done') {
    const lines = wildOutcomeText(S, w);
    const body = hasFace(who) ? face(who, ps(lines, 'say'), look(S, who)) : ps(lines, 'say');
    return draw(top + body + btn('ok', 'Go on'), { ok: () => did({ do: 'ok' }) });
  }
  const { h, lines } = wildView(S, w);
  const intro = (h ? `<h2>${h}</h2>` : '') + ps(lines, 'say');
  const opts = wildChoices(S, 'you');
  const buttons = opts.map(c => {
    const [label, sub] = wildChoiceText(S, w, c);
    return row('k', label, sub, c.k, { off: c.off, end: c.end || '' });
  }).join('');
  draw(top + (hasFace(who) ? face(who, intro, look(S, who)) : intro) + `<div class="list">${buttons}</div>`,
    { k: (k) => did({ do: 'wild', k }) });
};
