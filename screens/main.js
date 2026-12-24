import { officeList, booking, slate, officeRequest, hat, alignment, turn } from './office.js';
import { cupboard, purchase, mattress, alley, picture } from './cupboard.js';
import { accuse, court } from './court.js';
import { results } from '../story/levels.js';
import { Game, load, keep } from '../solo/game.js';
import { seenPacking } from '../story/warning.js';
import { $, always, snd, warm, setLooks, setPacking } from './ui.js';
import { start, spring } from './start.js';
import { boiler, relayResponse } from './social.js';
import { room } from './room.js';
import { paper } from './paper.js';
import { talk, question } from './talk.js';
import { card } from './card.js';
import { show, money } from './show.js';
import { night } from './night.js';
import { dip, route } from './jobs.js';
import { road } from './road.js';
import { phone, outside } from './phone.js';
import { end } from './end.js';
import { mic, trouble, boot, rib, fire, scene, bar } from './life.js';
import { home, names, before } from './season.js';
import { lookOf } from '../story/looks.js';
import { SEATS, T } from '../rules/table.js';

const screens = {
  ...Object.fromEntries(
    ['silly', 'plea', 'folded', 'defend', 'testify', 'bench', 'hearing', 'sentence', 'hands'].map((k) => [k, court])
  ),
  accuse,
  approach: paper,
  cupboard, purchase, mattress, alley, picture,
  officeList, booking, slate, officeRequest, hat, alignment, turn,
  room, boiler, relayResponse,
  talk,
  listenAfter: ({ go }) => go(false),
  question,
  card,
  show,
  owed: money,
  debt: money,
  help: money,
  envelope: money,
  night,
  dip,
  route,
  road,
  ring: phone,
  outside,
  home, names, before,
  mic, trouble, boot, rib, fire, scene, bar,
  end
};
let game;
function sound() {
  $('#top').innerHTML =
    '<button data-a="sound" aria-label="Toggle sound" aria-pressed="' +
    snd.state.on +
    '">' +
    (snd.state.on ? 'Sound on' : 'Muted') +
    '</button>';
}
always.sound = () => {
  snd.toggle();
  sound();
};
function begin(save) {
  game = new Game(save);
  keep(save);
  render();
}
function again(carry) {
  const last = game.S.end ? results[game.S.seats[0].marks.level] : game.page.me.print?.last;
  game = null;
  if (carry) spring(begin, carry, last);
  else start(begin, null, last);
}
function render() {
  const g = game,
    ask = g.q?.ask || 'end',
    pg = g.page;
  if (ask !== 'outside') document.querySelector('#plate').classList.remove('snow');
  const v = g.save.view || {};
  const go = (a) => {
    delete g.save.view;
    g.answer(a);
    render();
  };
  const view = (next) => {
    g.save.view = next;
    keep(g.save);
    render();
  };
  if (ask === 'approach' && pg.day === T.first) return go({ wait: true });
  document.body.dataset.screen = ask;
  $('#top').hidden = ask === 'outside';
  setPacking(SEATS.slice(1).filter((x) => seenPacking(pg, x)));
  setLooks(Object.fromEntries(SEATS.slice(1).map((x) => [x, lookOf(pg, x)])));
  screens[ask]({ g, pg, q: g.q, v, go, view, again });
}
sound();
const save = load();
if (save?.setup?.aim) begin(save);
else start(begin, save?.restart);
warm();
