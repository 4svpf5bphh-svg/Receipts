import { AUTUMN } from './autumn.js';
import { SUMMER } from './summer.js';
// What a night on the road can do to you. The words are in story/scenes.js, with the answers in the same order.
// kayfabe: only when you've been seen with somebody from the other side. mate: only with them in your car. where: only if you slept there.
// who: it's about them, and they aren't in your car. inCar: they are. tour: only in that one.
import { me } from './state.js';
import { SPRING } from './spring.js';
import { LATER } from './back.js';
const heel = (S) => me(S).side === 'heel';
const face = (S) => !heel(S);
export const SCENES = {
  ...AUTUMN,
  ...SUMMER,
  boy: { kayfabe: 1, pair: 1, choices: [
    { fx: { over: 4, mateBody: -5, like: { mate: -1 } } },
    { odds: 0.6, win: { over: 2, like: { mate: 1 } }, lose: { over: -4, charge: 'kayfabe' } },
    { fx: { over: -5, like: { mate: 2 }, charge: 'kayfabe' } }
  ] },
  police: { kayfabe: 1, pair: 1, choices: [
    { fx: { over: 3, mateBody: -6, body: -2 } },
    { fx: { over: 2, like: { mate: -1 }, office: 1 } },
    { fine: 1, fx: { cash: -15, over: -3, like: { mate: 2 }, owed: 'mate', charge: 'kayfabe' } }
  ] },
  snap: { kayfabe: 1, where: ['bar'], choices: [
    { fx: { cash: -10 } },
    { odds: 0.65, win: { over: 6, body: -4 }, lose: { over: 3, body: -8, bill: 'bar' } },
    { fx: { over: -5, charge: 'kayfabe' } }
  ] },
  real: { where: ['bar'], choices: [
    { odds: 0.6, win: { over: 6, word: 2 }, lose: { over: 5, bill: 'bail', out: 0, burn: 5 } },
    { fx: { cash: -6, burn: -4, over: -1 } },
    { fx: { word: 3, over: 1 } }
  ] },
  punch: { where: ['bar'], when: heel, choices: [
    { odds: 0.5, win: { over: 7, body: -3 }, lose: { over: 4, out: 1 } },
    { fx: { body: -7, office: 5, over: 2 } }
  ] },
  keys: { where: ['bar'], pair: 1, choices: [
    { fx: { cash: -10, like: { mate: -1 }, word: 2 } },
    { odds: 0.72, win: {}, lose: { body: -20, hurt: 'neck', mateBody: -20, bill: 'ditch' } }
  ] },
  song: { where: ['bar'], choices: [
    { fx: { burn: -10, word: 2, over: -1 } },
    { fx: { burn: -3, body: 4 } }
  ] },
  door: { where: ['motel'], who: 'ox', choices: [
    { fx: { like: { silk: 2 }, owed: 'silk', burn: 6 } },
    { fx: { body: -12, like: { ox: 2, silk: 2 }, word: 5 } },
    { fx: { receipt: 'ox', word: -3, body: 3 } }
  ] },
  snow: { tour: 1, where: ['motel'], who: 'colt', choices: [
    { fx: { like: { colt: 2, silk: -1 }, owed: 'colt' } },
    { fx: { word: 4, burn: -6, like: { colt: -1, silk: 1 } } }
  ] },
  wash: { where: ['motel'], who: 'presidente', choices: [
    { fx: { like: { presidente: 2 }, owed: 'presidente' } },
    { fx: { word: 4, burn: -8, like: { presidente: -1 } } }
  ] },
  bed: { where: ['motel'], who: 'vic', choices: [
    { fx: { like: { ox: 2, vic: -1 } } },
    { fx: { like: { vic: 2, ox: -1 } } },
    { fx: { like: { ox: 2, vic: 2 }, body: -12, word: 3 } }
  ] },
  towel: { where: ['motel'], who: 'silk', choices: [
    { fx: { like: { silk: 2 }, cash: -4 } },
    { fx: { word: 2, like: { silk: -1 } } }
  ] },
  cards: { where: ['motel', 'bar'], who: 'birdie', choices: [
    { need: 12, odds: 0.45, win: { cash: 22, burn: -4 }, lose: { cash: -12, like: { birdie: 1 } } },
    { fx: { like: { colt: 2, birdie: -1 } } }
  ] },
  flask: { tour: 1, where: ['car'], choices: [
    { fx: { burn: -8, over: 1 } },
    { fx: { body: 6 } }
  ] },
  frost: { tour: 1, where: ['car'], choices: [
    { fx: { cash: -6, body: 5 } },
    { fx: { body: -4, word: 1 } }
  ] },
  goose: { mate: 'colt', choices: [
    { fx: { like: { colt: 1 }, burn: -4 } },
    { fx: { like: { colt: 1, birdie: 1 }, burn: -8 } }
  ] },
  wife: { tour: 1, mate: 'vic', choices: [
    { fx: { like: { vic: 2 } } },
    { fx: { like: { vic: 1 }, owed: 'vic', burn: 3 } }
  ] },
  agent: { mate: 'silk', choices: [
    { fx: { like: { silk: 2 } } },
    { fx: { like: { silk: -1 }, word: 2 } },
    { odds: 0.35, win: { office: 6, like: { silk: -2 } }, lose: { receipt: 'silk', office: -2 } }
  ] },
  book: { mate: 'birdie', choices: [
    { fx: { like: { birdie: 1 }, word: 3 } },
    { fx: { like: { birdie: 2 }, over: 2 } }
  ] },
  hands: { mate: 'ox', choices: [
    { fx: { like: { ox: 2 } } },
    { fx: { like: { ox: 1 }, office: -1, word: 2 } }
  ] },
  speech: { mate: 'presidente', choices: [
    { fx: { like: { presidente: 1 }, over: 4, burn: -4 } },
    { fx: { like: { presidente: 1 }, body: 3 } }
  ] },
  soup: { mate: 'rev', choices: [
    { fx: { like: { rev: 2 }, body: 5, cash: -3 } },
    { fx: { like: { rev: -1 }, body: 3 } }
  ] },
  rubber: { mate: 'dutch', choices: [
    { fx: { word: 5, burn: -8, office: -3 } },
    { fx: { like: { dutch: -1 }, office: 2 } }
  ] },
  uncle: { mate: 'chip', choices: [
    { fx: { like: { chip: 2 }, office: 4, word: -2 } },
    { odds: 0.5, win: { like: { chip: 2 }, word: 3, taught: 'chip' }, lose: { like: { chip: -2 }, office: -6 } }
  ] },
  ice: { tour: 1, who: 'birdie', choices: [
    { fx: { like: { birdie: 1, ox: 2 }, word: 5, burn: -8, body: -4 } },
    { fx: { like: { ox: 1, birdie: -1 }, office: 1 } }
  ] },
  letter: { who: 'dutch', choices: [
    { fx: { word: 4, burn: -6, like: { dutch: 1, colt: -2 } } },
    { fx: { like: { colt: 3, dutch: -1 }, owed: 'colt' } }
  ] },
  radio: { who: 'presidente', choices: [
    { fx: { over: -1, like: { presidente: 2 } } },
    { odds: 0.6, win: { over: 7 }, lose: { over: -3, office: -2 } }
  ] },
  tyres: { when: heel, choices: [
    { fx: { body: -5, over: 3 } },
    { fx: { cash: -9, over: 2 } }
  ] },
  hatpin: { when: heel, choices: [
    { fx: { over: 5, body: -3 } },
    { fx: { over: -3, burn: -6 } }
  ] },
  kid: { when: face, choices: [
    { fx: { over: 3, burn: -5 } },
    { fx: { over: -1, word: 2 } }
  ] },
  ward: { when: face, choices: [
    { fx: { over: 4, burn: 4 } },
    { fx: { body: 5, over: -2 } }
  ] },
  sheep: { choices: [
    { fx: { over: -2, burn: -6 } },
    { fx: { body: -4, burn: 4 } }
  ] },
  breakdown: { choices: [
    { fx: { body: -6, word: 2 } },
    { fx: { cash: -11 } }
  ] },
  home: { when: (S) => !S.people.you.terms?.lost || !['family', 'parents'].includes(S.burden), choices: [
    { fx: { cash: -8, burn: -12 } },
    { fx: { burn: 6 } }
  ] },
  diner: { tour: 1, pair: 1, choices: [
    { fx: { body: -4, cash: -2, like: { mate: 2 } } },
    { fx: { body: 3, cash: -2, burn: -3, like: { mate: 1 } } },
    { odds: 0.55, win: { body: 7, burn: -6, word: 2 }, lose: { cash: -14, over: -2, word: 1 } }
  ] },
  truck: { tour: 1, pair: 1, when: (S) => me(S).crew > 0, choices: [
    { fx: { burn: -7, body: -3, like: { mate: 2 } } },
    { fx: { office: 4, body: -3, like: { mate: -1 } } },
    { fx: { office: -5, body: 4 } }
  ] },
  quiet: { choices: [{ fx: { burn: -3 } }] },
  ...SPRING,
  ...LATER
};
