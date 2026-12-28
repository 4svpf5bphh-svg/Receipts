import { fill, num, obj } from './people.js';
import { SHOWS } from '../rules/table.js';
import { TOWNS } from './start.js';

const help = {
  vic: ['Vic covered the missing ${n}. He counted it out before the bill got to you.', 'Vic stepped between you. He took the blow. {T} went home. Vic’s Body down {n}.', 'Vic sat beside the booker until he listened. Your Office up {n}, his down {n}.'],
  silk: ['Silk got there first. The balance was ${n}. He paid it in notes.', 'Silk stepped in. For once he didn’t duck. {T} went home. Silk’s Body down {n}.', 'Silk stayed behind with the booker. It put your Office up {n} and took {n} off his.'],
  colt: ['Colt paid the ${n} that you hadn’t got. The bill’s settled.', 'Colt put himself in the way. He took the receipt for you. {T} went home. Colt’s Body down {n}.', 'Colt went looking for the booker. Your Office up {n}, his down {n}.'],
  birdie: ['Birdie paid the last ${n}. She’s marked the bill paid in her book.', 'Birdie stepped between you and took the blow. {T} went home. Birdie’s Body down {n}.', 'Birdie’s been in with the booker. She did most of the talking. Your Office up {n}, hers down {n}.'],
  ox: ['Ox paid the other ${n}. He’s left the bill folded in your coat.', 'Ox was standing there first. He took it for you. {T} went home. Ox’s Body down {n}.', 'Ox asked the booker to hear you out. Your Office up {n}, his down {n}.'],
  presidente: ['El Presidente paid the last ${n}. He brought you the receipt with both hands.', 'El Presidente stepped forward and took the blow himself. {T} went home. El Presidente’s Body down {n}.', 'El Presidente had a word behind the office door. Your Office up {n}, his down {n}.'],
  rev: ['Rev put the last ${n} in with yours. The bill’s paid.', 'Rev stood in front of you and took the blow. {T} went home. Rev’s Body down {n}.', 'Rev had a quiet word with the booker. Your Office up {n}, his down {n}.'],
  dutch: ['Dutch paid the remaining ${n}. He gave you the bill back, folded small.', 'Dutch stepped across and took the blow. {T} went home. Dutch’s Body down {n}.', 'Dutch got the booker to give you another look. Your Office up {n}, his down {n}.'],
  matron: ['The Matron paid the ${n} you were short. The account’s closed.', 'The Matron moved you back and took the blow. {T} went home. The Matron’s Body down {n}.', 'The Matron kept the office door open until she’d been heard. Your Office up {n}, hers down {n}.'],
  chip: ['Chip put down the missing ${n}. He waited while it was counted.', 'Chip started to say something, then stood in the way. {T} went home. Chip’s Body down {n}.', 'Chip went to the booker himself. Your Office up {n}, his down {n}.']
};
const home = {
  vic: {
    pills: '“Do your knees hurt now?” says Vic. He leaves the radio off.',
    parents: '“I used to take Mum the evening paper,” says Vic. “She only ever read the front.”',
    family: '“Do you get home for breakfast?” says Vic. “I used to like that part.”',
    drink: '“We can go straight to the room tonight,” says Vic. “If you like.”',
    ex: '“You can put those letters in the back,” says Vic. “They’ll still be there tomorrow.”',
    business: '“The first ring I learnt in was under a dance floor,” says Vic. “Nobody could hear the bumps.”'
  },
  silk: {
    pills: '“Tell me if you need to stop,” says Silk. He slows down before the next bend.',
    parents: '“Is there a telephone where he is?” says Silk. “They’ll have one where we’re stopping.”',
    family: '“I save the pictures they send,” says Silk. “The bad ones too.”',
    drink: '“The café stays open,” says Silk. “We can go there.”',
    ex: '“My solicitor used to write on blue paper,” says Silk. “I could tell before I opened it.”',
    business: '“Somebody ought to pay you to learn,” says Silk. “They’ll be selling your tickets soon enough.”'
  },
  colt: {
    pills: '“I didn’t know how much it hurt,” says Colt. He looks down at your knees.',
    parents: '“Would he like a programme?” says Colt. “I’ve got a clean one.”',
    family: '“What are they like in the mornings?” says Colt. He’s never met them.',
    drink: '“I can wait with you,” says Colt. He doesn’t ask you to say where.',
    ex: '“Do you want somebody there when you open it?” says Colt.',
    business: '“Who taught you to fall?” says Colt. “I’d like to thank them.”'
  },
  birdie: {
    pills: '“If the knees go, say so,” says Birdie. “I can ask for time.”',
    parents: '“How’s your dad today?” says Birdie. She waits for the answer.',
    family: '“Write the next time you’ll see them down,” says Birdie. “Then keep it.”',
    drink: '“I’ll drive past the bar,” says Birdie. “Tell me where you want to stop.”',
    ex: '“Keep their letters in order,” says Birdie. “The oldest goes at the back.”',
    business: '“What have you learnt since January?” says Birdie. “Leave the scores out of it.”'
  },
  ox: {
    pills: '“Want the seat back a bit?” says Ox. He’s already found the lever.',
    parents: '“Is your dad eating?” says Ox. He’s looking at the road.',
    family: '“What time do they put the light out?” says Ox. He checks the clock.',
    drink: '“I’ll take you straight home,” says Ox. “Just say.”',
    ex: '“Did it come in the post?” says Ox. He holds the wheel a little tighter.',
    business: '“Who opens the hall for you at school?” says Ox. “The old man used to leave it unlocked for us.”'
  },
  presidente: {
    pills: '“Tell me if you’re in pain,” says El Presidente. “I’m listening.”',
    parents: '“Please give your father my regards,” says El Presidente. “You needn’t say who they’re from.”',
    family: '“The best seat at the school play is the one they can see you in,” says El Presidente.',
    drink: '“We’ll stop where you say,” says El Presidente. He waits for you to choose.',
    ex: '“Paper can wait till morning,” says El Presidente. He puts the envelope on the shelf.',
    business: '“Every school should have a prize for falling properly,” says El Presidente. “I would present it.”'
  },
  rev: {
    pills: '“How are you managing the pain?” says Rev. He asks it once.',
    parents: '“Does your dad want a visitor?” says Rev. “I can sit quietly.”',
    family: '“What do they ask when you ring?” says Rev. He lets you finish.',
    drink: '“I’m here if you want to talk about it,” says Rev.',
    ex: '“You can leave the letter shut till you’ve slept,” says Rev. “The date will hold.”',
    business: '“I’d like to see the school,” says Rev. “A room where everybody’s learning to get up.”'
  },
  dutch: {
    pills: '“Don’t tell me you’re fine if you’re not,” says Dutch. He keeps his eyes on the road.',
    parents: '“Can he still get the wrestling on the wireless?” says Dutch. “I can ask them to speak up.”',
    family: '“How do they do your voice when you’re away?” says Dutch. “Ours get mine exactly right.”',
    drink: '“We can take the road without the pub on it,” says Dutch.',
    ex: '“I’ve got a drawer for letters like that,” says Dutch. “It sticks.”',
    business: '“At my school the bell was a saucepan,” says Dutch. “Still hurts to hear one.”'
  },
  matron: {
    pills: '“Tell me what happens when they wear off,” says the Matron. She turns the heater down.',
    parents: '“Is your father comfortable where he is?” says the Matron. “That’s a question you can ask.”',
    family: '“Ring before they have to ask you,” says the Matron. “They’ll hear the difference.”',
    drink: '“I can stay with you till you’ve settled,” says the Matron.',
    ex: '“Have you got the date of the next hearing?” says the Matron. “Write it on the envelope.”',
    business: '“A school ought to show you how to help somebody up,” says the Matron. “Ask them.”'
  },
  chip: {
    pills: '“I can carry your bag,” says Chip. He moves it closer to his feet.',
    parents: '“Does your dad like dogs?” says Chip. “I could send a picture.”',
    family: '“Would they like a postcard from here?” says Chip. He bought one on the way in.',
    drink: '“You can tell me when you want to leave,” says Chip. “We’ll leave.”',
    ex: '“Do they tell you how long it’ll take?” says Chip. He doesn’t ask what it costs.',
    business: '“I’ve still got my first school boots,” says Chip. “I don’t think I’ve finished with them.”'
  }
};
const index = { cash: 0, body: 1, office: 2 };
export function helpWords(e, S) {
  if (!e) return '';
  const T = e.by || (e.kind === 'body' && S?.log.find(q => q.show === e.show && q.k === 'paidBack' && q.answer === 'helped')?.by);
  const line = help[e.who][index[e.kind]].replace(T ? '' : ' {T} went home.', '');
  return fill(line, { X: e.who, T, n: e.kind === 'office' ? num(e.n) : e.n });
}
export const helpOn = (S, kind) => S.log.find(e => e.show === S.show && e.k === 'carHelp' && e.kind === kind);
export const homeWords = (S, t) => t?.home === S.show ? home[t.x]?.[S.burden] || '' : '';
export function helpMemory(t) {
  return (t.help || []).map(e => `At ${TOWNS[SHOWS[e.show - 1].town].n}, ${obj(t.x)} ${
    { cash: 'paid the bill for you', body: 'took a receipt for you', office: 'spoke to the booker for you' }[e.kind]}.`).join(' ');
}
