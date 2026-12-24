import { pages, row, back } from './steps.js';
import { finishers } from '../story/programme.js';
import { draw, place, btn, $ } from './ui.js';
import { results, levels } from '../story/levels.js';
import { past } from '../solo/past.js';
import { pastSeasons } from './past.js';
import { newSave } from '../solo/game.js';
import { choices } from '../rules/state.js';
import { T, BURDENS } from '../rules/table.js';
import { aimName, burdens, target } from '../story/start.js';
import { setSpring } from '../story/calendar.js';
import { springBurdens } from '../story/spring.js';

// The season that follows on. The same person is waiting for the money, and everybody remembers.
export function spring(begin, { print, ...carry }, last) {
  setSpring(true);
  $('#top').hidden = false;
  const save = newSave(String(crypto.getRandomValues(new Uint32Array(1))[0]), 'You');
  save.setup = { burden: carry.burden.you, print: { ...print, last }, carry };
  envelopes(save, begin);
}
export function start(begin, message, last) {
  setSpring(false);
  $('#top').hidden = false;
  document.body.dataset.screen = 'start';
  place('arena');
  const seed = new URL(location.href).searchParams.get('season') || String(crypto.getRandomValues(new Uint32Array(1))[0]);
  const save = newSave(seed, 'You');
  save.setup.print = { last };
  pages(
    `<div><p class="lab">Ten shows in December 1984</p><h1>Receipts</h1>${message ? `<p>${message}</p>` : ''}</div>
    <div class="foot"><h3>Who’s waiting for the money?</h3>
    ${past().seasons.length ? '<button class="link" data-a="past">Past seasons ›</button>' : ''}<p>$${Object.values(T.due).reduce((a, b) => a + b)} by Christmas. Seven wrestlers. One job at the National.</p></div>`,
    BURDENS,
    (k) => row('burden', burdens[k][0], burdens[k][1], '›', k),
    {
      past: () => pastSeasons(() => start(begin, message, last)),
      burden: (k) => {
        save.setup.burden = k;
        envelopes(save, begin);
      }
    },
    3,
    'options'
  );
}
function envelopes(save, begin) {
  document.body.dataset.screen = 'aim';
  place('locker');
  const two = choices(save.seed, 'you');
  draw(
    (save.setup.carry ? '<p class="lab">Spring 1985</p>' : back()) +
      `<p class="say">${save.setup.carry ? springBurdens[save.setup.burden][0] : burdens[save.setup.burden][2]}</p><h2>Keep one.</h2>
    <div class="two letters">${two.map((p, i) => btn('pick', aimName(p), (p.aim === 'company' ? 'You stay. Use the bank or the office to stop a getaway. ' : p.aim === 'receipt' ? 'You have to go. ' : 'You can go or stay. ') + target(p), '', i)).join('')}</div>
    <p>${['major', 'victory', 'minor'].map((k) => '<b>' + results[k] + '.</b> ' + levels[k]).join('<br>')}</p>`,
    {
      back: () => start(begin, null, save.setup.print.last),
      pick: (i) => {
        Object.assign(save.setup, two[i]);
        if (save.setup.carry) begin(save);
        else register(save, begin);
      }
    }
  );
}

function register(save, begin) {
  document.body.dataset.screen = 'register';
  draw(
    back() +
      `<h2>In the programme</h2>
    <label>Ring name<input id="alias" maxlength="24" placeholder="You"></label>
    <label>From<input id="home" maxlength="32" placeholder="Parts unknown"></label>
    <label>Name your finisher<input id="fin" maxlength="24" placeholder="Optional"></label>
    ` +
      btn('moves', 'Choose your finish'),
    {
      back: () => envelopes(save, begin),
      moves: () => {
        for (const k of ['alias', 'home', 'fin']) save.setup.print[k] = $('#' + k).value.trim();
        pages(
          back() + '<h2>Choose your finish</h2>',
          finishers,
          (x) => row('finish', x, '', '›', x),
          {
            back: () => register(save, begin),
            finish: (move) => {
              const print = save.setup.print;
              print.move = move;
              begin(save);
            }
          },
          4,
          'options'
        );
      }
    },
    'steps'
  );
  for (const k of ['alias', 'home', 'fin']) $('#' + k).value = save.setup.print[k] || '';
}
