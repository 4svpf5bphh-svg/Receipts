// Which screen comes next. The game asks a question, and the screen for that question answers it.
import { Game, load } from '../solo/game.js';
import { $, always, scenes, snd, warm, setLooks } from './ui.js';
import { title } from './start.js';
import { morning } from './board.js';
import { approach, move, answer, told, question, counter, between } from './talk.js';
import { card } from './card.js';
import { show } from './show.js';
import { owed, night, room, inCase } from './night.js';
import { end } from './end.js';
import { diaryPage, bodyPage } from './book.js';
import { lookOf } from '../story/looks.js';
import { SHOWS } from '../rules/table.js';
import { TOWNS } from '../story/start.js';

const SCREEN = { morning, approach, move, answer, told, question, counter, card, owed, night, room, case: inCase };
let game = null;

const bar = () => {
  if (!game) { $('#top').innerHTML = ''; return; } const p = game.page;
  $('#top').innerHTML = `<span>${TOWNS[SHOWS[p.day].id].d.slice(0, 3)} ${SHOWS[p.day].date} Dec</span><span>$${p.me.cash}</span><span class="r"><button data-a="body">Body</button><button data-a="diary">Diary</button><button data-a="sound">${snd.state.on ? 'Sound on' : 'Sound off'}</button></span>`;
};
async function next() {
  bar(); setLooks(Object.fromEntries(game.page.seats.filter(s => s.id !== 'you').map(s => [s.id, lookOf(game.page, s.id)]))); const before = [...between(game), ...show(game)];
  await scenes(before, () => game.q ? SCREEN[game.q.ask](game, a => { game.answer(a); return next(); }) : end(game, home));
}
const begin = save => { game = new Game(save); return next(); };
export const home = () => { game = null; setLooks({}); bar(); $('#book').hidden = true; $('#call').textContent = ''; return title(load(), begin); };

const book = html => { const b = $('#book'); b.innerHTML = `<div class="in">${html}</div>`; b.hidden = false; b.scrollTop = 0; b.focus(); };
Object.assign(always, {
  body: () => book(bodyPage(game.page, game.save)), diary: () => book(diaryPage(game.page)), shut() { $('#book').hidden = true; }, home,
  sound() { snd.toggle(); bar(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#book').hidden = true; });
home().then(warm);
