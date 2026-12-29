import { studioChoices, studioOdds } from '../rules/studio.js';
import { studioIntro, studioMatch, studioMatchLabel, studioMicCost, studioMicIntro, studioMicLabel } from '../story/studio.js';
import { draw, head, place, ps, row } from './ui.js';
import { did } from './play.js';

export function studioPage(S) {
  const q = S.plus.page, mic = q.step === 'mic';
  place('microphone');
  const story = mic ? [studioMatch(q), studioMicIntro(q)] : studioIntro(q);
  const label = k => mic ? studioMicLabel(S.people.you, k, studioOdds(S, 'you'), S.show) : studioMatchLabel(S.people.you, q, k);
  draw(head(mic ? 'Ninety seconds' : 'The television studio', mic ? studioMicCost(S.people.you, q) : '') + ps(story, 'say') +
    '<div class="list">' + studioChoices(S, q).map(k => row('k', ...label(k), k)).join('') + '</div>', { k: k => did({ do: 'plus', k }) });
}
