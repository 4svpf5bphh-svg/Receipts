// The booker is “he”, and he’s the crook. The owner is “she”, and nobody sees her until New Year’s Night.
import { T } from '../rules/table.js';
import { the, lastNight, when } from './calendar.js';
import { N, Poss, and, cap, he, him, num, obj, poss, v } from './people.js';

const D = (day) => cap(the(day));
// The only time that he asks. night is the one with a ring round it.
export const calledIn = (night) => [
  'He shuts the door, and tries the handle. “You’re the only one that I’m asking,” says the booker.',
  '“The National would like this company gone by ' + when('New Year', 'Easter') + '. There’s a desk in it for me. There’s fifty dollars in it for you.”',
  'He turns his diary round. ' + D(night) + ' has a ring round it. “I’d like that one to go wrong.”'
];
export const ifYouSign = (night) => [
  '$' + T.sign + ', now, in your hand.',
  'Once ' + the(night) + ' has gone wrong, you can ring the National from the garage. They’ve got one job. The first of you to ring gets it, and drives off with whatever’s in the car.',
  'Anybody who signed and is still here on ' + lastNight() + ' is read out, and finished.'
];
export const signed = (night) => '“It’s nothing personal,” says the booker. You both look at ' + the(night) + '. He blows on the ink, although it’s a biro.';
export const refused = '“I never said it, then,” says the booker. He holds the door for you. “You know where I am.”';
export const signLater = (night) => '“I kept your page,” says the booker. ' + D(night) + ' has a ring round it. The pen’s already on the desk.';
// He has changed his mind about which night, because yours came off.
export const renamed = (night, away) => away ? 'There’s a message for you, on the back of a menu. “That one went very well,” it says. ' + (night ? '“Let’s say ' + the(night) + '.”' : '“That was the last of them.”') + ' Nobody has signed it.' : (night ? 'The booker stops you in the corridor. “That one went very well,” he says. He doesn’t sound pleased. “Let’s say ' + the(night) + '.”' : 'The booker walks past you in the corridor. There aren’t any nights left to go wrong. He doesn’t look up.');

export const slate = {
  lend: 'He counts it out twice, and gives you the second pile. “We’re friends,” says the booker. “Friends ask each other for things.”',
  terms: '$' + T.slate.advance + ' at a time. He won’t ask for interest. He’ll ask for a favour, and if you say no you owe it at the door.',
  paid: 'He crosses your name out with a ruler. “I’ll miss you,” says the booker.',
  called: (n) => '“That’s a shame,” says the booker. Your name moves from one page to another. You owe $' + n + ' at the door now.',
  done: 'He tears your page out and gives it to you. “We never spoke,” says the booker. He has said that to you before.'
};
// Two things that he says, and what you'd be agreeing to.
const wants = {
  hurt: (q) => ['“You’re in there with ' + obj(q.who) + ' tonight,” says the booker. “I’d like ' + him(q.who) + ' to miss tomorrow.”', 'Land on ' + obj(q.who) + ' badly tonight'],
  stop: () => ['“You’ve got the shirt tonight,” says the booker. “People get hurt in main events. I’d hate you to let one go on too long.”', 'Stop the main event tonight'],
  long: () => ['“There’s a very pretty way round by the coast,” says the booker. He’s looking at the truck keys. “Take your time.”', 'Take the truck the long way round'],
  tell: (q) => ['“Tell ' + obj(q.who) + ' that ' + obj(q.about) + ' means to hurt ' + him(q.who) + ',” says the booker. “It might even be true.”', 'Tell ' + obj(q.who) + ' that ' + obj(q.about) + ' means to hurt ' + him(q.who)]
};
export const favour = (q) => [wants[q.kind](q)[0], 'He straightens your page in his book. You owe him $' + q.owe + '.'];
export const favourAsk = (q) => wants[q.kind](q)[1];

// The one telephone call that anybody makes to the owner. She has a case opened in the morning, in front of everybody.
export const ring = [
  'Every wrestler who ever lost two in a row has rung her to say that the booker’s a crook. She’ll listen to one thing, once. Whose case is packed?',
  'It’s opened in front of everybody in the morning. If it’s packed, they’re caught, you’re trusted more, and she sends you $' + T.reward + '. If it isn’t, or they can prove that they’ve been locked out of their own house, you’re the one who rang.'
];
export const rang = (id) => '“Thank you,” says the owner. “I’ll have ' + poss(id) + ' case opened in the morning.” She rings off before your money runs out.';
const open = {
  vic: ['A spare wedding ring.', 'A pen from a building society.', 'Another spare wedding ring.'],
  silk: ['Hair lacquer.', 'More hair lacquer.', 'A birthday card to his mother, already stamped.'],
  colt: ['One clean shirt.', 'The instructions for folding it.', 'A photograph of his first crowd. Both of them.'],
  birdie: ['A spanner.', 'A box of safety pins.', 'A bigger spanner.'],
  ox: ['A tin mug.', 'A newspaper, folded to the crossword.', 'Tuesday’s answers. He hasn’t looked at them.'],
  presidente: ['A spare mask.', 'A smaller mask, for the gear lever.', 'The minutes of a cabinet meeting.'],
  rev: ['A collar.', 'Another collar.', 'A tin of travel sweets, unopened since 1979.'],
  dutch: ['Four odd socks.', 'A rubber chicken.', 'A sandwich, which is older than the chicken.'],
  you: ['Your first programme.', 'Your good shirt.', 'The little bar of soap. You meant to take it home.']
};
const full = {
  vic: ['Four shirts, ironed.', 'His good shoes.', 'The kettle from the kitchen at home.', 'A photograph, face down.'],
  silk: ['Eleven shirts, in tissue paper.', 'Every mirror that he owns.', 'A bus timetable.', 'A postcard, already stamped.'],
  colt: ['Every shirt that he has, folded.', 'His school cap.', 'The lamp from beside his bed.', 'The bulb, wrapped in a sock.'],
  birdie: ['Both pairs of boots.', 'The book.', 'A road map.', 'The curtains.'],
  ox: ['Two coats.', 'A tin mug, wrapped in a towel.', 'A picture of a horse, wrapped in another one.', 'The towel rail.'],
  presidente: ['Six masks, pressed.', 'A flag.', 'The sign off a desk.', 'One drawer from the desk.'],
  rev: ['Seven collars.', 'His winter coat, and his summer one.', 'A Bible from a motel.', 'The other motel’s Bible.'],
  dutch: ['Everything that he owns.', 'Two things that he doesn’t.', 'A frying pan.', 'The egg.'],
  you: ['Everything that you own.', 'It looks like less, on a table.', 'Your good shirt.', 'The little bar of soap.']
};
export const contents = (id, packed) => (packed ? full : open)[id];
export function opened(e) {
  const by = e.by.includes('you') ? 'You rang the owner. ' : e.by.length > 1 ? 'Two people rang the owner last night. ' : N(e.by[0]) + ' rang the owner last night. ';
  return by + Poss(e.who) + ' case is on the table in front of everybody.';
}
export const openedEnd = (e) =>
  e.letter
    ? N(e.who) + ' ' + v(e.who, 'finds', 'find') + ' the solicitor’s letter, and ' + v(e.who, 'passes', 'pass') + ' it round. She’s changed the locks. That’s everything ' + he(e.who) + ' ' + v(e.who, 'owns', 'own') + '. Nobody knows where to look. ' + (e.by.includes('you') ? 'You’re the one who rang.' : 'Then they all look at ' + (e.by.length > 1 ? 'whoever rang.' : obj(e.by[0]) + '.'))
  : e.packed
    ? Poss(e.who) + ' case was packed. ' + N(e.who) + (e.who === 'you' ? ' can’t' : ' can’t') + ' ring the National now, and everybody knows why.'
    : 'It isn’t packed. Everybody finds something else to look at. ' + N(e.who) + ' ' + v(e.who, 'puts', 'put') + ' it all back in, one thing at a time.';
export const reward = (n) => 'There’s an envelope for you from the owner. $' + n + ', and no note.';

// New Year’s Night. The only time that anybody sees her.
// Why she wants two names, and why she wants them before anybody knows.
export const spring = [
  'It’s the owner on the telephone. “I can’t pay people who’ve got nobody to wrestle,” she says. “I need two matches out of each of you, or I can’t have you back.”',
  'The printer shuts at eleven, and the post comes at midnight. If either of the two you pick has signed for the National, that’s your job gone as well.'
];
export const owner = [
  'At a quarter to twelve, a small woman in a big coat walks into the dressing room. She has a letter in her hand. It’s the owner.',
  '“I’ve had this from the National,” she says. “It’s about who belongs to them, from midnight.” She puts her glasses on.'
];
export const nobodySigned = '“Dear Madam,” she reads. She turns it over. She looks inside the envelope. “It’s a bill for the postage,” she says. Nobody signed.';
export const readOut = (names) => '“Dear Madam. From midnight, the following no longer belong to you.”' + (names.length > 1 ? ' There are ' + num(names.length) + ' of them.' : ' There’s one name.');
export const nameRead = {
  vic: '“Victor Marlowe.” Vic nods, as if she’d asked him whether he takes sugar.',
  silk: '“Silk Delacroix.” Silk waits for somebody to clap. He gets his coat.',
  colt: '“Colt.” Colt puts his hand up, and says “Here.”',
  birdie: '“Birdie Vance.” Birdie shuts the book. “Spelt right, at least,” she says.',
  ox: '“Ox.” He stands up. It takes a while, and nobody helps.',
  presidente: '“El Presidente.” He raises one hand, until there’s silence. There already was. “I resign,” he says.',
  rev: '“Rev.” He takes his collar off, and puts it in his pocket.',
  dutch: '“Dutch.” He laughs. Then he sees that nobody else is.',
  you: 'She reads out your name. You’d thought about what your face would do. It doesn’t do that.'
};
// What became of the two names that you wrote down.
export const sheet = (ids, bad) =>
  bad.length
    ? 'You’d put down ' + and(ids.map(obj)) + '. ' + and(bad.map(N)) + (bad.length > 1 ? ' aren’t' : ' isn’t') + ' coming back. She looks at the poster, and then at you. “I’m sorry,” she says. “I did say.”'
    : 'You’d put down ' + and(ids.map(obj)) + '. They’re both still here. “That’s two matches,” she says. “I’ll see you in ' + when('March', 'the summer') + '.”';
export const torn = (id) => 'There’s one more name on it. She tears that bit off, and gives it to ' + obj(id) + '. “You told me yourself,” she says.';
export const both = and;
