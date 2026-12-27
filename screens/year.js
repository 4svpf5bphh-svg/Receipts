import { pages, order } from '../rules/year.js';
import { scores } from '../rules/table.js';
import { got } from '../rules/agendas.js';
import { YEAR_LEVEL, MIDNIGHT, holder, verdict, notebook, lines, terms, offerLine, CHOICE, account, last } from '../story/year.js';
import { BIG } from '../story/company.js';
import { level, yearText } from '../story/copy.js';
import { homeLine } from '../story/home.js';
import { aim, aimSeen, BURDENS } from '../story/start.js';
import { N } from '../story/people.js';
import { btn, draw, head, mug, place, ps } from './ui.js';
import { did, stages } from './play.js';
import { begin, title } from './start.js';
import { copy, pasted } from './copied.js';

const next = () => did({ do: 'ok' });
function page(photo, label, h, body, button) {
  place(photo);
  draw(`<p class="lab">${label}</p><h2>${h}</h2>${body}` + btn('ok', button), { ok: next }, 'full');
}
export function marks(S) {
  const { h, text } = lines(S);
  return `<div class="goal">${head(notebook, h)}${ps(text, 'small')}<p>${terms}</p></div>`;
}
stages.midnight = S => page('belt-up', 'Halloway · Midnight', holder(S), ps([MIDNIGHT], 'say'), 'Count the nights');
stages.year = S => {
  const table = scores(S);
  const rows = order(S).map(x => `<p class="${x === 'you' ? 'me' : ''}"><b>${table[x].nights}</b><span>${N(x)}</span></p>`).join('');
  page('board', 'Nights as champion', verdict(S), `<div class="table standings">${rows}</div>`, 'The man in the balcony');
};
stages.offer = S => {
  place('balcony');
  const mine = S.year.offer === 'you';
  const buttons = mine ? btn('sign', 'Sign it') + btn('stay', 'Stay here', '', 'alt') : btn('ok', 'Go home');
  draw(`<h2>${BIG.full}</h2>` + marks(S) + ps([offerLine(S)], 'say') + buttons, {
    sign: () => did({ do: 'sign' }), stay: () => did({ do: 'stay' }), ok: next
  }, 'full');
};
stages.answer = S => {
  const [h, t] = CHOICE[S.year.choice];
  page('curtain', BIG.short, h, ps([t], 'say'), 'Go home');
};
stages.homecoming = S => {
  const [t, d] = aim(S.people.you.agenda);
  page('phonebox', got(S, 'you') ? 'You got what you came for' : 'You missed what you came for', t,
    ps([d], 'dim') + `<p class="lab">${BURDENS[S.burden][0]}</p>` + ps([homeLine(S)], 'say'), 'What went on behind your back');
};
stages.accounts = S => {
  const all = pages(S, 'you'), { aims, rows } = all[S.year.page];
  const line = e => aims ? aimSeen(e, S.people[e].agenda) + (got(S, e) ? '. Got it.' : '. Missed it.') : account(e);
  page('locker', aims ? 'Autumn' : 'The whole year', aims ? 'What they came for' : 'Who kept their word',
    rows.map(e => `<div class="receipt">${mug(aims ? e : e.by)}<p>${line(e)}</p></div>`).join(''),
    S.year.page + 1 < all.length ? 'Turn the page' : 'Turn the light out');
};
export function finishYear(S) {
  const [h, t] = YEAR_LEVEL[level(S)];
  place('driveday');
  draw(`<p class="lab">New Year’s Day</p><h2 class="wide">${h}</h2>` + ps([t, last], 'say') +
    btn('copy', 'Copy this year', 'All four tours, to paste in the project') + btn('new', 'Start another year', '', 'alt') + btn('done', 'Title page', '', 'alt') + pasted,
    { copy: () => copy(yearText(S)), new: begin, done: title });
}
