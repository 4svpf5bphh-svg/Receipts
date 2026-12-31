import { AIMS } from '../../mates/plus.js';
import { name, pronoun, TOWNS } from './words.js';

const WORDS = {
  loudest: ['The loudest', 'Be the one they shout for', `Over ${AIMS.loudest} at the end`],
  money: ['The money', 'Go home with something', `$${AIMS.money} in your pocket, and nothing owing`],
  clean: ['Clean hands', 'Get through it straight', `Word ${AIMS.word} at the end, and not one lie`],
  silver: ['Silver tongue', 'Say whatever works', 'Six lies, and never found guilty'],
  friends: ['Friends', 'Have somebody to sit with', 'Three of the wrestlers with you at the end'],
  receipt: ['The receipt', 'Take one off {T}', 'Beat {him} for the belt, on a night when you’re booked to lose'],
  house: ['The house', 'Have a match that people talk about', 'Four of them, at five stars'],
  unseen: ['Nobody saw', 'Get away with it', 'Pay the referee, pull a dirty trick, cheat at cards, and have the belt away. All four']
};

export const AIM_LEAD = [
  'Everybody’s got a reason that they tell people. You’ve got two that you don’t.',
  'There’s what you said when they asked you why you do this. Then there’s this.'
];
export const AIM_HINT = 'Keep one. Nobody else will be told. The belt still decides who wins.';

export function aimWords(v, aim) {
  const words = WORDS[aim.key];
  if (!aim.target) return words;
  const { his, him } = pronoun(v, aim.target, true);
  return words.map(line => line.replace('{T}', name(v, aim.target)).replace('{his}', his).replace('{him}', him));
}

export function aimStatus(v, aim) {
  if (!aim) return [];
  const progress = {
    loudest: `Over: ${aim.n} of ${AIMS.loudest}.`,
    money: `$${aim.n} in your pocket. $${aim.owing} owing.`,
    clean: `Word: ${aim.word} of ${AIMS.word}. Lies: ${aim.n}.`,
    silver: `Lies: ${aim.n} of ${AIMS.lies}.${aim.guilty ? ' Found guilty.' : ''}`,
    friends: `Friends: ${aim.n} of ${AIMS.friends}.`,
    receipt: aim.done ? `Beat ${name(v, aim.target)} for the belt on show ${aim.show}.` : 'The receipt is still owing.',
    house: `Five-star matches: ${aim.n} of ${AIMS.matches}.`,
    unseen: `Got away with it: ${aim.n} of ${AIMS.unseen}.`
  };
  return [aimWords(v, aim)[1], progress[aim.key]];
}

function resultWords(v, aim) {
  const target = aim.target && name(v, aim.target);
  const who = aim.key === 'loudest' ? name(v, aim.who) : '';
  const town = aim.show ? TOWNS[v.show === aim.show ? v.card.town : v.end?.aimTowns?.[aim.show]]?.n : '';
  const pair = aim.key === 'friends' && aim.done ? aim.who.map(id => name(v, id)) : [];
  const [first, second, third] = pair;
  switch (aim.key) {
    case 'loudest': return aim.done ? ['They were still shouting it in the car park.', 'You could hear it from the road.']
      : aim.quiet ? [`Over ${aim.n}.`, `Over ${aim.n} at the end.`] : [`They shouted for ${who}.`, `It was loud. It was for ${who}.`];
    case 'money': return aim.done ? [`$${aim.n}, and nobody’s waiting for any of it.`, `$${aim.n}, all of it folded the same way.`]
      : [`$${aim.n}. It isn’t enough to go home with.`, `$${aim.n}, and a long way back.`];
    case 'clean': return aim.done ? ['Six shows, and not one lie.', 'Everything that was said was so.']
      : aim.found ? [`It was going well until show ${aim.found}.`, 'It takes one.'] : [`Word ${aim.word}.`, `Word ${aim.word} at the end.`];
    case 'silver': return aim.done ? [`${aim.n} lies, and nobody ever stood up and said so.`, `${aim.n}. Every one of them was believed by somebody.`]
      : aim.guilty ? [`${aim.n} lies. They were found guilty.`, 'They got found out in the end. The first one’s always the hardest to spot.']
      : [`${aim.n} lies. It needed more, or better.`, `${aim.n} lies in six shows.`];
    case 'friends': return aim.done ? [`${first}, ${second} and ${third} have kept a seat.`, `There’s ${first} on one side, ${second} on the other, and ${third} leaning over.`]
      : ['There’s an empty chair.', 'Nobody’s sitting there.'];
    case 'receipt': return aim.done && town ? [`One, two, three, at ${town}. Both of them remember it.`, `It was at ${town}. It’s paid.`]
      : [`${target} was never on the right end of it.`, 'It’s still owing.'];
    case 'house': return aim.done ? [`${aim.n} of them. People have started saying that they were there.`, `${aim.n} of them, and one or two people cried.`]
      : ['It was all right. All right isn’t what people talk about.', 'They went home talking about the parking.'];
    case 'unseen': return aim.done ? ['The referee, a trick, the cards and the belt. You’re the first to hear about it.', 'All four, and nobody saw a thing.']
      : [`${aim.n}. Somebody was always looking.`, `${aim.n} isn’t a career.`];
  }
}

export function aimResults(v) {
  const used = new Map();
  const ids = (v.end?.table || []).map(({ id }) => id).filter(id => v.end.aims?.[id]);
  // Yours is written first, so that the best line's the one about you. The order on the page stays as it was.
  const found = Object.fromEntries([...ids].sort((a, b) => (b === v.seat) - (a === v.seat)).map(id => {
    const aim = v.end.aims[id];
    const won = id === v.end.winner;
    const title = won ? (aim.done ? 'A major victory' : 'A victory') : (aim.done ? 'A minor victory' : 'A defeat');
    const prose = resultWords(v, aim)[v.shelf || 0];
    const key = `${aim.key}:${aim.done}`;
    const times = used.get(key) || 0;
    const [, progress] = aimStatus(v, aim);
    const line = times === 0 ? prose : times === 1 ? progress
      : `${aimWords(v, aim)[0]} · ${name(v, id)} · ${aim.done ? 'Done' : 'Missed'}`;
    used.set(key, times + 1);
    return [id, { id, title, reason: aimWords(v, aim)[1], line }];
  }));
  return ids.map(id => found[id]);
}
