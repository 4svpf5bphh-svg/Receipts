// The van at the fair still has the spring bills up in the window.
import { PLAYER } from './table.js';

const tag = S => S.results.find(r => r.kind === 'tag' && r.show === 10);
const july = (choices, more) => ({ tour: 3, first: true, choices: choices.map(fx => ({ fx })), ...more });
export const SUMMER = {
  thread: july([{ like: { apollo: 2 }, word: 2 }, { cash: 8, like: { apollo: -1 } }], { who: 'apollo' }),
  directory: july([{ burn: -7, like: { apollo: 1 } }, { word: 3, owed: 'apollo' }], { mate: 'apollo' }),
  shade: july([{ body: -4, over: 5 }, { body: 5, office: -2 }]),
  bingo: july([{ cash: 12, burn: 4 }, { burn: -6 }]),
  air: july([{ cash: -6, burn: -8 }, { body: -3, word: 3 }]),
  tide: july([{ body: 6, burn: -4 }, { cash: 10, office: 2 }]),
  canvas: july([{ body: -5, word: 4 }, { office: -2, burn: -6 }]),
  caravan: july([{ over: 3, like: { mate: 1 } }, { burn: -6 }], { pair: true }),
  // Only if you did it before July.
  stub: july([{ word: 5, office: -3 }, { cash: 15, word: -3 }], { when: S => tag(S)?.walk }),
  doubles: july([{ like: { mate: 2 }, owed: 'mate' }, { over: 4 }], { pair: true, when: (S, n) => tag(S)?.mate === n.mate && !tag(S).walk }),
  twoSides: july([{ over: 5, burn: 4 }, { word: 3, burn: -6 }], { when: S => S.log.some(e => e.show < 13 && e.k === 'turn' && e.who === PLAYER) }),
  imitation: july([{ over: 4, body: -3 }, { word: 4, burn: -4 }], { when: S => S.people[PLAYER].before > 0 }),
  cardHome: july([{ like: { colt: 2 }, owed: 'colt' }, { office: 3 }], { who: 'colt', when: S => S.people[PLAYER].card === 'give' && S.show === 13 })
};
