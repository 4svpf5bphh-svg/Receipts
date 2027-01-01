import { cap, name, pronoun, who } from './words.js';
import { shelfLine } from './friends.js';

const TABLE = [
  "Three of them have got a crate between them, and a light. {A}’s dealing. {B}’s asked for a new pack twice.",
  "{A}, {B} and {C} have been at it since dinner. There’s a space, and it’s about your size.",
  "Somebody’s taken a door off its hinges to play on. {A} says that it was open anyway.",
  "{A}’s winning, {B}’s losing, and {C} has got a look that could be either.",
];
const ROOM = [
  "Water’s coming through the ceiling, into a hat.",
  "Somebody walks through, sees what it is, and walks out backwards.",
  "A radio’s giving the price of pigs.",
  "The door keeps opening. It’s only the door.",
];
const POOR = [
  "You’ve got three cards that have never met.",
  "It’s a bad hand. It isn’t even bad in an interesting way.",
  "You’ve got a two, and it’s the best of them.",
  "You look at them again, in case they’ve changed.",
];
const FAIR = [
  "You’ve got a pair. It’s a small pair, but they’re devoted.",
  "It’s fair. You’ve lost with better.",
  "You’ve got enough to stay for.",
  "It’s the sort of hand that you’d lend somebody.",
];
const GOOD = [
  "It’s a good hand. You ask somebody the time, to give your face something to do.",
  "You’ve got a good one. You stop breathing, and then you start again, in case they noticed.",
  "It’s good. You put the cards down, so that they can’t see them shake.",
  "You’ve got the best hand that you’ve had since the spring. Nobody asks.",
];
const HABITS = {
  silk: [
    [
      "Silk’s blowing on his fingers.",
      "Silk blows on his hands. It isn’t cold.",
      "Silk warms his fingertips, one at a time.",
      "Silk puffs on his knuckles, like a man with a safe.",
    ],
    [
      "Silk’s asked you about your mother.",
      "Silk’s ever so interested in how you’re keeping.",
      "Silk wants to know where you got that shirt.",
      "Silk’s being nice about your hair.",
    ],
  ],
  dutch: [
    [
      "Dutch has got his elbow in the light.",
      "There’s a shadow across the pot, and it’s Dutch’s.",
      "Dutch leans over to see to the lamp.",
      "Dutch has moved the light an inch.",
    ],
    [
      "Dutch is eating an onion.",
      "Dutch has started on an onion, skin and all.",
      "Dutch offers the onion round.",
      "There’s a crunch. It’s Dutch’s onion.",
    ],
  ],
  birdie: [
    [
      "Birdie’s stopped blinking.",
      "Birdie’s looking straight at you, and she’s not blinking.",
      "Birdie hasn’t blinked since the deal.",
      "You blink. Birdie doesn’t.",
    ],
    [
      "Birdie’s tapping the crate with one nail.",
      "Tap, tap, goes Birdie’s nail.",
      "Birdie’s got one finger going on the wood.",
      "There’s a tapping. It’s Birdie, and it’s in time with something.",
    ],
  ],
  vic: [
    [
      "Vic’s taken his glasses off.",
      "Vic folds his glasses and puts them in his pocket.",
      "Vic can’t see a thing without his glasses. He’s taken them off.",
      "Vic lays his glasses next to his money.",
    ],
    [
      "Vic’s humming.",
      "Vic hums a bit of something from before the war.",
      "There’s a tune coming out of Vic.",
      "Vic’s got as far as the chorus.",
    ],
  ],
  ox: [
    [
      "Ox asks if threes are good.",
      "“Is it bad if they’re all red?” says Ox.",
      "Ox holds his up to the light, to see if there’s more on the back.",
      "Ox has put his down so that he can count them.",
    ],
    [
      "Ox lets somebody see his, because they asked.",
      "Ox says well done to everybody.",
      "Ox gives his change back.",
      "Ox has bet a dollar, and he’s holding on to the other end of it.",
    ],
  ],
  presidente: [
    [
      "El Presidente plays without looking. “It is fairer to you,” he says.",
      "“I will win this one, or a later one,” says El Presidente.",
      "El Presidente has thanked everybody for coming.",
      "El Presidente looks at his cards, and nods at each of them.",
    ],
    [
      "El Presidente is on his feet. “I think better at this height,” he says.",
      "El Presidente puts his money in with two fingers, like a man feeding a bird.",
      "“Take your time,” says El Presidente. It’s his turn.",
      "El Presidente deals himself one, and salutes it.",
    ],
  ],
};

const variant = v => v.show === 2 ? 0 : 1;

export const CARD_BUTTONS = {
  straight: ['Play it straight', 'The best hand takes it, if it’s a fair game'],
  cheat: ['Keep one up your sleeve', 'It wins, unless somebody calls it. Then it’s your money twice, and your Word'],
  call: ['“Turn them over. All of you.”', 'Somebody’s cheating, and it pays. Nobody is, and it’s your $'],
  fold: ['Fold and watch', 'Half your money, and you’ll see who’s doing what']
};

export function cardTableLines(v) {
  const [a, b, c] = v.cards.players.map(id => name(v, id));
  return [shelfLine(v, TABLE, variant(v)).replaceAll('{A}', a).replaceAll('{B}', b).replaceAll('{C}', c),
    'There may be others. You won’t know who till it’s over.',
    ...(v.show === 2 ? ['Nobody’s going to tell you the odds. Watch what they do.'] : []),
    ...v.cards.known.filter(item => v.cards.players.includes(item.who)).map(item => {
      const habit = shelfLine(v, HABITS[item.who][item.tell], 0).replace(/\.$/, '');
      return `You know about ${name(v, item.who)}: ${habit} means that there’s something up ${pronoun(v, item.who).his} sleeve.`;
    })];
}

export function cardHandLines(v) {
  const hand = { poor: POOR, fair: FAIR, good: GOOD }[v.cards.hand];
  return [shelfLine(v, hand, variant(v)), shelfLine(v, HABITS[v.cards.watched][v.cards.habit], variant(v)),
    shelfLine(v, ROOM, variant(v))];
}

const WIN = [
  "{W} took the lot. It was ${n}, and some of it was buttons.",
  "The money went to {W}, who’d like it known that it was skill.",
  "{W} won ${n}, and bought nobody anything.",
  "It was {W}’s hand. {W} is still talking about it.",
];
const YOU_WIN = [
  "You took ${n} off that crate. You counted it in the toilet.",
  "You won ${n}. {A} asked if you’d play again, and didn’t smile.",
  "You won ${n}. You’ve got it in two different pockets.",
  "${n}, and it was yours. Nobody helped you pick it up.",
];
const CALLED = [
  "{C} told everybody to turn them over. {T} had one more than {he} should.",
  "“Let’s see them,” said {C}. {T}’s sleeve had a seven in it.",
  "{C} called it. {T} said that it must have stuck. It had been stuck there with tape.",
  "{C} got them all to show. {T} went last, and then went red.",
];
const CAUGHT = [
  "{C} asked to see everybody’s cards. You showed them yours, and then you showed them the other one.",
  "{C} called it. You’d got a queen in your sock, and she’d worked her way up.",
  "“All of you,” said {C}. You looked at the door. It was a long way off.",
  "{C} got hold of your wrist and shook it. It was like a tree in autumn.",
];
const FAIR_CALL = [
  "{C} had everybody turn them over. They were all just bad at it.",
  "{C} called it, and it was a fair game. It went very quiet.",
  "“All of you,” said {C}. There was nothing to see. {C} paid for the look.",
  "{C} got everybody’s cards out in the light. Then {C} got everybody’s opinion.",
];
const GOT_AWAY = [
  "Nobody saw it. You’ve still got it. It’s the four of hearts.",
  "You put it back in the pack on the way out. You’re not a thief.",
  "Nobody said a thing. You’ve been waiting for somebody to say a thing.",
  "You got away with it. You’d rather like to tell someone.",
];

export function cardNews(v) {
  const news = v.cardNews;
  if (!news) return [];
  const id = news.winner;
  const dealer = v.cardNews.dealer;
  const caller = news.called[0];
  const w = id && who(v, id, true);
  const c = caller && name(v, caller);
  const at = variant(v);
  const fill = (line, slots) => Object.entries(slots).reduce((text, [key, value]) =>
    text.replaceAll(`{${key}}`, value), line);
  const won = w && fill(shelfLine(v, id === v.seat ? YOU_WIN : WIN, at), {
    W: w, n: news.prize, A: name(v, dealer)
  });
  const called = caller && (news.caught.length ? news.caught.map((target, i) => {
    const slots = { C: c, T: name(v, target), he: pronoun(v, target).he };
    const words = i === 0 ? shelfLine(v, target === v.seat ? CAUGHT : CALLED, at) : '';
    return words ? fill(words, slots) : `Caught · ${slots.T}`;
  }) : [fill(shelfLine(v, FAIR_CALL, at), { C: c })]);
  return [
    ...(won ? [won] : []),
    ...(called || []),
    ...(news.gotAway ? [shelfLine(v, GOT_AWAY, at)] : []),
    ...(news.saw ? news.saw.length ? [v.show === 2 ? `You saw ${news.saw.map(id => name(v, id)).join(' and ')} do it.`
      : `Cheating · ${news.saw.map(id => name(v, id)).join(', ')}`] : [v.show === 2 ? 'Nobody was doing anything. It was just cards.' : 'Nobody cheated.'] : [])
  ].map(cap);
}
