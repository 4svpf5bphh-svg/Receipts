// Turns what happened into what somebody says. It only ever gets a page, so it can't know if a claim is true.
import { VOICE } from './voices/index.js';
import { WHO, fill, one, cap } from './people.js';

const q = s => `"${s}"`;
/* an offer, or a price, in the voice of whoever is speaking */
export const offerLine = (who, give, want) => q(`${fill(VOICE[who].want[want.k], { n: want.n })} ${fill(VOICE[who].give[give.k], { n: give.n })}`);
export const priceLine = (who, want, give) => q(`${fill(VOICE[who].want[want.k], { n: want.n })} ${give.k === 'now' || give.k === 'after' ? 'Then we are done.' : cap(fill(VOICE[who].give[give.k], { n: give.n }))}`);

/* a promise, told by somebody who wasn't in it: "He will stay down." */
export const TOLD = { stay: '{He} will stay down.', light: '{He} will cover {T} light.', care: '{He} will look after {T}.', bend: '{He} will count it {T}\'s way.', straight: '{He} will count it straight.', after: 'There is money in it, after the show.', now: 'Money changed hands.', favour: '{He} owes {T} one.', callin: 'It was to settle a favour.', tear: 'A receipt got torn up.' };
const tidy = s => s.replace(/you's/g, 'your').replace(/You owes/g, 'You owe').replace(/([Yy]ou) has/g, '$1 have').replace(/([Yy]ou) is\b/g, '$1 are').replace(/([Yy]ou) doesn't/g, "$1 don't");
export const told = (term, X, T) => tidy(fill(TOLD[term.k], { X, T, n: term.n }));

export function claimLine(e) {
  const c = e.c, v = VOICE[e.by], key = `${e.by}|${e.i}|${c.k}`;
  if (c.k === 'plan' && c.who === e.by) return one(v.plan[c.v], key);
  if (c.k === 'plan') return tidy(fill(v.up, { X: c.who }));
  if (c.k === 'aim') return tidy(fill(v.aim[c.v], { X: c.who, P: c.pick }));
  if (c.k === 'word') return tidy(fill(v.word.replace('{term}', told(c.term, c.who, c.to === e.by ? 'me' : c.to)), { X: c.who, T: c.to === e.by ? 'me' : c.to }));
  if (c.k === 'did') return fill(v.took, { X: c.who });
  return fill(one(v.nothing, key), { X: c.who });
}
WHO.me = { n: 'me', he: 'I', him: 'me', his: 'my' };

/* the same claim, as the game reminds you of it: "Colt told you that..." */
export const AIM_SAID = { outlaw: 'wants to win one that {he} was told to lose', lastrun: 'wants one good match, with nobody held down', draw: 'wants to be more over than anybody', receipt: 'wants to bring {P} down', shepherd: 'is looking after {P}' };
export function recall(c) {
  const X = WHO[c.who].n, self = { stay: 'would stay down', up: 'would get up', light: 'would cover you light', hold: 'would hold you down', straight: 'would count it straight', bend: 'would bend the count' };
  if (c.k === 'plan') return self[c.v];
  if (c.k === 'aim') return tidy(`${X} ${fill(AIM_SAID[c.v], { X: c.who, P: c.pick }).replace(/^./, m => m.toLowerCase())}`);
  if (c.k === 'word') return `${X} had made a promise. ${told(c.term, c.who, c.to)}`;
  if (c.k === 'did') return `${X} took from the tin`;
  return null;
}
/* your own promises and theirs, in plain words */
export const PLAIN = {
  stay: ['stay down', 'I\'ll stay down'], light: ['cover you light', 'I\'ll cover you light'], care: ['look after you', 'I\'ll look after you'], bend: ['count it your way', 'I\'ll count it your way'], straight: ['count it straight', 'I\'ll count it straight'],
  now: ['pay ${n} now', '${n} now'], after: ['give you ${n} after the show', '${n} after the show'], favour: ['owe you one', 'I\'ll owe you one'], callin: ['call in the favour', 'You owe me one'], tear: ['tear up the receipt', 'I\'ll tear up your receipt']
};
export const theyWill = t => fill(PLAIN[t.k][0], { n: t.n }).replace(/^./, m => m.toLowerCase());
export const iWill = t => fill(PLAIN[t.k][1], { n: t.n });
