export const FRIENDS_RULES = 3;
export const hasFriends = tour => tour.rules >= FRIENDS_RULES;

export const FRIENDS = {
  threshold: 1,
  askCost: 1,
  believedStory: -2,
  vic: { line: 18, office: 3 },
  ox: { body: -8 },
  dutch: { burn: 6, over: -2 },
  presidente: { over: 8 },
  birdie: { body: 10, healing: 1 }
};

export const AIMS = {
  money: 90, word: 60, lies: 5, friends: 2, stars: 4, matches: 2, unseen: 3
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
