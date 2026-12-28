// The last page of the night: who you've got next, what's between you, and what it does to the year.
// A booking tells you what's on the board, and what the booker expects.
import { HELP, pursuit } from './race.js';
import { clinched, order } from '../rules/year.js';
import { boutOf, met, place, reason, rival } from '../rules/booker.js';
import { scores, SHOWS, tourOf, YEAR } from '../rules/table.js';
import { cap, fill, N, num, obj, WHO } from './people.js';
import { tagLineup } from '../rules/tag.js';
import { tagTeams } from './board.js';
import { billing } from './kinds.js';
import { TOWNS } from './start.js';

const said = (t, X, more = {}) => fill(t, { X, ...more }).replace(/^./, (c) => c.toUpperCase());
const day = (s) => s.date.split(' ');
// Tomorrow, if it is.
export function when(show) {
  const [d, n, m] = day(SHOWS[show - 1]), [, was, month] = day(SHOWS[show - 2] || SHOWS[0]);
  return m === month && +n === +was + 1 ? 'Tomorrow night' : 'On ' + d;
}
export function facingMate(S, b = boutOf(S, 'you')) {
  const mate = S.eve?.mate;
  return b && mate && [rival(b, 'you'), b.third].includes(mate) ? mate : null;
}
export const tagMate = (S, tag = tagLineup(S, 'you')) => tag?.partners.includes(S.eve?.mate) ? S.eve.mate : null;
const fought = (q, x) => [q.a, q.b, q.third].includes('you') && [q.a, q.b, q.third].includes(x);
const rider = e => e.k === 'ride' ? e.who : e.k === 'scene' ? e.mate : null;
const earlierRide = (S, x) => S.log.some(e => e.show < S.show - 1 && rider(e) === x);
const on = (S, x) => 'on ' + (earlierRide(S, x) ? SHOWS[S.show - 1].date : day(SHOWS[S.show - 1])[0]);
// If the result can't tell us whether the earlier card went ahead, save the scene's extra line for another year.
function earlierMatchRide(S, x) {
  return S.log.some(e => {
    const mate = rider(e);
    if (!mate || e.show >= S.show - 1 || WHO[mate]?.he !== WHO[x].he) return false;
    const r = S.results.find(q => q.show === e.show + 1 && [q.a, q.b, q.third].includes('you'));
    return !r || [r.a, r.b, r.third, r.mate, r.foe].includes(mate);
  });
}
export function tagRoad(S, tag = tagLineup(S, 'you')) {
  if (!tag) return null;
  const mate = S.eve?.mate, when = mate ? on(S, mate) : 'on ' + day(SHOWS[S.show - 1])[0];
  const booked = `Your side’s booked to ${tag.bout.win === 'you' ? 'win' : 'lose'}.`;
  const [a, b] = tag.partners;
  const picks = `${N(a)} and ${obj(b)} are the other two. You pick first.`;
  if (mate === tag.opponent) return [`“It’s you and me ${when},” says ${obj(mate)}.`, `A tag match. ${booked}`, picks];
  if (tagMate(S, tag)) return [`“I’m in the tag match ${when},” says ${obj(mate)}.`, `${tagTeams(tag)}. ${booked}`, picks];
  return [`It’s a tag match ${when}.`, `${tagTeams(tag)}. ${booked}`, picks];
}
export function carBooking(S, b = boutOf(S, 'you')) {
  const mate = facingMate(S, b);
  if (!mate) return null;
  const tag = tagLineup(S, 'you');
  if (tag) return tagRoad(S, tag);
  const x = rival(b, 'you'), win = b.win === 'you', [kind] = billing(S, 'you');
  const action = win ? 'win' : 'lose';
  const type = kind === 'I Quit' ? 'An I Quit match.' : /match$|triple threat/i.test(kind) ? `A ${kind.toLowerCase()}.` : kind && `${kind}.`;
  const other = b.third && (mate === b.third ? x : b.third);
  const opener = other ? `It’s you, me and ${obj(other)} ${on(S, mate)}`
    : `It’s you and me${met(S, 'you', mate, 2) ? ' again' : ''} ${on(S, mate)}`;
  const stake = b.third ? b.title ? 'For the belt.' : 'Winner gets the champion at Halloway.'
    : b.vacant ? 'The belt’s vacant.' : b.title ? S.champ === 'you' ? 'Your belt’s on the line.' : 'For the belt.' : '';
  const booked = b.title && S.champ === 'you' && !b.third ? `You’re booked to ${win ? 'keep' : 'lose'} it.` : `You’re booked to ${action}.`;
  return [`“${opener},” says ${obj(mate)}.`, [type, stake, booked].filter(Boolean).join(' ')];
}
export function billed(S) {
  const b = boutOf(S, 'you');
  if (!b) return S.people.you.slept ? 'You shut your eyes for a minute.' : S.log.some((e) => e.k === 'cell' && e.show === S.show - 1) ? 'You won’t be there. You’ll be in a cell.' : 'You won’t be there.';
  const car = tagRoad(S) || carBooking(S, b);
  if (car) return car.join(' ');
  const x = rival(b, 'you'), win = b.win === 'you', X = obj(x), how = billing(S, 'you')[1];
  if (b.third) return `You, ${X} and ${obj(b.third)}. ${b.title ? 'For the belt.' : 'Winner gets the champion at Halloway.'} You’re booked to ${win ? 'win' : 'lose'}.`;
  if (b.vacant) return `The belt’s vacant. It’s you or ${X}${how}, and you’re booked to ${win ? 'win' : 'lose'}.`;
  if (b.title && S.champ === 'you') return `Your belt’s on the line, against ${X}${how}. You’re booked to ${win ? 'keep' : 'lose'} it.`;
  if (b.title) return `It’s you against ${X}, for the belt${how}. You’re booked to ${win ? 'win' : 'lose'}.`;
  return `${met(S, 'you', x, 2) ? 'It’s ' + X + ' again' : 'You’ve got ' + X}${how}. You’re booked to ${win ? 'win' : 'lose'}.`;
}
const RECEIPT_IN_CAR = {
  shoot: 'There’s a receipt between you for crossing the booker.',
  dq: 'There’s still a receipt between you for the disqualification.',
  hurt: 'You hurt {him}.',
  tale: 'You told {him} something that wasn’t true.',
  tales: '{He} knows what you’ve been saying about {him}.',
  royal: 'You did {him} out of the battle royal.', turn: 'You turned on {him}, in front of everybody.',
  plan: 'You broke what you’d agreed behind the curtain.',
  lay: 'You lay down to keep {him} from the belt.'
};
const RECEIPT = {
  count: 'You were in the striped shirt. {He} hasn’t forgotten your count.', quit: 'You made {him} say “I quit”.',
  lie: 'You gave {him} your word, and you broke it. {He} hasn’t mentioned it.', shoot: 'The last time {he} was meant to beat you, you wouldn’t stay down. {He}’s watched it back in {his} head since.',
  dq: 'You got yourself thrown out to spite {him}. {He}’s asked for it to be done properly this time.', hurt: 'You hurt {him}. It’s still strapped up.',
  buried: 'Somebody has told {him} what you said to the booker.', favour: 'You owed {him} one, and you wouldn’t pay.', told: 'You told on {him}. {He} found out who it was.',
  turn: 'You turned on {him}, in front of everybody. They’ll all have come to see this.', court: '{He} remembers what you said in court.', road: '{He} hasn’t forgotten what happened on the road.', money: 'It’s about the money.',
  tale: 'You told {him} something, and it wasn’t true. {He} fought somebody over it.', tales: '{He} knows what you’ve been saying about {him}. {He} never said any of it.',
  royal: 'You did {him} out of the battle royal. {He} landed on a photographer.', walk: 'You walked out on {him}, with a hand out and two of them coming.',
  plan: 'You agreed how to work it behind the curtain, and you broke it in the ring.',
  lay: 'You lay down in the middle of the ring so that {he} couldn’t have it.'
};
// What's between the two of you, worst first.
export function trouble(S) {
  const b = boutOf(S, 'you');
  if (!b) return '';
  const candidate = tagMate(S), mate = facingMate(S, b) || candidate;
  const x = mate || rival(b, 'you'), f = (t, more) => said(t, x, more);
  const repeated = mate && earlierMatchRide(S, mate);
  const road = (plain, beside, again = plain) => f(!mate ? plain : repeated ? again : beside);
  const c = S.log.findLast((e) => e.k === 'court' && e.show === S.show - 1);
  if (c?.who === x && c.said === 'against') return f('{He} heard everything that you said in court.');
  if (c?.who === x && c.said === 'for') return road('You stuck up for {him} in court. {He} hasn’t said thank you. {He}’s been looking at you, though.', 'You stuck up for {him} in court.', 'You spoke for {him} in court.');
  if (c?.who === 'you' && c.by === x) return f('{He}’s the one who took you to court.');
  const vow = (S.vows || []).find((v) => v.by === x && v.on === 'you' && !v.help);
  if (vow && !mate) return f('{He} said that {he}’d collect. Now {he} doesn’t even have to wait behind the curtain.');
  const r = S.receipts.find((q) => q.by === x && q.on === 'you');
  if (r?.why === 'lie' && r.n) return f('You took {his} ${n}, and broke your word. {He} told you to keep the money.', { n: r.n });
  if (r) return f(mate && RECEIPT_IN_CAR[r.why] || RECEIPT[r.why] || RECEIPT.road);
  if (S.receipts.some((q) => q.by === 'you' && q.on === x)) return road('You’ve got a receipt for {him}. This would be the night for it.', 'There’s a receipt in your pocket with {his} name on it.', 'You’ve still got a receipt for {him}.');
  const debt = (a, z) => S.money.find((m) => m.from === a && m.to === z)?.n, owe = debt('you', x), owed = debt(x, 'you');
  if (owe) return f('You still owe {him} ${n}. {He} knows it to the cent.', { n: owe });
  if (S.favours.some((q) => q.from === 'you' && q.to === x)) return road('You owe {him} a favour, and {he} knows what night it is.', 'You still owe {him} a favour.', 'There’s a favour outstanding. It’s yours to pay.');
  if (owed) return f('{He} owes you ${n}.', { n: owed });
  if (S.favours.some((q) => q.from === x && q.to === 'you')) return f('{He} owes you one.');
  const last = S.results.findLast(q => fought(q, x));
  if (last?.third) return `${N(last.winner)} pinned ${obj(last.loser)} at Kettle Point.`;
  if (last?.late) return road('You were late getting a shoulder up last time. {He} got the pin.', 'You were late getting a shoulder up last time.', 'You were late with the shoulder last time.');
  if (last?.shooter && !last.gave && (mate ? last.how === 'shoot' : !['climb', 'corner'].includes(last.how))) return f(last.winner === 'you' ? 'You beat {him} last time. It turned into a real fight.' : '{He} beat you last time. It turned into a real fight.');
  const n = S.like[x].you;
  if (n >= 3) {
    if (Object.keys(S.people).some(o => o !== x && S.like[o].you > n)) {
      if (candidate) return f('{He} likes you. You get first pick of a partner.');
      if (tagLineup(S, 'you')) return road('{He} likes you. Your sides are still against each other.', '“One of our sides has got to lose,” {he} says. Nobody says anything for a mile.');
      if (mate && b.third) return f('{He} likes you. There are still three names on the card.');
      return road('{He} likes you. One of you still has to lie down.', '“One of us has got to lie down,” {he} says. Nobody says anything for a mile.');
    }
    return road('{He}’s the best friend that you’ve got here.', '{He}’s the best friend that you’ve got here. {He}’s brought sandwiches for both of you.');
  }
  if (n <= -2) return road('{He} can’t stand you.', '{He} can’t stand you. It’s been a quiet drive.');
  if (last) return last.winner === 'you'
    ? road('You won the last one.', '“You won the last one,” {he} says. {He}’s still looking at the road.')
    : road('{He} won the last one.', '“I won the last one,” {he} says. You hadn’t forgotten.');
  return '';
}
// Everybody's nights, most first, and what the next one could do.
export function standings(S) {
  const table = scores(S);
  const best = Object.keys(table).filter((x) => x !== 'you').sort((a, b) => table[b].nights - table[a].nights || (b === S.champ) - (a === S.champ))[0];
  return { me: table.you.nights, best, top: table[best].nights };
}
const nights = (n) => `${num(n)} night${n === 1 ? '' : 's'}`;
export const tally = (S) => {
  const { me, best, top } = standings(S);
  return me >= top ? `You ${me}. ${N(best)} ${top}.` : `${N(best)} ${top}. You ${me}.`;
};
// For the envelope, after every show. Nobody has to go and look at the board.
export function raceSays(S) {
  return [lead(S), pursuit(S, YEAR - S.show)].filter(Boolean).join(' ');
}
function lead(S) {
  const { me, best, top } = standings(S), gap = me - top, left = YEAR - S.show;
  if (!left) return order(S)[0] === 'you' ? 'You’ve won the year.' : N(order(S)[0]) + ' has won the year.';
  const safe = clinched(S, left);
  if (safe) return safe === 'you' ? 'The year’s yours. Nobody can catch you. There’s still the belt at midnight, your aim and the man in the balcony.' : `${N(safe)} has won the year. Nobody can catch ${WHO[safe].him}.`;
  if (S.champ === 'you') return gap > 0 ? `You’re leading the year by ${nights(gap)}.` : gap === 0 ? 'You’re level. Keep the belt one more night, and you’re in front.' : `You’re ${nights(-gap)} behind. Keep the belt for ${num(1 - gap)} more, and you’re in front.`;
  if (gap > 0) return `You’re leading the year by ${nights(gap)}, and you haven’t got the belt.${S.champ === best ? ` ${cap(WHO[best].he)}’s got it, and ${WHO[best].he}’s catching you up.` : ''}`;
  if (gap === 0) return me ? `You’re level${S.champ === best ? `, and ${WHO[best].he}’s got the belt` : S.champ ? ', and somebody else has got the belt' : ', and the belt’s vacant'}.` : 'Nobody’s in front yet.';
  return `You’re ${nights(-gap)} behind, with ${num(left)} shows left this year.${S.champ === best && S.show === 1 ? ` Every time that ${WHO[best].he} keeps it, it’s one more.` : ''}`;
}
// For the last page: only when the next show could change who's in front.
export function stake(S) {
  const b = boutOf(S, 'you'), { me, best, top } = standings(S), gap = me - top;
  if (b?.title) {
    if (gap === 0 && me) return `${tally(S)} ${S.champ === 'you' ? 'Keep it' : 'Win it'}, and you’re leading the year.`;
    if (gap === -1) return `${tally(S)} ${S.champ === 'you' ? 'Keep it' : 'Win it'}, and you’re level for the year.`;
    if (gap === 1 && S.champ === best) return `${tally(S)} Lose, and ${WHO[best].he}’s level with you.`;
    return S.champ === 'you' && S.people.you.nights === 1 ? 'You’ve had it for one night. That’s one more than most people get.' : '';
  }
  // On tag night, whoever's got it keeps it.
  if (S.card.bouts.at(-1).title === false) {
    if (S.champ === 'you') return 'The belt’s not on the line. Turn up, and you’ll still have it afterwards.';
    if (S.champ === best && (gap === 1 || (gap === 0 && me))) return `${tally(S)} The belt’s not on the line, so ${WHO[best].he}’ll be ${gap ? 'level with you' : 'in front'}.`;
    const tag = tagLineup(S, 'you');
    return tag && [tag.opponent, ...tag.partners].includes(S.champ) ? 'It isn’t for the belt. Pin the champion, though, and you’ll be nearer a shot at it.' : '';
  }
  if (S.champ === best && gap === 1) return `${tally(S)} If ${WHO[best].he} keeps the belt, ${WHO[best].he}’s level with you.`;
  if (S.champ === best && gap === 0 && me) return `${tally(S)} If ${WHO[best].he} keeps the belt, ${WHO[best].he}’s in front.`;
  return '';
}
// Where you are in the line for the belt, and the reason, if it's something that you did. Nobody should have to wonder why it wasn't them.
const LINE = {
  refused: 'You’re {n} in line for the belt. You wouldn’t do as you were told, and it’s put you back.', had: 'You’re {n} in line for the belt. You’ve just had a go.',
  pinned: 'You’re {n} in line for the belt. You pinned the champion, and that’s helped.',
  called: 'You’re {n} in line for the belt. Calling out the champion has helped.', asked: 'You’re {n} in line for the belt. The champion’s asked for you, and that’s helped.'
};
const PLACES = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
export function lineSays(S) {
  const b = boutOf(S, 'you'), n = place(S, 'you');
  if (!b || b.title || n < 1) return '';
  const l = S.line[n - 1];
  if (l.block) return 'You’re ' + (n === S.line.length ? 'last' : PLACES[n]) + ' in line. ' + HELP[l.block];
  return (LINE[l.why?.[0] || reason(S, 'you')] || (n < 4 ? 'You’re {n} in line for the belt. Win this, and you’ll be nearer.' : 'You’re {n} in line for the belt.')).replace('{n}', n === S.line.length ? 'last' : PLACES[n]);
}
// Somebody wants a word when you get there. It says who, and it doesn't quite say why.
const WORD = {
  shirt: 'The booker’s looking for somebody to referee the main event.',
  second: '{X} wants a second against Apollo.', collect: '{X}’s been asking which car’s yours.', square: '{X} wants to do something for you. {He} hasn’t said what.', letme: '{X} wants a word before the bell. {He}’s been to the bank.', easy: '{X} wants a word before the bell. {He} hasn’t slept.',
  lastnight: '{X} wants a word before the bell. {He}’s still got the belt on.', warning: '{X} wants a word before the bell. {He} isn’t smiling.', told: '{X} has heard something. It’s about you.',
  dueloss: '{X} says that it’s about that favour.', duecash: '{X} says that it’s about that favour.', dueword: '{X} says that it’s about that favour.', loan: '{X}’s been asking if you’ve been paid yet.',
  hush: '{X} wants a word before the bell. {He}’d like you to know that {he} hears very well.', plot: '{X} wants a word when you get there. You’re not to bring anybody.', nephew: 'The booker wants to talk to you about his nephew.', meet: 'There’s somebody new, waiting at the stage door.', card: 'Norris has got some post for you.',
  turnheel: 'The booker wants a word with you. He’s asked for the door to be shut.', turnface: 'The booker wants a word with you. He’s asked for the door to be shut.'
};
export function seatWord(S) {
  const mate = S.eve?.mate;
  if (!mate || !boutOf(S, 'you')) return '';
  const asked = S.asks?.who === mate;
  const vow = (S.vows || []).find(q => q.on === 'you' && !q.help && q.by === mate);
  if (!asked && !vow) return '';
  return said(earlierRide(S, mate)
    ? `“I’ll want a word before the bell on ${SHOWS[S.show - 1].date},” says {X}.`
    : '“I’ll want a word before the bell,” says {X}.', mate);
}
// Anything else that's waiting for you when you get there. Two at most.
export function waitingThere(S) {
  const p = S.people.you, b = boutOf(S, 'you'), x = b && rival(b, 'you'), out = [];
  if (!b) return out;
  const word = seatWord(S), mate = S.eve?.mate;
  if (word) out.push(word);
  const opponent = facingMate(S, b), tag = tagLineup(S, 'you');
  if (S.tip && !tag?.partners.includes(S.tip.who) && S.tip.who !== opponent && (!opponent || S.tip.by !== mate)) out.push(`${S.tip.who === x ? '' : `${N(S.tip.who)}’s booked to lose to ${obj(S.plans && rival(boutOf(S, S.tip.who), S.tip.who))}. `}“${cap(S.tip.who === x ? WHO[x].he : obj(S.tip.who))}${S.tip.shoot ? ' isn’t lying down for anybody' : '’ll do as ' + (WHO[S.tip.who].he) + '’s told'},” says ${obj(S.tip.by)}.`);
  const gone = S.people.you.marks.gone;
  if (gone?.show === S.show - 1) out.push(said('{X} lost the belt, so the shot that {he} promised you went with it.', gone.by));
  if (S.eve?.to === 'doctor') out.push('You can hardly stand. The doctor will want a look at you first.');
  const v = (S.vows || []).find((q) => q.on === 'you' && !q.help && q.by !== x && q.by !== mate);
  if (v) out.push(said('{X} still hasn’t collected.', v.by));
  if (S.asks && S.eve?.to !== 'doctor' && S.asks.who !== mate) out.push(said(WORD[S.asks.k], S.asks.who));
  const due = S.bills.filter((q) => q.due <= S.show).reduce((n, q) => n + q.n, 0);
  if (due > p.cash) out.push(`$${due} is due after the show. You’ve got $${p.cash}.`);
  return out.slice(0, 2);
}
export const there = (S) => TOWNS[SHOWS[S.show - 1].town].n;
export const bailed = (S) => (S.log.some((e) => e.k === 'bailed' && e.show === S.show - 1) ? 'You gave the sergeant your solicitor’s card. He read both sides of it, and let you go at breakfast.' : '');
export const lastNight = (S) => SHOWS[S.show - 1].big ? `It’s the last night of the ${['winter', 'spring', 'summer', 'autumn'][tourOf(S.show) - 1]} tour.` : '';

// What went on behind your back this tour. All of it's true, and this is the only place that you're told.
export function behind(S, from) {
  const l = S.log.filter((e) => e.show >= from), times = (n) => (n === 1 ? '' : n === 2 ? ', twice' : `, ${num(n)} times`), out = [];
  const count = (k, ok) => Object.entries(l.filter((e) => e.k === k && ok(e)).reduce((t, e) => ({ ...t, [e.by]: (t[e.by] || 0) + 1 }), {})).filter(([x]) => x !== 'you');
  for (const [x, n] of count('buried', (e) => e.who === 'you')) out.push([x, `${N(x)} ran you down to the booker${times(n)}.`]);
  for (const [x, n] of count('fib', () => true)) out.push([x, `${N(x)} told you something that wasn’t true${times(n)}.`]);
  for (const [x, n] of count('lied', (e) => e.to === 'you')) out.push([x, `${N(x)} promised to lie down for you, and didn’t${times(n)}.`]);
  // And whoever did the most of it, even if it wasn't to you.
  const [worst] = count('buried', (e) => e.who !== 'you').sort((a, b) => b[1] - a[1]);
  if (worst && worst[1] > 1) out.push([worst[0], `${N(worst[0])} went to the booker about somebody else${times(worst[1])}.`]);
  for (const e of l.filter((q) => q.k === 'bent')) {
    const r = S.results.find((q) => q.show === e.show && [q.a, q.b].includes('you') && [q.a, q.b].includes(e.by));
    if (r) out.push([e.by, `${N(e.by)} had bought Teddy a drink, the night that you met at ${TOWNS[SHOWS[e.show - 1].town].n}.`]);
  }
  return out;
}
