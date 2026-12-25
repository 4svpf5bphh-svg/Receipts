// The end of the tour: how you did, how the year stands, and what everybody was really up to.
import { NPCS } from '../rules/table.js';
import { got } from '../rules/agendas.js';
import { HOME, LEVELS, NEXT, scout } from '../story/end.js';
import { copyText, level } from '../story/copy.js';
import { cap } from '../story/people.js';
import { aim, aimSeen } from '../story/start.js';
import { $, btn, draw, mug, place, ps, snd } from './ui.js';
import { stages } from './play.js';
import { race } from './rooms.js';
import { title } from './start.js';

stages.end = (S) => {
  const l = level(S), p = S.people.you, best = Math.max(0, ...S.results.filter((r) => r.scout && [r.a, r.b].includes('you')).map((r) => r.stars));
  const [t, d] = aim(p.agenda), late = S.bills.some((b) => b.who === 'burden');
  place(S.champ === 'you' ? 'belt-up' : 'driveday');
  if (l !== 'none') snd.hit('big');
  draw(`<p class="lab">The winter tour’s over</p><h2 class="wide">${LEVELS[l][0]}</h2><p class="say">${LEVELS[l][1]}</p>` +
    ps([scout(best), HOME[S.burden][late ? 'late' : 'paid']], 'say') +
    `<div class="goal ${got(S, 'you') ? 'yes' : ''}"><p class="lab">${got(S, 'you') ? 'You got what you came for' : 'You didn’t get what you came for'}</p><b>${t}</b><p>${d}</p></div>` +
    `<div><p class="lab">Nights as champion, 6 shows into a year of 24</p>${race(S)}<p class="dim small">Whoever has the most at New Year wins.</p></div>` +
    `<div><p class="lab">What they were all really up to</p><div class="table">${NPCS.map((x) => `<p>${mug(x, 'tiny')}<span>${cap(aimSeen(x, S.people[x].agenda))}</span><em>${got(S, x) ? 'Got it' : 'No'}</em></p>`).join('')}</div></div>` +
    `<p>${NEXT}</p>` + btn('copy', 'Copy this tour', 'To paste in the project') + btn('done', 'Title page', '', 'alt') + '<div id="copied"></div>', {
    done: title,
    copy: async () => {
      const text = copyText(S);
      try {
        await navigator.clipboard.writeText(text);
        $('#copied').innerHTML = '<p class="lab">Copied.</p>';
      } catch {
        $('#copied').innerHTML = '<p class="dim">Hold your finger on this, and copy it.</p><textarea readonly></textarea>';
        $('#copied textarea').value = text;
      }
      $('#copied').scrollIntoView({ block: 'end' });
    }
  }, 'full');
};
