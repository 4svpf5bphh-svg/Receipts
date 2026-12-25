// Every number in the game. The computer wrestlers' temperaments are in seats/temper.js, and there are no numbers anywhere else.
export const SEATS = ['you', 'vic', 'silk', 'colt', 'birdie', 'ox', 'presidente'];
export const SPARE = ['rev', 'dutch']; // They wrestle from the second season on, for whoever has gone.
export const PARTS = ['neck', 'back', 'shoulder', 'hands', 'knee'];
export const AIMS = ['climber', 'outlaw', 'receipt', 'kingmaker', 'shepherd', 'lastrun', 'draw', 'company'];
export const NAMED = ['receipt', 'kingmaker', 'shepherd'];
export const BURDENS = ['family', 'parents', 'ex', 'pills', 'drink', 'business'];

// big: the owner has paid for something special. bank: there's one open the next morning.
export const SHOWS = [
  null,
  { date: 10, town: 'orrin', hall: 40 },
  { date: 12, town: 'lakes', hall: 40 },
  { date: 13, town: 'calder', hall: 40, bank: true },
  { date: 15, town: 'halloway', hall: 50, big: true },
  { date: 16, town: 'fork', hall: 50, big: true, bank: true, barn: true },
  { date: 18, town: 'calder', hall: 60, big: true, bank: true },
  { date: 21, town: 'orrin', hall: 50, tag: true },
  { date: 23, town: 'lakes', hall: 60, big: true, bank: true },
  { date: 25, town: 'calder', hall: 60, big: true, christmas: true },
  { date: 31, town: 'orrin', hall: 60, last: true }
];
export const BIG = SHOWS.flatMap((s, day) => (s?.big ? [day] : []));
// The spring has the same ten halls. Each number is a day of March 1985, so 38 is Easter Sunday, the 7th of April.
export const SPRING = [null, 18, 20, 21, 23, 24, 26, 29, 31, 38, 39];
export const GOODS = {
  boots: { price: 25, uses: 2, public: true },
  tape: { price: 30, public: true },
  robe: { price: 30, public: true },
  pictures: { price: 20, uses: 4, public: true },
  razor: { price: 5, uses: 2 },
  cigars: { price: 20 },
  coins: { price: 15 },
  padlock: { price: 15, public: true },
  case: { price: 20 },
  camera: { price: 30 }
};

export const T = {
  last: 10,
  week: 3, // the first three shows make the promises
  fold: 3, // big nights that can fall through before the company does
  max: 10,
  radix: 36,

  start: { cash: 30, over: 3, word: 5, office: 3, tin: 60 },
  due: { 4: 40, 6: 60, 9: 80 }, // before the show
  late: 10, // more, if you can't pay
  spring: 60, // the most that you can still owe from one season to the next

  pay: 12, // everybody who does a job or a match
  payOver: 3, // for each point of Over
  payWin: 5,
  topPay: 2, // on top on a big night
  holiday: 2, // on Christmas Day, for everybody

  gate: 3, // a point of Over on the card is worth this at the door
  bigGate: 60, // when a big night comes off
  bigMove: 5, // each big landing
  dull: 10, // a finish nobody clapped
  refund: 50, // when a big night falls through

  wrong: 1 / 10, // something big goes wrong
  slip: 1 / 40, // even when you look after somebody
  wear: 0.4, // something big that landed still hurt
  looks: 0.2, // something big that landed all right, and looked from where the referee was as if it hadn't
  clumsy: 1 / 8, // a hand missed on tag night
  miscall: 0.08, // a count that was wrong and wasn't meant to be
  miscount: 0.2,
  miscounts: [5, 10],
  bolts: 0.05, // trouble with the truck that nobody meant
  truckFrom: 4, // before that it's always all right
  banking: 60, // nobody says it for less than this
  ring: 60, // what it costs to put a ring up when there is
  breakdown: 0.015, // a car that nobody touched
  push: 0.08, // the same, when there's nobody else there to push it
  seize: 0.015, // for each sore place, that it goes for good while they're lacing their boots
  madeIt: 0.5, // somebody who was left behind gets there in time after all
  doors: 0.015, // you waited outside one door of the café, and he came out of the other

  board: { most: 2 }, // returns on one night
  setUp: 0.75, // how often the booker puts somebody who has signed in with somebody who's on top tomorrow
  win: 1, // Over
  crowd: 1, // Over, for something big that lands
  flop: 1, // Over, for something big that doesn't
  held: 1, // Over lost by whoever held somebody down in front of everybody
  robbed: 1, // Over lost by whoever was pinned out of turn
  twice: 2, // losses running that cost 1 Over
  word: { kept: 1, broken: -2, robbed: -1, convicted: -2, cleared: -1, caught: -3, right: 1, owned: 1 },
  office: { signed: 1, refused: -1, booked: 1, robbed: -1, favour: 1, no: -2 },

  visits: 3, // people you can go and see in a day
  words: 3, // things you can say to each of them
  photo: 3, // from pictures, each time you wrestle, for each point of Over
  terms: 2, // on each side of a deal
  counters: 1,
  now: [10, 20, 30],
  after: [10, 20, 30],

  calls: { 2: 4, 3: 3 }, // how many he calls into the office on those days
  sign: 50,
  slate: { advance: 20, limit: 60 },
  dip: [10, 20, 40],
  borrow: [10, 20, 30, 40, 50],

  shop: { days: [2, 5, 7], shelf: 4, always: ['pictures', 'razor'], bag: 3, tapes: ['slow', 'fast', 'nasty'], gifts: ['robe', 'tape', 'boots', 'pictures', 'padlock'] },

  seats: 4, // cars
  preferences: 3, // names on a car list
  cars: 2, // the first night that cars are shared
  garage: 3, // the first night you stop for coffee
  go: 6, // the first night that somebody can drive off
  packed: 2, // nights
  lastGo: 9,
  ask: { base: 290, star: 10, fell: 40 }, // what he wants for the job: less for every point of Over, and for every big night that has gone wrong
  keys: 100,
  belt: 140,

  bed: { bed: 10, half: 5, car: 0 }, // only a bed to yourself mends anything, on a night when you haven't wrestled
  stiff: 0.25, // a night in the car, and something hurts in the morning
  clue: 0.09, // each other person who might notice a packed case, each morning
  notice: 0.12,
  flush: 0.12, // each person who might see that somebody who couldn't pay the man had it all along
  corridor: 0.3, // each person who might see you coming out of the office
  alley: 10,
  book: 30, // what the man in the alley says you owe him in the spring
  after2: 2, // shows you miss when it wears off

  court: { from: 4, gap: 2, fine: 20, alone: 3 }, // alone: nights that nobody will get into a car with them
  reward: 50, // from the owner, if you rang her and the case was packed
  home: { most: 2 }, // for Christmas
  sheet: 2, // matches that you have to have in the spring

  outlaw: 3,
  crown: 2, // the first show that counts for a Kingmaker
  climb: 4, // and for somebody who wants the belt
  fund: 80,
  draw: 7,
  drawAhead: 1,
  loyal: 4,

  trust: {
    limit: 3,
    kept: 1,
    broken: -1.6,
    robbed: -0.6,
    safe: 0.2,
    big: 0.4,
    wrong: -0.6,
    hurt: -1.4,
    held: -0.3,
    lent: 0.8,
    refused: -0.3,
    shared: 0.3,
    coffee: 0.15,
    stayed: -0.3,
    left: -2.5,
    accused: -1,
    backed: 0.5,
    voted: 0.3
  }
};
export const price = (over, fallen) => T.ask.base - T.ask.star * over - T.ask.fell * fallen;
