// What the paper says, who has come for their money, and what you missed.
import { qualifierWin } from './july.js';
import { tagLineup } from '../rules/tag.js';
import { ruling } from './guest.js';
import { N, WHO, fill, obj, turn } from './people.js';
import { finOf } from './match.js';
import { KIND_SAID, kindResult, kindVerdict } from './kinds.js';
import { BURDENS } from './start.js';
import { cannot, threatSays } from './debts.js';
import { asks, pays } from './homes.js';

export const starText = (n) => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '') || '½';
const was = (x) => (x === 'you' ? 'were' : 'was');
// Saves from before the results wrote it down: a lesson bought that night, or later, doesn't count.
const before = (S, r) => (r.winner !== 'you' && S.log.some((e) => e.k === 'sold' && e.what === 'lesson' && e.who === r.winner && e.show >= r.show) ? null : undefined);
function apolloSays(S, r) {
  const n = r.hands.length === 2 ? 'three' : 'two';
  return turn([
    ` Apollo shakes hands all round. “It took ${n} of them,” he tells the hall.`,
    ` Apollo raises the winner’s hand. “Count them,” he says to the front row. “All ${n} of them.”`,
    ` Apollo calls for a photograph. “I want all ${n} of them in it,” he says.`
  ], S.results.filter(q => q.show < r.show && q.loser === 'apollo' && q.hands?.length).length);
}
export function result(S, r) {
  const help = r.hands?.includes('you') ? ' You were there for ' + obj(r.a === 'apollo' ? r.b : r.a) + '.' : '';
  return report(S, r) + (r.qualifier ? ' ' + qualifierWin(r) : '') + help + (ruling(r) ? ' ' + ruling(r) : '');
}
function report(S, r) {
  const W = N(r.winner), l = obj(r.loser), mine = r.winner === 'you';
  if (r.kind === 'quit') return r.how === 'stop' ? `${N(r.loser)} couldn’t answer. Dot stopped it. ${W} won.` : `“I quit,” ${r.loser === 'you' ? 'you said' : 'said ' + l}. ${W} won.`;
  if (kindResult(r)) return kindResult(r) + (r.loser === 'apollo' && r.hands?.length ? apolloSays(S, r) : '');
  if (r.how === 'count' && r.qualifier) return `${N(r.loser)} ${was(r.loser)} counted out.`;
  if (r.how === 'count') return `${N(r.loser)} ${was(r.loser)} counted out. ${W} ${mine ? 'finish' : 'finishes'} the year with the belt.`;
  if (r.how === 'dq') return `${N(r.loser)} ${was(r.loser)} thrown out against ${obj(r.winner)}.${(r.fin === undefined ? r.title && S.champ === r.loser : r.held) ? ` ${N(r.loser)} ${r.loser === 'you' ? 'keep' : 'keeps'} the belt.` : ''}`;
  if (r.how === 'stop') return `Dot stopped it. ${W} beat ${l}.${r.dethroned ? ` ${W} took the belt. ${N(r.loser)} ${was(r.loser)} promised a return match.` : ''}`;
  if (r.how === 'climb') return r.winner === r.shooter ? `${W} climbed out of the cage, and left ${l} in it.` : `${N(r.shooter)} tried to climb out of the cage, and fell. ${W} beat ${l}.`;
  if (r.loser === 'apollo' && r.hands?.length) return `${W} pinned Apollo.${apolloSays(S, r)}`;
  if (r.ref) return `${W} pinned ${l}. ${N(r.ref)} counted.`;
  const by = r.gave || r.how === 'shoot' && (r.a === 'you' || r.b === 'you') ? '' : ` with ${finOf(S, r.winner, r.fin === undefined ? before(S, r) : r.fin)}`;
  const twist = r.late ? ' You got a shoulder up too late.' : r.shooter && !r.gave ? (r.shooter === r.winner ? ` ${mine ? 'You weren’t' : `${W} wasn’t`} supposed to.` : ` ${N(r.shooter)} wouldn’t lie down.`) : '';
  return `${W} beat ${l}${by}.${twist}`;
}
// Somebody pinned the champion, on a night when it wasn't for the belt.
export function claimSays(S) {
  const e = S.log.findLast((q) => q.k === 'pinned' && q.show === S.show);
  if (!e) return '';
  return `${e.on === 'you' ? `${N(e.by)} pinned you, and you’re the champion` : `${N(e.by)} pinned the champion`}. It wasn’t for the belt, but it’s put ${e.by === 'you' ? 'you' : WHO[e.by].him} nearer a shot at it.`;
}
export function verdict(r) {
  if (kindVerdict(r)) return kindVerdict(r);
  if (r.how === 'count') return r.loser === 'you' ? 'Counted out' : 'You win on a count out';
  if (r.how === 'dq') return r.loser === 'you' ? 'Thrown out' : 'You win. They threw the other one out';
  if (r.how === 'stop') return r.dethroned ? `Dot stopped it. ${N(r.winner)} took the belt` : 'Stopped';
  if (r.winner === 'you') return r.booked === 'you' ? 'You win' : r.how === 'climb' ? 'You’re out, and they aren’t' : 'You stole it';
  return r.booked === 'you' ? 'You were meant to win' : 'You lose';
}
// The Courier. He has something to say about how it ended first, and then about how good it was. He tries not to say the same thing twice.
const STARS = [
  [4.5, ['“I shall tell my grandchildren,” says the Courier. He’s twenty-six.', 'The Courier has used the word “poetry”. The editor has left it in.', 'The Courier dropped his pencil at the finish, and has written the rest in his head.', '“I have nothing to add,” says the Courier. He’s added two pages.', 'The Courier has cancelled his holiday, to see the next one.']],
  [4, ['The Courier has given you half a page, and spelt it right.', '“I stood on my chair,” says the Courier. “It was not my chair.”', 'The Courier would like it known that he’s got something in his eye.', '“See it if you can,” says the Courier. It was last night.', 'The Courier’s clapped so hard that he’s typed this with his elbows.', '“I shouted something,” says the Courier. “I shan’t print it.”', 'The Courier gave up his seat for a lady, and then stood on the arm of it.']],
  [3, ['“A good, honest scrap,” says the Courier.', '“I forgot about my sandwich,” says the Courier.', 'The Courier liked the middle.', 'The Courier has you in the third paragraph, before the adverts.', '“Lively,” says the Courier. He said it about the council meeting as well.', 'The Courier’s mother enjoyed it. He’s put that in.', '“Nobody near me left early,” says the Courier.', 'The Courier has used one of his good adjectives.', '“Well worth the bus fare,” says the Courier. He walked.']],
  [2, ['The Courier mentions you, and the raffle.', '“It passed the time,” says the Courier.', 'The Courier spent some of it looking at the roof. He says that it wants doing.', '“There was a match,” says the Courier. He leaves it there.', 'The Courier has spelt your name wrong. It might be a kindness.', '“I’ve seen worse,” says the Courier, “and I’ve been to all of them.”']],
  [0, ['The Courier has reviewed the soup.', 'The Courier has reviewed the car park. He found it easier to follow.', 'The Courier has left a gap.']]
];
const ENDED = {
  ...KIND_SAID,
  chair: ['“The referee was struck with a chair,” says the Courier. “The chair is expected to recover.”', 'The Courier has written to somebody about the chair.'],
  out: ['“Disgraceful,” says the Courier. He’s underlined it. He’s got tickets for the next one.', 'The Courier saw what you did with your hand. He’s drawn a diagram.'],
  stole: ['“That was not what anybody expected,” says the Courier, “including, I think, whoever was underneath.”', 'The Courier has asked if that was supposed to happen. Nobody will tell him.', '“I’ve checked the poster,” says the Courier. “It doesn’t say who was supposed to win.”', '“It stopped looking like wrestling,” says the Courier. “I moved back a row.”'],
  tried: ['“For a minute, it all looked rather real,” says the Courier.', 'The Courier didn’t like the last minute. He says that somebody wasn’t acting.', '“They were asked to stop,” says the Courier, “and one of them did.”'],
  climb: ['“I had to put my head back to see it,” says the Courier. “I have hurt my neck.”', 'The Courier has drawn the cage. He’s drawn an arrow, to show which way up it goes.'],
  crown: ['“A new champion,” says the Courier. He’s used up all his capital letters.', 'The Courier has your picture on the front. It’s where the weather usually goes.', 'The Courier held the front page. The council’s bins are on page two.'],
  again: ['“Them again,” says the Courier. He’s fond of you both.', 'The Courier has printed last time’s report, and changed the date.', 'The Courier says that you two know each other’s elbows by now.', '“They ought to get a room and settle it,” says the Courier. He means a hall.']
};
export function review(S, r) {
  if (r.how === 'count') return 'The Courier counted along with Norris. They agreed.';
  if (r.kind === 'quit') return r.how === 'stop' ? 'The Courier has left a space for the answer.' : 'The Courier got both words down.';
  if (r.laid) return 'The Courier says that he’s seen better acting at the school.';
  if (r.third) return ENDED.triple[0];
  if (r.late) return 'The Courier says your shoulder came up at three and a bit.';
  if (r.dethroned) return '“The doctor agreed with Dot,” says the Courier. “That didn’t get the belt back.”';
  const mine = S.results.filter((q) => q.show < r.show && [q.a, q.b].includes(r.a) && [q.a, q.b].includes(r.b)), near = mine.filter((q) => q.show >= r.show - 3).length;
  const won = S.log.some((e) => e.k === 'crown' && e.show === r.show && [r.a, r.b].includes(e.who));
  const k = r.how === 'dq' ? (r.shooter ? 'chair' : 'out') : won ? 'crown' : r.walk ? 'walk' : r.blind ? 'blind' : ['climb', 'corner'].includes(r.how) ? r.how : r.how === 'shoot' && !r.gave ? (r.winner === r.shooter ? 'stole' : 'tried') : r.kind ? r.kind : near > 1 || (near && r.stars < 4) ? 'again' : null;
  const band = STARS.find(([n]) => r.stars >= n)[1];
  // How many times he's been here before with you, so that he moves on to the next thing.
  const before = S.results.filter((q) => q.show < r.show && [q.a, q.b].includes('you'));
  return turn(k ? ENDED[k] : band, k ? before.length : before.filter((q) => STARS.find(([n]) => q.stars >= n)[1] === band).length);
}

export const BILLS = {
  bar: ['The landlord wants paying for the table. He’s brought a leg of it with him.', 'He gives you the leg.'], bail: ['There’s the matter of a fine. The sergeant’s been very patient. He’s a fan.', 'He asks you to sign the form, and then he asks you to sign something else.'],
  ditch: ['The man with the tow truck has added it up. It was a long way down.', 'You pay him. He says that you were lucky. He’s seen that bend before.'], doctor: ['The doctor has sent his bill.', 'That’s the doctor paid.'],
  glass: ['The man from the garage has fitted the back window. He’s waiting with the invoice.', 'You pay him. He sweeps the last of the brick out of the footwell.']
};
// What they say when they come for it, and what they say once they've got it.
export const billText = (S, b) => [asks(S, b) || BILLS[b.who][0]];
export const billPaid = (S, b) => (pays(S, b) ? [pays(S, b)] : BILLS[b.who]);
export const billWho = (S, b) => (b.who === 'burden' ? BURDENS[S.burden][3] : { booker: 'The booker', bar: 'The landlord', bail: 'The sergeant', ditch: 'The tow truck', doctor: 'The doctor', glass: 'The garage' }[b.who]);
export function billLabel(S, o) {
  return { pay: [`Pay the $${o.n}`, o.off ? 'You’re short' : ''], part: [`Give what you’ve got, $${o.n}`, 'The rest goes up, and it’s due next show'], booker: ['Ask the booker for it', `He’ll pay it. You’ll owe him $${o.n}`], mate: [`Ask ${obj(o.who)} for $${o.n}`, 'You’ll owe the money, and a favour'], cannot: ['“I haven’t got it.”', cannot(S, o)] }[o.k];
}
export function billSaid(S, s) {
  if (s.what) return threatSays(S, s);
  if (s.k === 'cannot' && s.who !== 'booker' && S.people.you.terms) return ['They ring the booker about it, while you stand there. He writes it down. He asks them how it’s spelt.', 'It’s gone up. They’ll be back in two shows.'];
  if (s.k === 'pay') return billPaid(S, s).slice(-1);
  if (s.k === 'part') return [turn(['You turn your pockets out on to the roof of the car. It gets counted. It gets counted again.', 'You find two more dollars in your boot. You weren’t hiding them. You explain that twice.', 'You hand over what there is. Some of it’s in coins. Everybody waits while you count.'], s.c || 0), 'There’s more to come next show.'];
  if (s.k === 'booker') return [turn(['The booker pays it out of his own pocket, in front of everybody. That’s how you’ll know that he did.', 'The booker pays it. He asks you to hold his cigar while he counts, so that you’ve both got something to do.', 'The booker pays it. He doesn’t write it down. He taps the side of his head, and then he writes it down.'], s.c || 0)];
  if (s.k === 'mate') return [fill(turn(['{X} doesn’t ask what it’s for. {He} counts it out, and looks the other way while you pay.', '{X} has it folded up small, in the toe of a boot. {He} says that there’s no hurry. There is a bit.', '{X} pays it, and buys you a sandwich with what’s left. You have half each.'], s.c || 0), { X: s.x })];
  return s.who === 'booker' ? ['“Ah,” says the booker. He shuts the book. That’s worse.'] : ['It doesn’t take long, and nobody shouts. You drive with one hand afterwards.', 'It’s gone up. They’ll be back in two shows.'];
}

// Two things at most that happened while you were on the road.
export function news(S) {
  const out = [], last = S.show - 1, tag = tagLineup(S, 'you');
  const at = (k) => S.log.filter((e) => e.show >= last && e.k === k);
  if (S.lost?.show === S.show) out.push(S.lost.report ? `The booker’s seen the report on ${obj(S.lost.who)}. The belt’s vacant.` : S.lost.who === 'you' ? 'You couldn’t make it to the ring, so they’ve taken the belt off you. It’s vacant.' : `${N(S.lost.who)} can’t wrestle tonight, so the belt’s vacant.`);
  const c = at('crown').at(-1);
  if (c && c.who !== 'you' && S.champ === c.who && S.card.bouts.at(-1).b === 'you') out.push(`${N(c.who)} is the champion.`);
  if (S.feud && S.card && [S.feud.a, S.feud.b].includes('you')) {
    const x = S.feud.a === 'you' ? S.feud.b : S.feud.a;
    if (tag?.partners.includes(x)) out.push(`You called ${obj(x)} out. ${N(x)} is one of the two partners you can pick tonight.`);
    else out.push(`You called ${obj(x)} out, and you’ll get ${WHO[x].him}. The booker needs ${S.card.bouts.at(-1).a === x || S.card.bouts.at(-1).b === x ? WHO[x].him + (S.card.bouts.at(-1).title ? ' for the belt' : ' for the main event') : 'the two of you elsewhere'} tonight.`);
  }
  if (S.feud === null && S.log.some((e) => e.k === 'callout' && e.show === last && S.card.bouts.some((b) => [b.a, b.b].includes('you') && [b.a, b.b].includes(e.who)))) out.push('The booker has given you the match that you asked for.');
  for (const e of S.log.filter(e => e.show === S.show && e.k === 'wordFromPhoto'))
    out.push(`${N(e.who)} put in a word for ${obj(e.by)}. That’s the photograph paid for.`);
  if (S.wound && S.card.bouts.some(b => b.win === S.wound)) {
    const line = tag?.partners.includes(S.wound) ? '' : tag?.bout.win === S.wound
      ? ` ${N(S.wound)}’s side is booked to win tonight.` : ` ${N(S.wound)}’s booked to win tonight.`;
    out.push('The booker’s got a new watch.' + line);
  }
  if (S.coach && S.coach !== 'you') out.push(`There’s a coach outside. Everybody on it has come to see ${obj(S.coach)}.`);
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
export const REASON = { lobby: 'Asked the booker for the belt', lost: 'Beaten lately', report: "The booker’s seen the doctor’s report", chase: "Close enough to win the year", royal: 'Won the battle royal', summer: 'Won the last shot at Fallow Cross', pinned: 'Pinned the champion', called: 'Called the champion out', rematch: 'Is owed a return match', asked: 'Promised a look in', refused: 'Wouldn’t do as they were told', had: 'Has had a go already', talked: 'Somebody has said something', loan: "On loan. Has to wait till Port Calder", crowd: 'The crowd wants it', office: 'The booker wants it', new: 'Has it all to do', steady: 'Waiting for a turn' };
// How you look in the motel mirror.
export const shape = (n) => (n >= 75 ? 'Your body’s in good shape.' : n >= 55 ? 'You’re sore, but you’ll do.' : n >= 38 ? 'You’re in a bad way.' : 'You can hardly get your coat on.');
