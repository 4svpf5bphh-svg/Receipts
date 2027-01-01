import { boardRows } from '../story/board.js';
import { local } from '../story/halls.js';
import { guardLabels, hint } from '../story/tricks.js';
import { tonightOnly } from '../rules/tricks.js';
// The booker's office, the microphone, the referee, and the board on the wall.
import { cageNotice, cagePreview } from '../story/cage.js';
import { posterNotes } from '../story/poster.js';
import { HELP, pursuit, wall } from '../story/race.js';
import { JULY, RECORD, YEAR } from '../rules/table.js';
import { sheet } from '../story/guest.js';
import { raceCard } from '../story/chase.js';
import { julyBoost } from '../rules/summer-shot.js';
import { firstOf, scores, SHOWS, TOUR } from '../rules/table.js';
import { kindOf, reason } from '../rules/booker.js';
import { bookerOffers, micOffers } from '../rules/backstage.js';
import { beltOwed } from '../rules/bag.js';
import { beltDebtText } from '../story/bag.js';
import { REASON } from '../story/after.js';
import { cap, N, REFS, turn, WHO } from '../story/people.js';
import { bookerHello, bookerLabel, micLabel, refLabel } from '../story/office.js';
import { freeHand, KIND, POSTED } from '../story/kinds.js';
import { qualifierCard, qualifierPreview } from '../story/july.js';
import { visitorNotes } from '../story/kinds.js';
import { boardLaySum } from '../rules/lay.js';
import { laySumText } from '../story/lay.js';
import { TOWNS } from '../story/start.js';
import { back, draw, face, place, ps, row } from './ui.js';
import { did, view, go } from './play.js';

const home = () => { view.page = null; return go(); };
const none = '<p class="dim">There’s no time left before the bell.</p>';
export function booker(S) {
  const n = S.people.you.nights;
  const record = n >= RECORD.near;
  place(record ? 'record' : 'office');
  draw(back('Everybody', 'home') + face('office', `<h3>The booker</h3><p class="say">${record ? wall(n, 'you') : turn(bookerHello, S.show)}</p>`) + ps([beltDebtText(beltOwed(S, 'you'))], 'small') +
    `<div class="list">${bookerOffers(S).map((o) => row('k', ...bookerLabel(o, S), o.k, { hot: o.hot, off: !S.time || o.off })).join('')}</div>` + (S.time ? '' : none), { home, k: (k) => did({ do: 'booker', k }) }, 'full');
}
export function mic(S) {
  place('microphone');
  draw(back('Everybody', 'home') + `<h2>The microphone</h2>` + ps(['There’s a man with a tape recorder, and two hundred people looking for their seats. You’ve got a minute.'], 'say') +
    `<div class="list">${micOffers(S).map((o) => row('k', ...micLabel(S, o), o.k, { hot: o.hot, off: !S.time || o.off })).join('')}</div>` + (!S.time ? none : S.did?.mic ? '<p class="dim">You’ve had your minute. He’s wound the tape back.</p>' : ''), { home, k: (k) => did({ do: 'mic', k }) });
}
export function ref(S) {
  place('locker');
  if (S.card.guest && [S.card.bouts.at(-1).a, S.card.bouts.at(-1).b].includes('you')) {
    const x = S.card.guest.ref;
    return draw(back('Everybody', 'home') + face(x, ps(sheet(S)), S.like[x].you > 0 ? 'friendly' : S.like[x].you < 0 ? 'guarded' : '') + '<p>Talk Business to ask for a count.</p>', { home });
  }
  if (tonightOnly(S,'you')) {
    const opts = Object.entries(guardLabels).map(([k,v])=>row('watch',...v,k,{off:!S.time || !!S.guard})).join('');
    return draw(back('Everybody','home')+face('norris',ps([hint(S) || 'Norris hasn’t heard anything.', S.guard && guardLabels[S.guard][0]].filter(Boolean)))+
      '<div class="list">'+opts+row('k',...refLabel.norris,'',{off:!S.time})+'</div>', {home,watch:k=>did({do:'watch',k}),k:()=>did({do:'ref'})});
  }
  const r = S.card.ref, poor = r === 'teddy' && S.people.you.cash < 15;
  draw(back('Everybody', 'home') + face(r, `<h3>${WHO[r].full}</h3><p>${REFS[r].line}</p><p class="dim small">${['quit', 'rope', 'anywhere', 'falls', 'barn', 'triple'].includes(kindOf(S, 'you')) ? freeHand : REFS[r].eye}</p>`) +
    (S.bribe === 'you' ? '<p class="say">Teddy winks at you. He uses both eyes.</p>' : `<div class="list">${row('k', ...refLabel[r], '', { off: !S.time || poor })}</div>`) + (S.time ? '' : none), { home, k: () => did({ do: 'ref' }) });
}
export function race(S) {
  const table = scores(S);
  const list = Object.keys(table).filter((x) => table[x].nights || x === 'you' || x === S.champ).sort((a, b) => table[b].nights - table[a].nights || (a === 'you' ? -1 : 0));
  return `<div class="table">${list.map((x) => `<p class="${x === 'you' ? 'me' : ''}"><b>${table[x].nights}</b><span>${cap(N(x))}${x === S.champ ? ', champion now' : ''}</span><em></em></p>`).join('')}</div>`;
}
export function board(S) {
  place('board');
  const bouts = boardRows(S);
  const line = S.line.map((l, i) => ({ ...l, i: i + 1 }));
  draw(back('Everybody', 'home') + '<h2>On the board</h2>' + ps([cageNotice(S), cagePreview(S), ...visitorNotes(S), qualifierPreview(S), qualifierCard(S), laySumText(boardLaySum(S)), ...posterNotes(S).extra].filter((line, i, all) => line && all.indexOf(line) === i)) +
    `<div><p class="lab">Tonight</p><div class="table">${bouts.map(({ mine, number, title, note }) => `<p class="${mine ? 'me' : ''}"><b>${number}</b><span>${title}<br><span class="dim">${note}</span></span><em></em></p>`).join('')}${S.off && S.off !== 'you' ? `<p><b></b><span class="dim">${N(S.off)} isn’t on tonight</span><em></em></p>` : ''}</div></div>` +
    `<div><p class="lab">Next for the belt</p><p class="small">Over and Office. A win, a call out, a return match and waiting your turn help. ${julyBoost(S.show) ? 'Asking the booker helps through Fallow Cross.' : 'Asking the booker helps for one card.'} A call out carries most weight in January. Refusing to lose costs two shows in the line.</p>${ps(raceCard(S))}<div class="table">${line.map((l) => `<p class="${l.id === 'you' ? 'me' : ''}"><b>${l.i}</b><span>${N(l.id)}<br><span class="dim">${l.block ? HELP[l.block] : (l.why || [reason(S, l.id)]).map(k => REASON[k]).join('. ')}</span></span><em></em></p>`).join('')}</div></div>` +
    `<div><p class="lab">Nights as champion this year</p>${race(S)}<p>${pursuit(S, YEAR + 1 - S.show)}</p></div>` +
    `<div><p class="lab">The tour</p><div class="table">${SHOWS.slice(firstOf(S.show) - 1, firstOf(S.show) - 1 + TOUR).map((s, i) => `<p class="${s === SHOWS[S.show - 1] ? 'me' : ''}"><b>${i + 1}</b><span>${TOWNS[s.town].n}${s.big ? `, the last night. ${s.snow ? 'One fall. The belt can change hands on a count out or disqualification' : s.falls ? KIND.falls : s.collar ? 'Dog collars' : 'The cage'}` : `${s.guest ? '. Guest referee' : s.royal ? '. Battle royal' : s.mine ? '. ' + POSTED[s.mine] : ''}${s.scout || JULY.enabled && s === SHOWS[JULY.qualifier - 1] ? '. There’s a scout in' : ''}`}<br><span class="dim">${local(S, s.town)}</span></span><em></em></p>`).join('')}</div></div>`, { home }, 'full');
}
