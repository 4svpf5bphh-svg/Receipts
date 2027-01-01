import { AIMS, FRIENDS } from '../../mates/plus.js';
import { name, pronoun, TOWNS } from './words.js';

const WORDS = {
  loudest: ['The loudest', 'Be the one they shout for', `An Over of ${AIMS.loudest} or more at the end`],
  money: ['The money', 'Go home with something', `$${AIMS.money} in your pocket, and nothing owing`],
  clean: ['Clean hands', 'Get through it straight', `A Word of ${AIMS.word} or more at the end, and not one lie`],
  silver: ['Silver tongue', 'Say whatever works', 'Six lies, and never found guilty'],
  friends: ['Friends', 'Have somebody to sit with', 'Three of the wrestlers with you at the end'],
  receipt: ['The receipt', 'Take one off {T}', 'Beat {him} for the belt, on a night when you’re booked to lose'],
  house: ['The house', 'Have a match that people talk about', 'Four of them, at five stars'],
  unseen: ['Nobody saw', 'Get away with it', 'Pay the referee, pull a dirty trick, cheat at cards, and have the belt away. All four']
};


const NEED = {
  loudest: `It needed an Over of ${AIMS.loudest} at the end.`,
  money: `It needed $${AIMS.money} in hand, and nothing owing.`,
  clean: `It needed a Word of ${AIMS.word} at the end, and not one lie.`,
  silver: `It needed ${numberWord(AIMS.lies)} lies, and never to be found guilty.`,
  friends: `It needed ${numberWord(AIMS.friends)} friends among the wrestlers at the end.`,
  receipt: 'It needed a win for the belt against the booking, with {T} in the match. Ropes and chair wins didn’t count.',
  house: `It needed ${numberWord(AIMS.matches)} matches of ${numberWord(AIMS.stars)} stars.`,
  unseen: `It needed all ${numberWord(AIMS.unseen)}: the referee paid, a trick that nobody saw, a cheat at cards, and the belt out of a bag.`
};

function numberWord(n) {
  return ['zero', 'one', 'two', 'three', 'four', 'five', 'six'][n] ?? n;
}

const TRICKS = { ref: 'the referee', trick: 'a trick', cards: 'the cards', belt: 'the belt' };
const list = items => items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items.at(-1);
const tricks = (aim, done) => list(Object.keys(TRICKS).filter(k => aim.what.includes(k) === done).map(k => TRICKS[k]));
const lies = n => n === 1 ? 'One lie' : `${n} lies`;

export function aimAdvice(v, aim) {
  if (!aim || (aim.done && ['receipt', 'house', 'unseen'].includes(aim.key))) return '';
  switch (aim.key) {
    case 'loudest': return v.friendOffers?.presidente?.targets
      ? `El Presidente will walk out with you. That’s Over +${FRIENDS.presidente.over}.`
      : 'Winning does it. So do going all out, the microphone and television.';
    case 'money': return 'Win, and sleep in the car. What you owe counts against you.';
    case 'clean': return 'Word goes up if you let it go when somebody crosses you. It goes down if you won’t stay down, or you’re found guilty.';
    case 'silver': return 'A yes that you don’t mean, a story that you made up, and a cheat at cards that nobody called. They all count.';
    case 'friends': return 'Have a word with them. They sit with whoever they like most.';
    case 'receipt': return `It has to be for the belt, with ${name(v, aim.target)} in it and you booked to lose. Then don’t stay down.`;
    case 'house': return 'Go all out, and get them to do the same.';
    case 'unseen': return `Still to do: ${tricks(aim, false)}.`;
  }
}

function missed(v, aim) {
  const { n, owing, word, found, guilty, chance } = aim;
  switch (aim.key) {
    case 'loudest': {
      const who = name(v, aim.who);
      return aim.quiet || v.roster[aim.who]?.over <= n ? [`Over ${n}. Nobody was louder. It was that sort of tour.`, `Over ${n}. It was the most of anybody, and it wasn’t a lot.`]
        : [`Over ${n}. They shouted for ${who}.`, `Over ${n}. It was loud. It was for ${who}.`];
    }
    case 'money': return !owing ? [`$${n}. It isn’t enough to go home with.`, `$${n}, and a long way back.`]
      : owing < n ? [`$${n}, and somebody’s waiting for $${owing} of it.`, `$${n} in one pocket, and $${owing} to come out of it.`]
      : [`$${n}, and $${owing} owing. It’s the wrong way round.`, `$${n}. It’s $${owing} that they owe.`];
    case 'clean': return found ? [`Word ${word}. It was going well until show ${found}.`, `Word ${word}. It only takes one lie, and it was on show ${found}.`]
      : [`Not one lie, and Word ${word}. Being honest isn’t the same as being believed.`, `Not one lie, and Word ${word}. You’d think that somebody would have noticed.`];
    case 'silver': return guilty ? [`${lies(n)}, and found guilty in front of everybody.`, `${lies(n)}. The court said guilty, and it only has to say it once.`]
      : n ? [`${lies(n)}. It needed more, or better.`, `${lies(n)} in six shows. Some people manage that before breakfast.`]
      : ['No lies at all. You have to start somewhere.', 'Not one lie. It’s a waste of a tongue.'];
    case 'friends': {
      const [a, b] = aim.who.map(id => name(v, id));
      return b ? [`${a} and ${b} have kept a seat. The third one’s got a coat on it.`, `${a}’s on one side, ${b}’s on the other, and there’s a draught.`]
        : a ? [`${a}’s kept a seat. The other two are empty.`, `It’s ${a}, and two empty chairs.`]
        : ['Three empty chairs.', 'There’s nobody on either side.'];
    }
    case 'receipt': {
      if (!Object.hasOwn(aim, 'chance')) return ['It’s still owing.', 'It’s still owing.'];
      return chance ? [`There was a night for it, on show ${chance}. It went by.`, `It’s still owing. Show ${chance} was the night for it.`]
      : [`${name(v, aim.target)} was never on the right end of it.`,
        'It’s still owing. There was never a night for it.'];
    }
    case 'house': return [`${n ? n + ' of them' : 'None of them'}. All right isn’t what people talk about.`,
      `${n ? n + ' of them' : 'None of them'}. They went home talking about the parking.`];
    case 'unseen': {
      const did = tricks(aim, true);
      return n ? [`${n} of the four. That leaves ${tricks(aim, false)}.`, `${did[0].toUpperCase() + did.slice(1)}. ${n} of the four isn’t a career.`]
        : ['None of the four. It’s a clean record, by accident.', 'None of the four. It isn’t a career.'];
    }
  }
}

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
  if (!aim.done) return missed(v, aim);
  const town = aim.show ? TOWNS[v.show === aim.show ? v.card.town : v.end?.aimTowns?.[aim.show]]?.n : '';
  const [first, second, third] = aim.key === 'friends' ? aim.who.map(id => name(v, id)) : [];
  switch (aim.key) {
    case 'loudest': return ['They were still shouting it in the car park.', 'You could hear it from the road.'];
    case 'money': return [`$${aim.n}, and nobody’s waiting for any of it.`, `$${aim.n}, all of it folded the same way.`];
    case 'clean': return ['Six shows, and not one lie.', 'Everything that was said was so.'];
    case 'silver': return [`${aim.n} lies, and nobody ever stood up and said so.`, `${aim.n}. Every one of them was believed by somebody.`];
    case 'friends': return [`${first}, ${second} and ${third} have kept a seat.`, `There’s ${first} on one side, ${second} on the other, and ${third} leaning over.`];
    case 'receipt': return [`One, two, three, at ${town}. Both of them remember it.`, `It was at ${town}. It’s paid.`];
    case 'house': return [`${aim.n} of them. People have started saying that they were there.`, `${aim.n} of them, and one or two people cried.`];
    case 'unseen': return ['The referee, a trick, the cards and the belt. You’re the first to hear about it.', 'All four, and nobody saw a thing.'];
  }
}

export function aimResults(v) {
  const used = new Map();
  const previous = new Map();
  const lines = new Set();
  const reasons = new Set();
  const ids = (v.end?.table || []).map(({ id }) => id).filter(id => v.end.aims?.[id]);
  // Give the viewer first claim on the story line, then put the rows back in standings order.
  const found = Object.fromEntries([...ids].sort((a, b) => (b === v.seat) - (a === v.seat)).map(id => {
    const aim = v.end.aims[id];
    const won = id === v.end.winner;
    const title = won ? (aim.done ? 'A major victory' : 'A victory') : (aim.done ? 'A minor victory' : 'A defeat');
    const [label, reason] = aimWords(v, aim);
    const key = `${aim.key}:${aim.done}`;
    const times = used.get(key) || 0;
    const [, status] = aimStatus(v, aim);
    const progress = aim.key === 'money' ? `$${aim.n} in hand. $${aim.owing} owing.` : status;
    const prose = resultWords(v, aim)[v.shelf || 0];
    const summary = `${label} · ${name(v, id)} · ${aim.done ? 'Done' : 'Missed'}`;
    const candidates = times === 0 ? [prose, progress] : times === 1 ? [progress, prose] : [];
    const line = candidates.find(candidate => !lines.has(candidate)) || summary;
    used.set(key, times + 1);
    lines.add(line);
    return [id, { id, title, reason, line }];
  }));
  return ids.map(id => {
    const aim = v.end.aims[id];
    const key = aim.target ? `${aim.key}:${aim.target}` : aim.key;
    const above = previous.get(key);
    const needed = above ? `It needed the same as ${name(v, above)}’s.`
      : NEED[aim.key].replace('{T}', () => name(v, aim.target));
    previous.set(key, id);
    const row = found[id];
    const reason = reasons.has(row.reason) ? `${name(v, id)} · ${row.reason}` : row.reason;
    reasons.add(row.reason);
    return { ...row, reason, needed };
  });
}
