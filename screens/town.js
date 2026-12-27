// Getting there: the poster, the doctor, the shows that you miss, and whoever wants a word before you've got your coat off.
import { due as receipts, raceCard } from '../story/chase.js';
import { sheet } from '../story/guest.js';
import { quarrel } from '../story/quit.js';
import { booked, pact, prize } from '../story/scrap.js';
import { warning, sit } from '../story/injury.js';
import { YEAR, SHOWS, T, TOUR, TOURS, tourOf } from '../rules/table.js';
import { memory, onTour } from '../rules/tours.js';
import { boutOf, kindOf, rival } from '../rules/booker.js';
import { replies } from '../rules/approach.js';
import { news } from '../story/after.js';
import { approachText } from '../story/office.js';
import { cap, N, REFS, turn, WHO } from '../story/people.js';
import { slot } from '../story/match.js';
import { lines, remembers, STYLE, TOWNS } from '../story/start.js';
import { AWAY, missedLabel } from '../story/debts.js';
import { friends, visitor, freeHand, billing, noBelt, rules } from '../story/kinds.js';
import { POSTER } from '../story/royal.js';
import { BIG, HERE } from '../story/company.js';
import { $, btn, draw, esc, face, head, mug, place, ps, row, warm } from './ui.js';
import { ready } from './film.js';
import { did, home, stages, view } from './play.js';

export const showHead = (S) => head(`${cap(TOURS[tourOf(S.show) - 1])}, show ${onTour(S)} of ${TOUR}`, SHOWS[S.show - 1].date);
export const look = (S, x) => (S.like[x]?.you >= 1 ? 'friendly' : S.like[x]?.you <= -1 ? 'guarded' : '');

import { notice } from '../story/officeCost.js';
function poster(S) {
  const b = boutOf(S, 'you'), x = rival(b, 'you'), win = b.win === 'you';
  const belt = !b.title ? '' : b.vacant ? 'The belt’s vacant. One of you leaves with it.' : S.champ === 'you' ? 'Your belt’s on the line.' : 'It’s for the belt.';
  const me = esc(S.name), kind = billing(S, 'you')[0], tag = kindOf(S, 'you') === 'tag';
  // Nobody's picked yet, so each side has a gap in it.
  const who = b.third ? `<div class="trio">${[['you', me], [x, N(x)], [b.third, N(b.third)]].map(([id, name]) => `<div>${mug(id)}<b>${name}</b></div>`).join('')}</div>` : tag ? `<div class="teams">${[['you', me, 'and a partner'], [x, N(x), 'and somebody']].map(([id, n, and]) => `<div><p>${mug(id)}<i class="mug gap">?</i></p><b>${n}</b><span>${and}</span></div>`).join('<span class="v">against</span>')}</div>`
    : `<div class="bout">${mug('you')}<div><b>${me}</b><span>against</span><b>${N(x)}</b></div>${mug(x)}</div>`;
  const under = b.third ? prize(b) : tag && [x, 'you'].includes(S.champ) ? 'The belt’s not on the line.' : belt || cap(turn(lines(SHOWS[S.show - 1].town, tourOf(S.show)), S.rng >>> 3));
  return `<div class="poster"><p class="bill">${HERE.full} presents</p>${kind ? `<p class="kind">${kind}</p>` : ''}${who}${S.card.guest && b.title ? `<div class="stripes">${mug(S.card.guest.ref)}${N(S.card.guest.ref)} to referee</div>` : ''}<p class="stamp ${win ? 'win' : ''}">${b.third ? booked(b) : win ? 'You’re booked to win' : 'You’re booked to lose'}</p><p class="under">${slot(S, b)}. ${under}</p></div>`;
}
stages.town = (S) => {
  home();
  view.seen = 0;
  view.out = 0;
  ready('curtain-opening');
  const show = SHOWS[S.show - 1], t = TOWNS[show.town], p = S.people.you, past = memory(S, 'you');
  place(t.art);
  warm(['locker', 'ring']);
  const due = S.bills.filter((b) => b.due <= S.show).reduce((n, b) => n + b.n, 0), top = S.card.bouts.at(-1);
  const office = notice(S, boutOf(S, 'you'));
  const tags = [
    office && [office, 1],
    S.show === 19 && [receipts],
    ...sheet(S).map(t => [t]),
    ...raceCard(S).map(t => [t]),
    S.withdrawn && [N(S.withdrawn) + ' won at Kettle Point. The doctor’s report has cost ' + (S.withdrawn === 'you' ? 'you' : 'them') + ' the shot.'],
    S.show === YEAR && ['One fall for the belt. Tonight it can change hands on a count out or disqualification too.'],
    warning(p) && [warning(p), 1],
    visitor(S, boutOf(S, 'you')) && [visitor(S, boutOf(S, 'you'))],
    boutOf(S, 'you').win === 'apollo' && [friends],
    kindOf(S, 'you') === 'quit' && [quarrel(S, rival(boutOf(S, 'you'), 'you'))],
    rules(S) && [rules(S)],
    boutOf(S, 'you').third && [pact(S, boutOf(S, 'you'))],
    noBelt(S) && [noBelt(S)],

    !(S.card.guest && boutOf(S, 'you').title) && [REFS[S.card.ref].line + (['rope', 'falls'].includes(kindOf(S, 'you')) ? ' ' + freeHand + '.' : '')],

    S.card.scout && [`There’s a man from ${BIG.short} in the balcony, with a notebook.`],
    show.royal && [POSTER],
    S.card.falls && !boutOf(S, 'you').title && ['The main event’s the best of three falls. Two pins for the belt.'],
    S.card.cage && [S.card.collar ? 'The main event’s in dog collars, with a chain between them. Nobody gets away, so it’s whoever’s got more left.' : 'The main event’s in the cage. You can win it by climbing out.'],
    top.title && ![top.a, top.b].includes('you') && [top.vacant ? `The belt’s vacant. ${N(top.a)} and ${WHO[top.b].n} are fighting for it.` : `${N(top.a)} defends the belt against ${WHO[top.b].n}.`],
    due && [`$${due} is due after tonight’s show.${p.terms?.warned && !p.terms.lost && S.bills.some((b) => b.who === 'burden' && b.due <= S.show) ? ' You’ve had your warning.' : ''}`, 1],
    p.terms?.late === S.show && ['You got here late, and you don’t feel well. You’ve only time for one thing.', 1],
    p.terms && !p.terms.lost && S.burden === 'ex' && onTour(S) === 1 && ['Your solicitor has sent you his card. It’s in your bag.'],
    p.crew && ['You’re putting the ring up tonight, so you’ve less time.', 1],
    ...news(S).map((n) => [n]),
    [STYLE[show.style].likes + '.'],
    past?.n && [remembers(past)]
  ].filter(Boolean).sort((a, b) => (b[1] || 0) - (a[1] || 0));
  const list = tags.map(([l, red]) => `<p class="${red ? 'red' : ''}">${l}</p>`).join('');
  draw(showHead(S) + `<div><h2>${t.n}</h2><p class="dim">${t.hall}</p></div>` + poster(S) + `<div class="tags">${list}<details hidden><summary>And the rest</summary></details></div>` + btn('in', 'Go in') + (warning(p) ? btn('out', ...sit(S), 'alt') : ''), { out: () => did({ do: 'out' }), in: () => did({ do: 'in' }) }, 'town');
  // Save room for both buttons, even when somebody's hurt.
  const pane = $('#pane'), rest = $('.tags details');
  while (rest.previousElementSibling && (rest.parentElement.childElementCount > 8 || pane.scrollHeight > pane.clientHeight)) {
    rest.hidden = false;
    rest.firstElementChild.after(rest.previousElementSibling);
  }
  rest.ontoggle = () => pane.dispatchEvent(new Event('scroll'));
};
stages.doctor = (S) => {
  home();
  place('hospital');
  const p = S.people.you;
  draw(showHead(S) + '<h2>The doctor doesn’t like it</h2>' + ps(['He presses somewhere, and you make a noise. “Not tonight,” he says. “I can’t sign that.”', S.champ === 'you' ? 'You’re the champion. If you don’t wrestle tonight, they’ll take the belt off you.' : ''], 'say') + `<div class="list">${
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
  const why = AWAY[p.away] || (p.slept ? ['You didn’t wake up', 'The curtains are open, and it’s dark outside. It was dark when you shut your eyes, too. The show started an hour ago.'] : cell ? ['You’re in a cell', 'They’ve taken your laces. The sergeant’s got the wrestling results on the wireless. He turns it up for you.'] : ['You’re not on tonight', 'You sit in the back with your coat on, and listen to it through the wall.']);
  const lost = S.lost?.who === 'you' && S.lost.show === S.show ? 'They’ve taken the belt off you. There’ll be a new champion tonight, and it won’t be you.' : '';
  draw(showHead(S) + `<h2>${why[0]}</h2>` + ps([why[1], lost, visitor(S)], 'say') + `<h3>What do you do with the night?</h3><div class="list">${['who', 'ring', 'rest'].map((k) => row('k', ...missedLabel(S, k), k)).join('')}</div>`, { k: (k) => did({ do: 'pass', k }) });
};
stages.approach = (S) => {
  const a = S.asks;
  place(a.who === 'office' ? 'office' : 'locker');
  draw(`<p class="lab">Somebody wants a word</p>` + face(a.who, `<h3>${WHO[a.who].full}</h3><p class="say">${approachText(S, a, 't')}</p>`, look(S, a.who)) + `<div class="list">${replies(S, a).map((k) => {
    const [t, sub] = approachText(S, a, 'a', k);
    return row('r', t, sub, k);
  }).join('')}</div>`, { r: (v) => did({ do: 'reply', v }) });
};
