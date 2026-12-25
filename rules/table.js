// Every number in the game that isn't about one person, one move or one scene.
export const SEATS = ['you', 'vic', 'silk', 'colt', 'birdie', 'ox', 'presidente', 'rev', 'dutch', 'chip'];
export const NPCS = SEATS.slice(1);
// Who's in it tonight. People join as the year goes on, so go by the save, and not by the list that it started with.
export const seats = (S) => Object.keys(S.people);
export const npcs = (S) => seats(S).filter((x) => x !== 'you');
export const STATS = ['over', 'office', 'word', 'body', 'burn'];
// style: what this town likes to see. big: the last night of a tour. scout: somebody's writing it down in the balcony.
// cage, collar: how the belt's defended on the last night. Nobody's thrown out of either.
export const SHOWS = [
  { town: 'fallow', date: 'Friday 6 January', style: 'ground', ref: 'norris' },
  { town: 'calder', date: 'Saturday 7 January', style: 'dirty', ref: 'teddy' },
  { town: 'lakes', date: 'Tuesday 10 January', style: 'air', ref: 'dot' },
  { town: 'fork', date: 'Friday 13 January', style: 'power', ref: 'teddy', scout: true },
  { town: 'kettle', date: 'Saturday 14 January', style: 'ground', ref: 'norris' },
  { town: 'halloway', date: 'Friday 20 January', style: 'power', ref: 'dot', scout: true, big: true, cage: true },
  { town: 'lakes', date: 'Friday 16 March', style: 'air', ref: 'dot' },
  { town: 'fallow', date: 'Saturday 17 March', style: 'ground', ref: 'norris' },
  { town: 'calder', date: 'Tuesday 20 March', style: 'dirty', ref: 'teddy', scout: true },
  { town: 'kettle', date: 'Friday 23 March', style: 'ground', ref: 'norris' },
  { town: 'fork', date: 'Saturday 24 March', style: 'power', ref: 'teddy' },
  { town: 'halloway', date: 'Friday 30 March', style: 'power', ref: 'dot', scout: true, big: true, collar: true }
];
export const YEAR = 24;
export const TOUR = 6; // shows in each
export const TOURS = ['winter', 'spring', 'summer', 'autumn'];
export const tourOf = (show) => Math.ceil(show / TOUR);
export const firstOf = (show) => (tourOf(show) - 1) * TOUR + 1;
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
  known: 110, // how fast a crowd that loves you gets harder to impress
  expect: 22, // and how fast it starts to want better matches out of you
  ready: 9, // how much harder it is to win a real fight, each time that you've started one this tour
  want: [0.24, 0.5, 0.53, 0.56], // how likely he is to want one anyway
  hungry: [0, 8, 12, 15], // and how much more the others want it, as the year goes on
  bored: [0.07, 0.11, 0.12, 0.13], // how much likelier the booker is to want a new champion, each show, in each tour
  fade: { over: [40, 0.5], office: [45, 0.5], word: [40, 0.35] }, // what seven weeks off does: where it drifts to, and how far
  taste: 1.5,
  seen: [1, 0.7, 0.45],
  callout: 16,
  newface: 7.5, // the booker likes somebody that nobody has seen yet
  rematch: 14,
  won: 5, // how far a win moves you up the line
  fresh: 2.4, // and how much it helps, each show, that you've never had a shot
  lie: 45,
  fine: 15,
  drinks: 25
};
