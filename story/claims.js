// How somebody says a thing. Every line that people say about themselves has to work when it's so and when it isn't.
import { BIG, T } from '../rules/table.js';
import { the } from './calendar.js';
import { N, Poss, cap, he, him, his, num, obj, one, poss, v } from './people.js';

export const parts = { neck: 'neck', back: 'back', shoulder: 'shoulder', hands: 'hands', knee: 'knee' };
const areBad = (k) => (k === 'hands' ? 'hands are' : parts[k] + '’s');
const self = {
  night: [
    'It was {d}.',
    'He wanted {d} to go wrong.',
    '{D}. He said that I was the only one he’d asked.',
    'He had {d} written down. He turned the page round, so that I could read it.',
    '{D}. He shut the door before he said it.',
    'He asked me about {d}. He called it a favour.'
  ],
  never: ['The booker never asked me about any of them.', 'He asked me about my boots. That was all.', 'He forgot what he’d called me in for.'],
  signed: ['I signed it.', 'I’ve signed. There. I’ve said it.', 'I took his fifty dollars.'],
  unsigned: ['I didn’t sign it.', 'I gave him his pen back.', 'I said no. He wrote that down as well.', 'I’ve not signed anything.'],
  sore: ['It’s my {p}. Keep off {i}, would you?', 'My {b} bad.', 'Stay off my {p} tonight. You can have the rest of me.', 'My {b} not right. {H} been since Halloway.'],
  packed: ['It’s packed.', 'It’s packed. I like to be ready.'],
  open: ['It’s not packed.', 'There’s nothing in it but boots.', 'No. I’ve got shirts on the radiator.'],
  locks: ['She’s changed the locks. Everything I own is in there.', 'I’ve got nowhere to unpack it. She’s changed the locks.', 'That’s not a packed case. That’s my house.'],
  stay: ['I’ll be staying down.', 'I’m doing what it says on the board.', 'I’ll be looking at the lights.', 'I’m losing. It’s on the board.'],
  up: ['I’m getting up.', 'I’m going to get up tonight. I thought you should know.'],
  short: ['I can’t pay him.', 'I haven’t got it. I’m not close.'],
  paid: ['I’ve got it.', 'I can pay him. Just.'],
  took: ['I’ve had some out of it. It’s going back.', 'I borrowed some. I’ve got it written down.'],
  untouched: ['I’ve not touched it.', 'It’s all there, as far as I know.', 'I haven’t had the lid off.']
};
// What they say about somebody else. {X} is who, and it works if that's you.
const other = {
  signed: ['{X} {has} signed. I’d put money on it.', 'It’s {X}. I’d bet my boots.', 'I think that {X} took the fifty dollars.', '{X}. I can’t prove it.', 'If you want a name, it’s {X}.', 'I’d say that it’s {X}.', 'I’ve thought about it. It’s {X}.'],
  unsigned: ['Not {X}. I don’t think {he} signed.', '{X}? No. I’d be surprised.', 'I don’t think that it’s {X}.', 'If {X} signed, I’m a ballet dancer.', 'I’d leave {X} out of it.', 'It isn’t {X}. I’d put money on that.'],
  packed: ['{Xs} case is packed. I’ve seen it.', 'I’ve seen {xs} case. It’s packed.', '{Xs} case? Packed. I saw it myself.', 'It’s packed, {xs} case. I looked.'],
  open: ['I’ve seen in {xs} case. It wasn’t packed.', '{Xs} case isn’t packed. I looked.', '{Xs} case? I’ve seen in it. It’s nowhere near packed.', 'I’ve seen {xs} case open. It wasn’t packed.'],
  trust: ['I’d get in a car with {X}.', 'I’d lend {X} my boots.', 'I’d go in for the coffees, and leave {X} with the car.', '{X}? I’d share a room with {him}.', 'I’d let {X} hold the tin.', 'I’d sleep in a car that {X} was driving.'],
  doubt: ['I wouldn’t get in a car with {X}.', 'I wouldn’t lend {X} my boots.', 'I’d sit where I can see {X}.', 'I wouldn’t leave {X} with the car.', 'I’d count the tin if {X} had been near it.', 'I’d want to see {X} go in for the coffees first.'],
  night: ['{He} hasn’t told me.', 'You’d have to ask {him}.', '{He}’s never said. Not to me.', 'I don’t know. {He} hasn’t told me.'],
  whether: ['I don’t know. I go back and forth.', 'I couldn’t tell you.', 'I really don’t know.', 'Ask me tomorrow. I don’t know.', 'I can’t make {him} out.'],
  unseen: ['I haven’t seen in it.', 'I don’t know. I’ve not seen in it.', 'I couldn’t tell you what’s in it.', 'No. I haven’t had the chance.'],
  means: ['Not that I’ve heard.', 'If {he} {is}, {he} {has}n’t told me.', 'I haven’t heard anything.', 'Nobody’s said so to me.']
};
const aims = (pick, me) => ({
  climber: 'I came for the belt.',
  outlaw: 'I want to win ' + num(T.outlaw) + ' that I was told to lose.',
  receipt: 'I came to get ' + pick + ' back for October.',
  kingmaker: 'I want ' + pick + ' to have the belt. Once would do.',
  shepherd: 'I’m here to see that ' + pick + ' ' + (pick === 'you' ? 'pay' : 'pays') + ' what ' + me + ' owe' + (pick === 'you' ? '' : 's') + '.',
  lastrun: 'I want one good match. Just one, before I stop.',
  draw: 'I want to be the name at the top of the poster.',
  company: 'I came to keep this company going. That’s all.'
});
export function fact(c, by, to, key = '') {
  const mine = c.who === by,
    who = c.who === to ? 'you' : obj(c.who),
    words = { d: BIG.includes(c.v) && the(c.v), D: BIG.includes(c.v) && the(c.v).replace('t', 'T'), p: parts[c.v], b: parts[c.v] && areBad(c.v), i: c.v === 'hands' ? 'them' : 'it', H: c.v === 'hands' ? 'They haven’t' : 'It hasn’t' },
    say = (k) => one(self[k], [key, by, to, k].join('|')).replace(/\{(\w)\}/g, (_, x) => words[x]),
    them = c.who === to ? 'you' : c.who,
    about = (k) => {
      const w = { X: who, He: cap(he(them)), he: he(them), him: him(them), has: v(them, 'has', 'have'), is: v(them, 'is', 'are'), xs: poss(them), Xs: Poss(them) };
      return cap(one(other[k], [key, by, to, c.who, k].join('|')).replace(/\{(\w+)\}/g, (_, x) => w[x])).replace(/([.?!] )(you)\b/g, (_, a, b) => a + cap(b));
    },
    You = who[0].toUpperCase() + who.slice(1),
    yours = c.who === to ? 'Your' : Poss(c.who);
  switch (c.k) {
    case 'night': {
      if (mine) return say(c.v ? 'night' : 'never');
      const from = !c.from || c.from === by ? 'me' : c.from === to ? 'you' : obj(c.from);
      return You + ' told ' + from + (c.v ? ' it was ' + the(c.v) + '.' : ' the booker never asked.');
    }
    case 'signed':
      if (mine) return say(c.v ? 'signed' : 'unsigned');
      return about(c.v ? 'signed' : 'unsigned');
    case 'sore':
      return mine ? say('sore') : yours + ' ' + areBad(c.v) + ' bad.';
    case 'case':
      return mine ? say(c.v ? 'packed' : 'open') : about(c.v ? 'packed' : 'open');
    case 'dunno':
      return about({ night: 'night', signed: 'whether', case: 'unseen', means: 'means' }[c.v]);
    case 'locks':
      return say('locks');
    case 'aim': {
      const pick = c.pick === to ? 'you' : c.pick === by ? 'me' : obj(c.pick || 'you');
      return aims(pick, c.pick === to ? 'you' : he(c.pick || 'you'))[c.v];
    }
    case 'plan':
      return mine ? say(c.v === 'up' ? 'up' : 'stay') : You + (c.v === 'up' ? '’s going to get up tonight.' : '’ll stay down.');
    case 'trust':
      return about(c.v ? 'trust' : 'doubt');
    case 'short':
      return mine ? say(c.v ? 'short' : 'paid') : You + (c.v ? ' can’t pay him.' : ' can pay him.');
    case 'means':
      return You + (c.who === to ? ' mean' : ' means') + ' to hurt ' + (c.v === to ? 'you' : c.v === by ? 'me' : obj(c.v)) + '.';
    case 'blame':
      return c.v === 'nobody' ? 'I don’t think that anybody meant it.' : c.v === by ? 'That was me.' : 'That was ' + (c.v === to ? 'you' : obj(c.v)) + '. ' + (c.v === to ? 'You' : v(c.v, he(c.v) === 'she' ? 'She' : 'He', 'You')) + ' meant it.';
    case 'took':
      return mine ? say(c.v ? 'took' : 'untouched') : You + ' ' + (c.v ? 'took some out of the tin.' : 'didn’t touch the tin.');
  }
  return '';
}
const aimOf = (c) => ({
  climber: 'came for the belt', outlaw: 'wanted to steal ' + num(T.outlaw) + ' wins', receipt: 'came to get ' + obj(c.pick || 'you') + ' back for October', kingmaker: 'wanted ' + obj(c.pick || 'you') + ' to have the belt',
  shepherd: 'was looking after ' + obj(c.pick || 'you'), lastrun: 'wanted one good match', draw: 'wanted top billing', company: 'came to keep the company going'
})[c.v];
// The same thing, told afterwards. "Vic told Ox that it was the 18th."
export function clause(c, by) {
  const mine = c.who === by,
    s = mine ? he(by) : obj(c.who),
    s_his = mine ? his(by) : poss(c.who),
    had = s === 'you' ? 'you’d' : mine ? s + '’d' : s + ' had';
  switch (c.k) {
    case 'night':
      return mine || !c.from ? (c.v ? 'that it was ' + the(c.v) : 'that the booker never asked ' + him(c.who)) : 'that ' + s + ' had said ' + (c.v ? the(c.v) : 'the booker never asked');
    case 'signed':
      return 'that ' + (c.v ? had + ' signed' : (mine || s === 'you' ? s : s) + ' hadn’t signed');
    case 'sore':
      return 'that it was ' + s_his + ' ' + parts[c.v];
    case 'case':
      return 'that ' + s_his + ' case ' + (c.v ? 'was packed' : 'wasn’t packed');
    case 'locks':
      return 'that she’d changed the locks';
    case 'dunno':
      return 'that ' + { night: s + ' hadn’t told ' + him(by), signed: he(by) + ' didn’t know if ' + s + ' had signed', case: he(by) + ' hadn’t seen in ' + s_his + ' case', means: he(by) + ' hadn’t heard anything about ' + s }[c.v];
    case 'aim':
      return 'that ' + s + ' ' + (s === 'you' ? aimOf(c).replace('was looking', 'were looking') : aimOf(c));
    case 'plan':
      return 'that ' + s + (c.v === 'up' ? ' would get up' : ' would stay down');
    case 'trust':
      return (c.v ? 'to trust ' : 'not to trust ') + s;
    case 'short':
      return 'that ' + s + (c.v ? ' couldn’t pay' : ' could pay');
    case 'means':
      return 'that ' + s + ' meant to hurt ' + (c.v === by ? him(by) : obj(c.v));
    case 'blame':
      return c.v === 'nobody' ? 'that nobody meant it' : 'that ' + (c.v === by ? he(by) : obj(c.v)) + ' did it on purpose';
    case 'took':
      return 'that ' + (c.v ? had + ' had some out of the tin' : s + ' hadn’t touched the tin');
  }
  return '';
}
export const told = (e) => N(e.by) + ' told ' + obj(e.to) + ' ' + clause(e.c, e.by) + '.';
// What you can ask somebody.
export function question(k, who, whom, trouble) {
  if (whom && whom !== who)
    return { night: 'What did ' + obj(whom) + ' tell you?', signed: 'Has ' + obj(whom) + ' signed?', case: 'Have you seen in ' + poss(whom) + ' case?', trust: 'Would you get in a car with ' + obj(whom) + '?', means: 'Is ' + obj(whom) + ' going to hurt me?' }[k];
  return {
    night: 'Which night did he ask you about?', signed: 'Did you sign?', sore: 'Where does it hurt?', case: 'Is your case packed?', aim: 'What did you come here for?', plan: 'What are you doing tonight?',
    short: 'Can you pay him?', took: 'Have you been in the tin?', blame: trouble || 'Who did that?'
  }[k];
}
// What two or three of them have all come to tell you, about somebody who isn't one of them.
export function gossip(c) {
  const x = c.who,
    who = obj(x),
    is = (yes, a, b = a) => who + ' ' + v(x, a, b) + yes;
  switch (c.k) {
    case 'night':
      return is(c.v ? ' told people that the booker asked about ' + the(c.v) : ' told people that the booker never asked', 'has', 'have');
    case 'signed':
      return is(' signed', c.v ? 'has' : 'hasn’t', c.v ? 'have' : 'haven’t');
    case 'case':
      return poss(x) + ' case ' + (c.v ? 'is' : 'isn’t') + ' packed';
    case 'sore':
      return poss(x) + ' ' + (c.v === 'hands' ? 'hands are' : parts[c.v] + ' is') + ' bad';
    case 'trust':
      return 'they ' + (c.v ? 'would' : 'wouldn’t') + ' get into a car with ' + who;
    case 'short':
      return who + (c.v ? ' can’t' : ' can') + ' pay the man in the door';
    case 'plan':
      return who + (c.v === 'up' ? ' won’t' : ' will') + ' stay down tonight';
    case 'means':
      return is(' to hurt ' + obj(c.v), 'means', 'mean');
    case 'took':
      return who + (c.v ? ' took some out of the tin' : ' didn’t touch the tin');
  }
  return null;
}
