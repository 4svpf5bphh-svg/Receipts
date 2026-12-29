import { lockerArt } from './art.js';
import { skipped } from '../story/officeCost.js';
import { help, seconds } from '../story/july.js';
// Backstage. Everybody’s face, the places to go, and three things that you've time for.
import { onTable } from '../story/shop.js';
import { interested } from '../rules/dirt.js';
import { sheet } from '../story/guest.js';
import { npcs, SHOWS, T } from '../rules/table.js';
import { tagLineup } from '../rules/tag.js';
import { boutOf, place as inLine } from '../rules/booker.js';
import { cardOffer } from '../rules/cards.js';
import { flag, offers } from '../rules/talk.js';
import { ear, tellings } from '../rules/stir.js';
import { hurting } from '../rules/backstage.js';
import { ABOUT, cap, fill, N, num, WHO } from '../story/people.js';
import { BUTTONS, FLAGS, between, hello, label, leadAdvice, regard } from '../story/talk.js';
import { earText, tellLabel, wayText } from '../story/stir.js';
import { PILL } from '../story/office.js';
import { carLine, fileNotes } from '../story/car.js';
import { back, btn, draw, face, head, mug, place, ps, row } from './ui.js';
import { did, go, stages, view } from './play.js';
import { look } from './town.js';
import { board, booker, mic, ref } from './rooms.js';
import { lamb } from './lamb.js';

export const pips = (S) => `<span class="pips" aria-label="${S.time} left">${Array.from({ length: Math.max(T.things, S.time) }, (_, i) => `<i class="${i < S.time ? 'on' : ''}"></i>`).join('')}</span>`;
export const open = (page, more = {}) => { Object.assign(view, { page, ...more }); return go(); };
const pages = { person, group, set, booker, mic, ref, board, lamb };
stages.back = (S) => (pages[view.page] || room)(S);

function room(S) {
  place(lockerArt(S));
  const p = S.people.you, b = boutOf(S, 'you');
  const faces = npcs(S).map((x) => {
    const out = S.people[x].out > 0, f = !out && flag(S, x);
    return `<button data-a="who" data-v="${x}" class="${out ? 'out' : f ? 'hot' : ''}"${out ? ' disabled' : ''}>${mug(x)}<b>${N(x)}</b><span>${out ? 'Not here' : carLine(S,x) || (f ? fill(FLAGS[f], { X: x }) : '')}</span></button>`;
  }).join('');
  const spots = [['booker', 'Booker'], ['mic', 'Microphone'], ['ref', 'Referee'], ['board', 'Board']];
  const game = cardOffer(S, 'you');
  const pill = !p.pilled && (hurting(p) || S.burden === 'pills');
  const n = inLine(S, 'you');
  const line = S.champ === 'you' ? 'You’re the champion' : n === 1 ? 'You’re next in line for the belt' : `You’re ${['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'last'][n]} in line for the belt`;
  draw(head(SHOWS[S.show - 1].big ? 'The last night' : 'Backstage', line) +
    `<div class="head"><span>${S.time ? `${cap(num(S.time))} thing${S.time > 1 ? 's' : ''} before the bell` : 'No time left'}</span>${pips(S)}</div>` +
    `<div class="crew${npcs(S).length > 9 ? ' more' : ''}">${faces}</div><div class="spots">${spots.map(([k, t]) => `<button data-a="go" data-v="${k}">${t}</button>`).join('')}</div>` +
    row('go', 'Mrs Lamb', onTable(S), 'lamb', { hot: S.lot && interested(S, 'you', S.lot.who) && !S.lot.bids.you }) +
    (game ? row('cards', 'There’s a game going', '$' + game.stake + ' to sit in') : '') +
    (pill ? row('pill', PILL[0], PILL[1], '', { off: p.cash < T.pill.cost }) : '') +
    btn('bell', 'Ring the bell', S.time ? `${tagLineup(S, 'you') ? 'Your side’s' : 'You’re'} booked to ${b.win === 'you' ? 'win' : 'lose'}` + skipped(S) : '', S.time ? 'alt' : ''), {
    who: (v) => open('person', { who: v }), go: (v) => open(v), cards: () => did({ do: 'cards' }), pill: () => did({ do: 'pill' }), bell: () => did({ do: 'bell' })
  }, 'full');
}
// Which of the reasons goes on the button: the one that matters most tonight.
const lead = (list) => list.find((o) => o.hot && !o.off) || list.find((o) => !o.off) || list[0];
function person(S) {
  const x = view.who, all = offers(S, x);
  place(lockerArt(S));
  const buttons = Object.entries(all).map(([g, list]) => {
    const o = (!S.time && list.find((q) => q.k === 'set')) || lead(list), [t, why] = label(S, x, o), more = list.filter((q) => q !== o).length;
    const sub = g === 'money' ? (list.every((q) => q.off) && o.k === 'owe' ? why : o.k === 'borrow' || o.k === 'gift' ? t : why) : g === 'hang' || o.lead ? why : t;
    const noTime = !S.time && !(g === 'stir' && list.some(q => q.k === 'set' && !q.off));
    const off = noTime || list.every(q => q.off) && (g !== 'business' || !leadAdvice(S, x, list).length);
    return row('g', BUTTONS[g].replace('&', '&amp;'), sub, g, { end: more ? `${more + 1} choices` : '', hot: o.hot && !o.off, off });
  }).join('');
  const notes = [carLine(S,x), ...(S.card.guest?.ref === x ? sheet(S) : []), ...between(S, x), ...fileNotes(S,x)].filter(Boolean);
  draw(back('Everybody', 'home') + face(x, `<h3>${WHO[x].full}</h3><p class="small">${ABOUT[x].line}</p><p class="small dim">${fill(regard(S, x), { X: x })}</p>`, look(S, x)) +
    `<p class="say">${hello(S, x)}</p>` + (notes.length ? `<div class="rem">${ps(notes)}</div>` : '') +
    `<div class="four">${buttons}</div>` + (x === 'apollo' ? `<h3>Who’d come out with you</h3>${ps([help, ...seconds(S)], 'small')}` : '') + (S.time ? '' : '<p class="dim">There’s only time to tell {him} something.</p>'.replace('{him}', WHO[x].him)), {
    home: () => open(null), g: (g) => (g === 'hang' ? did({ do: 'talk', who: x, k: 'hang' }) : open('group', { group: g }))
  }, 'full');
}
function group(S) {
  const x = view.who, g = view.group, list = offers(S, x)[g];
  const advice = g === 'business' ? leadAdvice(S, x, list) : [];
  draw(back(N(x), 'person') + face(x, `<h3>${BUTTONS[g].replace('&', '&amp;')}</h3><p class="small dim">${fill(regard(S, x), { X: x })}</p>`, look(S, x)) +
    (advice.length ? `<div class="goal"><b>You’re in front</b>${ps(advice, 'small')}</div>` : '') +
    `<div class="list">${list.map((o) => row('k', ...label(S, x, o), o.k, { hot: o.hot && !o.off, off: o.off || (!S.time && o.k !== 'set') })).join('')}</div>`, {
    person: () => open('person'), k: (k) => (k === 'callin' ? open('group', { group: 'business' }) : k === 'set' ? open('set') : did({ do: 'talk', who: x, k }))
  }, advice.length ? 'full favour-advice' : 'full');
}
// What to tell them, and what would come of it. Nothing's hidden except whether it works.
function set(S) {
  const x = view.who, list = tellings(S, 'you', x), y = list[0].y;
  draw(back(N(x), 'group') + face(x, `<h3>What do you tell ${WHO[x].him}?</h3><p class="small">${wayText(x, y)}</p><p class="small">${earText(x, y, ear(S, 'you', x, y))}</p>`, look(S, x)) +
    `<div class="list">${list.map((o) => row('k', ...tellLabel(S, x, o), o.k, { hot: o.k === 'truth', pic: mug(y, 'tiny') })).join('')}${row('group', 'Leave it', '')}</div>`, {
    group: () => open('group'), k: (k) => did({ do: 'talk', who: x, k })
  }, 'full');
}
