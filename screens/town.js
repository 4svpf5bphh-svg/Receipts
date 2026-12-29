import { lockerArt } from './art.js';
import { helpOn, helpWords } from '../story/car-help.js';
import { booked, prize } from '../story/scrap.js';
import { studioResult } from '../rules/studio.js';
import { studioAfter } from '../story/studio.js';
import { afternoonResult } from '../rules/afternoon.js';
import { afternoonAfter } from '../story/afternoon.js';
import { warning, sit } from '../story/injury.js';
import { SHOWS, T, TOUR, TOURS, tourOf, YEAR } from '../rules/table.js';
import { onTour } from '../rules/tours.js';
import { boutOf, rival } from '../rules/booker.js';
import { tagLineup } from '../rules/tag.js';
import { tagPick } from '../story/board.js';
import { replies } from '../rules/approach.js';
import { approachText } from '../story/office.js';
import { cap, N, turn, WHO } from '../story/people.js';
import { slot } from '../story/match.js';
import { lines, TOWNS } from '../story/start.js';
import { AWAY, missedLabel, whyAway } from '../story/debts.js';
import { visitorNotes, billing } from '../story/kinds.js';
import { HERE } from '../story/company.js';
import { btn, draw, esc, face, head, mug, place, ps, row, warm } from './ui.js';
import { ready } from './film.js';
import { did, home, stages, view } from './play.js';
import { qualifierCard } from '../story/july.js';
import { cageNotice } from '../story/cage.js';
import { posterNotes } from '../story/poster.js';
// Getting there: the poster, the doctor, the shows that you miss, and whoever wants a word before you've got your coat off.

export const showHead = (S) => head(`${cap(TOURS[tourOf(S.show) - 1])}, show ${onTour(S)} of ${TOUR}`, SHOWS[S.show - 1].date);
import { look } from '../story/people.js';
export { look };

function poster(S) {
  const b = boutOf(S, 'you'), x = rival(b, 'you'), win = b.win === 'you';
  const belt = !b.title ? '' : b.vacant ? 'The belt’s vacant. One of you leaves with it.' : S.champ === 'you' ? 'Your belt’s on the line.' : 'It’s for the belt.';
  const me = esc(S.name), kind = billing(S, 'you')[0], tag = tagLineup(S, 'you');
  // Show the two possible partners together until the player picks one.
  const who = b.third ? `<div class="trio">${[['you', me], [x, N(x)], [b.third, N(b.third)]].map(([id, name]) => `<div>${mug(id)}<b>${name}</b></div>`).join('')}</div>` : tag ? `<div class="teams">${[['you', me], [tag.opponent, N(tag.opponent)]].map(([id, n]) => `<div><p>${mug(id)}</p><b>${n}</b><span>and a partner</span></div>`).join('<span class="v">against</span>')}</div><div class="tag-pick"><p>${tag.partners.map(id => mug(id)).join('')}</p><span>${tagPick(tag)}</span></div>`
    : `<div class="bout">${mug('you')}<div><b>${me}</b><span>against</span><b>${N(x)}</b></div>${mug(x)}</div>`;
  const under = b.third ? prize(b) : tag && [x, 'you'].includes(S.champ) ? 'The belt’s not on the line.' : belt || cap(turn(lines(SHOWS[S.show - 1].town, tourOf(S.show)), S.rng >>> 3));
  return `<div class="poster"><p class="bill">${HERE.full} presents</p>${kind ? `<p class="kind">${kind}</p>` : ''}${who}${S.card.guest && b.title ? `<div class="stripes">${mug(S.card.guest.ref)}${N(S.card.guest.ref)} to referee</div>` : ''}<p class="stamp ${win ? 'win' : ''}">${b.third ? booked(b) : tag ? `Your side’s booked to ${win ? 'win' : 'lose'}` : win ? 'You’re booked to win' : 'You’re booked to lose'}</p><p class="under">${slot(S, b)}. ${under}</p></div>`;
}
const afternoonHere = S => {
  const q = afternoonResult(S, 'you');
  return q ? ps(afternoonAfter(q), 'say') : '';
};
const helpHere = S => {
  const e = helpOn(S, 'office');
  return e && !e.road ? helpWords(e) : '';
};
stages.town = (S) => {
  home();
  view.seen = 0;
  view.out = 0;
  ready('curtain-opening');
  const show = SHOWS[S.show - 1], t = TOWNS[show.town], p = S.people.you;
  place(t.art === 'hall-big' && S.show === YEAR ? 'eve' : t.art);
  warm(['locker', 'ring']);
  const { tags } = posterNotes(S);
  const announced = visitorNotes(S);
  const list = tags.map(([l, red]) => {
    const text = announced.slice(1).reduce((line, next) => line.replace(next, '<br>' + next), l);
    return `<p class="${red ? 'red' : ''}"><span>${text}</span></p>`;
  }).join('');
  const tv = studioResult(S, 'you');
  draw(showHead(S) + ps([tv && studioAfter(tv)], 'say') + afternoonHere(S) + `<div><h2>${t.n}</h2><p class="dim">${t.hall}</p></div>` + ps([helpHere(S)], 'small') + poster(S) + `<div class="tags">${list}</div>` + btn('in', 'Go in') + (warning(p) ? btn('out', ...sit(S), 'alt') : ''), { out: () => did({ do: 'out' }), in: () => did({ do: 'in' }) }, announced.length || cageNotice(S) ? 'town keep-action posted-contract' : qualifierCard(S) || helpHere(S) ? 'town keep-action' : 'town');
};
stages.doctor = (S) => {
  home();
  place('hospital');
  const p = S.people.you;
  draw(showHead(S) + afternoonHere(S) + '<h2>The doctor doesn’t like it</h2>' + ps(['He presses somewhere, and you make a noise. “Not tonight,” he says. “I can’t sign that.”', S.champ === 'you' ? 'You’re the champion. If you don’t wrestle tonight, they’ll take the belt off you.' : ''], 'say') + `<div class="list">${
    row('strap', 'Get strapped up, and wrestle', 'Word up. Body down 12 in the morning') +
    row('pill', 'Go and see the man by the fire door', `$${T.pill.cost}. Nothing will hurt until tomorrow`, '', { off: p.cash < T.pill.cost }) +
    row('out', 'Sit this one out', S.champ === 'you' ? 'You’ll lose the belt, and the crowd will forget you a little' : 'No pay, and the crowd will forget you a little')}</div>`, {
    strap: () => did({ do: 'strap' }), pill: () => did({ do: 'pill' }), out: () => did({ do: 'out' })
  });
};
stages.missed = (S) => {
  home();
  const p = S.people.you, cell = S.log.some((e) => e.k === 'cell' && e.show === S.show - 1);
  place(AWAY[p.away] ? AWAY[p.away][2] : p.slept ? 'motelroom' : cell ? 'police' : 'hospital');
  const why = whyAway(S, p.away) || (p.slept ? ['You didn’t wake up', 'The curtains are open, and it’s dark outside. It was dark when you shut your eyes, too. The show started an hour ago.'] : cell ? ['You’re in a cell', 'They’ve taken your laces. The sergeant’s got the wrestling results on the wireless. He turns it up for you.'] : ['You’re not on tonight', 'You sit in the back with your coat on, and listen to it through the wall.']);
  const lost = S.lost?.who === 'you' && S.lost.show === S.show ? 'They’ve taken the belt off you. There’ll be a new champion tonight, and it won’t be you.' : '';
  draw(showHead(S) + `<h2>${why[0]}</h2>` + ps([why[1], lost, ...visitorNotes(S), cageNotice(S), helpHere(S)], 'say') + `<h3>What do you do with the night?</h3><div class="list">${['who', 'ring', 'rest'].map((k) => row('k', ...missedLabel(S, k), k)).join('')}</div>`, { k: (k) => did({ do: 'pass', k }) });
};
stages.approach = (S) => {
  const a = S.asks;
  place(a.who === 'office' ? 'office' : lockerArt(S));
  draw(`<p class="lab">Somebody wants a word</p>` + face(a.who, `<h3>${WHO[a.who].full}</h3><p class="say">${approachText(S, a, 't')}</p>`, look(S, a.who)) + `<div class="list">${replies(S, a).map((k) => {
    const [t, sub] = approachText(S, a, 'a', k);
    return row('r', t, sub, k);
  }).join('')}</div>`, { r: (v) => did({ do: 'reply', v }) });
};
