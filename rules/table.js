// Every number in the game that isn't about one person, one move or one scene.
// How many faces there are for a player to pick from: art/faces/you1.jpg and up. What they look like is in story/faces.js.
export const FACES = 13;
export const isFace = (k) => { const n = /^you([1-9]\d?)$/.exec(k)?.[1]; return !!n && n <= FACES; };
export const PLAYER = 'you';
export const SEATS = [PLAYER, 'vic', 'silk', 'colt', 'birdie', 'ox', 'presidente', 'rev', 'dutch', 'chip'];
export const NPCS = SEATS.slice(1);
// Who's in it tonight. People join as the year goes on, so go by the save, and not by the list that it started with.
export const scores = S => ({ ...S.people, ...S.departed });
export const seats = (S) => Object.keys(S.people);
export const npcs = (S) => seats(S).filter((x) => x !== 'you');
export const STATS = ['over', 'office', 'word', 'body', 'burn'];
// style: what this town likes to see. big: the last night of a tour. scout: somebody's writing it down in the balcony.
// royal: everybody but the champion's in the ring at the end, and the last one left gets the next shot.
// mine: what sort of match it is, if it's yours. Everybody round the ring, four of you in it, a bull rope or falls anywhere.
// cage, collar, falls: how the belt’s defended on the last night. Nobody’s thrown out.
export const SHOWS = [
  { town: 'fallow', date: 'Friday 6 January', style: 'ground', ref: 'norris' },
  { town: 'calder', date: 'Saturday 7 January', style: 'dirty', ref: 'teddy' },
  { town: 'lakes', date: 'Tuesday 10 January', style: 'air', ref: 'dot' },
  { town: 'fork', date: 'Friday 13 January', style: 'power', ref: 'teddy', scout: true },
  { town: 'kettle', date: 'Saturday 14 January', style: 'ground', ref: 'norris' },
  { town: 'halloway', date: 'Friday 20 January', style: 'power', ref: 'dot', scout: true, big: true, cage: true },
  { town: 'lakes', date: 'Friday 16 March', style: 'air', ref: 'dot', royal: true },
  { town: 'fallow', date: 'Saturday 17 March', style: 'ground', ref: 'norris' },
  { town: 'calder', date: 'Tuesday 20 March', style: 'dirty', ref: 'teddy', scout: true, mine: 'jacks' },
  { town: 'kettle', date: 'Friday 23 March', style: 'ground', ref: 'norris', mine: 'tag' },
  { town: 'fork', date: 'Saturday 24 March', style: 'power', ref: 'teddy', mine: 'rope' },
  { town: 'halloway', date: 'Friday 30 March', style: 'power', ref: 'dot', scout: true, big: true, collar: true },
  { town: 'kettle', date: 'Friday 13 July', style: 'ground', ref: 'norris' },
  { town: 'fork', date: 'Saturday 14 July', style: 'power', ref: 'dot' },
  { town: 'calder', date: 'Tuesday 17 July', mine: 'anywhere', style: 'dirty', ref: 'teddy', scout: true },
  { town: 'lakes', date: 'Friday 20 July', style: 'air', ref: 'dot' },
  { town: 'fallow', date: 'Saturday 21 July', style: 'ground', ref: 'norris' },
  { town: 'halloway', date: 'Friday 27 July', falls: true, style: 'power', ref: 'norris', scout: true, big: true },
  { town: 'lakes', date: 'Friday 23 November', style: 'air', ref: 'norris' },
  { town: 'fork', date: 'Saturday 24 November', style: 'power', ref: 'dot', mine: 'quit', scout: true },
  { town: 'calder', date: 'Tuesday 27 November', style: 'dirty', ref: 'norris', guest: true, scout: true },
  { town: 'fallow', date: 'Friday 30 November', style: 'ground', ref: 'dot' },
  { town: 'kettle', date: 'Saturday 1 December', style: 'ground', ref: 'norris', mine: 'triple', snow: true },
  { town: 'halloway', date: 'Monday 31 December', style: 'power', ref: 'norris', big: true, scout: true, snow: true }
];
export const YEAR = 24;
export const TOUR = 6; // shows in each
export const TOURS = ['winter', 'spring', 'summer', 'autumn'];
export const tourOf = (show) => Math.ceil(show / TOUR);
export const firstOf = (show) => (tourOf(show) - 1) * TOUR + 1;
export const start = { over: 20, office: 34, word: 34, body: 88, burn: 25, cash: 45 };
export const T = {
  december: { from: 23, rest: 24 },
  lasting: { risk: 0.12, less: 0.7, pain: 6, slip: 0.16 },
  numb: 65, // however bad your body is, somebody who can't feel it fights as if it was this
  things: 3, absent: 1, // things you can do before the bell
  crew: 1, // how many of them putting up the ring costs you
  pay: [14, 18, 24, 32, 42], // opener to main event
  noise: 3, // how loud it is before anybody does anything
  loud: 0.63, // how much of what you do ends up in the stars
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
  tough: 12,
  edge: 0.26,
  ready: 12, // how much harder it is to win a real fight, each time that you've started one this tour
  want: [0.36, 0.55, 0.55, 0.38], // how likely he is to want one anyway
  bored: [0.16, 0.2, 0.2, 0.12], // how much likelier the booker is to want a new champion, each show, in each tour
  fade: { over: [40, 0.5], office: [45, 0.5], word: [40, 0.35] }, // what seven weeks off does: where it drifts to, and how far
  taste: 1.5,
  seen: [1, 0.7, 0.45],
  january: 40, callout: 16,
  rematch: 14,
  pinned: 18, // pinned the champion, on a night when it wasn't for the belt
  won: 5, // how far a win moves you up the line
  fresh: 2.4, // and how much it helps, each show, that you've never had a shot
  lie: 45,
  fine: 15,
  drinks: 25
};
export const BURNOUT = {
  steady: { key: 'steady', noise: 0, risk: 1, mic: 0 },
  frayed: { key: 'frayed', at: 50, noise: 2, risk: 1.1, mic: 0.05 },
  careless: { key: 'careless', at: 70, noise: 5, risk: 1.4, mic: 0.2 },
  rest: 1,
  oldAt: 66
};
export function burnout(n) {
  if (n >= BURNOUT.careless.at) return BURNOUT.careless;
  return n >= BURNOUT.frayed.at ? BURNOUT.frayed : BURNOUT.steady;
}
// Setting one of them on another.
export const STIR = {
  believe: 0.6, // how likely somebody is to believe a lie from a stranger
  truth: 0.3, // and how much the truth helps
  wolf: 0.05, // how much less they believe you, for each lie that you've told this tour
  checks: 0.35, // if they don't believe it, how often they mention it
  talk: 0.25, // how often the two of them compare notes after they've fought about a lie
  word: 6,
  honest: 3, // the boys think better of you for passing on the truth
  fuss: 9, // the booker doesn't like whoever it was that started it
  alone: 4, // out of ten, how often there's nobody near enough to hear
  hush: 20, // what it costs to have heard nothing
  office: 14, // what it does to somebody when it's the booker who's told
  talked: 16, // and how far that puts them down the line, for one show
  sour: 0.22, // if it's the champion, how much likelier he is to want a new one
  hurt: 8, // what a match like that does to the pair of them, on top
  angry: 0.25 // how much likelier the one that you told is to refuse to lose it
};
// The cage: how likely somebody is to get over the top of it, and what it costs them if they don't.
export const CAGE = { climb: 0.4, by: 110, knees: 0.15, fall: -8, cross: -7, posted: 4, last: 6 };
// The count. late: how often you lose a real fight by not getting your shoulder up at all. near, belt: how often somebody gets out at two before it's settled.
export const COUNT = { late: 0.4, near: 0.3, belt: 0.6 };
// The dog collars: what pulling the chain takes out of each of you, and how much being worn out counts at the end.
export const COLLAR = { pull: 13, back: 5, pop: 7, counts: 0.3, most: 12 };
// The battle royal. want: who the booker has in mind, from the top of the line. left: how many are still in after each go.
export const ROYAL = { want: [4, 3, 2, 1], left: [7, 4], shove: 0.2, two: 0.22, turn: 0.85, trip: 0.65, help: 0.6, last: -0.12, hid: -0.09, threw: 0.05, risk: 0.09, foe: 0.16, cross: 0.4, asBooked: 0.75, over: 4, meddle: -4, against: -9 };
// Everybody round the ring. What a friend's worth when you land on them, what the others do to you, how much the hall likes it, and what each of them's worth at the end.
export const JACKS = { friend: 3, boot: 5, owed: 9, pop: 9, more: 6, out: 3, hit: 5, each: 3, most: 12 };
// Tag. steal, champ: how likely they are to pin somebody before you can, and how likely if it's the champion. trust: how likely your partner is to take it, and how much that goes by what they think of you. last: how much less, if they'd be the one who loses.
export const TAG = { trust: 0.6, fond: 0.07, last: 0.2, rest: 9, let: 5, fight: 0.5, hold: -8, steal: 0.14, champ: 0.28, office: -5, walk: { office: -9, word: -7, over: -4 } };
// The bull rope. by: how much being worn out counts. lead: what each corner's worth at the end. sly: and each one that nobody noticed.
export const ROPE = { haul: 0.6, by: 140, tired: -3, sly: 0.75, dash: 0.33, lead: 0.15, touched: 0.06, bell: 9, end: 17, quiet: -3 };

export const JULY = { enabled: true, announce: 14, qualifier: 17, last: 18, lobby: 20, call: 26 };

export const APOLLO = {
  alone: 0.04, one: 0.3, two: 0.51, edge: 0.12, max: 2, tries: 3,
  yes: 0.62, like: 0.16, show: 0.84, loyal: 0.04, enemy: 0.32, wait: 40
};

// Noise, the cost to each of you and what a friend or an enemy can add to it.
export const MARKET = {
  scales: { pop: 22, body: -8, hit: 9 },
  ice: { pop: 15, body: -3, hit: 12 },
  hatch: { pop: 9, body: 7, hit: 2 },
  hand: 5
};
export const FALLS = { press: -8, wait: 5, long: -6, wear: -10, loud: 9, quiet: 3, sweep: 0.27 };

export const BARN = {
  bucket: { cost: 2, hit: 8, pop: 9, first: 0.88 },
  gate: { cost: 4, hit: 15, pop: 14, first: 0.72 },
  bale: { cost: 6, hit: 21, pop: 19, first: 0.58 }
};
export const THREE = { body: 200, pair: 0.32, like: 0.07, deal: 0.7, save: 0.95, steal: 0.68, reach: 0.35,
  break: 0.17, edge: 0.13, tired: 6, noise: 12, rush: 0.11 };
export const SCOUT = { from: 19, over: 78, stars: 5, need: 3 };
export const EVE = { leave: 0.18, page: 4 };
export const CHASE = {
  lobby: 12, stale: 4, complaint: 9, press: 0.27, shot: 42, second: 12, catch: 0.75,
  refused: 28, collect: 14, hold: 1.1, favour: 0.5
};
export const ASK = {
  clean: -8, stay: -4, maker: 10, title: 25, lesson: 10, trust: 5,
  word: 13, repeat: 16, shot: 26, near: 6, place: 4, broke: 99,
  favour: 30, photo: 200, spread: 22
};
export const QUIT = {
  endure: { body: -12, over: 4, noise: 23 }, turn: { body: -6, over: 1, noise: 16 }, crawl: { body: 2, over: -3, noise: 8 },
  say: -19, word: 8, cost: -28, lasting: 0.45, hurt: -21, flat: 20, refuse: 0.65, hate: 0.4, fight: -10, office: 6
};
export const GUEST = {
  stake: 6, aim: 4, friend: 0.08, ask: 0.6, tell: 0.6, help: 0.68, reach: 0.8,
  speed: 0.75, office: -14, word: -6, hearing: 0.7, pull: 6, eye: 0.8, neutral: 0.3
};
// How many shows before Mrs Lamb has the same thing again.
export const SHELF = { gap: 4 };
// An aim lasts for half the year, from January or from July. Whoever turns up for one tour gets the second number.
export const HALF = 13;
export const AIM = { stars: [7, 3], draw: [3, 2], hold: [3, 3], scout: 4, times: 3, office: 60, january: 130, money: 60 };
export const DIRT = {
  ref: { norris: 0.3, dot: 0.12, teddy: 0.03 }, ordinary: 0.05, answer: 0.08, chair: { norris: 1, dot: 0.8, teddy: 0.4 },
  report: 14, letter: 24, watch: 0.4, strap: 12, room: 0.4, write: 0.32, runaway: 0.8, near: 2,
  price: [1, 1.2, 1.8, 2], coins: { norris: 0.45, dot: 0.2, teddy: 0.05 }
};

export const RETURN = {
  stiff: 9, proper: 16, mark: 0.25, respect: 55, noise: 8, pay: 20,
  court: 0.5, witnessed: 2, temper: -3, stiffChance: 0.06, outside: 0.24
};

export const OFFICE = {
  hard: ['ox', 'rev', 'matron', 'dutch'], lift: 0, centre: 0.4, spread: 0.46, fan: 8, point: 4, soft: 7, hardCost: 11, both: 20
};
export const RECORD = { nights: 12, year: 1969, who: 'vic', near: 8 };
export const LINE = { over: 0.55, office: 0.45, recent: 18, second: 6, earned: 100 };

export const CAR = {
  ease: 4, quiet: 0.65, cover: 0.35, keeps: 0.28, ask: 2, talk: 2, pages: 12,
  heat: 0.22, word: 4, wrong: 2, hurt: 50, miles: [92, 113, 87, 154, 121]
};
export const CAR_HELP = { rides: 3, gap: 6, max: 2, chance: 0.6, low: 30, office: 5, salt: 0x57c00a4d };
export const partner = (S, id = PLAYER) => S.pairs?.find(pair => pair.includes(id))?.find(x => x !== id);
export const room = (S, k) => T.cost[k] / (k === 'motel' && partner(S) ? 2 : 1);
export const fuel = (S, x) => T.petrol * (!x ? 2 : x === partner(S) ? 0.5 : 1);
export const CROSS = {
  friday: 22, clues: 6, wait: 3, booker: 0.5, base: 0.12, scheme: 0.13, ahead: 0.02, ambition: 0.025,
  cold: 0.22, hurt: 0.04, clue: 0.22, office: 7, love: 3, near: 3, jump: 16, receipt: 100,
  loyal: ['birdie','ox']
};
export const TRICK = { frame: 0.46, ankle: 0.53, try: 0.42, split: 0.5, quiet: 8 };
export const CALL = { rewrite: 4, wear: 9, shift: 16, night: 22, guilt: 9, favour: 7, tired: 8 };

export const HALL = {
  side: { calder: 'heel', fork: 'heel', lakes: 'face', kettle: 'face' },
  noise: 4, cheer: 4, walk: 2.5, over: 3, rest: 2
};

export const WILD = {
  on: true,
  salt: 0x3b7a91c5,
  gap: 2,
  yard: 0.3,
  late: { bar: 0.96, motel: 0.2, car: 0.08 },
  tiredBonus: 0.13,
  brawl: { base: 0.35, body: 0.005, min: 0.4, max: 0.8 },
  room: {
    body: -6,
    steps: [
      { body: 0, burn: -25, owe: [1, 1], wake: 0 },
      { body: -2, burn: -20, owe: [2, 2], wake: 0 },
      { burn: -14, owe: [8, 8], wake: 0.15 },
      { burn: -8, owe: [10, 10], wake: 0.3 }
    ],
    photo: 0.5,
    packet: 0.4,
    one: { burn: -5, word: 1 },
    sit: { burn: 6, word: 4 },
    hospital: 0.6,
    photoBurn: 6
  },
  tough: ['ox', 'dutch', 'vic', 'matron'],
  carMan: {
    over: 55,
    hit: { win: { over: 9, word: 4, office: 7 }, lose: { body: -14 } },
    mate: { body: -10, receipt: 0.5 },
    wait: { burn: 4, word: -3 }
  },
  carCrowd: { towns: ['lakes', 'kettle'], pay: 20, drive: { odds: 0.55, over: 3, bill: 35, due: 2 }, sit: { burn: 9, body: -2 } },
  fake: { win: { over: 9, word: 7, office: 9 }, lose: { over: -6, office: -8, word: -4, body: -5 }, drink: 6, seen: 0.35 },
  hotel: { who: ['dutch', 'silk', 'colt', 'chip'], pay: 60, word: 6, tell: { office: 2, word: -5 }, win: { body: -5, over: -2 } },
  door: { who: ['vic', 'silk', 'colt', 'birdie', 'dutch', 'chip', 'matron'], shut: 0.6, film: 15 },
  snake: { leave: { body: -2 }, odds: 0.7, win: { word: 4, burn: -8 }, lose: { burn: 6 }, desk: { burn: 2 } },
  cells: { pay: 40, booker: { office: 3, them: -10 }, champ: { body: -15, office: -8 }, weight: 50 },
  connie: {
    in: { word: 2, photo: 0.35 },
    man: { win: { word: 5 }, lose: { body: -8 } },
    gap: 4,
    talk: { odds: 0.65, lose: { over: -3, cash: -15 } },
    pay: 25,
    helped: { body: 8, burn: -10 },
    refused: { over: -4, word: -2 }
  },
  gun: {
    from: 8, to: 22, who: ['vic', 'silk', 'dutch'], age: 2, like: -1,
    bonnet: { say: { word: -6, burn: 8 }, odds: 0.5, win: { word: 5 }, car: 20, body: -8, burn: 15 },
    takings: { rate: 0.34, office: 8, still: { burn: 8, office: -2 }, odds: 0.45, win: { office: 10, over: 5 }, burn: 15 }
  },
  coach: {
    show: 20, front: { office: 4, burn: 4 }, back: { burn: -18, body: -6 },
    court: 0.4, hair: -4, scissors: { body: -5, word: 5 }
  }
};
export const WORK = {
  on: true, salt: 0x6d2b79f5, mid: 3, winterMid: 8, ask: 2, edge: 10, hit: 10, both: 8, clash: -10,
  word: -2, planGrudge: -1, libertyNoise: 12, court: 0.4, strongLoss: -4, strongWin: 3, keep: 0.85,
  safe: { slot: 'work', body: 1, noise: -8, risk: 0.88 },
  house: { slot: 'spot', noise: 8, body: -6, risk: 1.9 },
  long: { slot: 'work', noise: 5, office: 1, body: -3, burn: 7 },
  knee: { slot: 'trick', noise: 10, weight: 14 },
  strong: { slot: 'spot', word: 3 },
  keepBy: { vic: 0.65, silk: 0.65, colt: 0.95, matron: 0.95, presidente: 1 },
  lay: { asked: 0.92, cold: 0.55, rat: 0.4, save: 0.25, warned: 0.5, out: 0.1,
    warn: 0.4, court: 0.5, office: -7, noise: -12, npc: 0.35 }
};
