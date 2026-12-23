// What the five are like. The same code runs all of them, and only these numbers are different.
// A person who takes a seat gets the page, the aim and the debts. They never get this.
//
// word     how much a promise weighs            crowded  the same, once they have promised somebody else something since
// paid     the same, if money comes afterwards  bends    how much of their word is left when it is about what they came for
// nerve    goes for it, on a night that presses calm     the part of that which is left on an ordinary night
// tight    how much fear makes them hold on     care     looks after you    grudge  how long they remember
// yes      says yes                             greed    what money does    skim    would take from the tin
// plan     tells the truth about tonight        about    tells the truth about other people      quiet  says nothing
// pays     hands over money that was promised   nosy     looks in your case go      comes to find you     belief  believes what they are told
// likes    what they would rather have. Money is an insult to some of them
export const TEMPER = {
  vic: { word: .92, crowded: .1, paid: .88, bends: .6, nerve: .75, calm: .8, tight: 0.85, care: 0.6, grudge: .3, yes: .95, greed: .3, skim: .12, plan: .1, about: .5, quiet: 0, pays: .8, nosy: .3, go: .85, belief: .7, likes: { care: 1.3, after: .8, now: .8 } },
  silk: { word: .1, crowded: .1, paid: .93, bends: .8, nerve: .95, calm: .85, tight: 1.3, care: 0.15, grudge: .4, yes: .75, greed: .9, skim: .5, plan: .08, about: .3, quiet: 0, pays: .96, nosy: .65, go: .9, belief: .3, likes: { now: 1.7, after: 1.5, care: .5, favour: .6, straight: .5 } },
  colt: { word: .9, crowded: .9, paid: .9, bends: .65, nerve: .4, calm: .55, tight: 0.7, care: 0.7, grudge: .1, yes: .9, greed: .2, skim: .04, plan: .95, about: .95, quiet: 0, pays: .95, nosy: .1, go: .85, belief: .95, likes: { favour: 1.7, care: 1.3, now: .8, after: .8 } },
  birdie: { word: .98, crowded: .98, paid: .98, bends: .85, nerve: .92, calm: 1, tight: 1.25, care: 0.5, grudge: .9, yes: .5, greed: .3, skim: .02, plan: 1, about: 1, quiet: 0, pays: 1, nosy: .12, go: .55, belief: .45, likes: { now: .1, after: .1, straight: 1.7, light: 1.4, stay: 1.4, care: 1.3 } },
  ox: { word: .97, crowded: .97, paid: .97, bends: .9, nerve: .08, calm: .5, tight: 0.9, care: 0.55, grudge: 1, yes: .6, greed: .25, skim: .06, plan: 1, about: 1, quiet: .65, pays: 1, nosy: .04, go: 0, belief: .6, likes: { care: 2.2, now: .2, after: .2, favour: .4, straight: 1.3 } }
};
// What everybody says about each of them, before anybody has done anything. Nobody has worked with you, and nobody trusts the new one
export const KNOWN = {
  you: { up: .6, word: .6 }, vic: { up: .3, word: .55 }, silk: { up: .75, word: .3 }, colt: { up: .25, word: .8 }, birdie: { up: .8, word: .9 }, ox: { up: .06, word: .9 }
};
