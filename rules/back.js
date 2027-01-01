// Things that you did, coming back. after: which scene, and which answer. same: only with whoever was in the car then.
// between: something that's between you and them now. again: it can happen more than once. The words are in story/back.js.
import { debt, me, receipt } from './state.js';
export const LATER = {
  falls: { after: ['uncle', 1], who: 'chip', choices: [
    { fx: { like: { chip: 2 }, burn: -5, word: 2 } },
    { fx: { like: { chip: 3 }, body: -4, over: 2 } }
  ] },
  crest: { after: ['letter', 0], mate: 'colt', choices: [
    { fx: { like: { colt: -1 }, word: 4, burn: -6 } },
    { fx: { receipt: 'colt', burn: 7 } }
  ] },
  flask2: { after: ['flask', 0], choices: [
    { fx: { burn: -9, over: 2, body: -3 } },
    { fx: { body: 5, burn: -3 } }
  ] },
  sling: { after: ['kid', 0], choices: [
    { fx: { word: 3, over: 2 } },
    { fx: { burn: -6, over: 2, body: -2 } }
  ] },
  sober: { after: ['keys', 0], same: 1, pair: 1, choices: [
    { fx: { like: { mate: 2 }, burn: -6 } },
    { fx: { like: { mate: 2 }, body: 5 } }
  ] },
  glued: { after: ['boy', 2], choices: [
    { fx: { burn: -8, over: -1 } },
    { fx: { over: 4, burn: 2 } }
  ] },
  accounts: { after: ['club', 0], choices: [
    { fx: { over: 3, cash: -1 } },
    { fx: { burn: -6, over: 1 } }
  ] },
  rang: { mate: 'colt', when: (S) => me(S).card === 'give' && S.show > 7, first: 1, choices: [
    { fx: { like: { colt: 2 }, burn: -5 } },
    { odds: 0.5, win: { over: 5, office: 2 }, lose: { like: { colt: -1 }, burn: 5 } }
  ] },
  square: { between: 1, again: 1, pair: 1, when: (S, n) => receipt(S, n.mate, n.id), choices: [
    { odds: 0.6, win: { even: 'mate', like: { mate: 2 } }, lose: { burn: 3 } },
    { fx: { cash: -15, even: 'mate', like: { mate: 1 } } },
    { fx: { word: 1, like: { mate: -1 } } }
  ] },
  iou: { between: 1, again: 1, pair: 1, when: (S, n) => { const d = debt(S, n.mate, n.id); return d && S.people[n.mate].cash >= d; }, choices: [
    { fx: { collect: 'mate' } },
    { fx: { forgive: 'mate', like: { mate: 2 }, owed: 'mate' } }
  ] },
  heard: { between: 1, again: 1, pair: 1, when: (S, n) => S.like[n.mate][n.id] >= 1, choices: [
    { fx: { ask: 1 } },
    { fx: { like: { mate: 1 }, burn: -5 } }
  ] }
};
