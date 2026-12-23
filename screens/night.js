// The night: money that you promised, where you sleep, and what is in somebody else's case.
import { draw, btn, ln, place, ps, face, mem, small } from './ui.js';
import { WHO } from '../story/people.js';
import { oneLine, standingDeal } from '../story/remember.js';
import { T } from '../rules/table.js';

const N = id => WHO[id].n;
export async function owed({ page: pg, q }, answer) {
  await place('count'); const X = WHO[q.to];
  draw(face(q.to, `<h2>${N(q.to)} is waiting</h2><p>${X.he === 'she' ? 'She' : 'He'} doesn't say what for. You said that you would give ${X.him} $${q.n} after the show. You have $${pg.me.cash}.</p>`) + mem(standingDeal(pg, q.to))
    + `<div class="as">${ln('yes', `Give ${X.him} the $${q.n}`, q.can ? '' : 'You haven\'t got it', '', !q.can)}${ln('no', `Don't`, `${X.he === 'she' ? 'She' : 'He'} will have a receipt on you`)}</div>`, { yes: () => answer(true), no: () => answer(false) });
}
export async function night({ page: pg }, answer) {
  await place('motel'); const b = Object.values(pg.me.body), low = b.filter(x => x === 0).length, one = b.filter(x => x === 1).length, cash = pg.me.cash;
  const state = low ? `${low === 1 ? 'A part of you has' : `${['', '', 'Two', 'Three', 'Four', 'Five'][low]} parts of you have`} nothing left in ${low === 1 ? 'it' : 'them'}.` : one ? `${one === 1 ? 'One part of you is' : `${['', '', 'Two', 'Three', 'Four', 'Five'][one]} parts of you are`} down to the last box.` : 'You feel all right. It won\'t last.';
  const mates = back => draw(`<h2>Who with?</h2><p>It is $${T.half} each. If you are asleep first, they could look in your case. So could you.</p><div class="as">${pg.seats.filter(s => s.id !== 'you').map(s => `<button class="ln p" data-a="x" data-v="${s.id}">${small(s.id)}<b>${N(s.id)}</b><span>${oneLine(pg, s.id) || 'You don\'t know anything about them yet'}</span></button>`).join('')}${ln('back', 'Something else')}</div>`,
    { back, x: w => draw(`<h2>And if ${N(w)} says no?</h2><div class="as">${ln('bed', `Pay for a room, $${T.bed}`, '', '', cash < T.bed)}${ln('car', 'Sleep in the car')}</div>`, { bed: () => answer({ place: 'half', with: w, or: 'bed' }), car: () => answer({ place: 'half', with: w, or: 'car' }) }) });
  const main = () => draw(`<h2>Where do you sleep?</h2><p>${state} You have <b>$${cash}</b>, and you owe $${T.owe} on Thursday night.</p><div class="as">${ln('bed', `The motel, $${T.bed}`, 'The two worst parts of you get a box back. A cut heals', '', cash < T.bed)}${ln('half', `Half a room, $${T.half}`, 'The same, but you have to ask somebody, and they have to say yes', '', cash < T.half)}${ln('car', 'The car', 'Nothing. It gives you nothing, and it costs you nothing')}</div>`,
    { bed: () => answer({ place: 'bed' }), car: () => answer({ place: 'car' }), half: () => mates(main) });
  main();
}
export async function room({ page: pg, q }, answer) {
  await place('motel');
  draw(face(q.from, `<h2>${N(q.from)} wants to split a room</h2>${ps([`It is $${T.half} each. The two worst parts of you get a box back. You have $${pg.me.cash}.`])}`) + mem([oneLine(pg, q.from)].filter(Boolean)) + `<div class="as">${ln('yes', '"All right."', 'Either of you could look in the other one\'s case')}${ln('no', '"Not tonight."')}</div>`, { yes: () => answer(true), no: () => answer(false) });
}
export async function inCase({ q }, answer) {
  await place('room'); const X = WHO[q.of];
  draw(`<h2>${N(q.of)}'s case</h2>${ps([`${N(q.of)} is in the bath, and is singing something. The case is on the other bed. It isn't locked. It isn't even shut.`])}<div class="as">${ln('yes', 'Look inside', `You would find out what ${X.he} came for. ${X.he === 'she' ? 'She' : 'He'} would know that something had been moved`)}${ln('no', 'Leave it alone')}</div>`, { yes: () => answer(true), no: () => answer(false) });
}
export { btn };
