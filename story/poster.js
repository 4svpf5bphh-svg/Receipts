import { local as crowd } from './halls.js';
import { due as receipts } from './chase.js';
import { news } from './after.js';
import { cageNotice } from './cage.js';
import { raceCard } from './chase.js';
import { sheet } from './guest.js';
import { quarrel } from './quit.js';
import { pact } from './scrap.js';
import { warning } from './injury.js';
import { HALL, YEAR, SHOWS } from '../rules/table.js';
import { memory, onTour } from '../rules/tours.js';
import { boutOf, kindOf, rival } from '../rules/booker.js';
import { N, REFS, WHO } from './people.js';
import { remembers, STYLE } from './start.js';
import { friends, visitorNotes, freeHand, noBelt, rules } from './kinds.js';
import { POSTER } from './royal.js';
import { BIG } from './company.js';
import { notice } from './officeCost.js';
import { lineSays } from './eve.js';
import { qualifierCard, qualifierPreview } from './july.js';
import { pursuit } from './race.js';

export function posterNotes(S) {
  const show = SHOWS[S.show - 1], p = S.people.you, past = memory(S, 'you');
  const due = S.bills.filter((b) => b.due <= S.show).reduce((n, b) => n + b.n, 0), top = S.card.bouts.at(-1);
  const last = S.show === YEAR && 'One fall. The belt can change on a count out or disqualification.';
  const cage = S.card.cage && (S.card.collar ? 'Dog collars. Body counts for more in a fight.' : 'In the cage. Climb out to win.');
  const office = notice(S, boutOf(S, 'you'));
  const announced = [...visitorNotes(S), cageNotice(S)].filter(Boolean), qualifier = qualifierCard(S);
  const extra = [

    S.show === 19 && [receipts],
    ...sheet(S).map(t => [t]),

    S.withdrawn && [N(S.withdrawn) + ' won at Kettle Point. The doctor’s report has cost ' + (S.withdrawn === 'you' ? 'you' : 'them') + ' the shot.'],
    last && [last],
    warning(p) && [warning(p), 1],
    ...announced.map(t => [t]),
    qualifier && [qualifier],
    qualifierPreview(S) && [qualifierPreview(S)],
    boutOf(S, 'you').win === 'apollo' && [friends],
    kindOf(S, 'you') === 'quit' && [quarrel(S, rival(boutOf(S, 'you'), 'you'))],
    rules(S) && [rules(S)],
    boutOf(S, 'you').third && [pact(S, boutOf(S, 'you'))],
    noBelt(S) && [noBelt(S)],

    !(S.card.guest && boutOf(S, 'you').title) && [REFS[S.card.ref].line + (['rope', 'falls'].includes(kindOf(S, 'you')) ? ' ' + freeHand + '.' : '')],

    S.card.scout && [`There’s a man from ${BIG.short} in the balcony, with a notebook.`],
    show.royal && [POSTER],
    S.card.falls && !boutOf(S, 'you').title && ['The main event’s the best of three falls. Two pins for the belt.'],
    cage && [cage],
    top.title && ![top.a, top.b].includes('you') && [top.vacant ? `The belt’s vacant. ${N(top.a)} and ${WHO[top.b].n} are fighting for it.` : `${N(top.a)} defends the belt against ${WHO[top.b].n}.`],
    due && [`$${due} is due after tonight’s show.${p.terms?.warned && !p.terms.lost && S.bills.some((b) => b.who === 'burden' && b.due <= S.show) ? ' You’ve had your warning.' : ''}`, 1],
    p.terms?.late === S.show && ['You got here late, and you don’t feel well. You’ve only time for one thing.', 1],
    p.terms && !p.terms.lost && S.burden === 'ex' && onTour(S) === 1 && ['Your solicitor has sent you his card. It’s in your bag.'],
    p.crew && ['You’re putting the ring up tonight, so you’ve less time.', 1],
    ...news(S).map((n) => [n]),
    [STYLE[show.style].likes + '.'],
    !HALL.side[show.town] && past?.n && [remembers(past)]
  ].filter(Boolean);
  const b = boutOf(S, 'you');
  const red = extra.filter(l => l[1]).map(l => l[0]).join(' ');
  const special = [...announced, qualifier, office, b.title && last, b.title && cage, b.win === 'apollo' && friends,
    rules(S), noBelt(S), !rules(S) && !noBelt(S) && show.royal && POSTER].filter(Boolean).join(' ');
  const race = lineSays(S) || pursuit(S, YEAR + 1 - S.show) || raceCard(S)[0];
  const local = HALL.side[show.town] ? crowd(S, show.town) : b.noDQ || ['quit', 'rope', 'falls', 'anywhere', 'triple'].includes(kindOf(S, 'you')) ? STYLE[show.style].likes + '.' : past?.n ? remembers(past) : S.card.guest ? sheet(S)[0] : REFS[S.card.ref].line;
  const tags = [[red, 1], [special], [race], [local]].filter(([t]) => t);
  return { tags, extra: extra.map(([t]) => t).filter(t => !tags.some(([line]) => line.includes(t))) };
}
