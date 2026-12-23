// The diary and the bump card. Nothing depends on opening them.
import { btn, ps } from './ui.js';
import { diary } from '../story/remember.js';
import { BURDENS, AIMS, stand } from '../story/start.js';
import { WHO, cap } from '../story/people.js';
import { T } from '../rules/table.js';

const PART = { neck: ['Head and neck', 'If there is nothing left here, the next one puts you down for real.'], shoulder: ['Shoulder', 'With nothing left, you can\'t look after anybody.'], back: ['Back', 'With nothing left, the next big fall puts you down for real.'], hands: ['Hands', 'With nothing left, you can\'t hold anybody down.'], knee: ['Knee', 'With nothing left, you can\'t get up.'] };
const GOT = { boots: n => `Terry's boots. Good for ${n} more big fall${n === 1 ? '' : 's'}.`, razor: n => `A razor and tape. Good for ${n} more.` };
const shut = btn('shut', 'Close', '', 'alt');
export function bodyPage(pg) {
  const me = pg.me, bag = Object.entries(me.bag).map(([k, n]) => GOT[k](n)); if (me.tape) bag.push('Your entrance tape. It is a brass band.');
  return `${shut}<h2>Your bump card</h2>${Object.entries(PART).map(([k, [n, t]]) => `<div class="part"><b>${n}</b><span class="box" role="img" aria-label="${me.body[k]} of ${T.start.box} boxes left">${Array.from({ length: T.start.box }, (_, i) => `<i class="${i < T.start.box - me.body[k] ? 'x' : ''}"></i>`).join('')}</span><p>${t}</p></div>`).join('')}
    <h3>In your bag</h3>${ps(bag.length ? bag : ['Nothing that you didn\'t come with.'])}<h3>What you came for</h3><p><b>${AIMS[me.aim].n}.</b> ${AIMS[me.aim].want} ${stand(me, pg.seats, id => WHO[id].n)}</p>
    <h3>What you are carrying</h3><p>${BURDENS[me.burden].n}. You owe $${T.owe} to ${BURDENS[me.burden].who}, by Thursday night. You have $${me.cash}.</p>
    <h3>How over everybody is</h3>${ps([...pg.seats].sort((a, b) => b.over - a.over).map(s => `${cap(WHO[s.id].n)}: ${s.over}`))}`;
}
export const diaryPage = pg => `${shut}<h2>Diary</h2><p class="dim">Everything that you have seen or been told. It doesn't say what is true. You never need to open this.</p>${diary(pg).map(([d, l]) => `<h3>${d}</h3>${ps(l)}`).join('') || '<p>Nothing yet. It is early.</p>'}${btn('home', 'Back to the title', 'Your place is kept')}`;
