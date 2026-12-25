// How each of them is made. The same questions go to everybody, and these are why they answer differently.
// itch: how much a contract appeals. honest: how often it's true, and how often a promise is kept. nerve: how steady a liar.
// grudge: how long they remember. nosy: how much they ask. quiet: how much they keep to themselves. care: how they land on people.
// belief: how much they believe of what they're told. shy: how seldom they come and find you.
const make = (itch, honest, nerve, grudge, nosy, quiet, care, belief, shy) => ({ itch, honest, nerve, grudge, nosy, quiet, care, belief, shy });
export const TEMPER = {
  you: make(0, 0.8, 0.5, 0.5, 0.4, 0.2, 0.7, 0.7, 0.3),
  vic: make(0.1, 0.55, 0.45, 0.3, 0.45, 0.15, 0.7, 0.75, 0.2),
  silk: make(0.35, 0.4, 0.75, 0.5, 0.65, 0.05, 0.45, 0.5, 0.15),
  colt: make(-0.1, 0.85, 0.25, 0.15, 0.4, 0.05, 0.8, 1, 0.1),
  birdie: make(-0.1, 0.95, 0.65, 0.8, 0.55, 0.45, 0.65, 0.45, 0.35),
  ox: make(-0.15, 0.95, 0.35, 0.9, 0.2, 0.7, 0.85, 0.7, 0.55),
  presidente: make(0.1, 0.65, 0.95, 0.35, 0.35, 0, 0.65, 0.7, 0.1),
  rev: make(-0.15, 0.85, 0.6, 0.6, 0.6, 0.3, 0.75, 0.5, 0.35),
  dutch: make(0.2, 0.5, 0.8, 0.4, 0.55, 0.1, 0.4, 0.55, 0.15)
};
// What each clue is worth when you're working out who has signed. Nought is evens. tools/learn.js works these out from whole seasons.
export const SIGNS = {
  prior: -1.7, early: -2.6, twice: 0.9, never: 0.4, named: 0, missed: -0.5, silent: 0.1,
  stop: 1.1, stopHurt: 0.6, landed: 1, landedSoft: 0, car: 1.1, carSoft: 0.1, drove: 2, droveSoft: 0.2, truck: 1.1, truckPaid: 0.35, tag: 0.2,
  off: 1, offNamed: 0.3, door: 1.1, flush: 2.5, home: 0.8, packed: 1, packedLocks: 0, packedLate: 0.3, open: -0.4, caught: 2.4, caughtLocks: 2.4, clean: 0.3,
  phone: 1.8, lid: 0.1, light: -0.5, boast: 0, kept: -0.25, broke: 0, word: 0, guilty: 1.4, object: 0.45, cleared: 0.3, buried: -0.5, owned: 2.6, picture: 1.6, liar: 3, both: 1
};
// What things are worth to them, and how sure things make them. One is about ten dollars, or ten dollars' worth of trouble.
export const W = {
  limit: 3.4,

  alibi: 0.35, // how ready somebody is to say that she's changed the locks

  // Signing.
  sign: -0.8,
  short: 0.5, // for each ten dollars that they'll be short
  aim: { climber: 0.45, outlaw: 0.3, receipt: 0.75, kingmaker: -0.35, shepherd: -0.45, lastrun: -0.1, draw: -0.15, company: -9 },
  ownNight: -0.35,
  noise: 1.5,
  burden: { ex: 0.25, pills: 0.1, drink: 0.1, family: 0, parents: 0.05, business: -0.6 },
  later: -0.75, // changing their mind afterwards
  fallen: 0.35,

  // What a big night is worth if you'd like the company to live, by how many have gone.
  save: [1.1, 1.9, 3.2],
  mine: 1.6,
  wreck: -4.4,
  hurry: -1.4,
  spare: 0.7,
  cheaper: -2.3, // wanting another one to go, to get the price down
  sink: -2.6,
  blame: 1.35, // for each notch of suspicion
  calm: 0.5, // how much of that nerve takes away

  // How bad each of these looks, in notches.
  stop: 2.1,
  car: 1.25,
  drove: 2.2,
  off: 0.9,
  door: 0.7,
  truck: 0.55,
  truckPaid: 0.3,
  tag: 0.15,
  landed: 0.2,
  landedSoft: 0.12,

  // The ring.
  over: 0.28, // for each show that's left
  hurtFriend: 0.8,
  foul: 0.4,
  revenge: 1.5,
  word: 0.75,
  promise: 1.75,
  booked: 2, // doing as you're told, when nobody has promised anything
  deal: 1.6,
  win: 0.7,
  title: 1.3,
  choose: 0.35,
  climber: 6,
  outlaw: 4.2,
  king: 3.5,
  great: 3,
  tidy: 0.9,
  jitter: 1.1,
  fear: 2.6,
  held: 0.8,

  // The tin.
  fare: 1.1,
  dry: 0.5,
  need: 1.2,
  trouble: 0.5,
  who: 1.5,
  quiet: 1.3,
  bank: 0.5,
  share: 0.3,
  dipShort: 0.85,
  dipSkim: 0.16,

  // Going.
  sure: 0.72,
  packEarly: 0.12,
  wait: 2.4, // how much it matters that they might not be there when you come back
  mind: 1.6, // sitting next to somebody so that nobody else has to
  drain: 0.45,
  prize: 1.6,

  // Court and the telephone.
  sue: 1.05,
  call: 0.74,
  jury: 0.1,
  beyond: 0.52, // how sure is sure enough
  room: 1.5, // whether anybody else is going to believe it
  stood: 0.45, // who's asking them to
  friend: 0.22,

  // Talking.
  approach: 0.9,
  alley: 0.6, // how many of them would, on one of the last two nights
  tell: 0.8,
  queue: 0.22,
  poison: 1.2,
  told: 2.2, // what somebody you trust says about somebody else
  fib: 0.2,
  stick: 0.85
};
