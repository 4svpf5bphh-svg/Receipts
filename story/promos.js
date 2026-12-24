// Who said what into the microphone. {X} is somebody else, and can be you, so {X} is never inside the speech marks.
import { N } from './start.js';
import { proof } from './morning.js';
import { fill } from './people.js';
import { hash } from '../rules/dice.js';
import { T } from '../rules/table.js';

const sell = {
  vic: [
    '“I’ve forgotten what I was going to say,” Vic tells them. “Come next time. I’ll have remembered.”',
    '“Twenty-two years I’ve done this,” says Vic, “and I still can’t find my car afterwards. Do come again.”',
    '“If my wife’s in tonight, there’s a seat next to her,” says Vic. “If she isn’t, it’s four dollars.”'
  ],
  silk: [
    '“You’ve looked at me for an hour,” says Silk. “Next time I’ll be wearing something else.” They queue for tickets.',
    '“They asked me to say thank you,” says Silk. “You’re welcome.”',
    'Silk asks the front row who does their hair. Nobody does. “Come next time,” he says. “Sit further back.”'
  ],
  colt: [
    '“Hello,” says Colt. It’s louder than he thought. “We’re on again soon. I’d come. I’ve got to.”',
    'Colt gives them the address of the next hall, and the bus that goes there. “And the bus back,” says Colt.',
    '“I’m going to win one of these,” Colt tells them. They cheer. He turns round to see who’s behind him.'
  ],
  birdie: [
    '“Eight o’clock. Four dollars,” says Birdie. “If you haven’t got it, the fire door sticks.”',
    '“They said nobody would pay to watch a woman,” says Birdie. “Hands up who paid.” She counts them.',
    '“Bring somebody who doesn’t like it,” says Birdie. “I’ll see to them.”'
  ],
  ox: [
    '“Come next time,” says Ox. He thinks. “I’ll be there.”',
    'Ox breathes into the microphone for a while. “Big crowd,” he says. They’re delighted.',
    '“Mind how you go,” says Ox. “It’s icy.” Nobody has said anything as nice to them all night.'
  ],
  presidente: [
    '“Citizens,” says El Presidente. “I’ve read your letters. There was one. I agree with it.”',
    '“You ask what I’ll do for this town,” says El Presidente. “I’ve done it. I came.”',
    'El Presidente asks for a minute’s silence for whoever faces him next. He gets nearly all of it.'
  ],
  you: [
    'You tell them what happens next time. You say it as if you knew.',
    'You tell them it might be the last chance to see it. It’s true of somebody.',
    'You do the voice. A boy in the front row does it back to you, and does it better.'
  ]
};
const over = {
  vic: [
    'Vic tells them to come back for {X}. “I’d pay,” he says. “I’d ask about a reduction. But I’d pay.”',
    'Vic puts a hand on his heart for {X}. “That’s talent,” he says. “I had some. I know what it looks like.”'
  ],
  silk: [
    'Silk gives {X} a whole minute. “The second best thing you’ll see this winter,” he says. He’s never said second before.',
    'Silk tells them that {X} is the real thing. “I’ve stood next to it,” he says. “I had to stand up straight.”'
  ],
  colt: [
    'Colt says {X} is the best he’s ever seen. Somebody asks him where. “In real life,” says Colt.',
    'Colt reads out what he has written about {X}. It’s two sides. They let him finish.'
  ],
  birdie: [
    'Birdie points at {X}. “You want your money’s worth?” she says. “There it is. Be in your seats by eight.”',
    'Birdie says {X} sells tickets, and she’s got the figures. She reads out the figures. They clap the figures.'
  ],
  ox: [
    'Ox points at {X}. “Good,” he says. He gives the microphone back. The roof nearly comes off.',
    'Ox puts {X} on his shoulder and walks once round the ring. He forgets to say anything.'
  ],
  presidente: [
    'El Presidente makes {X} his minister for sport. “The post is unpaid,” he says. “The applause is yours to keep.”',
    'El Presidente has chosen somebody to praise. It’s {X}. “After me,” he says. “Some way after.”'
  ],
  you: [
    'You tell them to come back for {X}. You mean about half of it. It’s the half they hear.',
    'You point at {X} and say one true thing. The back row stands up to look.'
  ]
};
const shoot = {
  vic: '“I don’t like doing this,” says Vic. Then he does it.',
  silk: '“I’ve got a story,” says Silk. “It’s not long.”',
  colt: 'Colt has it written on his hand. He reads it out. His voice goes in the middle.',
  birdie: '“This one isn’t in the programme,” says Birdie.',
  ox: 'Ox starts to talk. The hall goes quiet. He doesn’t do it often.',
  presidente: 'El Presidente has brought his own lectern. He reads out a charge.',
  you: 'You don’t do the voice. That’s how they know.'
};
export const promoOf = (pg, day = pg.day) => pg.log.find((e) => e.k === 'promo' && e.day === day);
export function promoLines(e) {
  if (e.kind === 'shoot') return [shoot[e.by], proof(e)];
  const list = (e.kind === 'over' ? over : sell)[e.by];
  return [fill(list[Math.floor(hash('promo|' + e.by + e.day + e.kind) * list.length)], { X: e.who })];
}
export function promoEffect(e) {
  const x = N(e.who),
    s = e.who === 'you' ? '' : 's';
  if (e.kind === 'over') return x + ' go' + (s && 'es') + ' up ' + T.life.promo + ' Over.';
  if (e.kind === 'sell') return '$' + T.life.sell + ' more in the tin.';
  return x + ' lose' + s + ' ' + T.pinned + ' Word and ' + T.life.promo + ' Over. ' + N(e.by) + ' go' + (e.by === 'you' ? '' : 'es') + ' up ' + T.life.promo + '.';
}
// One clause for the list of what happened each night.
export const promoNote = (e) =>
  N(e.by) + (e.kind === 'sell' ? ' sold tickets on the microphone.' : e.kind === 'over' ? ' talked up ' + (e.who === 'you' ? 'you' : N(e.who)) + ' on the microphone.' : ' said what ' + (e.who === 'you' ? 'you' : N(e.who)) + ' did, into a microphone.');
