// Setting one of them on another: what you can say, what they do about it, who else heard, and what came of it.
// {X} is whoever you're telling, {T} is whoever it's about, and {E} is whoever's near enough to hear.
import { tellable } from '../rules/stir.js';
import { tagLineup } from '../rules/tag.js';
import { boutOf, place, rival } from '../rules/booker.js';

import { tonight } from '../rules/state.js';
import { TEMPER } from '../seats/temper.js';
import { cap, fill, N, obj, turn, WHO } from './people.js';

const f = (t, X, T, E) => fill(t.replaceAll('{E}', obj(E)).replaceAll('{Ehe}', E ? WHO[E].he : '').replaceAll('{EHe}', E ? cap(WHO[E].he) : '').replaceAll('{Ehis}', E ? WHO[E].his : '').replaceAll('{t}', T ? WHO[T].him : '').replaceAll('{this}', T ? WHO[T].his : ''), { X, T }).replace(/^./, (c) => c.toUpperCase());
// The button, before you've decided what to say.
export const setLabel = (S, x, o) => [f('Tell {him} about {T}', x, o.y), o.off ? 'You’ve said enough for one night' : tellable(S, 'you', x) ? 'You know something that {he} doesn’t' : 'You’d have to make something up'].map((t) => f(t, x, o.y));

const TRUE = { cards: 'Say that {T} cheated at cards', dig: 'Say that {T} has been to the booker about {him}', shoot: 'Say that {T} won’t lie down for {him} tonight', aim: 'Say that {T} is out to get {him}' };
// Something that nobody said, about whoever it is.
const LIE = {
  vic: ['Say that Vic feels sorry for {him}', 'Say that Vic asked who {he} was'], silk: ['Say that Silk calls {him} the furniture', 'Say that Silk does an impression of {him}'],
  colt: ['Say that Colt thought {he}’d retired', 'Say that Colt’s mum feels sorry for {him}'], birdie: ['Say that Birdie has crossed {him} out of her book', 'Say that Birdie says {he}’s finished'],
  ox: ['Say that Ox thinks {he}’s soft', 'Say that Ox could beat {him} asleep, and says so'], presidente: ['Say that El Presidente has never heard of {him}', 'Say that El Presidente won’t sit near {him}'],
  rev: ['Say that Rev’s been praying for {him} to retire', 'Say that Rev did a sermon about {him}'], dutch: ['Say that Dutch does {his} walk for the others', 'Say that Dutch has a name for {him}'],
  apollo: ['Say Apollo won’t share a bill with {him}', 'Say Apollo asked for {his} name in smaller print'],
  chip: ['Say that Chip wants his uncle to sack {him}', 'Say that Chip offered to buy {his} boots'], matron: ['Say that the Matron tells people {he} cries', 'Say that the Matron says {he} should be in bed']
};
const ODDS = { yes: '{X} would believe it', maybe: '{X} might believe it', doubt: 'You’d have to be lucky', no: '{X} wouldn’t believe it from you' };
export function tellLabel(S, x, o) {
  const k = o.known, from = k?.paper ? 'Mrs Lamb’s page. You’ve seen it in writing.' : k && (k.k === 'cards' ? 'You were at the table' : k.from === k.by ? '{X} would want to know. {T} asked you to help' : `${ODDS[o.odds]}. ${k.from === 'silk' ? 'Silk said it. It might be true' : k.from === 'connie' ? 'You had it from Connie' : 'You had it from ' + obj(k.from)}`);
  return (o.k === 'truth' ? [TRUE[k.k], from] : [turn(LIE[o.y], S.show + x.length), 'It isn’t true. ' + ODDS[o.odds]]).map((t) => f(t, x, o.y));
}
// What they're like, and who's listening. You're told both before you open your mouth.
const WAY = {
  ring: '{X} settles things in the ring. {He}’d want {T} at the very next show.', booker: '{X} takes things to the booker. It’d put {T} down the line.', ask: '{X} would go and ask {T}, to {this} face. Never tell {him} anything that isn’t true.'
};
const EAR = {
  tells: '{E}’s near enough to hear, and {Ehe} likes {T}.', laughs: '{E}’s near enough to hear. {EHe} won’t mind.', lost: '{E}’s near enough to hear. {EHe}’ll think that it’s about somebody else.', asks: '{E}’s near enough to hear, and {Ehe} doesn’t do anything for nothing.'
};
export const wayText = (x, y) => f(WAY[TEMPER[x].way], x, y);
export const earText = (x, y, e) => (e ? f(EAR[e.how], x, y, e.who) : 'There’s nobody near enough to hear.');

// How each of them takes it. The first is if they believe you.
const TAKES = {
  vic: [['Vic takes his glasses off, folds them, and puts them in his top pocket. “Thank you for telling me,” he says.', '“I see,” says Vic. He’s been doing up the same button since you started.'], '“That doesn’t sound right,” says Vic. He offers you a mint.'],
  silk: [['Silk stops combing. “Say that again,” he says. “Slower.”', 'Silk laughs. He looks in the mirror, to see how it’s going. It isn’t going well.'], '“I’d have started that one better,” says Silk. He goes back to his hair.'],
  colt: [['Colt’s ears go red. “I thought that we were friends,” he says. He’s taken his hat off.', '“About me?” says Colt. He sits down on somebody’s sandwiches.'], '“No,” says Colt. “I’d have noticed.” He hasn’t noticed that his boots are on the wrong feet.'],
  birdie: [['Birdie writes it down, and the time. She underlines it. She presses quite hard.', '“Did they,” says Birdie. She takes her good earrings out.'], '“Who told you to tell me that?” says Birdie. She’s got her pencil out, and it’s your name that she’s writing.'],
  ox: [['Ox puts his sandwich down. In eleven years, nobody’s seen him put a sandwich down.', '“Oh,” says Ox. He gets up. It takes a while, and the light changes.'], 'Ox thinks about it for as long as it takes to eat an apple. “Nah,” he says.'],
  presidente: [['“Nobody does this to El Presidente,” says El Presidente. He’s delighted. He’s got his cape.', '“I will be merciful,” says El Presidente. He goes off to not be merciful.'], '“They speak of me,” says El Presidente. “Naturally.” He pats you on the head.'],
  rev: [['Rev shuts his hymn book on his finger. He doesn’t appear to notice.', '“I’ll pray for them,” says Rev. He takes his collar off first.'], '“There’s a commandment about that,” says Rev. He tells you which number.'],
  dutch: [['Dutch laughs, and then he doesn’t. “Right,” he says. He puts his good teeth in his locker.', '“Did they now,” says Dutch. He cracks his knuckles. He’s only got six that still do it.'], '“That’s one of mine,” says Dutch. “I told that one in 1979.”'],
  apollo: [['“I’ll ask,” says Apollo. He takes you with him.', 'Apollo pulls up a third chair.'], '“Let’s leave it there,” says Apollo. He stands up.'],
  matron: [['“I see,” says the Matron. She rolls one sleeve up, and then the other one.', 'The Matron puts her watch in her pocket. It’s so that it doesn’t get broken.'], '“Tongue out,” says the Matron. She has a look. “As I thought,” she says.'],
  chip: [['“Do they know who my uncle is?” says Chip. He’s gone a funny colour.', 'Chip goes to find a telephone. He’s got the coins ready.'], '“Everybody likes me,” says Chip. “I asked them.”']
};
const THEN = {
  ring: '{He}’s gone to find the booker. {He} wants {T} at the next show, and {he}’s going to get {t}.', booker: 'You can hear {him} through the booker’s wall. {T}’s name comes up a lot.',
  true: '{X} goes and asks {T}, to {this} face. {T} doesn’t say that it isn’t so. They’re going to settle it at the next show.',
  ask: '{X} goes and asks {T}, to {this} face. {T} hasn’t got the faintest idea what {he}’s talking about. Then they both look round for you.'
};
const HEARD = {
  tells: '{E} gets up without a word, and goes to find {T}.', asks: '{E} has stopped lacing {Ehis} boots. {EHe} hasn’t started again.', laughs: '{E} heard all of it. {EHe}’s having a lovely evening.', lost: '{E} asks if somebody’s died.'
};
export function setSays(s) {
  const { who: x, on: y, how, r, ear, heard, said, back, out } = s.e, [yes, no] = TAKES[x];
  const owes = said === 'truth' && !['no', 'ask'].includes(how) ? ' {X} owes you one.' : '';
  const next = how === 'no' ? (back && heard !== 'tells' ? '{X} mentions it to {T}, on the way to the kettle. {T} looks over at you.' : '') : THEN[how === 'ring' && TEMPER[x].way === 'ask' ? 'true' : how] + owes;
  return [how === 'no' ? no : turn(yes, r), next && f(next, x, y), ear && !out ? f(HEARD[heard], x, y, ear) : ''].filter(Boolean);
}

// The last page of the night, and the town: the match that you made.
export function coming(S) {
  const q = tonight(S), e = S.log.findLast((o) => o.k === 'set' && o.by === 'you');
  if (q && S.card) {
    const b = boutOf(S, q.a);
    if (!b || rival(b, q.a) !== q.b) return f('{X} wanted {T} tonight. The booker couldn’t do it.', q.a, q.b);
    if (b === tagLineup(S, 'you')?.other) return f('{X} asked for {T}. They’re both in your tag match. You pick the partners.', q.a, q.b);
    const belt = b.title && S.champ;
    return belt ? f(q.a === S.champ ? 'And for the belt, {X} against {T}. {X} asked for {t}, because of what you said.' : 'And for the belt, {T} against {X}. {X} asked for it, because of what you said.', q.a, q.b) : f('{X} has got {T}. {He} asked for {t}, because of what you said.', q.a, q.b);
  }
  if (e?.how === 'booker' && e.show === S.show - 1) {
    const n = place(S, e.on);
    return S.champ === e.on ? f('{X} has had a word with the booker. He’s wondering if it’s time that somebody else had the belt off {T}.', e.who, e.on) : n > 1 ? f(`{X} has had a word with the booker. {T}’s ${['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'][n]} in line for the belt now.`, e.who, e.on) : '';
  }
  return '';
}
const foldedResult = (S, e) => S.results.some(r => r.show === e.met && r.tagged && [r.a, r.b].includes(e.who) && [r.a, r.b].includes(e.on));
// The page with the paper on it, on the night that they meet.
export function cameText(S) {
  const e = S.log.findLast((o) => o.k === 'set' && o.met === S.show);
  if (!e) return null;
  const won = e.won === e.who, owes = S.favours.some((q) => q.from === e.who && q.to === e.by);
  const t = foldedResult(S, e) ? '{X} asked for {T}. They ended up in your tag match.' : e.belt === 2 && won ? `{X}’s got the belt.${owes ? ' {He} got it because of you, and {he} still owes you one.' : ' {He} got it because of you. {He} hasn’t mentioned it.'}`
    : e.belt === 2 ? '{T}’s got the belt, and it was {X} that you sent. It’s the sort of thing that could happen to anybody.'
    : won ? '{X} beat {T}. {He} nods to you, on {his} way to put some ice on it.' : '{T} beat {X}. {X}’s holding {his} ribs. {He}’s looking at you while {he} does it.';
  const out = e.out ? 'Afterwards, they had a talk. Your name came up. It turns out that nobody ever said it, and they’ve each got a receipt for you.' : e.lie && e.said === 'tale' ? 'They haven’t spoken since. So neither of them knows that you made it up.' : '';
  return { h: f('You set {X} on {T}', e.who, e.on), t: f(t, e.who, e.on), out };
}
// The end of the tour. All of it, with names.
export function mischief(S, from) {
  return S.log.filter((e) => e.k === 'set' && e.by === 'you' && e.show >= from).map((e) => {
    const said = e.said === 'tale' ? 'You told {X} a lie about {T}.' : e.lie ? 'You told {X} what you’d heard about {T}. It wasn’t true.' : 'You told {X} the truth about {T}.';
    const then = e.how === 'no' ? '{He} didn’t believe you.' : e.how === 'ask' ? '{He} went and asked.' : e.how === 'booker' ? '{He} went to the booker.' : !e.met ? 'They never got to settle it.' : foldedResult(S, e) ? 'They were both in your tag match.' : `${N(e.won)} won${e.belt === 2 ? ' the belt' : ''}.`;
    return [e.who, f(`${said} ${then}${e.out && e.how !== 'ask' ? ' They both found out.' : e.back ? ' {T} heard that it was you.' : ''}`, e.who, e.on)];
  });
}
