// How the tour went, and the same thing in plain words, to paste to somebody.
import { memories } from './memories.js';
import { royalResult } from './royal.js';
import { firstOf, HALF, scores, SHOWS, TOUR, TOURS, tourOf } from '../rules/table.js';
import { got, nightsNow, nightsSince } from '../rules/agendas.js';
import { goals } from '../rules/history.js';
import { result, starText } from './after.js';
import { HERE } from './company.js';
import { LEVELS } from './end.js';
import { cap, N } from './people.js';
import { mischief } from './stir.js';
import { aim, BURDENS, soFar, TOWNS } from './start.js';
import { CHOICE, holder, lines, notebook, offerLine, verdict, YEAR_LEVEL } from './year.js';

// An aim is settled in June and at New Year. The other two tours end in the middle of one.
export const settled = (S) => tourOf(S.show) % 2 === 0;
// What an aim covered. The old ones only ever lasted for a tour.
export const span = (a, i) => a.from && tourOf(a.from) - 1 < i ? (a.from < HALF ? 'January to June' : 'July to New Year') : cap(TOURS[i]);
export function level(S) {
  const belt = S.year ? S.year.winner === 'you' : nightsSince(S, 'you', S.show < HALF ? 1 : HALF) > 0, aimed = got(S, 'you');
  return belt && aimed ? 'major' : belt ? 'victory' : aimed ? 'minor' : 'none';
}
const nightsOf = (S) => {
  const table = scores(S);
  return 'Nights as champion this year: ' + Object.keys(table).filter((x) => table[x].nights).map((x) => `${N(x)} ${table[x].nights}`).join(', ');
};
// Six shows, from the first one of a tour, with a line for each.
const paper = (S, from) => SHOWS.slice(from - 1, from - 1 + TOUR).map((s, i) => {
  const r = S.results.find((q) => q.show === from + i && [q.a, q.b, q.third].includes('you')), royal = royalResult(S, from + i);
  const qualifier = S.results.find(q => q.show === from + i && q.qualifier && q !== r);
  return `${i + 1}. ${TOWNS[s.town].n}: ${r ? `${r.title ? 'For the belt. ' : ''}${result(S, r)} ${starText(r.stars)}${royal && ' ' + royal}` : 'Missed it.'}${qualifier ? ' ' + result(S, qualifier) : ''}`;
});
const started = (S) => mischief(S, firstOf(S.show)).map(([, t]) => t);
const wrestler = (S) => `${S.name}, ${S.people.you.side === 'heel' ? 'a heel' : 'a babyface'}. ${BURDENS[S.burden][0]}.`;
const goal = (S) => {
  const [t, d] = aim(S.people.you.agenda);
  return `${t}: ${d} ${!settled(S) ? soFar(S) : got(S, 'you') ? 'Yes.' : 'No.'}`;
};
const everyGoal = (S) => Object.entries(goals(S)).map(([i, g]) => `${span(g.aim, +i)}. ${aim(g.aim).join(': ')} ${g.got ? 'Yes.' : 'No.'}`);
const numbers = (S) => {
  const p = S.people.you;
  return [`Over ${p.over}, Office ${p.office}, Word ${p.word}, Body ${p.body}, Burnout ${p.burn}, $${p.cash}`, `Game number ${S.first}`];
};
export function copyText(S) {
  const n = nightsNow(S, 'you'), tour = tourOf(S.show);
  return [`RECEIPTS: the race for the belt. ${HERE.full}, ${TOURS[tour - 1]} tour`, wrestler(S),
    `${settled(S) ? LEVELS[level(S)][0] + '. ' : ''}${n} night${n === 1 ? '' : 's'} as champion${tour > 1 ? `, and ${S.people.you.nights} this year` : ''}. ${goal(S)}`, '',
    ...paper(S, firstOf(S.show)), ...started(S), '', nightsOf(S), ...numbers(S)].join('\n');
}
// All four tours, once the year's over.
export function yearText(S) {
  const { h, text } = lines(S);
  return [`RECEIPTS: the race for the belt. ${HERE.full}, the whole year`, wrestler(S),
    `${YEAR_LEVEL[level(S)][0]}. ${verdict(S)} At midnight: ${holder(S)}.`, nightsOf(S), ...everyGoal(S),
    '', 'The year you had', ...memories(S).map(m => m.text),
    ...TOURS.flatMap((name, i) => ['', cap(name), ...paper(S, i * TOUR + 1)]), ...started(S), '',
    `${notebook}: ${h}.`, ...text, offerLine(S), ...(S.year.choice ? [CHOICE[S.year.choice][0] + '.'] : []), '', ...numbers(S)].join('\n');
}
