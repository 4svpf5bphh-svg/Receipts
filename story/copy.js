// How the tour went, and the same thing in plain words, to paste to somebody.
import { NPCS, SHOWS } from '../rules/table.js';
import { got } from '../rules/agendas.js';
import { result, starText } from './after.js';
import { HERE } from './company.js';
import { LEVELS } from './end.js';
import { N } from './people.js';
import { aim, BURDENS, TOWNS } from './start.js';

export function level(S) {
  const belt = S.people.you.nights > 0, aimed = got(S, 'you');
  return belt && aimed ? 'major' : belt ? 'victory' : aimed ? 'minor' : 'none';
}
export function copyText(S) {
  const p = S.people.you, [t, d] = aim(p.agenda);
  return [`RECEIPTS: the race for the belt. ${HERE.full}, winter tour`, `${S.name}, ${p.side === 'heel' ? 'a heel' : 'a babyface'}. ${BURDENS[S.burden][0]}.`, `${LEVELS[level(S)][0]}. ${p.nights} night${p.nights === 1 ? '' : 's'} as champion. ${t}: ${d} ${got(S, 'you') ? 'Yes.' : 'No.'}`, '',
    ...SHOWS.map((s, i) => {
      const r = S.results.find((q) => q.show === i + 1 && [q.a, q.b].includes('you'));
      return `${i + 1}. ${TOWNS[s.town].n}: ${r ? `${result(S, r)} ${starText(r.stars)}` : 'Missed it.'}`;
    }), '', 'Nights as champion: ' + ['you', ...NPCS].filter((x) => S.people[x].nights).map((x) => `${N(x)} ${S.people[x].nights}`).join(', '),
    `Over ${p.over}, Office ${p.office}, Word ${p.word}, Body ${p.body}, Burnout ${p.burn}, $${p.cash}`, `Game number ${S.first}`].join('\n');
}
