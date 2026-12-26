// How the tour went, and the same thing in plain words, to paste to somebody.
import { royalResult } from './royal.js';
import { firstOf, scores, SHOWS, TOUR, TOURS, tourOf } from '../rules/table.js';
import { got, nightsNow } from '../rules/agendas.js';
import { result, starText } from './after.js';
import { HERE } from './company.js';
import { LEVELS } from './end.js';
import { N } from './people.js';
import { mischief } from './stir.js';
import { aim, BURDENS, TOWNS } from './start.js';

export function level(S) {
  const belt = S.year ? S.year.winner === 'you' : nightsNow(S, 'you') > 0, aimed = got(S, 'you');
  return belt && aimed ? 'major' : belt ? 'victory' : aimed ? 'minor' : 'none';
}
export function copyText(S) {
  const table = scores(S), p = S.people.you, [t, d] = aim(p.agenda), from = firstOf(S.show), n = nightsNow(S, 'you'), tour = tourOf(S.show);
  return [`RECEIPTS: the race for the belt. ${HERE.full}, ${TOURS[tour - 1]} tour`, `${S.name}, ${p.side === 'heel' ? 'a heel' : 'a babyface'}. ${BURDENS[S.burden][0]}.`, `${LEVELS[level(S)][0]}. ${n} night${n === 1 ? '' : 's'} as champion${tour > 1 ? `, and ${p.nights} this year` : ''}. ${t}: ${d} ${got(S, 'you') ? 'Yes.' : 'No.'}`, '',
    ...SHOWS.slice(from - 1, from - 1 + TOUR).map((s, i) => {
      const r = S.results.find((q) => q.show === from + i && [q.a, q.b].includes('you'));
      return `${i + 1}. ${TOWNS[s.town].n}: ${r ? `${r.title ? 'For the belt. ' : ''}${result(S, r)} ${starText(r.stars)}` + (royalResult(S, from + i) && ' ' + royalResult(S, from + i)) : 'Missed it.'}`;
    }), ...mischief(S, from).map(([, t]) => t), '', 'Nights as champion this year: ' + Object.keys(table).filter((x) => table[x].nights).map((x) => `${N(x)} ${table[x].nights}`).join(', '),
    `Over ${p.over}, Office ${p.office}, Word ${p.word}, Body ${p.body}, Burnout ${p.burn}, $${p.cash}`, `Game number ${S.first}`].join('\n');
}
