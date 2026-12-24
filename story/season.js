// Tag night, the holiday, the names, and Loser Leaves Town. The words for the nights that come once in a season.
import { PARTS } from '../rules/table.js';
import { matchOf, partnerOf } from '../rules/state.js';
import { N } from './start.js';
import { WHO, cap } from './people.js';
import { holidayName, lastNight } from './calendar.js';
import { cameBack, wereLeft } from './spring.js';

const obj = (x) => (x === 'you' ? 'you' : N(x));
const both = (a, b) => (b === 'you' ? 'You and ' + obj(a) : N(a) + ' and ' + obj(b));
export const boxes = (body) => PARTS.reduce((n, k) => n + body[k], 0);

// The two teams. The first is booked to win.
export function tagCard(t, id = 'you') {
  const m = matchOf(t, id) || t.matches[0],
    a = both(m.w, partnerOf(t, m.w)),
    b = both(m.l, partnerOf(t, m.l));
  return a + ' are booked to beat ' + b.replace(/^You/, 'you');
}
export function tagLine(t) {
  const mate = partnerOf(t, 'you');
  if (!mate) return '';
  const m = matchOf(t, 'you'),
    other = t.matches.find((x) => x !== m);
  return 'You and ' + N(mate) + ' against ' + N(m.w === 'you' ? m.l : m.w) + ' and ' + N(m.w === 'you' ? other.l : other.w);
}
export const misses = (pg, day = pg.day) => pg.log.filter((e) => e.k === 'trouble' && e.job === 'tag' && e.day === day);
// A hand that was held back and a hand that slipped read the same.
export function tagBeats(pg, t) {
  const mate = t.matches && partnerOf(t, 'you');
  if (!mate) return [];
  const { he, him } = WHO[mate],
    x = N(mate),
    missed = misses(pg);
  const by = (id) => missed.some((e) => e.near[0] === id);
  return [
    by(mate)
      ? 'You reach for ' + x + ', and miss. You’re dropped twice. ' + cap(he) + ' comes in to a roar.'
      : 'You reach, and ' + x + ' is there. The hall stands up for ' + him + '.',
    by('you')
      ? x + ' reaches, and your hands miss. ' + cap(he) + '’s dropped twice. You come in to a roar.'
      : x + ' reaches, and you’re there. ' + cap(he) + ' lies down on the apron.'
  ];
}
export const missed = (e) => N(e.near[0]) + ' missed ' + (e.victim === 'you' ? 'your' : N(e.victim) + '’s') + ' hand. ' + N(e.victim) + (e.victim === 'you' ? ' were' : ' was') + ' dropped twice.';

export const asks = {
  work: () => 'Double envelope',
  home: (p, due) => 'Four boxes back. No envelope and no car. $' + (due + p.arrears) + ' is still due'
};
export function going(q) {
  const { home, refused } = q,
    rest = home.filter((x) => x !== 'you');
  if (home.includes('you')) return 'He writes it down. “Be back for ' + lastNight() + ',” he says.' + (rest.length ? ' ' + N(rest[0]) + ' is going home as well.' : '');
  const line = rest.length ? rest.map(N).join(' and ') + (rest.length > 1 ? ' are' : ' is') + ' going home for ' + holidayName() + '.' : 'Nobody’s going home for ' + holidayName() + '.';
  return (refused ? '“I need you on the card,” he says. He doesn’t look up. ' : '') + line;
}
export function tallied({ pair, tally }) {
  const count = Object.entries(tally).sort(([, a], [, b]) => b - a);
  return count.map(([id, n]) => N(id) + ' ' + n).join(' · ') + '.' + (pair.some((id) => !tally[id]) ? ' It takes two, so the smallest name goes in as well.' : '');
}
export const loserStart = 'There’s a suitcase in the corner. One of you is taking it. The bell goes.';
export function loserResult(r) {
  const out = r.win === r.w ? r.l : r.w,
    ends = N(r.win) + (r.win === 'you' ? ' stay. ' : ' stays. ') + N(out) + (out === 'you' ? ' leave town.' : ' leaves town.');
  return (r.coin ? 'The office tosses a coin. ' : r.fight ? 'It’s a real fight. ' : 'It was agreed. ') + ends;
}
// The first morning of the spring.
export function before(e, p) {
  const lines = [];
  if (e.gone === 'you') lines.push('The National wanted you for nine weeks.');
  else if (e.gone) lines.push(N(e.gone) + ' is back from the National. They wanted ' + WHO[e.gone].him + ' for nine weeks.');
  else lines.push('It’s spring. The company has found ten more halls.');
  if (e.loser) lines.push(N(e.loser) + ' left town for good in the winter. ' + cap(WHO[e.loser].he) + (e.loser === 'you' ? ' were' : ' was') + ' back by the end of February.');
  if (p.arrears) lines.push('You still owe $' + p.arrears + ' from the winter. You’ll pay it as soon as your pocket covers it.');
  const who = e.gone === 'you' ? e.left : e.left === 'you' ? e.gone : null;
  return { lines, who, say: who && (e.gone === 'you' ? wereLeft : cameBack)[who] };
}
export const nameTonight = 'There’s a box by the door with a slot in the lid. Tonight everybody writes a name for Loser Leaves Town.';
