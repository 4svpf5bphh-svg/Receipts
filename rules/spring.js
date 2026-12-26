// The road in spring. It works in the same way as scenes.js, and the words are in story/spring.js.
import { me } from './state.js';
export const SPRING = {
  ford: { tour: 2, choices: [
    { odds: 0.6, win: { burn: -5, word: 2 }, lose: { cash: -14, body: -4 } },
    { fx: { body: -4, burn: 3 } }
  ] },
  lamb: { tour: 2, choices: [
    { fx: { burn: -8, cash: -3 } },
    { fx: { burn: 4, body: 3 } }
  ] },
  clocks: { tour: 2, where: ['motel', 'bar'], when: (S) => S.show === 11, choices: [
    { fx: { word: 5, burn: -3 } },
    { fx: { burn: -8, body: 3, word: -3 } }
  ] },
  funeral: { tour: 2, choices: [
    { fx: { word: 6, burn: 5, body: -2 } },
    { fx: { cash: -12, word: 4 } },
    { fx: { burn: 3, body: 3 } }
  ] },
  pulse: { tour: 2, mate: 'matron', choices: [
    { fx: { body: 6, like: { matron: 1 } } },
    { fx: { like: { matron: 1 }, burn: -5 } }
  ] },
  rounds: { tour: 2, where: ['motel'], who: 'matron', choices: [
    { fx: { body: 5, like: { matron: 1, colt: -1 } } },
    { fx: { word: 4, burn: -5, like: { matron: -1, colt: 1 } } }
  ] },
  club: { tour: 2, choices: [
    { fx: { over: 4, burn: -4, body: -2 } },
    { fx: { over: 1, cash: 6 } }
  ] },
  quiz: { tour: 2, where: ['bar'], choices: [
    { need: 5, odds: 0.55, win: { cash: 18, word: 3 }, lose: { cash: -5, burn: -3 } },
    { fx: { burn: -7, word: 1 } }
  ] },
  wedding: { tour: 2, where: ['car'], choices: [
    { fx: { over: 4, burn: -7 } },
    { fx: { body: 4 } }
  ] },
  flood: { tour: 2, where: ['car'], choices: [
    { fx: { body: -5, word: 1 } },
    { fx: { cash: -9, body: 5 } }
  ] },
  bottle: { tour: 2, where: ['motel'], when: (S) => me(S).body < 75, choices: [
    { fx: { burn: 4 } },
    { fx: { burn: 6, word: 1 } },
    { fx: { body: 15, burn: 4, pills: 1 } }
  ] },
  torn: { tour: 2, when: (S) => me(S).turned > 0, choices: [
    { fx: { over: -2, burn: -6 } },
    { fx: { over: 3, burn: 6 } }
  ] },
  case: { tour: 2, when: (S) => S.champ === 'you', choices: [
    { fx: { over: 4, burn: -3 } },
    { fx: { office: 4, burn: 2 } }
  ] },
  sender: { tour: 2, mate: 'vic', choices: [
    { fx: { like: { vic: 2 }, burn: 3 } },
    { fx: { like: { vic: 1 }, burn: -3 } }
  ] },
  ball: { tour: 2, mate: 'ox', choices: [
    { fx: { like: { ox: 2 }, body: -2 } },
    { fx: { like: { ox: 1 }, burn: -4 } }
  ] },
  pageant: { tour: 2, mate: 'presidente', choices: [
    { fx: { like: { presidente: 2 }, over: 2 } },
    { fx: { like: { presidente: 1 }, cash: 6 } }
  ] }
};
