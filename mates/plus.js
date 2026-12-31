export const FRIENDS_RULES = 3;
export const hasFriends = tour => tour.rules >= FRIENDS_RULES;

export const FRIENDS = {
  threshold: 1,
  word: 2,
  askCost: 1,
  believedStory: -2,
  vic: { line: 30, office: 3 },
  ox: { body: -14 },
  dutch: { burn: 6, over: -2 },
  presidente: { over: 14 },
  birdie: { body: 10, healing: 1 }
};

export const AIMS = {
  loudest: 65, money: 100, word: 37, lies: 6, friends: 3, stars: 5, matches: 4, unseen: 4
};

export const CARDS = {
  stakes: { 2: 10, 4: 15 },
  poor: 0.35, fair: 0.75,
  cheat: { silk: 0.55, dutch: 0.5, birdie: 0.35, vic: 0.2 },
  call: 0.35, caughtWord: -5, wrongWord: -2, foldBack: 0.5
};

export const STUDIO = {
  show: 5,
  sell: { over: 3, office: 4 },
  attack: { over: 5, word: -3, target: -4, sleeping: -6 },
  mutual: { over: 8, noise: 6 },
  bed: { burn: -8, office: -3 }
};

export const BAG = {
  holding: { cash: 30, base: 45, step: 3, office: 50, min: 20, max: 80, yes: -5, no: -10, claw: -8 },
  theft: { first: 2, last: 5, npc: 0.2, cash: 20, booker: -6, right: -5, wrong: -3 }
};
