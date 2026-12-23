// The title, and the three things that you decide before Monday.
import { $, draw, btn, ln, ps, place, esc, small } from './ui.js';
import { newSave, keep } from '../solo/game.js';
import { BURDENS, AIMS } from '../story/start.js';
import { AIMS as DECK, NAMED, SEATS, T } from '../rules/table.js';
import { shuffle } from '../rules/dice.js';
import { WHO } from '../story/people.js';

const tidy = s => s.replace(/[<>&{}"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
export async function title(old, begin) {
  await place('arena');
  draw(`<div><h1>Receipts</h1><p>December 1984. Three nights on the road with five people. They have all got a reason to rob you, and they will all shake your hand first.</p></div>
    <div class="foot"><input id="nm" maxlength="18" placeholder="Your ring name" aria-label="Your ring name" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" value="${esc(old?.name || '')}">
    ${btn('new', 'Start on Monday')}${old?.setup?.aim ? ln('back', 'Go back to where you were', `${esc(old.name)}, ${AIMS[old.setup.aim].n}`) : ''}</div>`,
  { new: () => burden(newSave(Math.floor(Math.random() * 1e9), tidy($('#nm').value) || 'The Stranger'), begin), back: () => begin(old) }, 'title');
}
async function burden(save, begin) {
  await place('motel');
  draw(`<h2>What are you carrying?</h2><p>Everybody owes somebody. Yours is <b>$${T.owe}, by Thursday night</b>, and nobody here knows about it.</p><div class="as">${Object.entries(BURDENS).map(([k, b]) => ln('go', b.n, b.t, k)).join('')}</div>`,
    { go: k => { save.setup.burden = k; return aim(save, begin); } });
}
async function aim(save, begin) {
  await place('locker'); const two = shuffle(DECK, save.seed + 'deck').slice(0, 2);
  draw(`<h2>Two envelopes in your locker</h2><p>Keep one. It is what you came here to do, and nobody else will know. The other five have all got one as well.</p><div class="as">${two.map(k => ln('go', AIMS[k].n, AIMS[k].want, k)).join('')}</div>`,
    { go: k => { save.setup.aim = k; return NAMED.includes(k) ? name(save, begin) : rules(save, begin); } });
}
function name(save, begin) {
  draw(`<h2>${AIMS[save.setup.aim].ask}</h2><p>Write the name down. You can't change it.</p><div class="as">${SEATS.slice(1).map(k => `<button class="ln p" data-a="go" data-v="${k}">${small(k)}<b>${WHO[k].full}</b></button>`).join('')}</div>`,
    { go: k => { save.setup.pick = k; return rules(save, begin); } });
}
function rules(save, begin) {
  draw(`<h2>How you win</h2>${ps([`<b>Keep two of the three towns.</b> Every night there is a number of people that you need through the door.`, `<b>Get what you came for.</b> ${AIMS[save.setup.aim].want}`, `If you also pay the $${T.owe}, and nobody is left with a receipt on you, you got out clean.`])}
    <p>The office decides who is supposed to win each match, and puts it on the board. Then two people get in the ring, and one of them lies down, and it is up to them if they stay there.</p>${btn('go', 'Go in')}`, { go: () => night(save, begin) });
}
function night(save, begin) {
  draw(`<h2>How a night goes</h2>${ps(['<b>Over</b> is how much the crowd cares about you. It fills the hall, and it fills your envelope.', 'You go up if you win without holding anybody down, or if you get up when you were meant to stay there. If two people <b>shake hands on it, and both keep their word,</b> the loser goes up as well.', 'If you cover somebody light and they get up, <b>you drop two.</b> If you hold them down, you are safe, and nobody claps, and you never find out if you had to.', 'So it all comes down to who you believe. They lie in the same words that they use for the truth.'])}${btn('go', 'Open the door')}`, { go: () => { keep(save); return begin(save); } });
}
