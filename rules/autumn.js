import { PLAYER } from './table.js';

const stop = (a, b, when) => ({ tour: 4, first: true, choices: [{ fx: a }, { fx: b }], when });
const once = test => S => S.results.some(r => r.show < 19 && [r.a, r.b].includes(PLAYER) && test(r));
export const AUTUMN = {
  clocksBack: stop({ office: 3, burn: 3 }, { body: 4 }),
  frostGlass: stop({ cash: -5, burn: -7 }, { body: -3, word: 3 }),
  bootsale: stop({ cash: 9 }, { over: 4, burn: 3 }),
  risingWater: stop({ body: -4, word: 4 }, { burn: -5 }),
  church: stop({ over: 3 }, { cash: 8, burn: 3 }),
  heater: stop({ office: 3 }, { burn: -6 }),
  rail: stop({ word: 4 }, { cash: 12 }, once(r => r.title && r.show === 6)),
  links: stop({ over: 4 }, { word: 3 }, once(r => r.title && r.show === 12)),
  tallySheet: stop({ office: 4 }, { burn: -6 }, once(r => r.pins)),
  marketDay: stop({ cash: 10 }, { over: 4, body: -3 }, once(r => r.where)),
  shirt: stop({ burn: -6 }, { over: 4 }, S => S.log.some(e => e.show < 19 && e.k === 'turn' && e.who === PLAYER)),
  gold: stop({ word: 4 }, { cash: 12 }, once(r => r.winner === PLAYER && r.loser === 'apollo')),
  margins: stop({ burn: -7 }, { over: 4 }, once(r => r.stars >= 4))
};
