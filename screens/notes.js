// You. What you came for, who's waiting for the money, where it hurts, and everything that you've been told.
import { found } from '../rules/state.js';
import { T } from '../rules/table.js';
import { aimName, owedTo, progress, target } from '../story/goals.js';
import { lastNight, the } from '../story/calendar.js';
import { parts } from '../story/claims.js';
import { help } from '../story/lessons.js';
import { dossier } from '../story/memory.js';
import { owing } from '../story/hub.js';
import { N, and, cap, num } from '../story/people.js';
import { answer, app, page, save } from './app.js';
import { day } from './day.js';
import { ask, people, read, tell } from './steps.js';
import { btn, call, draw, link, place, ps } from './ui.js';
import { whoSaid } from './wall.js';

const box = (h, lines) => '<div class="part"><b>' + h + '</b>' + ps(lines) + '</div>';
export function you(back) {
  const pg = page(),
    p = pg.me,
    me = pg.seats.find((x) => x.id === 'you'),
    again = () => you(back);
  const sore = Object.keys(p.body).filter((k) => p.body[k]),
    hurt = p.out >= pg.day && p.patched !== pg.day;
  const due = owing(pg);
  place('locker');
  call('');
  draw(
    link('back', '‹ Back') +
      box(aimName(p), [target(p), progress(pg)]) +
      box(owedTo(p.burden), [due.text + '. You’ve got $' + p.cash + '.' + (p.arrears ? ' That’s with what you didn’t pay last time.' : '')]) +
      box('Your body', [(sore.length ? cap(and(sore.map((k) => (k === 'hands' ? 'your ' : 'your ') + parts[k]))) + (sore.length > 1 || sore[0] === 'hands' ? ' are' : ' is') + ' sore. If it lands there again, you miss a show.' : 'Nothing hurts. It’s a funny feeling.') + (hurt ? ' You aren’t fit to go on tonight.' : '')]) +
      box('Over ' + me.over + ' · Word ' + me.word, ['Over is how much they want to see you. Word is what your promise is worth.']) +
      (p.asked ? box(p.signed ? 'You signed' : 'You didn’t sign', p.signed ? signedLines(pg) : ['He asked you about ' + the(p.night) + '.']) : '') +
      '<div class="nav n3"><button data-a="told">Everybody<small>What you know</small></button><button data-a="nights">Who said what<small>All of them at once</small></button><button data-a="help">How it works<small>If you’re lost</small></button></div>' +
      (hurt && !p.patched ? btn('alley', 'The man in the alley', '$' + T.alley, 'alt') : '') + (p.signed && !p.owned && pg.day < T.last && pg.seats.filter((x) => x.owned).length < 2 ? btn('own', 'Own up', 'Tell everybody that you signed', 'alt') : ''),
    {
      back, told: () => people({ h: 'What you know', back: again, ids: pg.cast.filter((x) => x !== 'you'), line: (id) => ((n) => (n ? num(n) + (n > 1 ? ' things' : ' thing') : 'nothing yet'))(dossier(pg, id).length), done: (id) => read({ h: N(id), who: id, back: again, lines: dossier(pg, id) }) }),
      nights: () => whoSaid(again),
      help: () => ask({ h: 'How it works', back: again, options: help().map(([t], i) => ({ v: i, t })), done: (i) => read({ h: help()[i][0], back: again, lines: [help()[i][1]] }) }),
      alley: () => alley(again), own: () => own(again)
    },
    'steps'
  );
}
// Where it leaves you. The last of these is the only help there is if you don't get the job.
function signedLines(pg) {
  const p = pg.me;
  if (p.owned) return [pg.pair && !pg.pair.includes(pg.id) ? 'You owned up, but you missed out on a place in Loser Leaves Town.' : 'You’ve owned up. Win Loser Leaves Town, and she tears your name off the letter.'];
  return [
    'He wants ' + the(p.night) + ' to go wrong.' + (pg.fell.some((f) => f.day === p.night) ? ' It has.' : ''),
    'If you don’t get the job, she reads your name out on ' + lastNight() + '. ' + (found(p) ? 'Everybody thinks so already, so it won’t help you if the company goes under.' : 'If the company goes under first, nobody ever knows.')
  ];
}
// Written straight. There's nothing funny about it. Late in the season it can be worth it, and then you belong to him in the spring.
function alley(back) {
  const left = Math.min(T.after2, T.last - page().day);
  tell({
    place: 'alley', h: 'The man in the alley', back, go: 'Pay him $' + T.alley,
    lines: [
      'He has got something that will get you through tonight. You’ll go on, and you won’t feel it until tomorrow.',
      (left ? 'Then you’ll feel it for ' + num(left) + (left > 1 ? ' shows, and you won’t go on for either of them.' : ' show, and you won’t go on for it.') : 'There’s nothing after tonight to miss.') + ' He won’t sell it to you twice.',
      'He writes your name in his book. In the spring, he’s who you’ll owe.'
    ],
    then: () => (answer(0, { alley: true }), app.game.take((e) => e.k === 'alley'), save(), tell({ place: 'alley', h: 'You can lace your boots', lines: ['You can’t feel your hands doing it.'], then: day }))
  });
}
function own(back) {
  ask({
    place: 'locker', h: 'Tell them that you signed?', back,
    lines: ['You give the tin $' + T.sign + ' and owe whatever you can’t pay. You can never ring the National.', 'You’ll be in Loser Leaves Town on ' + lastNight() + '. Win it, and the owner tears your name off the letter. Lose it, and you’re finished.'],
    options: [{ v: 1, t: 'Own up', hint: 'You can’t take it back' }],
    done: () => (answer(0, { own: true }), save(), day())
  });
}
