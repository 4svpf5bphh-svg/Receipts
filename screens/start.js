// Before the first show. Who you are, who's waiting for the money, and what you came for.
import { BURDENS, T } from '../rules/table.js';
import { choices } from '../rules/state.js';
import { aimName, aimPitch, burdens, levels, results, target } from '../story/goals.js';
import { seasonName, setSpring, when } from '../story/calendar.js';
import { help, premise } from '../story/lessons.js';
import { finishers } from '../story/moves.js';
import { springBurdens } from '../story/spring.js';
import { fresh } from '../solo/game.js';
import { past } from '../solo/past.js';
import { pastSeasons } from './past.js';
import { play } from './feed.js';
import { ask, read } from './steps.js';
import { $, btn, call, draw, link, place, ps } from './ui.js';

export const number = () => new URL(location.href).searchParams.get('season') || String(crypto.getRandomValues(new Uint32Array(1))[0]);
export function title(begin, saved) {
  setSpring(saved?.setup.carry);
  place('arena');
  call('');
  const home = () => title(begin, saved);
  const known = past().seasons.length;
  draw(
    '<div><p class="sub">Ten shows in ' + when('December 1984', 'the spring of 1985') + '</p><h1>Receipts</h1><p class="say">Seven wrestlers, one tin, and a booker who wants somebody to ruin it.</p></div>' +
      '<div class="foot">' + (saved ? btn('on', 'Carry on', 'Show ' + (saved.told || 1) + ' of ' + T.last) + btn('new', 'Start a new season', 'This one will be lost', 'alt') : btn('new', 'Start a season')) +
      '<div class="pager">' + link('help', 'How it works') + (known ? link('past', 'Past seasons') : '') + '</div></div>',
    {
      on: () => begin(saved), new: () => (setSpring(false), known || saved ? burden(begin, home) : play(premise().map(([h, x], i) => ({ place: ['arena', 'office', 'garageCar'][i], sub: (i + 1) + ' of 3', h, lines: [x] })), () => burden(begin, home))),
      help: () => rules(home), past: () => pastSeasons(home)
    },
    'title'
  );
}
const rules = (back) => ask({ place: 'board', h: 'How it works', back, options: help().map(([t], i) => ({ v: i, t })), done: (i) => read({ h: help()[i][0], back: () => rules(back), lines: [help()[i][1]] }) });
function burden(begin, back) {
  const seed = number();
  ask({
    place: 'town', cls: 'burden', h: 'Who’s waiting for the money?', lines: ['Everybody here owes somebody. $' + Object.values(T.due).reduce((a, b) => a + b) + ' by Christmas, in three goes.'], back,
    options: BURDENS.map((k) => ({ v: k, t: burdens[k][0], hint: burdens[k][1] + (k === 'ex' ? '. Your case is always packed, so everybody will wonder' : '') })),
    done: (k) => aim({ seed, burden: k }, begin, () => burden(begin, back))
  });
}
const levelsText = () => '<div class="levels">' + ['major', 'victory', 'minor'].map((k) => '<p><b>' + results[k] + '</b>' + levels[k] + '</p>').join('') + '</div>';
export function aim(s, begin, back) {
  const two = choices(s.seed, 'you', s.cast);
  place('locker');
  call('');
  draw(
    (back ? link('back', '‹ Back') : '<p class="sub">' + seasonName() + '</p>') + ps([s.carry ? springBurdens[s.burden][0] : burdens[s.burden][2]], 'say') + '<h2>Why did you come? Keep one</h2>' +
      '<div class="letters">' + two.map((p, i) => btn('pick', aimName(p), aimPitch(p) + '<em>' + target(p) + '</em>', '', i)).join('') + '</div>' + levelsText(),
    { back, pick: (i) => (s.carry ? begin(save(s, two[i], s.carry.print)) : programme(s, two[i], begin, () => aim(s, begin, back))) },
    'steps aim'
  );
}
const save = (s, a, print) => fresh(s.seed, { lead: 'you', ...(s.cast ? { cast: s.cast } : {}), ...(s.carry ? { carry: s.carry } : {}), you: { aim: a.aim, pick: a.pick, burden: s.burden, print } });
// The programme. All of it's optional, and all of it turns up in the ring.
function programme(s, a, begin, back) {
  place('arena');
  draw(
    link('back', '‹ Back') + '<h2>In the programme</h2><p class="say">You can leave any of it empty.</p>' +
      '<label>Ring name<input id="alias" maxlength="20" autocomplete="off" placeholder="You"></label><label>From<input id="home" maxlength="28" autocomplete="off" placeholder="Parts unknown"></label><label>What’s your finisher called?<input id="fin" maxlength="24" autocomplete="off" placeholder="The one that ends it"></label>' + btn('on', 'Next'),
    {
      back,
      on() {
        const print = Object.fromEntries(['alias', 'home', 'fin'].map((k) => [k, $('#' + k).value.trim()]));
        ask({ place: 'ring', h: 'And what is it?', back: () => programme(s, a, begin, back), options: finishers.map((x) => ({ v: x, t: x })), done: (move) => begin(save(s, a, { ...print, move })) });
      }
    },
    'steps'
  );
}
