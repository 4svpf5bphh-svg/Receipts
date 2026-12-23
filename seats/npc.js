import { T } from '../rules/table.js';
import { haul } from '../rules/cars.js';
import { TEMPER, W } from './temper.js';
import { card, bedtime, call } from './mind.js';
import { approach, respond, say } from './words.js';
import { roll } from './worth.js';
import { others } from '../rules/state.js';
export function answer(q, t = TEMPER[q.seat]) {
  const pg = q.page,
    p = pg.me;
  switch (q.ask) {
    case 'approach':
      return approach(pg, t);
    case 'talk':
      return respond(q, t);
    case 'question':
      return say(pg, t, q.k, q.who, q.from, q.key);
    case 'card':
      return card(pg, t);
    case 'owed':
      return q.can && roll(pg, 'pay|' + q.to) < t.honest;
    case 'debt':
      return q.tin ? 'tin' : others(p.id).sort((a, b) => p.trust[b] - p.trust[a])[0];
    case 'help':
      return q.can && (p.pick === q.who || p.trust[q.who] > 0);
    case 'dip':
      return roll(pg, 'dip') < t.skim * W.road + (p.arrears ? W.arrears : 0);
    case 'route': {
      const rival = pg.seats.some(
        (x) => pg.tonight.cars[x.id] && pg.tonight.cars[x.id] !== p.id && x.id !== p.id && haul(pg, x.id).value >= T.ask(pg.day)
      );
      return (
        rival &&
        pg.day >= T.phone &&
        roll(pg, 'route') <
          (p.packed ? (haul(pg, p.id).value < T.ask(pg.day) ? t.itch * W.stall : 0) : p.aim === 'company' ? W.loyalDelay : W.delay)
      );
    }
    case 'night':
      return bedtime(q, t);
    case 'ring':
      return call(q, t);
    default:
      return null;
  }
}
