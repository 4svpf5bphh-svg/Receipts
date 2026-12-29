import { lockerArt } from './art.js';
// The parts of a match that only some matches have: who's in your corner, who's round the ring, and the rope.
import { choices, routes } from '../rules/falls.js';
import { fallLabel, routeLabel } from '../story/falls.js';
import { floorPop, floors, outside } from '../rules/jacks.js';
import { corners } from '../rules/tag.js';
import { pulls } from '../rules/rope.js';
import { cornerLabel, floorHeading, floorHint, floorLabel, KIND, matchBrief, mateNote, outLabel, pullLabel } from '../story/kinds.js';
import { boutOf } from '../rules/booker.js';
import { slot } from '../story/match.js';
import { cap, N, obj } from '../story/people.js';
import { draw, head, mug, place, row } from './ui.js';
import { did } from './play.js';

const list = (title, right, rows) => `<div class="head later"><b>${title}</b><span>${right}</span></div><div class="list later move">${rows.join('')}</div>`;
export function rulesBox(S) {
  const brief = matchBrief(S);
  return brief ? `<section class="goal match-brief"><b>${brief[0]}</b>${brief[1].map(line => `<p>${line}</p>`).join('')}</section>` : '';
}
// Before you go out. It's the first thing that you're asked, so it comes before the curtain.
export function pick(S) {
  const m = S.match;
  place(lockerArt(S));
  draw(head(slot(S, boutOf(S, m.id)), m.title ? 'For the belt' : KIND.tag) + `<h2>Who’s in your corner?</h2>${rulesBox(S)}<div class="list">${m.four.map((x) => row('m', cap(N(x)), mateNote(S, x), x, { pic: mug(x) })).join('')}</div>`, { m: (k) => did({ do: 'round', k }) });
}
export const four = (S) => (S.match.mate ? `<div class="two small dim"><div>With ${obj(S.match.mate)}</div><div>With ${obj(S.match.foe)}</div></div>` : '');
export function own(S, loud, inTen) {
  const m = S.match, odds = (o) => (o.p ? `${inTen(o.p)} that it works. ` : '');
  if (m.phase === 'market') return list('Where to?', 'Noise', routes(S, 'you').map(o => row('m', ...routeLabel(o), o.k, { end: loud(o.pop) })));
  if (m.phase === 'firstFall' || m.phase === 'secondFall') return list(m.pins.length ? 'Second fall' : 'First fall', '', choices(S, 'you').map(k => row('m', ...fallLabel(m, k), k)));
  if (m.phase === 'floor') return `<h3 class="later">${floorHeading}</h3><p>${floorHint}</p><div class="list move">${floors(S, m.id).map(o => row('m', ...floorLabel(S, o), o.k, { end: loud(floorPop(o)) })).join('')}</div>`;
  if (m.phase === 'corner') return list('What do you do?', 'Noise', corners(S, 'you').map((o) => { const [t, s] = cornerLabel(S, o.k); return row('m', t, odds(o) + s, o.k, { end: loud(o.pop) }); }));
  if (m.phase === 'rope') return list(m.go > 1 ? 'And the next one?' : 'The first corner', '', pulls(S, 'you').map((o) => { const [t, s] = pullLabel(S, o.k); return row('m', t, odds(o) + s, o.k, { end: loud(o.pop) }); }));
  return '';
}
export const outRow = (S, loud) => { const o = outside(S, 'you'); return row('m', ...outLabel(S, o), 'out', { hot: o.foes.length > 1, end: loud(o.pop) }); };
