import { N, obj, fill } from './people.js';
import { aim } from './start.js';
import { PART } from './moves.js';
import { partner, CAR, room } from '../rules/table.js';
import { trip } from '../rules/car.js';
import { isHurt } from '../rules/state.js';

export const letters = {
  vic: ['Vic gives you the spare key. It’s on a little silver shoe.', 'His wife’s written his retirement speech. He found it looking for stamps. “I put it back.”', '“You get to decide when you tell them,” says Vic. “I hope I do too.”'],
  silk: ['Silk pays for the lamp when you check in. He’s broken the switch before.', '“I can’t sleep with the light off.” He waits for you to laugh.', 'Silk turns the lamp towards the wall so that you can sleep.'],
  colt: ['Colt wants you to sign something. It takes him a week to get it out.', 'A ticket stub. Your name, in the little print. “First time I ever saw a show.”', 'Colt puts the stub back in his wallet. “I never knew any of that.”'],
  birdie: ['Birdie keeps a book of promises. Your page has a corner turned down.', '“Since January,” she says. “Want me to read yours out?”', 'Birdie shuts the book. “That doesn’t go in.”'],
  ox: ['Ox has to stop at the post office before it shuts.', 'Half his pay goes to a man he hurt once. The man sends a card at Christmas.', '“I know,” says Ox. He misses the turn and drives on.'],
  presidente: ['El Presidente posts a letter. “There must be a record of my visit.”', 'A letter from every town. “I cannot discuss the contents.” He stamps it with a little seal.', '“This conversation is closed to the press.” He folds the newspaper and puts it on the back seat.'],
  rev: ['Rev wants to know if you’d come to his funeral.', 'He wants to know who else would come. He’s got as far as the second pew.', '“Now there’s something to take to the grave.” He moves you up a row.'],
  dutch: ['Dutch laughs all the way to the first set of lights. You haven’t spoken yet.', '“It’s quiet otherwise,” says Dutch.', 'For the rest of the way he lets it be quiet.'],
  matron: ['The Matron watches you get out of the car. “Again, please.”', '“I can tell by the way you put your feet down. I was waiting for you to say.”', 'She stops checking her watch. You get all the time you need.'],
  chip: ['Chip knows the name of every breed of dog on the forecourt.', '“I wanted to be a vet.” Nobody ever asked him.', '“You know,” says Chip, “I nearly told you something ordinary.”']
};
const road = [
  'You wake up in the passenger seat. The radio’s still on the station you picked.',
  'The woman at the counter gets two cups out as soon as she sees the car.',
  'You’ve got a key each now. Neither of you has the one for the boot.',
  'The glass steams up. Two names scratched in it, on the inside.',
  'A lorry flashes to let you in. You both put a hand up.',
  'There’s a diversion. You know the long way round by now.'
];
export function fact(q) {
  const word = q.k === 'aim' ? aim(q.agenda)[1] : q.k === 'report' ? 'Hurt, ' + PART[q.part]
    : q.k === 'pills' ? 'Pills in the glove box' : q.k === 'lie' ? 'Lied to ' + obj(q.on) + ' about ' + obj(q.about)
    : 'Ran ' + obj(q.on) + ' down to the booker';
  return 'Show ' + (q.when || q.date) + ' · ' + word;
}
export function carLine(S,x) {
  const y = partner(S,x);
  return y ? y === 'you' ? 'Rides with you' : 'With ' + obj(y) : '';
}
export const sleeping = S => partner(S) ? N(partner(S)) + ' pays half the room. Your share is $' + room(S,'motel') : '';
export function words(S) {
  const t = S.trips?.at(-1), x = S.night.mate, s = S.stopped, say = text => fill(text, { X:x });
  if (S.car === 'offer') return ['Same car?', [say('“We’ve done this twice,” says {X}. “Shall we make it a regular thing?”'), 'Half the petrol. Half the room. If somebody wants paying back, either of you will do.']];
  if (S.car === 'police') return ['The police', [say('A torch at the window. “Open the glove box.”'), s.owner === 'you' ? say('The pills are yours. They ask {X} whose they are.') : say('The pills are {his}. They ask you whose they are.')]];
  if (S.car === 'result') return ['The police', [N(s.by) + (s.k === 'quiet' ? ' said nothing.' : ' said, “' + (s.k === 'mine' ? 'Mine.' : 'They’re not mine.') + '”'), s.misses ? N(s.misses) + ' will miss the next show.' : 'They let you both go.']];
  if (S.car === 'parted') return ['The spare key', [say('“It could only have been you.” {He} leaves the key on the counter. The whole room hears it.')]];
  return ['In the glove box', [[...letters[x], ...road][t.rides-1], t.seen === S.show && 'Somebody saw you together. Word down two.', t.box.some(q => q.who === x) && 'You know about ' + obj(x), ...t.box.filter(q => q.who === x).map(fact), t.box.some(q => q.who !== x) && N(x) + ' knows about you', ...t.box.filter(q => q.who !== x).map(fact)].filter(Boolean)];
}
export function option(S,k) {
  const a = { yes:'Keep the seat', no:'Just tonight', onward:'Carry on', watch:'Wait for the answer', mine:'“Mine.” You miss a show', theirs:'“Theirs.” They miss a show', quiet:'Say nothing. ' + CAR.quiet*100 + '% you both go' };
  if (a[k]) return [a[k]];
  const q = trip(S).box[k];
  const who = q.on ? obj(q.on) : q.k === 'report' && isHurt(S,q.who,q.part) ? 'the doctor' : 'the booker';
  return ['Tell ' + who, fact(q) + ' · Ends the partnership'];
}
