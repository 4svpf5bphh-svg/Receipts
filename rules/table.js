// Every price, bonus and limit in the game. Change a number here and nowhere else.
export const T = {
  start: { cash: 30, over: 3, box: 2 },
  overMax: 10,
  crowd: 10,                                        // people through the door for each point of over

  // Money
  envelope: 15, perOver: 5,
  bed: 20, half: 10,
  tin: [0, 20, 40],                                 // what can be taken. A ticket is a dollar
  owe: 60,                                          // due after the last of the three shows
  now: [5, 10, 20], after: [10, 20],                // sums that can go into a deal

  // What a match brings
  give: { safe: 0, fall: 10, colour: 20 },
  care: 10, potato: 10, backAtYou: 10,
  finish: 10, robbed: 30, bent: -10,
  word: 10,                                         // both kept their word, and the crowd can tell. The loser goes up one as well
  fall: 2,                                          // how far you drop when you covered them light and they got up

  // What a seat can do in a day
  visits: 2,                                        // people who can come to one seat in one day
  bag: 3,

  // The cupboard
  goods: {
    boots: { price: 25, uses: 4 },
    tape: { price: 40, over: 1 },
    razor: { price: 5, uses: 3 }
  }
};

export const PARTS = ['neck', 'shoulder', 'back', 'hands', 'knee'];
export const SEATS = ['you', 'vic', 'silk', 'colt', 'birdie', 'ox'];

// The nut is the people needed through the door. A tour of three shows is won by keeping two towns.
export const SHOWS = [
  { id: 'orrin', date: 10, nut: 190 },
  { id: 'lakes', date: 12, nut: 190 },
  { id: 'calder', date: 13, nut: 200 }
];
export const KEEP = 2;

export const AIMS = ['outlaw', 'lastrun', 'draw', 'receipt', 'shepherd'];
export const NAMED = ['receipt', 'shepherd'];       // these two need somebody's name written down
