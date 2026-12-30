import { multiplayer, resumeMultiplayer, tourPosition } from './mates/main.js';
import { past, showYears } from './years.js';
// The title, and the four things that you choose before the year starts.
import { load, newSeed, start } from '../solo/game.js';
import { NPCS, SHOWS, TOUR, TOURS, tourOf } from '../rules/table.js';
import { total } from '../rules/debts.js';
import { TEMPER } from '../seats/temper.js';
import { and, cap, N } from '../story/people.js';
import { onTour } from '../rules/tours.js';
import { twoAgendas } from '../rules/state.js';
import { HERE, BIG } from '../story/company.js';
import { plan, PLAN_TOP } from '../story/debts.js';
import { BURNOUT_WORDS, BURDENS, TOWNS, aim } from '../story/start.js';
import { wear } from './art.js';
import { change, pick, warmFaces } from './faces.js';
import { $, back, btn, call, draw, esc, face, head, place, ps, row, snd } from './ui.js';
import { go, home, top } from './play.js';

let c = {}, touched = false;
const team = (side) => and(NPCS.filter((x) => TEMPER[x].side === side).map(N));
const nav = () => globalThis.history;
addEventListener('popstate', () => {
  if (nav()?.state?.receipts === 'solo') title();
  else if (nav()?.state?.receipts === 'mates') multiplayer(door);
  else door();
});
export function door() {
  nav()?.replaceState?.({ receipts: 'door' }, '');
  home();
  top(null);
  call('');
  place('phonebox');
  snd.tune('title');
  draw(`<h1>Receipts</h1><div class="list">${btn('single', 'Single player', soloPosition(load()))}${btn('multi', 'Multiplayer', tourPosition(), 'alt')}<button class="link" data-a="sound" style="text-align:right">Sound: ${snd.state.mode}</button></div>`, {
    single: () => { nav()?.pushState?.({ receipts: 'solo' }, ''); title(); },
    multi: () => { nav()?.pushState?.({ receipts: 'mates' }, ''); multiplayer(door); },
    sound: () => { snd.toggle(); door(); }
  }, 'title');
}
function soloPosition(S) {
  if (!S) return 'You haven’t started a year';
  if (S.year) return 'The end of the year';
  if (S.stage === 'end') return `The ${TOURS[tourOf(S.show) - 1]} tour’s over`;
  if (['home', 'aim'].includes(S.stage)) return 'Between tours';
  return `${cap(TOURS[tourOf(S.show) - 1])}, show ${onTour(S)} of ${TOUR}, ${TOWNS[SHOWS[S.show - 1].town].n}`;
}

export async function title() {
  home();
  top(null);
  call('');
  const S = load();
  place('phonebox');
  snd.hold(false);
  snd.tune('title');
  // A phone keeps quiet until it's been touched, so this is the tap that lets the music in.
  if (!touched && nav()?.state?.receipts === 'mates' && resumeMultiplayer(door)) { touched = true; return; }
  if (!touched) return draw('<h1>Receipts</h1>' + btn('in', 'Tap to start'), { in: () => { touched = true; door(); } }, 'title');
  const at = soloPosition(S);
  draw(`<h1>Receipts</h1><div class="list"><h3>The race for the belt</h3><p>It’s January 1984. You’re at the bottom of ${HERE.short}. Whoever has been champion for the most nights by New Year wins, and first you’ve got to get the belt.</p>${S ? btn('on', 'Carry on', at) + btn('new', 'Start a new year', '', 'alt') : btn('new', 'Start the year')}${past()}<div class="two"><button class="link" data-a="how">How it works</button><button class="link" data-a="sound" style="text-align:right">Sound: ${snd.state.mode}</button></div>${back()}</div>`, {
    past: () => showYears(title), on: () => (!S.year && S.people.you.face === undefined ? change('late', [['Title page'], title], go) : go()), new: begin, how, sound: () => { snd.toggle(); title(); }, back: door
  }, 'title');
}
function how() {
  draw(head('How it works') + `<div class="list">${ps([
    '<b>The belt.</b> The booker decides who gets a shot, and who’s meant to win. Over, Office, wins, a call out, a return match and waiting your turn help. Refuse a finish and you drop back for two shows.',
    '<b>Before the bell.</b> You’ve time for three things. Talk to somebody, see the booker, or get on the microphone. The faces with writing under them have a reason to talk to you.',
    '<b>Turning them on each other.</b> Hang out with people, and they’ll tell you things. Then Stir It Up, and tell whoever it’s about. You can make it up as well.',
    '<b>The match.</b> Choose what to show the crowd. At the end, if you’re booked to lose, you can stay down or kick out. If you kick out, it’s a real fight, and it’ll be remembered.',
    '<b>Noise.</b> Ten on the crowd meter buys half a star. The nearer you get to five stars, the better the pay. Repeat a move and they’ll give you less.',
    '<b>A fight.</b> Body, injuries, toughness, moves and the referee count. They’re readier each time you kick out.',
    `<b>Burnout.</b> ${BURNOUT_WORDS}`,
    '<b>Afterwards.</b> Get paid, pay who you owe, and choose where you sleep and who you ride with.',
    '<b>Babyfaces and heels.</b> The public think that you hate each other. Being seen together can cost you Over and a night in court. Dirty tricks get a heel more noise. A babyface loses fans.',
    '<b>Keeping it.</b> Being champion wears you out. If you can’t make it to the ring, they take the belt off you.'
  ])}</div>` + btn('back', 'Right'), { back: title }, 'full keep-action');
}
export function begin() {
  c = { seed: newSeed(), side: null, burden: null, agenda: null, face: null };
  warmFaces();
  side();
}
function side() {
  place('curtain');
  draw(back('Start again') + '<h2>When you come through that curtain, who are you?</h2>' + `<div class="side">
<button data-a="side" data-v="face"><b>A babyface</b><span>They cheer you. Fight fair, or you’ll lose them.</span></button>
<button data-a="side" data-v="heel"><b>A heel</b><span>They boo you. Dirty tricks go down very well.</span></button></div>
<p class="dim small">Babyfaces: ${team('face')}. Heels: ${team('heel')}. Be careful who sees you with the other side.</p>`, { back: title, side: (v) => { c.side = v; burden(); } });
}
function burden() {
  draw(back() + `<h2>Why do you need the money?</h2><p class="dim">${PLAN_TOP}</p>` + `<div class="list">${Object.entries(BURDENS).map(([k, [t]]) => row('b', t, plan(k).join('<br>'), k, { end: '$' + total(k) })).join('')}</div>`, { back: side, b: (v) => { c.burden = v; agenda(); } }, 'full');
}
function agenda() {
  place('locker');
  const two = twoAgendas(c.seed);
  draw(back() + `<p class="say">${BURDENS[c.burden][2]}</p><h2>What have you really come for?</h2><p class="dim">Keep one. It lasts until the end of June, and nobody else knows. The belt’s the race, and this is on top of it.</p><div class="list">${two.map((a, i) => row('a', ...aim(a), i)).join('')}</div>`, { back: burden, a: (v) => { c.agenda = two[v]; looks(); } }, 'full');
}
function looks() {
  pick({ now: c.face, seed: c.seed, why: 'start', leave: [[], agenda], done: (k) => { c.face = k; wear(k); name(); } });
}
function name() {
  draw(back() + face('you', '<h2>What’s it going to say on the poster?</h2>') + `<label>Your ring name<input type="text" id="nm" maxlength="18" autocomplete="off" autocapitalize="words" placeholder="Leave it, and you’re You" value="${esc(c.name || '')}"></label><label>What you call your finisher<input type="text" id="fn" maxlength="24" autocomplete="off" autocapitalize="words" placeholder="The Elbow Drop" value="${esc(c.fin || '')}"></label>` + btn('ok', 'Start the year', `Nobody at ${BIG.short} has heard of you yet`), {
    back: looks,
    ok: () => {
      const v = (q) => $(q).value.replace(/[<>&"{}]/g, '').trim();
      start({ ...c, name: v('#nm') || 'You', fin: v('#fn') });
      home();
      go();
    }
  }, 'full');
}
