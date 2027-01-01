// The matches that aren't like the others: everybody round the ring, four of you in it, and a bull rope.
import { qualifierPlan, qualifierTitle } from './july.js';
import { JULY } from '../rules/table.js';
import { FALL_HIT, SPOT } from './falls.js';
import { counted, quiet } from '../rules/rope.js';
import { floorBody, sides, squareWith } from '../rules/jacks.js';
import { tagLineup } from '../rules/tag.js';
import { fond, receipt } from '../rules/state.js';
import { boutOf, kindOf, rival } from '../rules/booker.js';
import { and, cap, fill, N, num, obj } from './people.js';

export const freeHand = 'Nobody can be disqualified';
export function visitor(S) {
  if (!S.people.apollo) return '';
  if (S.show === JULY.announce) return 'The booker pins up Apollo’s contract. He’s booked to lose at Halloway. If he’s champion, whoever faces him is booked to take the belt.';

  if (S.show === 13) return 'The big company’s lent us Apollo Grant for the summer. Vic says he’s been a star everywhere. Nobody’s booked to beat him before Halloway.';
  if (S.show === JULY.last && S.champ === 'apollo') return 'Apollo’s last night. Whoever faces him is booked to take the belt.';
  return '';
}
export const visitorNotes = S => [visitor(S), S.show === JULY.announce && JULY.enabled && qualifierPlan].filter(Boolean);
export const friends = 'Alone against Apollo you’ve a four per cent chance in a fight. Ask two friends under Talk Business. Each costs a favour.';
export const KIND = { quit: 'I Quit', barn: 'Barn fight', triple: 'Triple threat', anywhere: 'Falls count anywhere', falls: 'Best of three falls', jacks: 'Lumberjack match', tag: 'Tag match', rope: 'Bull rope match' };
export const POSTED = { quit: KIND.quit, barn: KIND.barn, triple: KIND.triple, anywhere: KIND.anywhere, jacks: 'Everybody round the ring', tag: 'Tag match', rope: 'Bull rope' };
// What it says across the top of the poster, and how you'd put it to somebody.
const BILLED = { quit: [KIND.quit, ', in an I Quit match'], barn: [KIND.barn, ', in a barn fight'], triple: [KIND.triple, ', in a triple threat'], anywhere: [KIND.anywhere, ', with falls counting anywhere'], falls: [KIND.falls, ', the best of three falls'], jacks: [KIND.jacks, ', in a lumberjack match'], tag: [KIND.tag, ', in a tag match'], rope: [KIND.rope, ', in a bull rope match'], cage: ['Cage match', ', in the cage'], collar: ['Dog collar match', ', in dog collars'] };
export function billing(S, id) {
  const b = boutOf(S, id);
  if (b?.qualifier) return [qualifierTitle, ', for the last shot at Halloway'];
  return BILLED[b?.title && S.card.cage ? (S.card.collar ? 'collar' : 'cage') : S.card.mine === 'tag' ? tagLineup(S, id) && 'tag' : kindOf(S, id)] || ['', ''];
}
// Nobody defends the belt on tag night.
export function noBelt(S) {
  const top = S.card.bouts.at(-1), c = S.champ, b = boutOf(S, 'you'), tag = tagLineup(S, 'you');
  if (top.title !== false || !c) return '';
  if (c === 'you') return 'The belt’s not on the line. Whoever pins you will be nearer a shot at it, though.';
  if (b && rival(b, 'you') === c) return `The belt’s not on the line. Pin ${obj(c)}, though, and you’ll be nearer a shot at it.`;
  return `Nobody’s defending the belt tonight.${tag?.partners.includes(c) ? ` ${N(c)}’s in your match, as one of the four.` : ''}`;
}
const BRIEF = {
  jacks: ['Everybody else is standing round the ring.',
    'You can go over the top and choose which side. Friends let you rest. Grudges hurt, and they’re louder.',
    'It’s won with a pin, like any other match.', 'There’s no count out. You can still be thrown out for cheating.'],
  tag: ['There are four of you. You choose your partner, and {X} gets the other one.',
    'If they trap you in the wrong corner, reach for your partner. Better friends are more likely to take the tag.',
    'Any of the four can be pinned. A partner who doesn’t like you might take the win.',
    'You can still be thrown out for cheating.'],
  rope: ['You’re tied together by a bull rope.',
    'Drag {him}, touch the corners on the way past, or use the cowbell. Break the run and both counts go back to none.',
    'First to touch all four corners in a row wins.',
    'There’s no count out or disqualification.'],
  anywhere: ['Teddy follows you round the market.',
    'Pick where to go. Who’s standing there can help or hurt.',
    'One pin wins, wherever you are.', 'There’s no count out or disqualification.'],
  falls: ['There’s a minute between falls. The booker’s only picked the winner.',
    'Choose how hard to go for the early falls, and what to leave for the last.',
    'First to two falls wins.', 'There’s no count out or disqualification.'],
  quit: ['Dot has a microphone and there are no pins.',
    'Choose how to take the holds and what to do when the microphone comes down.',
    'Say “I quit” and you lose. Dot can stop it if there’s no answer.',
    'There’s no count out or disqualification.'],
  triple: ['All three of you wrestle at once.',
    'Choose who to go for or what to do when a cover starts. Anyone can break it up.',
    'First pin wins.', 'There’s no count out or disqualification.'],
  barn: ['You start in the yard.',
    'Choose how to get back to the ring. That’s where a pin counts.',
    'One pin wins.', 'There’s no count out or disqualification.'],
  cage: ['There’s a cage round the ring.',
    'If you’re underneath at the finish, you can try to climb out.',
    'A pin or a climb over the top wins.', 'There’s no count out or disqualification.'],
  collar: ['There’s a chain between your necks.',
    'Pull the chain to wear {him} out and take a little out of yourself.',
    'One pin wins. Body counts for more in a fight.', 'There’s no count out or disqualification.']
};
export function matchBrief(S) {
  const m = S.match;
  const k = m.title && S.card.cage ? S.card.collar ? 'collar' : 'cage' : m.kind;
  if (!BRIEF[k]) return m.noDQ ? ['No disqualification', ['It’s won with a pin. You can’t be thrown out for cheating.']] : null;
  const lines = BRIEF[k].map(t => fill(t, { X: m.x }));
  if (m.noDQ && ['jacks', 'tag'].includes(k)) lines[3] = 'There’s no count out or disqualification.';
  return [BILLED[k][0], lines];
}
const POSTER_RULE = {
  quit: 'Dot brings a microphone for I Quit.', barn: 'The barn fight starts in the yard.',
  triple: 'Three wrestlers at once, and the first pin wins.',
  anywhere: 'One pin, anywhere in the market.', falls: 'First to two falls wins.',
  jacks: 'Everybody else is round the ring tonight, so it matters who likes you.', rope: 'You’re tied together, and the first to touch four corners in a row wins.'
};
export function rules(S) {
  const k = kindOf(S, 'you');
  return POSTER_RULE[k] || '';
}
export const floorHeading = 'Which side do you land on?';
export const floorHint = 'Friends let you rest. Grudges hurt, and they’re louder.';
export const KIND_HIT = {
  ...FALL_HIT,
  floor: ['{X} throws you at the ropes, and you aren’t stopping. You’ve got about a second to pick a side.', 'You’re going over the top. You can see who’s waiting. You’ve just got time to choose.'],
  owed: ['You land at {X}’s feet. {He}’s been carrying that receipt around with {him}. It hurts.', '{X} helps you up, by the hair. “That’s for before,” {he} says. Then {he} puts you back in.'],
  boots: ['You land by {X}. {He} looks to see where the referee is. Then {he} looks for somewhere soft.', '{X} rolls you back in, and it takes {him} three kicks. One would have done it.'],
  catch: ['{X} breaks your fall. “Take your time,” {he} says. {He} stands in front of you while you do.', 'You land on {X}. {He} fusses with your boot until you’ve got your breath back.'],
  putback: ['{X} picks you up, and puts you back. {He} does it as if you were a parcel.', '{X} rolls you in under the bottom rope. {He} hasn’t got anything against you. {He} hasn’t got anything for you, either.'],
  outto: ['You put {X} out on {T}’s side. It’s a while before {he} comes back. It’s mostly boots.', '{X} goes over the top, and lands next to {T}. Everybody’s been looking forward to that.'],
  outno: ['You put {X} out by {T}. {He}’s back in before you’ve finished waving.', '{X} goes out, and {T} rolls {him} back in. It’s all very polite.'],
  corner: ['They’ve got you in the wrong corner. {X}’s in the right one, with a hand out. It’s fifteen feet, and there are two of them in it.', 'You’re on your knees in the wrong half of the ring. {X}’s leaning over the top rope, with one arm out.'],
  tag: ['You fall over, and your hand lands in {X}’s. {He} comes in like a brick through a window. You lie on the apron, and breathe.', '{X} stretches, and you stretch, and it’s a tag. {He} goes straight through {T}. The noise is enormous.'],
  backin: ['{X} comes back and tags you in.'],
  savepin: ['One. Two. {X} lands on the pair of you. The referee puts {him} back out.'],
  tagno: ['You get there. You put your hand up. {X} has found something wrong with {his} boot.', 'You reach for {X}. {He} looks at your hand, and gets down off the apron. The whole hall sees it.'],
  swing: ['You come up swinging. {X} goes back, and back again, and over the bottom rope.', 'You hit {X}, and then you hit whoever’s next to {him}. You walk to your own corner. You don’t run.'],
  swingno: ['You come up swinging. They’ve both seen that before. You’re back in the corner, a bit lower down.'],
  hold: ['You stay where you are, and take it. The longer you do, the louder they shout for you to get out.', 'You crawl for it, and get pulled back. You crawl again. A woman in row one is trying to climb in and help.'],
  blind: ['Somebody slaps your back. It’s {X}, on {his} way past. {He} covers {T}. One. Two. Three. It’s {his} arm that gets held up.', '{X} tags {himself} in, off your shoulder, and lies on {T}. One. Two. Three. You did the work.'],
  handed: ['You tag {X}. “Go on,” you say. {He} looks at {T}, and looks at you, and covers {him2}. One. Two. Three.'],
  offer: ['You get out from under {T}, and put a hand out to {X}.', 'You crawl to your corner, and reach up for {X}.'],
  handlost: ['{He} takes it. You roll out of the way, and it lands on {him} instead. One. Two. Three.', '{X} takes the tag, and {T}’s waiting. One. Two. {He} works out why you wanted it. Three.'],
  handno: ['{X} looks at your hand, and then at {T}. “No, thank you,” {he} says. {T} pulls you back. One. Two. Three.'],
  walk: ['You tag {X} in and walk. {T} hooks a leg. One. Two. Three. You don’t look round.', 'You tag {X} and leave. {T} rolls {him} up. One. Two. Three.'],
  broken: ['The rope goes slack. The referee waves off the corners. Start again.', 'That stops the run. The referee holds up a fist. None apiece.'],
  along: ['{X} does the pulling. You get a hand on every pad behind {his} back.'],
  restart: ['You pull {X} down. That wipes the slate clean. You go round again. One corner, another, a third.'],
  reverse: ['{X} stops you. Back to the start. {He} hauls you round to the third.'],
  ropes: ['There’s a loop on your wrist, and a loop on {X}’s, and a cowbell in the middle. It’s four corners, and you can both see the first one.', 'The referee checks the knots. Then he gets well out of the way. The nearest corner’s behind {X}.'],
  haul: ['You get the rope over your shoulder, and lean. {X} comes with you, on {his} back. You slap the corner.', 'You pull {X} along like a boat. It’s slow, and it’s uphill. That’s a corner.'],
  haulno: ['You pull. {X} pulls. You find out who’s heavier, and {he} slaps the corner.', 'You get within an inch of it. The rope goes tight, and so does your arm. {X} gets a hand to it.'],
  follow: ['{X} drags you to the corner, and touches it. You go past it on your stomach, and you touch it as well. Nobody says anything.', 'You let {X} do the pulling. {He} gets the corner. So do you, with one finger, on the way by.'],
  followno: ['{X} drags you to the corner, and then {he} looks round. You put your hand back where it was.', 'You reach for it as you go past. {X} gives the rope a tug. That’s only one of you who’s touched it.'],
  cowbell: ['You swing the rope, and the cowbell gets to {X} first. It’s a lovely note. The cows look in.', 'You hit {X} with the cowbell. It rings. {He} doesn’t get up to answer it.'],
  ropemine: ['You’ve got three corners. {X}’s got {n}, and {he}’s on the floor. The last one’s right there.'],
  ropetheirs: ['{X}’s got three corners, and {he}’s reaching for the last one. You’ve got {n}.'],
  ropecross: ['{X} looks at you, and drags you to {his} third corner. {He} promised. {He}’s reaching for the last one, and you’ve got {n}.'],
  ropegift: ['{X}’s got three. {He} stops, with one hand out, and lets the rope go slack. “Go on,” {he} says. You’ve been given it.'],
  reach: ['There’s one corner left. You both go for it.', 'You’ve both got a hand out. The rope’s as tight as it’ll go.'],
  ropethree: ['You put your hand on it. That’s all four. You both lie there, still tied together, for a bit.', 'You touch it. The bell goes, and so does the other bell.'],
  ropelost: ['You let the rope out, a foot at a time. {X} puts {his} hand on the last one.', '{X} gets there. You make it look as if you were trying to stop {him}.'],
  ropegave: ['You let go of the rope. {X} looks at the end of it, and at you, and touches the last corner.'],
  roperefused: ['You shake your head, and give the rope a tug. {X} shrugs, and touches the last one, the way it says on the sheet.'],
  slydash: ['{X} reaches for the last one, and you’re nearer. You’ve been touching them all along. The referee counts on his fingers, and points at you.'],
  dash: ['You go past {X} with the rope burning your hand, and you’ve got the corner before {he} has. Nobody’s acting now.', 'You pull, for real, and {X} comes off {his} feet. You touch it. The booker’s hat comes off.'],
  dashno: ['You go for it. The rope goes tight, a foot short. {X} looks at you, and puts {his} hand on the corner.'],
  held: ['{X} wasn’t meant to get up. {He} does, and pulls. You hang on to the rope with everything, and get one hand on it.'],
  robbed: ['{X} touches the fourth. You’ve still got the rope.']
};
const f = (t, X, more) => fill(t, { X, ...more }).replace(/^./, (c) => c.toUpperCase());
const none = (n) => (n ? num(n) : 'none');
// As it was when it was said. The count goes on after it.
export const inKind = (S, t, n = counted(S)) => t.replace('{n}', none(n));
// What's on the button, when it isn't what it would be on any other night.
const ENDING = {
  jacks: {
    kick: (S) => { const n = sides(S, 'you'); return ['Kick out', `It’s a real fight. ${n.mine ? cap(num(n.mine)) : 'None'} of them would help you, and ${none(n.theirs)} would help {him}`]; }
  },
  tag: {
    hand: (S) => (S.match.phase === 'cover' ? ['Let {T} finish it', S.match.x === S.champ ? 'You’d win, but it’s {T} who’d have pinned the champion' : '{T} gets the win. That’s a favour']
      : ['Tag {T} in, to lose it', S.champ === 'you' ? 'Nobody would have pinned the champion. You’d owe {T} one' : 'You wouldn’t be the one who’s beaten. You’d owe {T} one']),
    walk: () => ['Walk out on {T}', '{T} gets beaten, and has a receipt for you. The boys won’t forget it']
  },
  rope: {
    cover: () => ['Touch the last one', 'As booked. If {he} does {his} part, you win'], give: () => ['Let go of the rope', 'Let {him} win. The booker won’t like it'],
    take: () => ['Take the four corners', 'You win one that you were booked to lose'], stay: () => ['Let {him} touch it', 'As booked. The booker remembers it'],
    kick: (S) => [quiet(S) ? 'Get there first' : 'Stop {him} and start again', quiet(S) ? 'It’ll look like an accident. The booker won’t mind it as much' : 'You’d be going against the booker, and it’ll show']
  }
};
export function kindEnding(S, k) {
  if (k === 'coins' && (S.card.cage && S.match.title || ['falls', 'anywhere', 'barn'].includes(S.match.kind)))
    return ['Kick out, with the coins', 'No disqualification. It’s a fight from here'];
  const o = ENDING[S.match.kind]?.[k]?.(S);
  return o && o.map((t) => f(t, S.match.x, { T: S.match.mate }));
}
export const ASK = {
  rope: { cover: 'You’re booked to win. The last corner’s in front of you.', under: 'You’re booked to lose. {He}’s got one hand out.', gift: 'You’re booked to lose. {He}’s letting you win.' }
};
// How much of a friend somebody would be tonight.
export function mateNote(S, x) {
  if (receipt(S, x, 'you')) return f('{He}’s got a receipt for you', x);
  const n = fond(S, x, 'you');
  return f(n >= 4 ? '{He}’d do anything for you' : n >= 1 ? '{He} likes you' : n >= 0 ? '{He} might be there when you need {him}' : '{He} doesn’t like you, and might want it for {himself}', x);
}
const bodyNote = (n, body = 'Body') => `<strong>${body} ${n ? (n > 0 ? 'up ' : 'down ') + Math.abs(n) : 'stays the same'}</strong>`;
export function floorLabel(S, o) {
  const { foes, pals, owed, who } = o, rest = who.length - foes.length - pals.length;
  const bits = [owed.length && `${N(owed[0])}’s got a receipt for you${squareWith(S, o) ? ', and you’ll be square' : ''}`, foes.length > owed.length && !owed.length && (foes.length === 1 ? `${N(foes[0])} can’t stand you` : `${cap(num(foes.length))} of them can’t stand you`), pals.length && (pals.length === 1 ? `${N(pals[0])} will look after you` : `${cap(num(pals.length))} of them will look after you`), !foes.length && !pals.length && rest && 'They’ll just put you back in'];
  return [cap(and(who.map(obj))), [...bits.filter(Boolean), bodyNote(floorBody(S, o, S.match.id))].join('. ')];
}
export const outLabel = (S, o) => {
  const who = o.foes.length ? o.foes : o.who.slice(0, 1);
  return [f('Put {him} out, by ', S.match.x) + and(who.slice(0, 2).map(obj)), bodyNote(o.body, f('{His} Body', S.match.x))];
};
const CORNER = {
  tag: ['Reach for {X}', 'Get your breath back if {he} takes it'], fight: ['Fight your way out', 'If it doesn’t work, you’ll feel it'], hold: ['Take a bit more of it', 'They’ll go mad when you get out. It’ll hurt']
};
export const cornerLabel = (S, k) => CORNER[k].map((t) => f(t, S.match.mate));
const PULL = {
  haul: ['Drag {him} to it', 'A corner for you. Or it’s one for {him}. It’s hard work'], follow: ['Let {him} drag you, and touch it too', '{He} gets one. So do you, if {he} doesn’t look round'], cowbell: ['Hit {him} with the cowbell', 'It takes a lot out of {him}. Both back to none']
};
export const pullLabel = (S, k) => PULL[k].map((t) => f(t, S.match.x));
export const ahead = (S) => {
  const [a, b] = S.match.run || [0, 0];
  return `You ${a} · ${N(S.match.x)} ${b}`;
};
// And afterwards.
export function kindResult(r) {
  const mine = r.winner === 'you';
  if (['dq', 'count', 'stop'].includes(r.how)) return '';
  if (r.third) return `${N(r.winner)} pinned ${obj(r.loser)}.` + (r.claim ? ` ${N(r.claim)} went to the booker. “Nobody pinned me.” There’s a claim for a return match.` : !r.title ? ` ${N(r.winner)} ${mine ? 'get' : 'gets'} the champion at Halloway.` : '');
  if (r.pins) return `${N(r.winner)} beat ${obj(r.loser)} by two falls to ${r.pins.length === 2 ? 'none' : 'one'}.${r.late ? ' You got a shoulder up too late.' : r.shooter && !r.gave ? ' The last fall was a fight.' : ''}`;
  if (r.where) return `${N(r.winner)} pinned ${obj(r.loser)} ${SPOT[r.where]}.`;
  if (r.kind === 'rope') {
    const did = `${N(r.winner)} touched all four corners before ${obj(r.loser)} did.`;
    return did + (!r.shooter || r.gave ? '' : r.quiet && r.shooter === r.winner ? ' It looked like an accident.' : r.shooter === r.winner ? ` ${mine ? 'You weren’t' : N(r.winner) + ' wasn’t'} supposed to.` : ` ${N(r.shooter)} tried to get there first.`);
  }
  if (r.kind !== 'tag' || !r.mate) return '';
  const us = `You and ${obj(r.mate)}`, them = `${obj(r.a === 'you' ? r.b : r.a)} and ${obj(r.foe)}`;
  if (r.walk) return `${cap(them)} beat ${obj(r.mate)}. You’d gone.`;
  const by = r.by || r.winner, on = r.on || r.loser, how = ` ${N(by)} pinned ${obj(on)}.`;
  const twist = r.late ? ' You were late getting out.' : r.shooter && !r.gave ? (r.shooter === r.winner ? ` ${mine ? 'You weren’t' : N(r.winner) + ' wasn’t'} supposed to.` : ` ${N(r.shooter)} wouldn’t lie down.`) : r.blind ? ' It was meant to be you.' : '';
  return (mine ? `${us} beat ${them}.` : `${cap(them)} beat you and ${obj(r.mate)}.`) + how + twist;
}
export function kindVerdict(r) {
  if (r.walk) return 'You weren’t there';
  if (r.how === 'tag') return r.blind ? 'Your side wins. You didn’t' : r.winner === 'you' ? 'Your side wins' : 'Your side loses';
  if (r.how === 'corner') return r.winner === 'you' ? (r.booked === 'you' ? 'You win' : 'You got there first') : r.booked === 'you' ? 'You were meant to win' : 'You lose';
  return '';
}
export const KIND_SAID = {
  barn: ['The Courier found straw between the pages of his notebook.'],
  triple: ['The Courier’s drawn a little diagram to show whose leg it was.'],
  anywhere: ['The Courier has filed his report from the fish market. He’s enclosed a claim for shoes.'],
  falls: ['The Courier stayed for every fall. He missed the last bus.'],
  corner: ['“I counted the corners twice,” says the Courier. “There are four, and somebody had them all.”', 'The Courier thinks that somebody touched something out of turn. He’s drawn a square.'],
  walk: ['“One of them left early,” says the Courier. “I assumed that there was a bus.”', 'The Courier has listed you under Arrivals and Departures.'],
  blind: ['“The wrong arm got held up,” says the Courier, “and nobody on the end of it seemed to mind.”'],
  jacks: ['“I have never seen so many people help somebody back to work,” says the Courier.'],
  tag: ['“There were four of them,” says the Courier. “I had to buy a second pencil.”'],
  rope: ['The Courier has reviewed the cowbell. He thought that it came in a little late.']
};
