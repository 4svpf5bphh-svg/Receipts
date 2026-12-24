import { GOODS, T, SEATS } from '../rules/table.js';
import { alley } from '../rules/cupboard.js';
import { roll } from '../seats/worth.js';

export const moneyKinds = [
  'money: buy what you can', 'money: buy nothing', 'money: always alley', 'money: never alley',
  ...Object.keys(GOODS).flatMap((k) => ['money: always ' + k, 'money: never ' + k])
];
export function spending(kind, base) {
  return (q) => {
    const a = base(q);
    if (q.seat !== 'you') return a;
    if (q.ask === 'room' && kind === 'money: always alley' && !q.tried?.includes('alley') && alley(q.page).length)
      return { morning: 'alley' };
    if (q.ask === 'alley') return kind === 'money: always alley' ? q.choices[0] : null;
    if (q.ask !== 'cupboard') return a;
    const options = q.shelf.filter((k) => !q.blocked[k]);
    const choice = (item) => item ? { item, tape: 'slow' } : null;
    if (kind === 'money: buy nothing') return null;
    if (kind === 'money: buy what you can') return a || choice(options[0]);
    const forced = kind.replace('money: always ', '');
    if (options.includes(forced)) return choice(forced);
    const barred = kind.replace('money: never ', '');
    if (a?.item === barred) return choice(options.find((k) => k !== barred));
    return a;
  };
}

export const moneyMeasures = () => ({
  missed: 0, buyers: 0, seats: 0, special: 0, barn: { agreed: 0, fight: 0, polite: 0 },
  barnNights: 0, oneBarnMatch: 0, empty: 0, decoy: 0, item: {}, pack: {}, treatment: 0
});
export function countMoney(m, s) {
  m.missed += s.log.some(({ event }) => event.k === 'payment' && !event.paid);
  const bought = s.secret.filter((e) => e.k === 'purchase');
  m.buyers += new Set(bought.map((e) => e.who)).size;
  m.seats += SEATS.length;
  m.special += s.nights.some((n) => n.matches.some((r) => T.specials.includes(r.kind)));
  for (const e of bought) m.item[e.item] = (m.item[e.item] || 0) + 1;
  const night = s.nights[T.barn - 1];
  if (night) {
    m.barnNights++;
    m.oneBarnMatch += night.results.length < T.bouts;
  }
  for (const r of night?.results || []) m.barn[r.fight ? 'fight' : r.win ? 'agreed' : 'polite']++;
  const cases = s.secret.filter((e) => e.k === 'caseOpened' && !e.packed);
  m.empty += cases.length;
  m.decoy += cases.filter((e) => e.decoy).length;
  m.treatment += s.log.filter(({ event: e }) => e.k === 'alley' && e.who === 'you' && e.part).length;
  for (const item of ['padlock', 'case']) {
    const groups = m.pack[item] ??= [[0, 0], [0, 0]];
    for (const id of SEATS) {
      const used = bought.find((e) => e.who === id && e.item === item);
      const day = used?.day ?? (s.day >= T.shop[0] ? T.shop[Math.floor(roll({ luck: s.seed + '|' + id }, item) * T.shop.length)] : 0);
      const cases = s.secret.find((e) => e.k === 'cases' && e.day === day);
      if (!cases) continue;
      const group = groups[+!!used];
      group[0]++;
      group[1] += !!cases.packed[id];
    }
  }
}
