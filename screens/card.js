import { hand } from './court.js';
import { read, crew, portrait } from './steps.js';
import { draw, btn, face, held, place } from './ui.js';
import { foeOf } from '../rules/state.js';
import { handshake } from '../story/said.js';
import { referee } from '../story/plain.js';
import { N } from '../story/start.js';
import { promise, action } from '../story/said.js';
import { moveName } from '../story/cupboard.js';
import { role } from '../story/plain.js';
import { board } from './room.js';

const hints = {
  small: 'One easy fall',
  big: 'More money. Risk your neck and back.',
  top: 'If the fall goes wrong, you miss the next show.',
  lift: 'If the fall goes wrong, both backs take it.',
  care: 'A big catch costs a shoulder box.',
  liberty: 'Drop them. Look dangerous.',
  hurt: 'They’ll know you meant it.',
  stay: 'Do as booked',
  up: 'Spend a knee box',
  hold: 'Spend a hand box',
  light: 'Give them a chance'
};
export function card({ pg, q, v, view, go }) {
  place('arena');
  const t = pg.tonight,
    foe = foeOf(t, 'you'),
    keys = Object.keys(q.allowed),
    picks = v.picks || {},
    step = v.step || 0;
  if (q.jury && step === keys.length)
    return hand(pg, (jury) => go({ ...picks, jury }), step ? () => view({ picks, step: step - 1 }) : null);
  const key = keys[step],
    list = q.allowed[key],
    match = t.matches.find((m) => m.w === key);
  const advance = (key, value) => {
    const answers = { ...picks, [key]: value };
    return !q.jury && step + 1 === keys.length ? go(answers) : view({ step: step + 1, picks: answers });
  };
  if (key === 'camera' && !v.board)
    return draw(
      '<div class="head"><button data-a="back">‹ Back</button> Your card</div>' +
        '<h2>Who gets the camera?</h2><p>One picture. You’ll have proof if they do something on purpose.</p>' +
        crew(list.filter(Boolean), (id) => portrait(id, 'photo', role(t, id))) +
        '<button class="link" data-a="keep">Keep it in the bag</button>',
      { back: () => view(step ? { picks, step: step - 1 } : { ...v, board: true }),
        photo: (id) => advance(key, id), keep: () => advance(key, null) }, 'steps'
    );
  const pledged = pg.deals
    .filter((d) => d.day === pg.day)
    .map(handshake)
    .join(' ');
  const label = (k, x) =>
    k === 'treat'
      ? { care: 'Look after ' + N(foe), liberty: 'Take a liberty', hurt: 'Hurt ' + N(foe) }[x]
      : k === 'take'
        ? x
          ? 'Pocket $' + x
          : 'Count it right'
        : ['top', 'lift'].includes(x) ? moveName(pg, 'you', x)
        : t.ref === 'you'
          ? x
            ? 'For ' + N(x)
            : 'Straight'
          : action(x);
  const title = { neck: 'Your neck', treat: 'Their neck', finish: 'The finish', take: 'The tin' }[key];
  let h = '';
  if (!key)
    h = keys.length
      ? '<h2>Under the door</h2><div class="paper">' +
        keys.map((k) => '<p>' + (t.ref === 'you' ? N(k) + '’s match, ' : '') + label(k, picks[k]) + '</p>').join('') +
        '</div>'
      : t.keys === 'you'
        ? '<h2>You drive tonight</h2><p>Choose your route after the show. You get $10 for petrol and 1 Office if the truck’s on time.</p>'
        : board(t);
  else if (key === 'neck') h = face(foe, '<h2>What will you let ' + N(foe) + ' do to you?</h2>');
  else if (key === 'treat') h = held('bumpcard', '<h2>Their neck</h2><p>' + N(foe) + ' comes down in your hands.</p>');
  else if (key === 'finish') h = face(foe, '<h2>The finish</h2><p>Booked to ' + (list[0] === 'stay' ? 'lose' : 'win') + '.</p>');
  else if (match) h = held('refshirt', '<h2>The count</h2><p>' + N(match.w) + ' to beat ' + N(match.l) + '</p>');
  else h = held('tin-open', '<h2>' + title + '</h2><p>A wrong count can leave the tin $20 short.</p>');
  draw(
    `<div class="head"><button data-a="back">${step ? '‹ Back' : '‹ Board'}</button> Your card · ${pg.day}</div>
    <p>${referee(t)}</p>${v.board ? board(t) : h}
    ${
      v.board
        ? btn('back', 'My card')
        : key
          ? `<div class="opt">${list
              .map(
                (x, i) => `<button data-a="pick" aria-pressed="${picks[key] === x}" data-v="${i}">${label(key, x)}
    ${hints[x] ? '<span>' + hints[x] + '</span>' : ''}</button>`
              )
              .join('')}</div>`
          : btn('seal', keys.length ? 'Seal the card' : t.keys === 'you' ? 'Get the truck ready' : 'Watch from the back')
    }
    ${pledged && !v.board ? '<button class="memory" data-a="pledges">Your promises ›</button>' : ''}`,
    {
      pledges: () =>
        read('Your promises', pg.deals.filter((d) => d.day === pg.day).map(handshake), () => card({ pg, q, v, view, go })),
      back: () => view(v.board ? { ...v, board: false } : step ? { picks, step: step - 1 } : { ...v, board: true }),
      pick: (i) => advance(key, list[i]),
      seal: () => go(picks)
    }
  );
}
