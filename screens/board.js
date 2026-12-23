// The morning: the board, and the cupboard.
import { call, draw, btn, ln, place, ps, small, face, item, esc } from './ui.js';
import { TOWNS, AIMS, stand } from '../story/start.js';
import { TAPES } from '../story/tapes.js';
import { WHO } from '../story/people.js';
import { SHOWS, T } from '../rules/table.js';

const N = id => WHO[id].n, over = (pg, id) => pg.seats.find(s => s.id === id).over;
const GOODS = {
  boots: ['Boots', 'Your next four big falls tick nothing.', 'They were Terry\'s. He doesn\'t need two.'],
  tape: ['An entrance tape', 'You go up one in Over, for good.', 'There are three to choose from. They are all the same brass band.'],
  razor: ['A razor and tape', 'Colour, three times. It brings 20 people.', '"It is new," he says. He is quite firm about that.']
};
const thing = (pic, a, v, t, sub, off) => `<button class="ln p i" data-a="${a}" data-v="${esc(v)}" ${off ? 'disabled' : ''}>${item(pic)}<b>${t}</b><span>${sub}</span></button>`;
export const boutHtml = (pg, m) => `<div class="bout">${small(m.w)}<div><b>${m.w === 'you' ? 'You' : N(m.w)} to beat ${N(m.l)}</b><span>Over: ${over(pg, m.w)} and ${over(pg, m.l)}</span></div>${small(m.l)}</div>`;
export const aimHtml = pg => `<p class="aim"><b>${AIMS[pg.me.aim].n}.</b> ${stand(pg.me, pg.seats, N)}</p>`;

export async function morning({ page: pg }, answer) {
  let tune; const t = pg.tonight, town = TOWNS[SHOWS[pg.day].id], buy = [];
  const won = pg.nights.filter(n => n.ok).length, me = t.ref === 'you' ? 'You have the referee\'s shirt tonight.' : t.tin === 'you' ? 'You have the tin tonight.' : null;
  const board = async () => { await place('board'); call(`${t.nut}`); draw(`<div class="board"><p class="nut">The nut: <b>${t.nut}</b>${pg.day ? ` · Towns kept: <b>${won} of ${pg.day}</b>` : ''}</p>${t.matches.map(m => boutHtml(pg, m)).join('')}<p class="jobs"><span>Shirt: <b>${t.ref === 'you' ? 'You' : N(t.ref)}</b></span><span>Tin: <b>${t.tin === 'you' ? 'You' : N(t.tin)}</b></span></p></div>
    ${me ? `<p>${me}</p>` : ''}${aimHtml(pg)}${pg.day ? ln('shop', 'The office cupboard', 'He sells things out of it. All of it used to be somebody\'s') : ''}${btn('go', 'See who is about')}`,
  { shop, go: () => { call(''); return answer(tune ? { buy, tune } : { buy }); } }, 'low'); };
  async function shop() {
    call(''); await place('cupboard'); const spent = buy.reduce((n, k) => n + T.goods[k].price, 0), cash = pg.me.cash - spent;
    draw(`${face('office', `<h2>The cupboard</h2><p>The man from the office opens it with a very small key. He never takes off his hat. You have <b>$${cash}</b>.</p>`)}<div class="as">${Object.entries(GOODS).map(([k, [n, does, whose]]) => {
      const own = buy.includes(k) || pg.me.bag[k] || k === 'tape' && pg.me.tape; return thing(k === 'tape' ? `tape-${tune || 'fast'}` : k, 'buy', k, `${n}, $${T.goods[k].price}`, `<b>${does}</b> ${own ? 'You have got it.' : whose}`, !!own || cash < T.goods[k].price); }).join('')}</div>${btn('back', 'Shut the cupboard')}`,
    { buy: k => { if (k === 'tape') return tapes(); buy.push(k); return shop(); }, back: board });
  }
  const tapes = () => draw(`<h2>Which one?</h2><p>It is what they will hear when you come through the curtain.</p><div class="as">${Object.entries(TAPES).map(([k, x]) => thing(`tape-${k}`, 'x', k, x.n, x.t)).join('')}${ln('back', 'Something else')}</div>`, { x: k => { tune = k; buy.push('tape'); return shop(); }, back: shop });
  await place(pg.day === 0 ? 'locker' : 'arena');
  draw(`<h2>${town.n}</h2>${ps(town.p.map(x => x.replace('{name}', pg.me.name)))}${btn('on', 'Look at the board')}`, { on: board });
}
