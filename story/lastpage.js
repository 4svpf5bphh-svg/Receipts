// When it's all over, and nobody has any secrets left. This is the only place that's allowed to know them.
import { BIG, T } from '../rules/table.js';
import { alive } from '../rules/endings.js';
import { closing } from './burdens.js';
import { date, lastNight, seasonName, the } from './calendar.js';
import { fact, parts } from './claims.js';
import { aimName, levels, owedTo, results, target } from './goals.js';
import * as office from './office.js';
import { N, Poss, cap, he, him, his, names, num, obj, poss, v } from './people.js';

const seat = (S, id) => S.seats.find((p) => p.id === id);
const events = (S, k) => S.log.map((x) => x.event).filter((e) => e.k === k);
const secrets = (S, k) => S.secret.filter((e) => e.k === k);
export function finale(S) {
  const out = [],
    you = seat(S, 'you');
  if (S.gone === 'you') {
    const on = S.day;
    out.push({ place: 'town', h: 'You never saw the rest of it', lines: ['“Three years. A car.” They had a room ready for you.', alive(S) ? 'They got to ' + lastNight() + ' without you.' : 'The company went under on ' + the(on) + '. You read about it in the paper.'] });
  } else if (!alive(S)) {
    out.push({ place: 'locker', call: 'Finished', h: 'There isn’t a company any more', lines: ['The booker reads out a letter that he’s already typed. He says that nobody’s sorrier than him.', 'Somebody asks who did it. Everybody looks at everybody.'] });
    out.push({ place: 'town', h: 'No letter ever comes', lines: ['The National doesn’t need to write to anybody. There’s nobody to write to.', 'Whoever signed goes home on the same bus as the rest of you.'] });
  } else {
    const e = events(S, 'letter').at(-1),
      share = events(S, 'share').at(-1);
    office.owner.forEach((x, i) => out.push({ place: 'votes', sub: lastNight(), h: i ? 'The letter' : 'The owner', lines: [x] }));
    if (!e.names.length && !e.torn.length) out.push({ place: 'votes', h: 'Nobody', call: 'Nobody', lines: [office.nobodySigned] });
    else {
      if (e.names.length) out.push({ place: 'votes', h: 'She reads it out', lines: [office.readOut(e.names)] });
      for (const id of e.names.slice().sort((a, b) => Number(b === S.gone) - Number(a === S.gone))) out.push({ place: 'votes', who: id === 'you' ? null : id, call: N(id), h: N(id), lines: [id === S.gone ? '“' + N(id) + '.” You all knew about that one. She folds the page over, to hide the rest.'.replace(e.names.length > 1 ? 'zzz' : ' She folds the page over, to hide the rest.', '') : office.nameRead[id]], hit: true });
      for (const id of e.torn) out.push({ place: 'votes', who: id === 'you' ? null : id, h: 'And ' + obj(id), lines: [office.torn(id)] });
    }
    if (share?.total) out.push({ place: 'tin', h: '$' + share.total, lines: ['That’s the tin and the bank together. There are ' + num(share.left.length) + ' of you left to share it.', share.left.includes('you') ? 'You get $' + share.each + '.' : 'You don’t get any of it.'] });
  }
  out.push({ place: { town: 'mattress', gone: 'mirror' }[you.marks.up ? 'x' : 'town'] || 'town', h: owedTo(you.burden), lines: [closing(S)] });
  return out;
}
export function verdict(S) {
  const p = seat(S, 'you'),
    m = p.marks,
    went = S.gone === 'you';
  const owing = p.arrears + p.slate + p.tinDebt;
  const up = m.up ? (went ? 'You drove off, and you left ' + obj(S.left) + ' behind.' : 'You were still there at midnight.') : !alive(S) ? 'The company went under, and you were in it.' : S.loser === 'you' ? 'You lost Loser Leaves Town.' : 'You signed, and she read your name out.';
  return {
    level: m.level, title: results[m.level], line: m.sank ? 'You signed, and the company went under. That was the job. You just never got paid for it.' : levels[m.level],
    ticks: [
      [m.up, went ? 'Got out' : 'Still standing', up],
      [m.paid, 'Owe nobody', m.paid ? 'Everybody has been paid.' : went ? 'There wasn’t enough in the car to pay everybody.' : 'You still owe $' + owing + '.'],
      [m.aim, aimName(p), target(p)]
    ]
  };
}
// Why somebody signed. It's usually something that happened to them.
const because = {
  money: (x) => cap(he(x)) + ' couldn’t see how ' + he(x) + ' was going to pay the man in the door.',
  aim: (x, S) => cap(he(x)) + ' thought that it would help. ' + cap(his(x)) + ' letter said ' + aimName(seat(S, x)) + '.',
  burden: (x, S) => owedTo(seat(S, x).burden) + ' wanted paying.',
  itch: (x) => cap(he(x)) + ' liked the pen.',
  wronged: (x) => 'You’d all just found ' + him(x) + ' guilty of it. ' + cap(he(x)) + ' thought that ' + he(x) + ' might as well.'
};
export function signings(S) {
  return S.seats.filter((p) => p.signed).map((p) => {
    const e = secrets(S, 'signed').find((x) => x.who === p.id);
    const end = S.gone === p.id ? cap(he(p.id)) + ' got the job.'.replace(/^/, '') : p.owned ? cap(he(p.id)) + ' owned up.' : alive(S) ? cap(he(p.id)) + ' ' + v(p.id, 'was', 'were') + ' read out.' : 'Nobody ever knew.';
    return { id: p.id, h: N(p.id) + ' signed on ' + the(p.signed), lines: ['For ' + the(p.first) + '. ' + (p.id === 'you' ? '' : because[e.why]?.(p.id, S) || '') + ' ' + end] };
  });
}
const trouble = (S, f) =>
  events(S, 'trouble').findLast((e) => e.day <= f.day && ((f.why === 'hurt' && e.out && f.who.includes(e.victim)) || (f.why === 'late' && e.day === f.day - 1 && (e.late?.some((x) => f.who.includes(x)) || f.who.includes(e.victim))) || (f.why === 'stopped' && e.day === f.day && e.job === 'shirt') || (f.why === 'ring' && e.day === f.day && e.job === 'truck')));
// What happened to each of the five, and whether anybody had meant it to.
export function nights(S) {
  return BIG.filter((d) => S.nights.some((n) => n.day === d) || S.fell.some((f) => f.day === d)).map((day) => {
    const f = S.fell.find((x) => x.day === day);
    const asked = S.seats.filter((p) => p.signed && (p.first === day || secrets(S, 'renamed').some((e) => e.who === p.id && e.night === day))).map((p) => p.id);
    if (!f) return { day, ok: true, h: cap(the(day)) + ' came off', lines: [asked.length ? names(asked) + ' had signed to see that it didn’t.' : 'Nobody had signed for that one.'] };
    const e = trouble(S, f),
      by = e && secrets(S, 'cause').find((c) => c.key === e.key)?.culprit,
      x = f.who[0],
      crook = (id) => (seat(S, id).signed ? ' ' + cap(he(id)) + '’d signed.' : ' ' + cap(he(id)) + ' hadn’t signed. ' + cap(he(id)) + ' just wanted to.');
    const true_ = {
      late: () => (e.job === 'left' ? (by ? N(by) + ' drove off without ' + obj(e.victim) + ' on purpose.' + crook(by) : N(e.near[0]) + ' really did think that ' + he(e.victim) + ' was in the back.') : by ? N(by) + ' did something to the car.' + crook(by) : 'It was only the car. Nobody had touched it.'),
      hurt: () => (by ? N(by) + ' meant to land on ' + poss(e.victim) + ' ' + parts[e.part] + '.' + crook(by) : 'Nobody meant it. It just landed wrong.'),
      stopped: () => (by ? N(by) + ' stopped it on purpose.' + crook(by) : N(x) + ' stopped it because ' + he(x) + ' thought that somebody was hurt.'),
      ring: () => (by ? N(by) + ' took the truck round by the coast.' + crook(by) : 'The truck really did break down.') + ' There wasn’t $' + T.ring + ' in the tin.',
      off: () => f.who.map((id) => (secrets(S, 'off').find((o) => o.day === day && o.who === id)?.meant ? 'There was nothing wrong with ' + obj(id) + '.' + crook(id) : Poss(id) + ' back really had gone.')).join(' '),
      door: () => names(f.who) + ' couldn’t pay the man in the door. That was all it was.',
      home: () => names(f.who) + ' went home for the day.' + (seat(S, x).signed ? crook(x) : ' ' + cap(he(x)) + ' just wanted to be at home.'),
      gone: () => N(x) + ' had gone to the National, and ' + his(x) + ' name was on it.'
    }[f.why];
    return { day, ok: false, h: cap(the(day)) + ' fell through', lines: [(true_ ? true_() : '') + (asked.length ? ' ' + names(asked) + ' had been paid for that one.' : '')] };
  });
}
// Things that somebody meant, which everybody thought were bad luck.
function onPurpose(S, id) {
  const out = [];
  for (const c of secrets(S, 'cause').filter((c) => c.culprit === id)) {
    const e = events(S, 'trouble').find((x) => x.key === c.key);
    const d = date(e.day) + '. ';
    out.push(d + { ring: 'Landed on ' + poss(e.victim) + ' ' + parts[e.part] + ', and meant to.', tag: 'Let go of ' + poss(e.victim) + ' hand.', shirt: 'Stopped the main event. Nobody needed ' + him(id) + ' to.', count: 'Counted it for ' + obj(e.forWhom) + '.', car: 'Did something to the car.', left: 'Drove off without ' + obj(e.victim) + '.', truck: 'Took the truck the long way round.' }[e.job]);
  }
  for (const o of secrets(S, 'off').filter((o) => o.who === id && o.meant)) out.push(date(o.day) + '. Said that something had gone. Nothing had.');
  const dips = secrets(S, 'dip').filter((x) => x.who === id && x.n > 0).reduce((n, x) => n + x.n, 0);
  if (dips) out.push('Had $' + dips + ' out of the tin when nobody was looking.');
  for (const x of secrets(S, 'favour').filter((x) => x.who === id && x.yes)) out.push(date(x.day) + '. Did the booker a favour.');
  for (const x of secrets(S, 'phone').filter((x) => x.who === id)) out.push(date(x.day) + '. Rang the National' + (S.gone === id ? '.' : x.late ? '. Somebody had got there first.' : '. There wasn’t enough in the car.'));
  return out;
}
// Passing on what somebody told you isn't lying, and neither is being wrong about somebody.
function honest(S, x) {
  const { by, c } = x.said;
  if (x.true) return true;
  if (c.k === 'night' && c.from) return S.log.some(({ event: e }) => e.k === 'claim' && e.by === c.who && e.c.k === 'night' && e.c.who === c.who && e.c.v === c.v && [by, c.from].includes(e.to));
  return c.who !== by && !seat(S, by).signed;
}
export const lies = (S, id) => secrets(S, 'said').filter((x) => x.true != null && x.said.by === id && x.said.to === 'you' && !honest(S, x));
function truthAbout(S, c) {
  const p = seat(S, c.who);
  if (c.k === 'night') return p.asked ? 'It was ' + the(p.first || p.night) + '.' : 'He never did ask.';
  if (c.k === 'signed') return cap(he(c.who)) + (p.signed ? ' had.' : ' hadn’t.');
  if (c.k === 'aim') return 'It was ' + aimName(p) + '.';
  if (c.k === 'sore') return 'It wasn’t.';
  if (c.k === 'case') return c.v ? 'It wasn’t.' : 'It was.';
  if (c.k === 'locks') return 'Nobody had changed anything.';
  if (c.k === 'took') return c.v ? 'It was all there.' : cap(he(c.who)) + ' had.';
  return '';
}
export function person(S, id) {
  const p = seat(S, id),
    out = [],
    told = secrets(S, 'said').filter((x) => x.said.by === id && x.said.to === 'you' && x.true != null),
    wrong = lies(S, id);
  out.push(['Came for', aimName(p) + '. ' + (p.marks.aim ? 'Got it.' : 'Didn’t get it.')]);
  out.push(['Signed', p.signed ? cap(the(p.signed)) + ', for ' + the(p.first) + '.' + (p.owned ? ' Owned up.' : '') : 'No.' + (p.asked ? ' He’d asked about ' + the(p.night) + '.' : '')]);
  const did = onPurpose(S, id);
  if (did.length) out.push(['On purpose', did]);
  if (id !== 'you') {
    const seen = new Set();
    const list = wrong.map((x) => fact(x.said.c, id, 'you', 'end') + '” ' + truthAbout(S, x.said.c)).filter((x) => !seen.has(x) && seen.add(x)).map((x) => '“' + x);
    out.push(['Told you', num(told.length)[0].toUpperCase() + num(told.length).slice(1) + ' things. ' + (wrong.length ? cap(num(wrong.length)) + (wrong.length > 1 ? ' of them were lies.' : ' of them was a lie.') : told.length ? 'Not one of them was a lie.' : '')]);
    if (list.length) out.push(['The lies', list.slice(0, 6)]);
  }
  out.push(['Ended up with', results[p.marks.level] + '.']);
  return out;
}
export function headline(S) {
  if (S.gone) return N(S.gone) + ' gone to the National, and ' + obj(S.left) + ' left at a garage';
  if (!alive(S)) return 'Wrestling company folds on ' + the(S.day);
  return 'Ten shows, and nobody got away';
}
// The whole thing in words, for keeping, or for sending to somebody who was there.
export function asText(S) {
  const v = verdict(S);
  const block = (h, lines) => h + '\n' + lines.join('\n');
  return [
    'Receipts. ' + seasonName() + '. ' + headline(S) + '.',
    block(v.title + '. ' + v.line, v.ticks.map(([yes, t, d]) => (yes ? 'Yes. ' : 'No. ') + t + '. ' + d)),
    block('Who had signed', signings(S).map((x) => x.h + '. ' + x.lines.join(' ')).concat(S.seats.some((p) => p.signed) ? [] : ['Nobody.'])),
    block('The big nights', nights(S).map((x) => x.h + '. ' + x.lines.join(' '))),
    ...S.seats.map((p) => block(N(p.id), person(S, p.id).map(([a, b]) => a + ': ' + [b].flat().join(' '))))
  ].join('\n\n');
}
