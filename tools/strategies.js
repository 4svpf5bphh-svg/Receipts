import { T } from '../rules/table.js';
import { player, habits } from './bots.js';
import { haul } from '../rules/cars.js';
import { witnessed, suspicion, rumour } from '../seats/worth.js';
import { TEMPER } from '../seats/temper.js';
export const styles = {
  'stay: trusts everybody': {},
  'stay: always sits with the car': { sit: 'always' },
  'stay: sits when there is a sign': { sit: true },
  'stay: sits on a sign, names what they see': { sit: true, name: 'seen' },
  'stay: names on a hunch': { name: 'hunch' },
  'stay: banks the tin': { bank: 200 },
  'stay: banks, sits on a sign': { bank: 200, sit: true },
  'stay: banks early': { bank: 120 },
  'stay: does all of it': { bank: 200, sit: true, name: 'seen', pressure: true },
  'go: leaves them': { go: true },
  'go: leaves them, sits when not ready': { go: true, sit: true },
  'stay: long way when others could go': { slow: true },
  'stay: long way, banks, sits, names': { slow: true, bank: 200, sit: true, name: 'seen', pressure: true },
  'go: quiet, slows rivals and dips': { go: true, slow: true, dip: true },
  'go: quiet, then names somebody near': { go: true, slow: true, dip: true, name: 'near' },
  'either: takes what the night offers': { go: true, sit: true, slow: true, bank: 300, name: 'late', pressure: true }
};
export function strategy(kind, packed, changes) {
  const s = styles[kind];
  if (!s) return player(kind, packed, changes);
  const base = player(s.go ? habits[2] : habits[6], packed, changes);
  return (q) => {
    const pg = q.page,
      p = pg.me,
      t = pg.tonight;
    const sign = (id) => witnessed(pg, id) || rumour(pg, id) || TEMPER[id].itch >= 0.7;
    if (q.ask === 'dip') return !!s.dip;
    if (q.ask === 'route')
      return (
        !!s.slow &&
        pg.day >= 3 &&
        pg.day <= 9 &&
        !(p.packed && haul(pg, 'you').value >= T.ask(pg.day, p.over)) &&
        Object.entries(t.cars).some(([x, y]) => x !== 'you' && y !== 'you' && haul(pg, x).value >= T.ask(pg.day, p.over))
      );
    if (q.ask === 'ring') {
      if (s.go && base(q)) return true;
      if (q.bank && pg.tin >= s.bank) return 'bank';
      if (q.sit && s.sit && (s.sit === 'always' || sign(q.mate))) return 'sit';
      return false;
    }
    if (s.pressure) {
      const r = pg.receipts.find((r) => r.by === 'you' && r.open && r.why === 'case');
      if (r && q.ask === 'room' && q.available.includes(r.on)) return { to: r.on };
      if (r && q.ask === 'talk' && q.to === r.on && !q.rounds) return { offer: { give: ['quiet'], want: ['unpack'] } };
    }
    const a = base(q);
    if (q.ask === 'night') {
      if (q.office && s.name) {
        const options = pg.seats.filter((x) => x.id !== 'you' && !x.caught);
        if (s.name === 'hunch' && pg.day >= 5) a.office = options.sort((a, b) => TEMPER[b.id].itch - TEMPER[a.id].itch)[0]?.id;
        if (s.name === 'near' && pg.day >= 7 && !p.packed)
          a.office = options.sort((a, b) => suspicion(pg, b.id) - suspicion(pg, a.id))[0]?.id;
        if (s.name === 'seen' || (s.name === 'late' && (pg.day >= 7 || p.aim === 'company')))
          a.office = options.find((x) => witnessed(pg, x.id))?.id;
      }
      if (s.pressure && a.bed === 'half') a.look = true;
    }
    return a;
  };
}
