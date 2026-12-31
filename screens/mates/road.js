import { roadOutcome } from '../../mates/road.js';
import { roadWords } from '../../story/mates/road.js';
import { control, goButton, mentionedFace, p, page } from './ui.js';

export function roadPage(v, draft, move) {
  if (!v.road) return move('board');
  const answer = draft.road;
  const outcome = roadOutcome(v.road, answer, v.prevRoll, v.seat);
  const { title, story, art, choices, result } = roadWords(v, answer, outcome);
  return page('road', title, p(story, 'say') + (answer !== undefined ?
    '<div class="goal">' + p(result) + '</div>' + goButton('The Board') :
    choices.map(([key, label, hint, off]) => control('road-answer', label, hint, key, off, { pic: mentionedFace(v, label) })).join('')), {
    'road-answer': key => move('road', {}, { ...draft, road: v.road.group ? key : Number(key) }),
    next: () => move('board')
  }, art, { keep: true });
}
