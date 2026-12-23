import { draw, place, small, btn } from './ui.js';
import { N } from '../story/start.js';
import { role } from '../story/plain.js';
import { open } from '../rules/receipts.js';
import { others } from '../rules/state.js';
import { T } from '../rules/table.js';

export function night({ pg, q, v, view, go }) {
  place('motel');
  const p = pg.me,
    mate = pg.tonight.cars.you,
    receipts = open(pg, 'you');
  const a = { bed: 'car', pack: !!p.packed, look: false, office: null, pin: null, vote: null, ...v };
  const select = (k, x, label, hint = '') =>
    `<button data-a="${k}" data-v='${JSON.stringify(x)}' aria-pressed="${a[k] === x}">${label}${hint ? '<span>' + hint + '</span>' : ''}</button>`;
  const prices = Object.entries(q.prices)
    .map(([k, n]) => select('bed', k, k === 'half' ? 'With ' + N(mate) : k === 'bed' ? 'Alone' : 'Car', n ? '$' + n : 'Free'))
    .join('');
  const receiptNames = { case: 'Packed', word: 'Promise', hurt: 'Hurt', attempt: 'Tried to leave', named: 'False report' };
  const toggle = (k) => (x) => view({ ...a, [k]: JSON.parse(x) });
  draw(
    `<h2>Turn in</h2><p>In your pocket · $${p.cash}</p><div class="opt">${prices}</div>
    ${a.bed === 'half' ? '<div class="opt">' + select('look', true, 'Look in the case') + select('look', false, 'Leave it alone') + '</div><p class="aim">If they won’t share, you sleep in the car.</p>' : ''}
    ${q.pack ? '<div class="opt">' + select('pack', true, 'Pack', 'For another night') + select('pack', false, 'Unpacked') + '</div>' : ''}
    ${receipts.length ? '<p class="lab">Pin a receipt to the wall</p><div class="opt">' + select('pin', null, 'Keep them') + receipts.map((r, i) => select('pin', i, N(r.on), receiptNames[r.why])).join('') + '</div>' : ''}
    <p class="lab">One name for tomorrow’s tin</p>
    <div class="crew">${q.names.map((x) => select('vote', x, small(x) + N(x) + '<span>' + role(pg.tonight, x) + '</span>')).join('')}</div>
    ${
      q.office
        ? '<h3>Ring the office?</h3><p>Use your one call. They open the case after packing. Catch them for 1 Word and 1 Office. Guess wrong and lose 2 Word. They get a receipt.</p>' +
          select('office', null, 'Keep my call') +
          '<div class="crew">' +
          others('you')
            .map((x) => select('office', x, small(x) + N(x) + '<span>' + role(pg.tonight, x) + '</span>'))
            .join('') +
          '</div>'
        : ''
    }
    ${btn('seal', 'Lights out', !a.vote ? 'Default to highest Word' : 'Your vote stays private')}
    ${pg.day === T.cars ? '<p>Pack tonight to ring tomorrow. A roommate can look inside.</p>' : ''}`,
    {
      bed: toggle('bed'),
      pack: toggle('pack'),
      look: toggle('look'),
      office: toggle('office'),
      pin: toggle('pin'),
      vote: toggle('vote'),
      seal: () => go(a)
    },
    'low'
  );
}
