// Every number in the game that isn't about one person, one move or one scene.
export const SEATS = ['you', 'vic', 'silk', 'colt', 'birdie', 'ox', 'presidente', 'rev', 'dutch', 'chip'];
export const NPCS = SEATS.slice(1);
export const STATS = ['over', 'office', 'word', 'body', 'burn'];
// style: what this town likes to see. big: the last night of a tour. scout: somebody's writing it down in the balcony.
export const SHOWS = [
  { town: 'fallow', date: 'Friday 6 January', style: 'ground', ref: 'norris' },
  { town: 'calder', date: 'Saturday 7 January', style: 'dirty', ref: 'teddy' },
  { town: 'lakes', date: 'Tuesday 10 January', style: 'air', ref: 'dot' },
  { town: 'fork', date: 'Friday 13 January', style: 'power', ref: 'teddy', scout: true },
  { town: 'kettle', date: 'Saturday 14 January', style: 'ground', ref: 'norris' },
  { town: 'halloway', date: 'Friday 20 January', style: 'power', ref: 'dot', scout: true, big: true, cage: true }
];
export const YEAR = 24;
export const start = { over: 20, office: 34, word: 34, body: 88, burn: 25, cash: 45 };
export const T = {
  things: 3, // things you can do before the bell
  crew: 1, // how many of them putting up the ring costs you
  pay: [14, 18, 24, 32, 42], // opener to main event
  noise: 3, // how loud it is before anybody does anything
  loud: 0.73, // how much of what you do ends up in the stars
  star: 3, // extra pay for each star
  champ: 20, // the champion's cut
  big: 1.5, // everything pays more on the last night
  wear: [9, 10, 12, 14, 18],
  heal: { motel: 17, car: 5, bar: 3 },
  cost: { motel: 12, car: 0, bar: 8 },
  ease: { motel: -3, car: 7, bar: -20 },
  sober: -8,
  tired: 14, // what a match does to your head,
  petrol: 4,
  doctor: 22, // under this, nobody will let you in the ring
  pill: { cost: 20, lift: 30, after: -18 },
  borrow: 20,
  advance: 50,
  owed: 65,
  taste: 1.5,
  seen: [1, 0.7, 0.45],
  callout: 16,
  newface: 5.5, // the booker likes somebody that nobody has seen yet
  rematch: 14,
  won: 5, // how far a win moves you up the line
  fresh: 2.4, // and how much it helps, each show, that you've never had a shot
  lie: 45,
  fine: 15,
  drinks: 25
};
