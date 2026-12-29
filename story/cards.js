import { cardFoldOdds, cardKnow } from '../rules/cards.js';
import { PLUS } from '../rules/plus.js';
import { fill, N, num, obj, turn, WHO } from './people.js';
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
  silk: [
    ['Silk’s smiling too much.', 'Silk gives the cards the smile he uses on the door.', 'Silk puts on the photograph smile, though nobody’s got a camera.', 'Silk beams at the box like it’s just bought him supper.'],
    ['Silk’s gone quiet.', 'Silk stops talking halfway through a word.', 'For once Silk hasn’t got a remark ready.', 'Silk shuts his mouth and leaves the talking to the rest of the table.']
  ],
  dutch: [
    ['Dutch nudges somebody’s boot under the box.', 'There’s a scrape under the box. Dutch has moved a boot.', 'Dutch shifts both heels until one of them finds a leg of the box.', 'Dutch taps the toe of his boot against the boards twice.'],
    ['Dutch has dropped a card. He’s a while finding it.', 'A card goes down by Dutch’s feet. He reaches for it without looking.', 'Dutch lets a card slip off his knee and takes his time fetching it.', 'One of Dutch’s cards slides to the floor. He bends low to pick it up.']
  ],
  birdie: [
    ['Birdie’s rolled her sleeves down.', 'Birdie gives both cuffs a tug.', 'Birdie buttons her cuffs before she touches her stake.', 'Birdie straightens the edge of her jacket over her wrists.'],
    ['Birdie’s counting under her breath.', 'Birdie counts quietly enough for you to miss a number.', 'Birdie’s lips move while she looks over the table.', 'Birdie keeps a low tally to herself while the stakes go in.']
  ],
  chip: [
    ['Chip asks what beats what.', 'Chip wants to hear the order of hands again.', 'Chip checks whether three of a kind beats a run.', 'Chip leans over to ask which suit comes highest.'],
    ['Chip’s stopped asking what beats what.', 'Chip puts his hand up as if to ask, then puts it down.', 'Chip doesn’t ask a single question about the rules.', 'Chip stares straight at his hand without bothering the dealer.']
  ],
  matron: [
    ['The Matron cracks her knuckles, one at a time.', 'The Matron does her knuckles in order.', 'The Matron works her way across both hands, joint by joint.', 'The Matron presses each finger until it clicks.'],
    ['The Matron hasn’t looked at her cards. She’s looking at yours.', 'The Matron’s eyes are on your hand. Hers is still on the box.', 'The Matron leaves her own three face down and watches you read yours.', 'The Matron studies the backs of your cards instead of her own.']
  ],
  vic: [
    ['Vic cuts the pack twice.', 'Vic lifts half the pack, and then half of it again.', 'Vic takes a second cut before the dealer can reach the cards.', 'Vic squares the pack and splits it twice with one hand.'],
    ['Vic tells a long story while he deals.', 'Vic’s still telling the story when the last card goes down.', 'Vic starts on a town from fifteen years ago and doesn’t hurry it.', 'Vic talks right through the deal about a promoter who never paid.']
  ],
  colt: [
    ['Colt’s gone red.', 'Colt’s ears are the colour of his socks.', 'Colt’s neck has gone bright pink above his collar.', 'Colt’s face gives away the heat in the room.'],
    ['Colt’s holding his cards the wrong way round. You can see all of them.', 'You can see Colt’s whole hand, and there’s nothing in it.', 'Colt tilts his fan so far forward that everybody can read the pips.', 'Colt’s cards face the table instead of Colt. Not one of them matches.']
  ],
  ox: [
    ['Ox is holding his cards in both hands, as if they might fly off.', 'Ox has a hand on each end of his cards.', 'Ox grips the three cards between his thumbs like a steering wheel.', 'Ox keeps both big palms cupped tight round his hand.'],
    ['Ox says sorry, and puts another dollar in.', 'Ox puts in a dollar more and apologises to the box.', 'Ox begs everybody’s pardon and slides an extra coin forward.', 'Ox murmurs sorry before adding another note to the middle.']
  ],
  presidente: [
    ['El Presidente hasn’t picked his cards up. “I know what they are,” he says.', '“I don’t need to look,” says El Presidente. He leaves his cards face down.', 'El Presidente rests one finger on his unopened hand. “Sufficient,” he announces.', 'El Presidente lets his cards lie untouched. “Fortune knows my address,” he says.'],
    ['El Presidente bets before they’ve been dealt.', 'El Presidente puts his money down before the dealer’s picked the pack up.', 'El Presidente pushes his stake into the middle while the pack’s still being shuffled.', '“I am already in,” says El Presidente, setting his money down ahead of the deal.']
  ]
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
const CAUGHT_MORE = [
  'They get their stakes back. {X} puts {his} down in front of you.',
  'Nobody speaks while {X} pushes the spare card across the wood and hands over {his} stake.',
  '{X} doesn’t wait for an argument. The stakes come back and {X}’s money lands beside yours.',
  'The table goes still. {X} pays you out and lets the pack drop to the floor.',
  'You point at the extra card before {X} can shift it. {He} throws {his} stake your way.',
  '{X} folds the spare card in half, drops it in the bin, and slides {his} money over.',
  'Everybody reaches for their own stake. {X} leaves {his} where you can reach it.',
  '{X} doesn’t deny it this time. {He} counts your share out and stands up.'
];
const PRES_WRONG = [
  'He has nothing. “I was about to win,” he says, and nobody doubts him.',
  'El Presidente spreads three low cards like a royal flush. “You interrupted a masterpiece,” he says.',
  'There isn’t a pair in it. “Strategy requires courage,” says El Presidente, collecting the stakes.',
  'El Presidente lays down three mismatched cards with great dignity. “Even destiny needs a moment,” he says.'
];
const OUTCOMES = {
  won: [
    'You turn them over. Nobody says well done. {A} says “again”, which is the same thing.',
    'You take the pot. {A} is already counting the pack again.',
    'Your hand holds. {B} slides the middle across without looking up.',
    '{A} turns {his} cards face down and lets you clear the box.',
    'Nothing at the table beats it. You fold the notes once and put them away.',
    '{B} looks at your three, then at {his} own, and pushes the stake over.',
    'You sweep the box clean while {A} checks whether the pack’s all there.',
    'Everybody drops their hands onto the pile. You take what’s in the centre.'
  ],
  lost: [
    '{X} had it all along. {He} shows you, slowly, one at a time.',
    '{X} collects the money without getting up.',
    '{X} lays down a better pair and pulls the pot towards {him}.',
    'You turn yours over first. {X} beats it by one card and says nothing.',
    '{X} waits until everybody’s shown, then puts the winning hand on top.',
    '{X} squares the notes neatly before slipping them into a pocket.',
    'Your hand comes up short. {X} clears the middle in one sweep.',
    '{X} shows the high card, nods once, and gathers the stakes.'
  ],
  lostCheat: [
    '{X} wins it. {He} wins the next one as well, and the one after that.',
    '{X} takes the pot. {He} keeps the chair nearest the box.',
    '{X} turns over just enough to beat you and gathers the middle.',
    '{X} wins with the last card {he} shows, and offers to deal the next.',
    'The pot goes to {X}. {He} doesn’t bother counting it.',
    '{X} has the exact card {he} needed, and takes the box clean.',
    '{X} drags the stakes in and tells the table there’s plenty of time left.',
    '{X} beats the table by a hair and leaves the pack right by {his} elbow.'
  ],
  wrong: [
    '{X} turns them over, one at a time. It’s a bad hand, and an honest one. Everybody looks at it, and then everybody looks at you.',
    '{X} leaves {his} cards where they are, so you can have another look.',
    '{X} spreads three plain cards across the box and waits for an apology you haven’t got.',
    'There’s nothing hidden in {X}’s hand. The rest of the table stops looking at {him} and looks at you.',
    '{X} turns {his} pockets out as well, just to make the point, then takes the money.',
    'Three honest cards sit on the wood. {X} lets the silence do the work.',
    '{X} shows the backs and the fronts. Nobody at the box is on your side now.',
    'Not a mark on them. {X} gathers the pot and doesn’t take {his} eyes off you.'
  ],
  folded: [
    'One after another, they put them down. You don’t show them what you had. You don’t show anybody, ever.',
    'The last of them puts the cards down. You can take the money without turning yours over.',
    'Nobody fancies it. Three hands hit the wood and the middle is yours.',
    '{A} shakes {his} head first, and the other two follow. You bury your cards in the pack.',
    'They all step out before you have to show a single face.',
    'The table folds round to you. You take the notes and keep your hand to yourself.',
    '{B} lays {his} cards down, then {A} does the same. Nobody asks to see yours.',
    'Not one of them calls. You collect the stakes and leave them guessing.'
  ],
  raised: [
    '{A} says, “Go on, then.” You go on, then. It’s {n} dollars, and most of it’s warm.',
    'You leave {A} the box and take the {n} dollars.',
    '{A} calls your raise and immediately wishes {he} hadn’t. You count out {n} dollars.',
    'You lay the winning hand down for {n} dollars. {A} stares at the wood.',
    'The call goes your way. {n} dollars comes back across the crate.',
    '{A} matches you and comes up short. You pocket all {n} dollars.',
    'Your hand holds against the call. You clear {n} dollars off the top.',
    '{A} flips {his} cards first and groans. You gather the {n} dollars before anybody moves.'
  ],
  debt: [
    '“I’ll see you,” says {X}. It’s the worst thing that anybody’s said to you all day. {He} writes it down for you, and spells your name right.',
    '{X} turns the paper round so you can read what you owe.',
    '{X} beats your raise without blinking and notes the figure on a matchbook.',
    'Your raise runs straight into {X}. {He} folds the slip with your debt inside {his} wallet.',
    '{X} calls you down and wins. {He} asks when you’re expecting to be flush.',
    'That was the wrong table to raise. {X} takes a pencil out and puts your name beside the sum.',
    '{X} wins the hand and tells you the rate isn’t friendly.',
    '{X} beats you clean and taps the pencil against the box. You’re on the hook now.'
  ]
};
const LISTEN_INTRO = [
  'You put them down and watch. {A} says something to {B} while the money goes round.',
  'You fold early and lean back. {A} starts talking to {B} over the shuffle.',
  'You drop out and keep your ears open. {A} leans towards {B} as the pot gets counted.',
  'You slide your hand back to the dealer. {A} forgets you’re sitting there and mutters to {B}.',
  'You leave the cards face down and watch the table. {A} drops {his} voice for {B}.',
  'You give up the stake and sit still. While the cards go back in, {A} has a word with {B}.',
  'You push your three into the discard pile. {A} talks straight across you to {B}.',
  'You stay out of the showdown and listen. {A} fills {B} in while nobody’s supposed to be paying attention.'
];
const LISTEN_CHEAT = [
  'It’s {tell}. It’s always been {tell}.',
  'Now you see it: the tell is {tell}.',
  'You catch {X} at it clean: {tell}.',
  'Watching from the edge makes it plain: {tell}.',
  'There it is, right under the bulb: {tell}.',
  'With no hand of your own to worry about, you spot {tell} straight away.',
  'You spot the whole move once you’re out of the pot: {tell}.',
  'Nobody else notices {tell}, because they’re still looking at their own cards.'
];
const LISTEN_HONEST = [
  '{X} only does it when {he}’s losing. {He} had an honest hand.',
  '{X} wasn’t pulling anything. That was a straight deal.',
  'Nothing crooked from {X}. Just nerves and three ordinary cards.',
  '{X} played it clean from start to finish.',
  'No sleight of hand from {X}. Just a habit.',
  '{X} kept {his} hands where everybody could see them. Nothing up to no good.',
  'False alarm on {X}. The cards were as honest as the room gets.',
  '{X} didn’t touch a thing {he} shouldn’t have.'
];
const LISTEN_PRES = [
  'He tells the dealer to remember how he does it.',
  'El Presidente nods with satisfaction at an ordinary hand and instructs the table to take notes.',
  'Nothing crooked from El Presidente. He simply expects the cards to obey.',
  'El Presidente plays straight and explains afterwards that the pack respects him.'
];
const f = (t, q, x = q.x) => fill(
  t.replaceAll('{A}', obj(q.players[0])).replaceAll('{B}', obj(q.players[1])).replaceAll('{C}', obj(q.players[2])),
  { X: x, n: num(q.take) });
export function cardTable(S, id, q) {
  const known = q.players.filter(x => cardKnow(S, id, x) !== null);
  return [
    f(TABLE[q.index], q),
    !q.playedBefore && 'Nobody’s going to tell you the odds in here. Watch what they do.',
    known.length && known.map(x => `You know about ${obj(x)} and ${ABOUT[x][cardKnow(S, id, x)]}. <em>Something up the sleeve</em>.`).join(' ')
  ].filter(Boolean);
}
export function cardHand(q) {
  return [HANDS[q.rank][q.index % HANDS[q.rank].length], turn(TELLS[q.x][q.habit], q.version), ROOM[q.index]];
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
export function cardResult(S, q) {
  const n = q.repeat || 0;
  if (q.answer === 'listen') {
    const i = q.listenN ?? n;
    const heard = q.cheat ? f(turn(LISTEN_CHEAT, i), q).replaceAll('{tell}', ABOUT[q.x][q.habit])
      : q.x === 'presidente' ? turn(LISTEN_PRES, i) : f(turn(LISTEN_HONEST, i), q);
    const talk = rumourText(S, q.players[0], q.fact);
    return [f(turn(LISTEN_INTRO, n), q, q.players[0]), heard, talk && talk.replace(/\.?$/, '.')].filter(Boolean);
  }
  if (q.answer === 'caught') return [q.caught ? f(turn(CAUGHT_MORE, q.caughtRepeat ?? (n - 1)), q) : CAUGHT[q.x]];
  if (q.answer === 'wrong' && q.x === 'presidente') return [turn(PRES_WRONG, q.presWrong ?? n)];
  const who = q.creditor || (q.answer === 'lost' ? q.winner : q.x);
  return [f(turn(OUTCOMES[q.answer], n), q, who)];
}
