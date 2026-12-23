import { finishers } from '../story/programme.js';
import { price } from '../story/plain.js';
import { draw, place, btn, $ } from './ui.js';
import { newSave } from '../solo/game.js';
import { choices } from '../rules/state.js';
import { T, BURDENS } from '../rules/table.js';
import { aimName, burdens, target } from '../story/start.js';

export function start(begin, message, last) {
  $('#top').hidden = false;
  document.body.dataset.screen = 'start';
  place('arena');
  const seed = new URL(location.href).searchParams.get('season') || String(crypto.getRandomValues(new Uint32Array(1))[0]);
  const save = newSave(seed, 'You');
  save.setup.print = { last };
  draw(
    `<div><p class="lab">Ten shows in December 1984</p><h1>Receipts</h1>${message ? `<p>${message}</p>` : ''}</div>
    <div class="foot"><h3>Who’s waiting for the money?</h3>
    <div class="tiles">${BURDENS.map((k) => btn('burden', burdens[k][0], burdens[k][1], 'alt', k)).join('')}</div>
    <p>$${Object.values(T.due).reduce((a, b) => a + b)} by Christmas. Seven wrestlers. One job at the National.</p></div>`,
    {
      burden: (k) => {
        save.setup.burden = k;
        envelopes(save, begin);
      }
    },
    'title'
  );
}
function envelopes(save, begin) {
  document.body.dataset.screen = 'aim';
  place('locker');
  const two = choices(save.seed, 'you');
  draw(
    `<p class="say">${burdens[save.setup.burden][2]}</p><h2>Keep one.</h2>
    <div class="two letters">${two.map((p, i) => btn('pick', aimName(p), (p.aim === 'company' ? 'You stay. Use the bank or the office to stop a getaway. ' : p.aim === 'receipt' ? 'You have to go. ' : 'You can go or stay. ') + target(p), '', i)).join('')}</div>
    <p>Pay what you owe. Get what you came for. ${price}</p>`,
    {
      pick: (i) => {
        Object.assign(save.setup, two[i]);
        register(save, begin);
      }
    }
  );
}

function register(save, begin) {
  document.body.dataset.screen = 'register';
  draw(
    `<h2>In the programme</h2>
    <label>Ring name<input id="alias" maxlength="24" placeholder="You"></label>
    <label>From<input id="home" maxlength="32" placeholder="Parts unknown"></label>
    <label>Name your finisher<input id="fin" maxlength="24" placeholder="Optional"></label>
    <h3>Choose your finish</h3><div class="two">${finishers.map((x) => btn('finish', x, '', 'alt', x)).join('')}</div>`,
    {
      finish: (move) => {
        const print = save.setup.print;
        print.move = move;
        for (const k of ['alias', 'home', 'fin']) print[k] = $('#' + k).value.trim();
        begin(save);
      }
    }
  );
}
