import { firstOf } from './table.js';

export const PLUS = {
  on: true, bag: true, cards: true, tv: true, afternoon: true,
  clock: { last: 6, studio: 5, afternoon: 3 },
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
