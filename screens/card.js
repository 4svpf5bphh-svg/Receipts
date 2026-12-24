import { socialNotice } from './social.js';
import { T } from '../rules/table.js';
import { hand } from './court.js';
import { read, crew, portrait } from './steps.js';
import { draw, btn, face, held, place, esc } from './ui.js';
import { foeOf, matchOf, partnerOf } from '../rules/state.js';
import { handshake } from '../story/said.js';
import { referee } from '../story/plain.js';
import { boxes } from '../story/season.js';
import { lastNight } from '../story/calendar.js';
import { N } from '../story/start.js';
import { promise, action } from '../story/said.js';
import { moveName } from '../story/cupboard.js';
import { role } from '../story/plain.js';
import { board } from './room.js';

const hints = {
  small: 'Safe, and nobody will remember it.',
  big: 'Up 1 Over. Dropped, down 2 and hurt.',
  top: 'Up 2 Over. Dropped, down 2 and out a show.',
  lift: 'Up 1 Over each. Dropped, you’re both hurt.',
  care: 'A big catch costs a shoulder box.',
  liberty: 'Drop them. Look dangerous.',
  hurt: 'They’ll know you meant it.',
  pull: 'They lose a neck box. It can go wrong.',
  stay: 'Do as booked',
  up: 'Spend a knee box',
  hold: 'Spend a hand box',
  light: 'Give them a chance'
};
// What is known about the hands you are about to land in, and about the crowd.
function safety(pg, foe) {
  const mine = pg.deals.filter((d) => !d.row && d.day === pg.day && [d.a, d.b].includes(foe) && (d.a === foe ? d.give : d.want).includes('care'));
  return (mine.length ? N(foe) + ' promised to look after you.' : 'Nobody has promised to catch you.') +
    (pg.me.dull === T.quiet - 1 ? ' Play it safe again and you go down 1 Over.' : '');
}
export function card({ pg, q, v, view, go }) {
  place('arena');
  const t = pg.tonight,
    foe = foeOf(t, 'you'),
    bout = matchOf(t, 'you'),
    keys = Object.keys(q.allowed),
    picks = v.picks || {},
    step = v.step || 0;
  const special = t.matches.find((m) => T.specials.includes(m.kind));
  const thanked = pg.log.some((e) => e.k === 'myWord' && e.day === pg.day);
  const notice = socialNotice(pg) || special && (special.kind === 'cage' ? 'Cage · ' : 'Dog collar · ') + N(special.w) + ' v ' + N(special.l);
  if (q.jury && step === keys.length)
    return hand(pg, (jury) => go({ ...picks, jury }), step ? () => view({ picks, step: step - 1 }) : null, !step && notice);
  const key = keys[step],
    list = q.allowed[key],
    match = t.matches.find((m) => m.w === key);
  const advance = (key, value) => {
    const answers = { ...picks, [key]: value };
    return !q.jury && step + 1 === keys.length ? go(answers) : view({ step: step + 1, picks: answers });
  };
  if (key === 'neck' && !v.board) place('ring');
  if (key === 'camera' && !v.board)
    return draw(
      '<div class="head"><button data-a="back">‹ Back</button> Your card</div>' +
        (!step && notice ? '<p>' + notice + '</p>' : '') +
        '<h2>Who gets the camera?</h2><p>One picture. You’ll have proof if they do something on purpose.</p>' +
        crew(list.filter(Boolean), (id) => portrait(id, 'photo', role(t, id))) +
        '<button class="link" data-a="keep">Keep it in the bag</button>',
      { back: () => view(step ? { picks, step: step - 1 } : { ...v, board: true }),
        photo: (id) => advance(key, id), keep: () => advance(key, null) }, 'steps'
    );
  if (key === 'colour' && !v.board) {
    place('ring');
    return draw('<div class="head"><button data-a="back">‹ Back</button> Your card</div>' +
      '<h2>Will you use the razor?</h2><p>$20 in the house. Up 1 Over if you’re not held down. A neck box and any robes are gone.</p>' +
      '<div class="opt underneath"><button data-a="no">Not tonight</button><button data-a="yes">Use it<span>' +
      (pg.me.bag.razor === 1 ? 'Last one' : 'One left after this') + '</span></button></div>',
    { back: () => view({ picks, step: step - 1 }), no: () => advance(key, false), yes: () => advance(key, true) });
  }
  if (key === 'finish' && bout?.kind === 'barn' && !v.board) {
    place('barn');
    return draw('<div class="head"><button data-a="back">‹ Back</button> Dry Fork</div>' +
      '<h2>Who wins?</h2><p>There’s no ring. You and ' + N(foe) + ' each write a name.</p>' +
      '<div class="opt underneath"><button data-a="self">Me<span>Both your own names means a real fight.</span></button>' +
      '<button data-a="other">' + N(foe) + '<span>If you agree, there’s $20 more in the house.</span></button></div>',
    { back: () => view({ picks, step: step - 1 }), self: () => advance(key, 'self'), other: () => advance(key, 'other') });
  }
  if (key === 'finish' && bout?.kind === 'loser' && !v.board)
    return draw('<div class="head"><button data-a="back">‹ Back</button> ' + lastNight() + '</div>' +
      face(foe, '<h2>Who stays?</h2><p>You each write a name. You have ' + boxes(pg.me.body) + ' boxes left.</p>') +
      '<div class="opt underneath"><button data-a="self">Me<span>If you both say that, it’s a real fight. More boxes wins.</span></button>' +
      '<button data-a="other">' + N(foe) + '<span>You leave town. If you both say that, it’s a coin.</span></button></div>',
    { back: () => view({ picks, step: step - 1 }), self: () => advance(key, 'self'), other: () => advance(key, 'other') });
  if (key === 'tag' && !v.board) {
    const mate = partnerOf(t, 'you');
    return draw('<div class="head"><button data-a="back">‹ Back</button> Your card</div>' +
      face(mate, '<h2>' + N(mate) + ' reaches for you</h2><p>They’re hurt, and they need you to come in.</p>') +
      '<div class="opt underneath"><button data-a="take">Take the tag<span>A hand can still slip.</span></button>' +
      '<button data-a="let">Let them reach<span>They’re dropped twice. You go up ' + T.hotTag + ' Over. It’ll look like a slip.</span></button></div>',
    { back: () => view({ picks, step: step - 1 }), take: () => advance(key, 'take'), let: () => advance(key, 'let') });
  }
  const pledged = pg.deals
    .filter((d) => d.day === pg.day)
    .map(handshake)
    .join(' ');
  const label = (k, x) =>
    k === 'treat'
      ? { care: 'Look after ' + N(foe), liberty: 'Take a liberty', pull: 'Pull it', hurt: 'Hurt ' + N(foe) }[x]
      : k === 'take'
        ? x
          ? 'Pocket $' + x
          : 'Count it right'
        : k === 'neck' ? ({ small: 'Something small', big: 'Something big' }[x] || esc(moveName(pg, 'you', x)))
        : k === 'tag' ? { take: 'Take the tag', let: 'Let them reach' }[x]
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
  else if (key === 'treat' && bout?.kind === 'collar') h = '<h2>Their neck</h2><p>The chain is between you and ' + N(foe) + '.</p>';
  else if (key === 'neck') h = face(foe, '<h2>What will you let ' + N(foe) + ' do to you?</h2><p>' + safety(pg, foe) + '</p>');
  else if (key === 'treat') h = held('bumpcard', '<h2>Their neck</h2><p>' + N(foe) + ' comes down in your hands.</p>');
  else if (key === 'finish') h = face(foe, '<h2>The finish</h2><p>Booked to ' + (list[0] === 'stay' ? 'lose' : 'win') + '.</p>');
  else if (match) h = held('refshirt', '<h2>The count</h2><p>' +
    (['barn', 'loser'].includes(match.kind) ? N(match.w) + ' and ' + N(match.l) + ' each write a name.' : N(match.w) + ' to beat ' + N(match.l)) + '</p>');
  else if (t.ref === 'you' && !keys.length) h = '<h2>Outside the cage</h2><p>The shirt stays outside.</p>';
  else h = held('tin-open', '<h2>' + title + '</h2><p>A wrong count can leave the tin $20 short.</p>');
  const first = step === 0 && (notice || (thanked && 'He thanks you and writes it down.'));
  const above = first || (key === 'neck' && !v.board ? '' : referee(t));
  draw(
    `<div class="head"><button data-a="back">${step ? '‹ Back' : '‹ Board'}</button> Your card · ${pg.day}</div>
    ${above ? '<p>' + above + '</p>' : ''}${v.board ? board(t) : h}
    ${
      v.board
        ? btn('back', 'My card')
        : key
          ? `<div class="opt${key === 'neck' ? ' costed' : ''}">${list
              .map((x, i) => {
                const hint = bout?.kind === 'collar' && x === 'hurt' ? 'They lose up to two neck boxes.' : hints[x];
                return `<button data-a="pick" aria-pressed="${picks[key] === x}" data-v="${i}">${label(key, x)}
                  ${hint ? '<span>' + hint + '</span>' : ''}${key === 'neck' ? '<i>$' + T[x] + '</i>' : ''}</button>`;
              })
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
