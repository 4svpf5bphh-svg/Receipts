// The last page. What you got, who had signed, and everything that anybody ever meant.
import { finale, headline, nights, person, signings, asText, verdict } from '../story/lastpage.js';
import { carry } from '../rules/endings.js';
import { addSeason } from '../solo/past.js';
import { aimNames } from '../story/goals.js';
import { isSpring } from '../story/calendar.js';
import { N, num } from '../story/people.js';
import { app, save } from './app.js';
import { play } from './feed.js';
import { copy } from './past.js';
import { ask, people, read } from './steps.js';
import { btn, call, draw, link, place } from './ui.js';

export function end(again) {
  const { S } = app.game,
    s = app.game.save;
  const p = S.seats.find((x) => x.id === 'you');
  addSeason({ seed: s.seed, aim: p.aim, level: p.marks.level, line: headline(S), text: asText(S) });
  if (s.ended) return last(S, again);
  play(finale(S), () => {
    s.ended = true;
    save();
    last(S, again);
  });
}
function last(S, again) {
  const v = verdict(S),
    here = () => last(S, again),
    who = signings(S);
  place(v.level === 'defeat' ? 'town' : 'board');
  call('');
  draw(
    '<h2 class="level ' + v.level + '">' + v.title + '</h2><p class="say">' + v.line + '</p><div class="check">' + v.ticks.map(([yes, t, d]) => '<p class="' + (yes ? 'yes' : 'no') + '"><b>' + (yes ? '✓' : '✗') + '</b><span>' + t + '<small>' + d + '</small></span></p>').join('') + '</div>' +
      btn('signed', 'Who had signed', who.length ? num(who.length) + ' of you' : 'Nobody') + btn('nights', 'What really happened', 'The big nights') + btn('people', 'Everybody, one at a time', 'What they came for, and every lie that they told you') + btn('again', 'Go again', '', 'alt'),
    {
      signed: () => (place('office'), read({ h: 'Who had signed', back: here, lines: who.length ? who.map((x) => [x.h, x.lines.join(' ')]) : ['Nobody. Everything that went wrong was somebody’s own idea, or it was the weather.'] })),
      nights: () => (place('count'), read({ h: 'What really happened', back: here, lines: nights(S).map((x) => [x.h, x.lines.join(' ')]) })),
      people: () => everybody(S, here), again: () => more(S, here, again)
    },
    'steps'
  );
}
function everybody(S, back) {
  people({
    place: 'locker', h: 'Everybody', lines: ['Nobody’s got any secrets left.'], back, ids: S.seats.map((p) => p.id), line: (id) => aimNames[S.seats.find((p) => p.id === id).aim],
    done: (id) => read({ h: N(id), who: id === 'you' ? null : id, back: () => everybody(S, back), limit: 4, lines: person(S, id).flatMap(([a, b]) => (Array.isArray(b) ? b.map((x, i) => [i ? '' : a, x]) : [[a, b]])) })
  });
}
function more(S, back, again) {
  ask({
    place: 'arena', h: 'Go again?', back, lines: ['This one’s kept under Past seasons, on the first page.'],
    options: [!isSpring() && { v: 'spring', t: 'Carry on in the spring', hint: 'They remember what you did, and so does whoever you owe' }, { v: 'new', t: 'Start a new season', hint: 'Everybody forgets' }, { v: 'copy', t: 'Copy the season', hint: 'To send to somebody' }].filter(Boolean),
    done: (k) => (k === 'copy' ? copy(asText(S), () => more(S, back, again)) : again(k === 'spring' ? carry(S) : null))
  });
}
