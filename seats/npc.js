import { roomAnswer, socialTalk } from './social.js';
import { lifeAnswer } from './life.js';
import { seasonAnswer } from './season.js';
import { officeAnswer, shouldBorrow } from './office.js';
import { writeName, testify, vote } from './court.js';
import { T, LESSONS } from '../rules/table.js';
import { haul } from '../rules/cars.js';
import { TEMPER, W } from './temper.js';
import { card, bedtime, call } from './mind.js';
import { approach, respond, say } from './words.js';
import { roll } from './worth.js';
import { buy, morningChoice, camera } from './spend.js';
import { others } from '../rules/state.js';
export function answer(q, t = TEMPER[q.seat]) {
  const pg = q.page,
    p = pg.me;
  switch (q.ask) {
    case 'approach':
      return { ...approach(pg, t), morning: morningChoice(pg) };
    case 'talk':
      return socialTalk(q, t) || respond(q, t);
    case 'room':
      return roomAnswer(q);
    case 'listenAfter':
      return roll(pg, 'listenAfter') < t.nosy;
    case 'relayResponse':
      return { ack: true };
    case 'question':
      return say(pg, t, q.k, q.who, q.from, q.key);
    case 'plea':
      return true;
    case 'defend': {
      const r = roll(pg, 'defend');
      return r < W.sayOpen ? 'open' : r < W.sayPoint && q.points.length ? { point: 0 } : 'silent';
    }
    case 'testify':
      return testify(q, t);
    case 'bench':
      return roll(pg, 'bench') < t.honest ? 0 : null;
    case 'sentence':
      return q.choices[0];
    case 'cupboard':
      if (q.loan && shouldBorrow(q, t)) return { borrow: true };
      return buy(q, t);
    case 'officeList':
    case 'officeRequest':
    case 'slate':
    case 'hat':
    case 'alignment':
    case 'turn':
      return officeAnswer(q, t);
    case 'mattress':
      return q.choices.find((k) => p.cash >= LESSONS[k]);
    case 'alley':
      return q.choices[0];
    case 'card':
      return { ...card(pg, t), ...(p.bag.camera ? { camera: camera(pg) } : {}), ...(q.jury ? { jury: vote(pg, t) } : {}) };
    case 'owed':
      return q.can && roll(pg, 'pay|' + q.to) < t.honest;
    case 'debt':
      return q.tin ? 'tin' : others(p.id).filter((x) => !pg.tonight.home.includes(x)).sort((a, b) => p.trust[b] - p.trust[a])[0];
    case 'help':
      return q.can && (p.pick === q.who || p.trust[q.who] > 0);
    case 'dip':
      return roll(pg, 'dip') < t.skim * W.road + (p.arrears ? W.arrears : 0);
    case 'route': {
      const rival = pg.seats.some(
        (x) => pg.tonight.cars[x.id] && pg.tonight.cars[x.id] !== p.id && x.id !== p.id && haul(pg, x.id).value >= T.ask(pg.day, x.over)
      );
      return (
        rival &&
        pg.day >= T.phone &&
        roll(pg, 'route') <
          (p.packed ? (haul(pg, p.id).value < T.ask(pg.day, p.over) ? t.itch * W.stall : 0) : p.aim === 'company' ? W.loyalDelay : W.delay)
      );
    }
    case 'night':
      return q.court ? { ...bedtime(q, t), nominate: writeName(pg) } : bedtime(q, t);
    case 'road':
      return q.story == null || 'reply' in q ? null : { reply: roll(pg, 'roadReply') < t.honest ? 'left' : 'right' };
    case 'home':
    case 'names':
      return seasonAnswer(q);
    case 'mic':
    case 'trouble':
    case 'rib':
    case 'boot':
    case 'fire':
    case 'scene':
    case 'bar':
      return lifeAnswer(q, t);
    case 'ring':
      return call(q, t);
    default:
      return null;
  }
}
