import { firstOf } from './table.js';

export const PLUS = {
  on: true, bag: true, cards: true, tv: true, afternoon: true,
  clock: { last: 6, studio: 5, afternoon: 3 },
  cardGame: {
    salt: 0x211c7ca3, habitsSalt: 19, nightsSalt: 23, handSalt: 29,
    nights: [[2, 3], [4, 5]], stakes: [10, 15, 15, 20], tableSize: 3,
    habits: 2, out: ['rev', 'apollo'],
    cheat: { silk: 0.50, dutch: 0.45, chip: 0.35, birdie: 0.30, matron: 0.30, vic: 0.15 },
    rank: [35, 40, 25], win: [0.10, 0.26, 0.48], cheatFactor: 0.30,
    fold: 0.12, word: 0.004, foldMin: 0.15, foldMax: 0.40,
    winPot: 3, calledPot: 2, raisePot: 4, debt: 2, wordCost: 2, likeCost: 2
  },
  belt: {
    salt: 0x322db9c5, hold: 0.40, cap: 60, settleOffice: 50,
    ask: 25, askOffice: 0.5, askCost: 2,
    delay: 45, delayOwed: 0.5, delayAgain: 20, delayOffice: 3,
    delayMin: 20, delayMax: 85, paidOffice: 5, seizedOffice: 10, refusedOffice: 8,
    missingFrom: 4, missing: 0.27, car: 0.2, dislike: -2, suspectWeight: 2,
    wrong: 1, lostWord: 1, replaceOffice: 6, noBeltOver: 3,
    motel: 0.6, double: 2, motelOver: 1
  }
};
export const plusOn = key => PLUS.on && PLUS[key];
export const plusState = S => (S.plus ??= {});
export const tourDay = S => S.show - firstOf(S.show) + 1;
// Independent streams for choices whose outcomes must survive a reload or a visit to another page.
export const plusDraw = (S, salt, show = S.show) => ({ rng: S.first ^ salt ^ Math.imul(show, 0x6e624eb7) });
