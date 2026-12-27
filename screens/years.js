import { SHOWS } from '../rules/table.js';
import { wall } from '../story/race.js';
import { years } from '../solo/years.js';
import { BIG } from '../story/company.js';
import { N, obj } from '../story/people.js';
import { aim, BURDENS, TOWNS } from '../story/start.js';
import { starText } from '../story/after.js';
import { back, btn, draw, esc, place } from './ui.js';

function line(r) {
  const { best, choice, offer } = r;
  const deal = choice ? (choice === 'sign' ? 'You signed' : 'You stayed') : offer ? 'Offered to ' + obj(offer) : 'No offer';
  const bout = best ? `${starText(best.stars)} against ${obj(best.against)}${best.third ? ' and ' + obj(best.third) : ''} at ${TOWNS[SHOWS[best.show - 1].town].n}` : 'No match';
  const [goal, what] = aim(r.aim);
  return `<div class="goal${r.winner === 'you' ? ' yes' : ''}"><b>${N(r.winner)} won with ${r.nights}. You had ${r.mine} night${r.mine === 1 ? '' : 's'}.</b>
    <p>${esc(BURDENS[r.burden][0])} · ${esc(goal)}. ${esc(what)} ${r.got ? 'Yes' : 'No'}.</p>
    <p>${BIG.short} · ${deal}.</p><p class="small">${bout}</p></div>`;
}
function book() {
  try {
    const rows = years(), best = rows.slice().sort((a,b) => b.nights - a.nights)[0];
    return best ? '<p>' + wall(best.nights, best.winner) + '</p>' + rows.map(line).join('') : '';
  } catch { return ''; }
}
export const past = () => book() ? btn('past', 'Past years', '', 'alt') : '';
export function showYears(title) {
  place('board');
  draw(back('Title page') + '<h2>Past years</h2>' + book(), { back: title }, 'full');
}
