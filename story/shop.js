// Mrs Lamb's tin: what she's got, what she says about it, and who went home with it. {X} is whoever won it, and {T} is whoever it happened to.
import { MOVES } from '../rules/moves.js';
import { and, fill, N, names, obj, turn, WHO } from './people.js';
import { MOVE, PART } from './moves.js';
import { STYLE } from './start.js';

export const LAMB = ['Mrs Lamb runs the raffle. This isn’t the raffle.', '“I don’t know where it came from,” says Mrs Lamb. “And nor do you.”', 'Mrs Lamb’s knitting. The tin’s on her knee, underneath it.', '“I never look,” says Mrs Lamb. She has a look round, to see who heard.', 'Mrs Lamb has saved you a chair. She’s saved everybody the same chair.'];
export const RULE = 'This is only here tonight. Put your money in an envelope. She opens them all after the last match, and the most gets it. If it isn’t you, you get your money back.';
export const ENOUGH = ['“You’ve got enough,” says Mrs Lamb. She means the belt. She shuts the tin.', 'The champion doesn’t get an envelope. It’s her rule. Nobody has ever asked what the others are.'];
const what = {
  watch: ['A gold watch', 'The booker’s always wanted one. Give it to him on a night when you’re booked to lose, and you’ll be booked to win. No questions', 'watch'],
  photo: ['An embarrassing photograph', 'Two people, one motel room and no faces. Everybody thinks it’s them. Show it to one wrestler, and they’ll say yes to the next big thing that you ask, and mean it', 'photo'],
  coach: ['A coachload of fans', 'Fifty-three of them, and a driver. Use it on any night: you go up 6 Over, and they’re shouting for you before you’ve done anything', 'coach']
};
// [what it is, what it does, its picture]
export function lotText(S, l) {
  if (l.k === 'bill') return [`${N(l.who)}’s bar bill`, fill('Pay it off, and {he} owes you ${n} instead. {He} might even pay it', { X: l.who, n: l.n }), 'receipt'];
  if (l.k === 'lesson') {
    const m = MOVES[l.move];
    return ['A lesson from a retired champion', `You’d learn ${MOVE[l.move].the}. It’s a finisher, and nobody else will ever be taught it. ${STYLE[m.style].word}. ${m.risk ? `Easy on everything but your ${PART[m.part]}` : 'Safe'}`, 'lesson'];
  }
  return what[l.k];
}
export const looked = (l) => (l.eyes.length ? `${names(l.eyes)} ${l.eyes.length > 1 ? 'have' : 'has'} been to look at it.` : 'Nobody else has been to look at it.');
const YOURS = {
  watch: 'It ticks so loudly that you have to keep it in a sock.', photo: 'You hold it up to the light. It could be any two people, in any motel. You start to wonder if you’ve stayed there.',
  bill: '{T} owes you ${n} now. Nobody’s told {t}.', coach: 'The driver wants to know what time. You tell him that you’ll let him know.'
};
const THEIRS = {
  watch: '{He} hasn’t got a use for it until {he}’s booked to lose.', photo: '{He} has shown it to {T}. {T} owes {him} one now.', bill: '{T} owes {him} ${n} now.',
  coach: 'There’ll be a lot of people shouting for {him} next time.', lesson: 'You’ve missed your chance to learn it.'
};
const SHORT = { watch: 'the gold watch', photo: 'the photograph', bill: 'the bill', coach: 'the coach', lesson: 'the lesson' };
// After the last match. Everybody's envelope gets read out, and that's how you find out what it was worth to them.
export function opened(S) {
  const s = S.sold, mine = s?.bids.find(([x]) => x === 'you');
  if (!s) return null;
  if (!s.to) return { bids: '', h: `Nobody wanted ${SHORT[s.k]}`, t: 'Mrs Lamb puts it back in her bag. It’ll turn up somewhere.' };
  const f = (t) => fill(t.replaceAll('{t}', s.who || s.on ? WHO[s.who || s.on].him : ''), { X: s.to, T: s.who || s.on, n: s.n }).replace(/^./, (c) => c.toUpperCase());
  const won = s.to === 'you', t = won ? (s.k === 'lesson' ? MOVE[s.move].lesson : f(YOURS[s.k])) : s.on === 'you' ? f('{He} shows it to you. It’s a motel room, and there are no faces. It could be you. You owe {him} one.') : s.who === s.to ? f('{He} has bought {his} own bar bill.') : f(THEIRS[s.k]);
  return { bids: `${and(s.bids.map(([x, n], i) => `${i ? obj(x) : N(x)} $${n}`))}.`, h: `${won ? 'You’ve' : N(s.to) + '’s'} got ${SHORT[s.k]}`, t: t + (mine && !won ? ' You’ve had your envelope back.' : '') };
}
export function tinSays(S, s) {
  if (s.k === 'photo') return [fill('{X} looks at it for a long time. “Who took this?” {he} says. Then {he} says, “What do you want?”', { X: s.who })];
  if (s.k === 'dog') return ['Dot says that she doesn’t want a dog. By the time that you’ve shut the door, he’s asleep on her feet.'];
  return ['They come in singing. It’s your name, and it nearly fits the tune. The driver’s got a flag.'];
}
export const hello = (S) => turn(LAMB, S.show);
