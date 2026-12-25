// What the paper says, who has come for their money, and what you missed.
import { N, WHO, fill, obj, turn } from './people.js';
import { finOf } from './match.js';
import { BURDENS } from './start.js';

export const starText = (n) => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '') || '½';
const was = (x) => (x === 'you' ? 'were' : 'was');
export function result(S, r) {
  const W = N(r.winner), l = obj(r.loser), mine = r.winner === 'you';
  if (r.how === 'dq') return `${N(r.loser)} ${was(r.loser)} thrown out against ${obj(r.winner)}.${r.title && S.champ === r.loser ? ` ${N(r.loser)} ${r.loser === 'you' ? 'keep' : 'keeps'} the belt.` : ''}`;
  if (r.how === 'stop') return `Dot stopped it. ${W} beat ${l}.`;
  const by = r.gave ? '' : ` with ${finOf(S, r.winner)}`;
  const twist = r.shooter && !r.gave ? (r.shooter === r.winner ? ` ${mine ? 'You weren’t' : `${W} wasn’t`} supposed to.` : ` ${N(r.shooter)} wouldn’t lie down.`) : '';
  return `${W} beat ${l}${by}.${twist}`;
}
export function verdict(r) {
  if (r.how === 'dq') return r.loser === 'you' ? 'Thrown out' : 'You win. They threw the other one out';
  if (r.how === 'stop') return 'Stopped';
  if (r.winner === 'you') return r.booked === 'you' ? 'You win' : 'You stole it';
  return r.booked === 'you' ? 'You were meant to win' : 'You lose';
}
const STARS = [[4.5, '“I shall tell my grandchildren,” says the Courier. He’s twenty-six.'], [4, 'The Courier has given you half a page, and spelt it right.'], [3, '“A good, honest scrap,” says the Courier.'], [2, 'The Courier mentions you, and the raffle.'], [0, 'The Courier has reviewed the soup.']];
export const review = (n) => STARS.find(([k]) => n >= k)[1];

export const BILLS = {
  burden: {
    family: ['The man from the bank’s waiting by your car. He’s got a new lock with him. It’s still in the box.', 'He crosses it off. “I hope I don’t see you again,” says the man from the bank. He means it nicely.'],
    parents: ['The ward sister has rung the hall. Your dad’s got his coat on already. They need paying, or they need the bed.', 'You ring the ward. “He’s asleep,” says the sister. “I told him that you won.”'],
    ex: ['There are two deputies between you and the door. The tall one takes his hat off. Inside it, there’s a folded paper.', 'The tall deputy writes you a receipt. He asks how you get out of a headlock. You show him.'],
    pills: ['He’s in the alley, in his good coat. He asks after your shoulder. Then he opens the book.', 'He puts a line through it. He doesn’t shut the book.'],
    drink: ['The man from the finance company has your signature with him. You look at it. You still don’t remember.', 'He gives you the paper back. You fold it up small. You ring the number that they gave you, and somebody picks up.'],
    business: ['The man from the ring school has your photograph under his arm. “It can go back on the wall,” he says. “Or it can’t.”', 'He tells you to keep your chin in. He’s been telling you that since you were nineteen.']
  },
  booker: ['The booker’s got his little black book open at your page. “Sixty-five,” he says.', '“I like a man who pays,” says the booker. He says that to everybody. He writes it down.'],
  bar: ['The landlord wants paying for the table. He’s brought a leg of it with him.', 'He gives you the leg.'], bail: ['There’s the matter of a fine. The sergeant’s been very patient. He’s a fan.', 'He asks you to sign the form, and then he asks you to sign something else.'],
  ditch: ['The man with the tow truck has added it up. It was a long way down.', 'You pay him. He says that you were lucky. He’s seen that bend before.'], doctor: ['The doctor has sent his bill.', 'That’s the doctor paid.']
};
export const billText = (S, b) => (b.who === 'burden' ? BILLS.burden[S.burden] : BILLS[b.who]);
export const billWho = (S, b) => (b.who === 'burden' ? BURDENS[S.burden][3] : { booker: 'The booker', bar: 'The landlord', bail: 'The sergeant', ditch: 'The tow truck', doctor: 'The doctor' }[b.who]);
export function billLabel(o) {
  return { pay: [`Pay the $${o.n}`, o.off ? 'You’re short' : ''], part: [`Give what you’ve got, $${o.n}`, 'The rest goes up, and it’s due next show'], booker: ['Ask the booker for it', `He’ll pay it. You’ll owe him $${o.n}`], mate: [`Ask ${obj(o.who)} for $${o.n}`, 'You’ll owe the money, and a favour'], cannot: ['“I haven’t got it.”', 'They won’t like it'] }[o.k];
}
export function billSaid(S, s) {
  if (s.k === 'pay') return [billText(S, { who: s.who })[1]];
  if (s.k === 'part') return ['You turn your pockets out on to the roof of the car. It gets counted. It gets counted again.', 'There’s more to come next show.'];
  if (s.k === 'booker') return ['The booker pays it out of his own pocket, in front of everybody. That’s how you’ll know that he did.'];
  if (s.k === 'mate') return [fill('{X} doesn’t ask what it’s for. {He} counts it out, and looks the other way while you pay.', { X: s.x })];
  return s.who === 'booker' ? ['“Ah,” says the booker. He shuts the book. That’s worse.'] : ['It doesn’t take long, and nobody shouts. You drive with one hand afterwards.', 'It’s gone up. They’ll be back in two shows.'];
}

// Two things at most that happened while you were on the road.
export function news(S) {
  const out = [], last = S.show - 1;
  const at = (k) => S.log.filter((e) => e.show >= last && e.k === k);
  if (S.lost && S.lost.show >= last) out.push(S.lost.who === 'you' ? 'You couldn’t make it to the ring, so they’ve taken the belt off you. It’s vacant.' : `${N(S.lost.who)} couldn’t make it to the ring, so the belt’s vacant.`);
  const c = at('crown').at(-1);
  if (c && c.who !== 'you' && S.champ === c.who && S.card.bouts.at(-1).b === 'you') out.push(`${N(c.who)} is the champion.`);
  if (S.feud === null && S.log.some((e) => e.k === 'callout' && e.show === last && S.card.bouts.some((b) => [b.a, b.b].includes('you') && [b.a, b.b].includes(e.who)))) out.push('The booker has given you the match that you asked for.');
  const t = at('turn').filter((e) => e.who !== 'you').at(-1);
  if (t) out.push(`${N(t.who)} turned on ${obj(t.on)}, and ${WHO[t.who].he}’s a ${t.to === 'heel' ? 'heel' : 'babyface'} now.`);
  const cell = at('cell').at(-1);
  if (cell && S.stage === 'missed') out.push('You’re in a cell. They’ve taken your laces.');
  const h = at('hurt').filter((e) => e.who !== 'you').at(-1);
  if (h) out.push(`${N(h.who)}’s been hurt.`);
  if (S.mic) out.push(turn(['{X}’s been on the microphone. {He}’s still got it.', '{X} got to the microphone first.'], S.show).replace('{X}', N(S.mic)).replace('{He}', WHO[S.mic].he === 'she' ? 'She' : 'He'));
  const b = at('buried').filter((e) => e.who !== 'you' && e.by !== 'you').at(-1);
  if (b) out.push(`Somebody’s been talking to the booker about ${obj(b.who)}.`);
  return out.slice(0, 2);
}
export const turned = (e) => {
  const x = obj(e.on), mine = e.who === 'you', W = N(e.who);
  return e.to === 'heel' ? `${W} turned on ${x} after the bell. A boy in row two took ${mine ? 'your' : WHO[e.who].his} badge off. ${mine ? 'You’re' : W + '’s'} a heel now.`
    : `${W} stopped ${x} from hurting a young lad after the bell. It took the crowd a moment to work out that they were cheering. ${mine ? 'You’re' : W + '’s'} a babyface now.`;
};
export const REASON = { called: 'Called the champion out', rematch: 'Is owed a return match', asked: 'The champion asked for them', refused: 'Wouldn’t do as they were told', had: 'Has had a go already', uncle: 'Has an uncle', crowd: 'The crowd wants it', office: 'The booker wants it', new: 'Has it all to do', steady: 'Waiting for a turn' };
// How you look in the motel mirror.
export const shape = (n) => (n >= 75 ? 'Your body’s in good shape.' : n >= 55 ? 'You’re sore, but you’ll do.' : n >= 38 ? 'You’re in a bad way.' : 'You can hardly get your coat on.');
