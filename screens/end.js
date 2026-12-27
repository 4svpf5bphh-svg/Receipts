import { finishYear } from './year.js';
// The end of the tour: how you did, how the year stands, and what everybody was really up to.
import { firstOf, scores, TOURS, tourOf, YEAR } from '../rules/table.js';
import { more } from '../rules/tours.js';
import { got } from '../rules/agendas.js';
import { HALFWAY, HOME, HOME2, HOME3, LEVELS, ON, scout } from '../story/end.js';
import { copyText, level, settled } from '../story/copy.js';
import { behind, raceSays, standings, tally } from '../story/eve.js';
import { GONE } from '../story/debts.js';
import { mischief } from '../story/stir.js';
import { cap } from '../story/people.js';
import { aim, aimSeen, soFar } from '../story/start.js';
import { btn, draw, mug, place, ps, snd } from './ui.js';
import { did, stages } from './play.js';
import { race } from './rooms.js';
import { copy, pasted } from './copied.js';
import { title } from './start.js';

stages.end = (S) => {
  if (S.year) return finishYear(S);
  const tour = tourOf(S.show), done = settled(S), l = done ? level(S) : 'none', p = S.people.you, best = Math.max(0, ...S.results.filter((r) => tourOf(r.show) === tour && r.scout && [r.a, r.b].includes('you')).map((r) => r.stars));
  const table = scores(S), cast = Object.keys(table).filter(x => x !== 'you' && (S.departed?.[x] ? S.departed[x].show === S.show : done));
  const secrets = behind(S, firstOf(S.show)), mine = mischief(S, firstOf(S.show));
  const [t, d] = aim(p.agenda), late = S.bills.some((b) => b.who === 'burden');
  place(S.champ === 'you' ? 'belt-up' : 'driveday');
  if (l !== 'none') snd.hit('big');
  draw(`<p class="lab">The ${TOURS[tour - 1]} tour’s over</p>` + (done ? `<h2 class="wide">${LEVELS[l][0]}</h2><p class="say">${LEVELS[l][1]}</p><div class="goal ${standings(S).me > standings(S).top ? 'yes' : ''}"><p class="lab">And the year</p><b>${tally(S)}</b><p>${raceSays(S)}</p></div>` : `<h2 class="wide">${tally(S)}</h2><p class="say">${raceSays(S)}</p>`) +
    ps([S.departed?.apollo?.show === S.show && (S.returned ? 'Apollo hands the belt back. The first two in line fight for it at the first show of autumn.' : 'Apollo leaves on the night train. There’s a gold thread on the seat.'), scout(best), p.terms?.lost ? GONE[S.burden][p.terms.lost >= firstOf(S.show) ? 0 : 1] : [HOME, HOME2, HOME3][tour - 1][S.burden][late ? 'late' : 'paid']], 'say') +
    `<div class="goal ${got(S, 'you') && done ? 'yes' : ''}"><p class="lab">${!done ? 'What you came for' : got(S, 'you') ? 'You got what you came for' : 'You didn’t get what you came for'}</p><b>${t}</b><p>${d}</p>${done ? '' : `<p>${soFar(S)}</p>`}</div>` +
    `<div><p class="lab">Nights as champion, ${S.show} shows into a year of ${YEAR}</p>${race(S)}<p class="dim small">Whoever has the most at New Year wins.</p></div>` +
    (cast.length ? `<div><p class="lab">${done ? 'What they were all really up to' : 'What Apollo was really up to'}</p><div class="table">${cast.map((x) => `<p>${mug(x, 'tiny')}<span>${cap(aimSeen(x, table[x].agenda))}</span><em>${got(S, x) ? 'Got it' : 'No'}</em></p>`).join('')}</div></div>` : '') +
    (done ? '' : `<p class="dim small">${HALFWAY}${tour === 1 ? 'in June' : 'at New Year'}.</p>`) +
    `<div><p class="lab">What went on behind your back</p>${secrets.length ? `<div class="table">${secrets.map(([x, t]) => `<p>${mug(x, 'tiny')}<span>${t}</span><em></em></p>`).join('')}</div>` : '<p>Nothing. It was all done to your face.</p>'}</div>` +
    (mine.length ? `<div><p class="lab">What you started</p><div class="table">${mine.map(([x, t]) => `<p>${mug(x, 'tiny')}<span>${t}</span><em></em></p>`).join('')}</div></div>` : '') +
    (more(S) ? btn('on', ...ON[tour]) : '') + btn('copy', 'Copy this tour', 'To paste in the project', more(S) ? 'alt' : '') + btn('done', 'Title page', '', 'alt') + pasted, {
    done: title,
    on: () => did({ do: 'on' }),
    copy: () => copy(copyText(S))
  }, 'full');
};
