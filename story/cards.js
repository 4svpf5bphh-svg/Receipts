import { cardFoldOdds, cardKnow } from '../rules/cards.js';
import { PLUS } from '../rules/plus.js';
import { SHOWS } from '../rules/table.js';
import { fill, N, num, obj, WHO } from './people.js';
import { rumourText } from './talk.js';

const TABLE = [
  'They’ve turned a ring box over and put a light on it. {A}, {B} and {C} have left a space. It might be for a coat.',
  'Nobody looks up. {A} moves a boot off the crate that you’d be sitting on. That’s an invitation.',
  'There’s a rule about playing before a show. {A}’s reading it out, and {B}’s dealing.',
  '{C} says eleven dollars is nothing. {B} puts it on the box.',
  '{A} puts a pile of change on the box. {B} makes room for it with one hand.',
  'Somebody’s brought a cushion. {C}’s sitting on it and has another one under the box.',
  '{B} counts the chairs. {A} finds another one behind the curtain.',
  'They’ve put a blanket on the box. {C} keeps pulling it straight.'
];
const HANDS = [
  ['You’ve got nothing, in three suits.', 'It’s the sort of hand that you’d give back.', 'There’s nothing in it but the paper.', 'You put the worst one on top. It makes little difference.', 'You look for a pair. There isn’t one.', 'Three cards and nothing you’d show.', 'You look at the faces, then at the backs. The backs are better.', 'You wouldn’t swap any two of these for a seat on the bus.'],
  ['You’ve got a fair hand.', 'You’ve got two of something, and it isn’t a bad something.', 'Two of them go together. The third might as well be a ticket.', 'You’d sit in with these, if you hadn’t already.', 'Two of the three are worth a look.', 'There’s a pair in it. It might get you home.', 'You can go one more turn with this.', 'You’ve got enough to wait for somebody else.'],
  ['You’ve got a good hand. You try to look like somebody who hasn’t.', 'You count it twice, because it’s better than you are.', 'You put them down before anybody sees your face.', 'You’d keep these even if they let you draw.', 'You bring the three closer together. That’s a hand.', 'The best one goes in the middle. You know where it is.', 'You could do something with this.', 'There’s enough here to keep both elbows on the box.']
];
const ROOM = [
  'The light swings a bit. Somebody’s trying the ropes, upstairs.',
  'Rev’s in the corner with a book. He hasn’t turned a page since you sat down.',
  'There’s a moth. It’s having a better night than most of you.',
  'Somebody’s put a dollar in with a telephone number on it.',
  'The floor’s cold through your socks.',
  'One leg of the box is standing on yesterday’s paper.',
  'There’s a radiator behind you. It’s cold at both ends.',
  'Somebody’s turned the clock to the wall.'
];
const TELLS = {
  silk: [['Silk’s smiling too much.', 'Silk gives the cards the smile he uses on the door.'], ['Silk’s gone quiet.', 'Silk stops talking halfway through a word.']],
  dutch: [['Dutch nudges somebody’s boot under the box.', 'There’s a scrape under the box. Dutch has moved a boot.'], ['Dutch has dropped a card. He’s a while finding it.', 'A card goes down by Dutch’s feet. He reaches for it without looking.']],
  birdie: [['Birdie’s rolled her sleeves down.', 'Birdie gives both cuffs a tug.'], ['Birdie’s counting under her breath.', 'Birdie counts quietly enough for you to miss a number.']],
  chip: [['Chip asks what beats what.', 'Chip wants to hear the order of hands again.'], ['Chip’s stopped asking what beats what.', 'Chip puts his hand up as if to ask, then puts it down.']],
  matron: [['The Matron cracks her knuckles, one at a time.', 'The Matron does her knuckles in order.'], ['The Matron hasn’t looked at her cards. She’s looking at yours.', 'The Matron’s eyes are on your hand. Hers is still on the box.']],
  vic: [['Vic cuts the pack twice.', 'Vic lifts half the pack, and then half of it again.'], ['Vic tells a long story while he deals.', 'Vic’s still telling the story when the last card goes down.']],
  colt: [['Colt’s gone red.', 'Colt’s ears are the colour of his socks.'], ['Colt’s holding his cards the wrong way round. You can see all of them.', 'You can see Colt’s whole hand, and there’s nothing in it.']],
  ox: [['Ox is holding his cards in both hands, as if they might fly off.', 'Ox has a hand on each end of his cards.'], ['Ox says sorry, and puts another dollar in.', 'Ox puts in a dollar more and apologises to the box.']],
  presidente: [['El Presidente hasn’t picked his cards up. “I know what they are,” he says.', '“I don’t need to look,” says El Presidente. He leaves his cards face down.'], ['El Presidente bets before they’ve been dealt.', 'El Presidente puts his money down before the dealer’s picked the pack up.']]
};
const ABOUT = {
  silk: ['the smile', 'Silk going quiet'],
  dutch: ['the boots', 'the card on the floor'],
  birdie: ['the sleeves', 'the counting'],
  chip: ['the questions', 'the silence'],
  matron: ['the knuckles', 'watching your cards'],
  vic: ['the two cuts', 'the long story']
};
const CAUGHT = {
  silk: 'There are five cards in Silk’s hand, and there should be three. “They stick,” he says.',
  dutch: 'There’s an ace in the top of Dutch’s boot. He looks at it as if it’s come to him for help.',
  birdie: 'It’s a king, and it was up her sleeve. “He was cold,” says Birdie.',
  chip: 'Chip’s been marking them. He’s used a biro.',
  matron: 'She doesn’t argue. She puts the cards down, and the other two, and then her hands flat on the box.',
  vic: '“Thirty years,” says Vic, “and nobody’s ever asked.” He sounds nearly pleased.'
};
const f = (t, q, x = q.x) => fill(t, { X: x, n: num(q.take) })
  .replaceAll('{A}', N(q.players[0])).replaceAll('{B}', N(q.players[1])).replaceAll('{C}', N(q.players[2]));
export function cardTable(S, id, q) {
  const known = q.players.filter(x => cardKnow(S, id, x) !== null);
  return [
    f(TABLE[q.index], q),
    !q.playedBefore && 'Nobody’s going to tell you the odds in here. Watch what they do.',
    known.length && known.map(x => `You know about ${N(x)} and ${ABOUT[x][cardKnow(S, id, x)]}. <em>Something up the sleeve</em>.`).join(' ')
  ].filter(Boolean);
}
export function cardHand(q) {
  const variants = TELLS[q.x][q.habit];
  const habit = variants[q.version % variants.length];
  return [HANDS[q.rank][q.index % HANDS[q.rank].length], q.version < variants.length ? habit : `${habit.slice(0, -1)}${q.version === variants.length ? ' as the money goes in' : ' before the dealer looks up'}.`, ROOM[q.index]];
}
export function cardLabel(S, id, q, k) {
  const x = WHO[q.x], c = PLUS.cardGame;
  return {
    straight: ['Play it straight', 'A fair hand, if it’s a fair game'],
    call: [`“Turn your cards over, ${obj(q.x)}.”`, `Right, and it’s ${x.his} money. Wrong, and ${x.he}’ll remember it`],
    credit: ['Raise, on credit', `${Math.round(100 * cardFoldOdds(S, id))}% they all fold. You could owe somebody $${q.stake * c.debt}`],
    listen: ['Fold and listen', `Lose the $${q.stake}. People talk when they’re counting`]
  }[k];
}
const LATER = {
  won: 'You take the pot. {A} is already counting the pack again.',
  lost: '{X} collects the money without getting up.',
  lostCheat: '{X} takes the pot. {He} keeps the chair nearest the box.',
  caught: 'They get their stakes back. {X} puts {his} down in front of you.',
  wrong: '{X} leaves {his} cards where they are, so you can have another look.',
  folded: 'The last of them puts the cards down. You can take the money without turning yours over.',
  raised: 'You leave {A} the box and take the money.',
  debt: '{X} turns the paper round so you can read what you owe.'
};
export function cardResult(S, q) {
  const date = SHOWS[q.show - 1].date;
  if (q.repeat && q.answer !== 'listen' && !(q.answer === 'wrong' && q.x === 'presidente'))
    return [f(LATER[q.answer], q, q.creditor || (q.answer === 'lost' ? q.winner : q.x)) + ` They’ll remember this on ${date}.`];
  if (q.answer === 'listen') {
    const heard = q.cheat ? `It was ${ABOUT[q.x][q.habit]}.` :
      q.x === 'presidente' ? 'He tells the dealer to remember how he does it.' : `${N(q.x)} had an honest hand.`;
    const talk = rumourText(S, q.players[0], q.fact);
    return [f(q.repeat ? `You put the hand down. {A} asks {B} who’s on the bill for ${date}.` : 'You put them down and watch. {A} says something to {B} while the money goes round.', q),
      q.repeat ? `${heard} Then you hear what’s on their minds. ${talk}.` : heard,
      !q.repeat && talk && talk.replace(/\.?$/, '.')].filter(Boolean);
  }
  if (q.answer === 'caught') return [CAUGHT[q.x]];
  if (q.answer === 'wrong' && q.x === 'presidente') return [q.repeat ? `“I was saving the best hand for ${date},” he says. He hasn’t looked at the calendar.` : 'He has nothing. “I was about to win,” he says, and nobody doubts him.'];
  if (q.answer === 'wrong') return [f('{X} turns them over, one at a time. It’s an honest hand. Everybody looks at it, and then everybody looks at you.', q)];
  const words = {
    won: 'You turn them over. Nobody says well done. {A} says “again”, which is the same thing.',
    lost: '{X} had it all along. {He} shows you, slowly, one at a time.',
    lostCheat: '{X} wins it. {He} wins the next one as well, and the one after that.',
    folded: 'One after another, they put them down. You don’t show them what you had. You don’t show anybody, ever.',
    raised: '{A} says, “Go on, then.” You go on, then. It’s {n} dollars, and most of it’s warm.',
    debt: '{X} writes it down for you, and spells your name right.'
  };
  return [f(words[q.answer], q, q.creditor || (q.answer === 'lostCheat' ? q.x : q.winner))];
}
