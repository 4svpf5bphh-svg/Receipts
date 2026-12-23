import { draw, place, btn, $ } from './ui.js';
import { newSave } from '../solo/game.js';
import { choices } from '../rules/state.js';
import { T, BURDENS } from '../rules/table.js';
import { aimName, burdens, target } from '../story/start.js';

export function start(begin, message) {
  $('#top').hidden = false;
  document.body.dataset.screen = 'start';
  place('arena');
  const seed = new URL(location.href).searchParams.get('season') || String(crypto.getRandomValues(new Uint32Array(1))[0]);
  const save = newSave(seed, 'You');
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
    <p>Pay what you owe. Get what you came for. Keep the company alive or take a car worth $${T.ask} to the National.</p>`,
    {
      pick: (i) => {
        Object.assign(save.setup, two[i]);
        begin(save);
      }
    }
  );
}
