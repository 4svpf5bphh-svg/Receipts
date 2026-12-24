import { AIMS } from '../rules/table.js';
import { seatOf } from '../rules/state.js';
import { playTowards } from './bots.js';

export const officeKinds = [
  'waits for what they came for', 'office: borrows whenever possible', 'office: never borrows',
  'office: good guy', 'office: bad guy', ...AIMS.map((x) => 'aim: ' + x)
];
export function officePlayer(kind, base) {
  if (kind.startsWith('aim: ')) return playTowards(kind.slice(5), base);
  return (q) => {
    const a = base(q);
    if (kind === officeKinds[1]) {
      if (q.ask === 'slate') return true;
      if (q.ask === 'cupboard' && q.loan) return { borrow: true };
    }
    if (kind === officeKinds[2]) {
      if (q.ask === 'slate') return false;
      if (q.ask === 'cupboard' && a?.borrow) return null;
    }
    if ([officeKinds[3], officeKinds[4]].includes(kind)) {
      const good = kind === officeKinds[3];
      if (q.ask === 'alignment') return good ? 'good' : 'bad';
      if (q.ask === 'turn') return good ? 'sorry' : 'enjoy';
    }
    return a;
  };
}
export const officeMeasures = () => ({
  gone: 0, useful: 0, npcGone: 0, sign: 0, pushes: 0, shifted: 0, borrowed: 0, hat: 0,
  packed: Object.fromEntries(['borrowed', 'nothing', 'named'].map((k) => [k, [[0, 0], [0, 0]]]))
});
export function officeWatch(observed, q, a, s) {
  const kind = q.ask === 'officeList' ? 'named' : q.ask === 'hat' ? 'nothing'
    : (q.ask === 'slate' || (q.ask === 'cupboard' && q.loan)) ? 'borrowed' : null;
  if (!kind) return;
  const key = [kind, s.day, q.seat].join('|');
  if (observed.has(key)) return;
  const yes = kind === 'named' ? !!a?.who : kind === 'nothing' ? !a : q.ask === 'slate' ? !!a : !!a?.borrow;
  observed.set(key, { kind, yes, packed: !!seatOf(s, q.seat).packed });
}
export function countOffice(m, S, observed) {
  if (S.gone) {
    m.gone++;
    m.useful += S.good && S.clear;
    if (S.gone !== 'you') {
      m.npcGone++;
      m.sign += S.log.some(({ see, event: e }) => e.who === S.gone && e.packed &&
        ['sight', 'case', 'inspection', 'hands'].includes(e.k) && (see === 'all' || see.includes('you')));
    }
  }
  for (const e of S.secret.filter((x) => x.k === 'booking' && x.kind === 'push')) {
    m.pushes++;
    m.shifted += e.influenced;
  }
  m.borrowed += S.secret.some((x) => x.k === 'loan');
  m.hat += S.secret.some((x) => x.k === 'hat');
  for (const { kind, yes, packed } of observed.values()) {
    m.packed[kind][+yes][0]++;
    m.packed[kind][+yes][1] += packed;
  }
}
