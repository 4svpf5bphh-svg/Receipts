// When it's all over, and nobody has any secrets left. This is the only place that's allowed to know them.
import { BIG, T } from '../rules/table.js';
import { alive, bare } from '../rules/endings.js';
import { causeOf } from '../rules/record.js';
import { closing, rooms } from './burdens.js';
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
    // Nobody who's just been read out needs telling about their posters.
    const mine = e.sheets?.you;
    if (mine && !e.names.includes('you')) out.push({ place: 'office', mugs: mine, bad: bare(S, you), call: bare(S, you) ? 'No match' : '', h: 'Your two for the spring', lines: [office.sheet(mine, mine.filter((id) => e.names.includes(id)))] });
    if (share && (share.total || share.left.includes('you'))) {
      const rows = [['In the bank', '$' + S.bank], ['In the tin', '$' + S.tin]];
      const mine = share.left.includes('you');
      if (mine) {
        const paid = you.changes.filter((c) => c.k === 'cash' && c.why === 'settled').reduce((sum, c) => sum - c.n, 0);
        rows.push(['Your share', '$' + share.each]);
        if (paid) rows.push(['Paid to the people you owe', '$' + paid]);
        rows.push(['In your pocket now', '$' + you.cash]);
      }
      const split = share.left.length === 1 ? 'Only one of you is left.' : 'There are ' + num(share.left.length) + ' of you left to share it.';
      out.push({ place: 'tin', h: '$' + share.total, lines: [split, mine ? '' : 'You don’t get any of it.'], rows });
    }
  }
  out.push({ place: rooms[you.burden], h: owedTo(you.burden), lines: [closing(S)] });
  return out;
}
export function verdict(S) {
  const p = seat(S, 'you'),
    m = p.marks,
    went = S.gone === 'you';
  const owing = p.arrears + p.slate + p.tinDebt;
  const up = m.up ? (went ? 'You drove off, and you left ' + obj(S.left) + ' behind.' : 'You were still there at midnight.') : !alive(S) ? 'The company went under, and you were in it.' : S.loser === 'you' ? 'You lost Loser Leaves Town.' : !p.out_ ? 'You were counting on ' + names(p.sheet.filter((id) => seat(S, id).out_)) + ', and that was who had signed. No match, no job.' : 'You signed, and she read your name out.';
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
// What happened to each of the five, and whether anybody had meant it to.
export function nights(S) {
  return BIG.filter((d) => S.nights.some((n) => n.day === d) || S.fell.some((f) => f.day === d)).map((day) => {
    const f = S.fell.find((x) => x.day === day);
    // Somebody who had owned up by then wasn't doing it for him any more.
    const paid = S.seats.filter((p) => p.signed && (p.first === day || secrets(S, 'renamed').some((e) => e.who === p.id && e.night === day))),
      out = (p) => p.owned && p.owned <= day,
      asked = paid.filter((p) => !out(p)).map((p) => p.id),
      sorry = paid.filter((p) => out(p) && p.first === day).map((p) => p.id);
    const gave = sorry.length ? names(sorry) + ' had signed for that one, and then owned up.' : '';
    if (!f) return { day, ok: true, h: cap(the(day)) + ' came off', lines: [asked.length ? names(asked) + ' had signed to see that it didn’t.' : gave || 'Nobody had signed for that one.'] };
    const e = causeOf({ log: events(S, 'trouble') }, f),
      by = e && secrets(S, 'cause').find((c) => c.key === e.key)?.culprit,
      x = f.who[0],
      crook = (id) => (seat(S, id).signed ? ' ' + cap(he(id)) + '’d signed.' : ' ' + cap(he(id)) + ' hadn’t signed. ' + cap(he(id)) + ' just wanted to.');
    const true_ = {
      late: () => {
        const gone = events(S, 'gone').find((g) => g.day === day - 1 && f.who.includes(g.mate));
        if (gone) return N(gone.id) + ' left ' + obj(gone.mate) + ' at the garage and went to the National.';
        if (!e) return names(f.who) + ' missed the bell.';
        if (e.job === 'left') return by ? N(by) + ' drove off without ' + obj(e.victim) + ' on purpose.' + crook(by) : N(e.near[0]) + ' really did wait. ' + N(e.victim) + ' had come out of the other door.';
        return by ? N(by) + ' did something to the car.' + crook(by) : 'It was only the car. Nobody had touched it.';
      },
      hurt: () => {
        if (!e) return names(f.who) + ' couldn’t go on. It was an old injury, and nobody had meant it.';
        if (e.job === 'tag') return by ? N(by) + ' let ' + poss(e.victim) + ' hand go on purpose.' + crook(by) : 'The hand really did miss.';
        return by ? N(by) + ' meant to land on ' + poss(e.victim) + ' ' + parts[e.part] + '.' + crook(by) : 'Nobody meant it. It just landed wrong.';
      },
      stopped: () => (by ? N(by) + ' stopped it on purpose.' + crook(by) : N(x) + ' stopped it because ' + he(x) + ' thought that somebody was hurt.'),
      ring: () => (e?.stolen ? N(e.near[0]) + ' took the truck to the National.' : by ? N(by) + ' took the truck round by the coast.' + crook(by) : 'The truck really did break down.') + ' There wasn’t $' + T.ring + ' in the tin.',
      off: () => f.who.map((id) => (secrets(S, 'off').find((o) => o.day === day && o.who === id)?.meant ? 'There was nothing wrong with ' + obj(id) + '.' + crook(id) : Poss(id) + ' back really had gone.')).join(' '),
      door: () => f.who.map((id) => (secrets(S, 'pretended').some((o) => o.day === day && o.who === id) ? N(id) + ' told the man in the door that ' + he(id) + ' hadn’t got it. ' + cap(he(id)) + ' had.' + crook(id) : N(id) + ' couldn’t pay the man in the door. That was all it was.')).join(' '),
      home: () => names(f.who) + ' went home for the day.' + (seat(S, x).signed ? crook(x) : ' ' + cap(he(x)) + ' just wanted to be at home.'),
      gone: () => N(x) + ' had gone to the National, and ' + his(x) + ' name was on it.'
    }[f.why];
    return { day, ok: false, h: cap(the(day)) + ' fell through', lines: [(true_ ? true_() : '') + (asked.length ? ' ' + names(asked) + ' had been paid for that one.' : gave && ' ' + gave)] };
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
  for (const o of secrets(S, 'pretended').filter((o) => o.who === id)) out.push(date(o.day) + '. Told the man in the door that ' + he(id) + ' couldn’t pay. ' + cap(he(id)) + ' could.');
  const dips = secrets(S, 'dip').filter((x) => x.who === id && x.n > 0).reduce((n, x) => n + x.n, 0);
  if (dips) out.push('Had $' + dips + ' out of the tin when nobody was looking.');
  for (const x of secrets(S, 'didFavour').filter((x) => x.who === id)) out.push(date(x.day) + '. Did the booker a favour.');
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
  if (c.k === 'signed') return cap(he(c.who)) + (c.v ? ' hadn’t.' : ' had.');
  if (c.k === 'aim') return 'It was ' + aimName(p) + '.';
  if (c.k === 'sore') return 'It wasn’t.';
  if (c.k === 'case') return c.v ? 'It wasn’t.' : 'It was.';
  if (c.k === 'locks') return 'Nobody had changed anything.';
  if (c.k === 'dunno') return cap(he(c.who)) + ' had.';
  if (c.k === 'took') return c.v ? 'It was all there.' : cap(he(c.who)) + ' had.';
  return '';
}
const tally = (n, bad) => {
  if (n < 2) return !n ? 'Nothing, about anything that mattered.' : bad ? 'One thing, and it was a lie.' : 'One thing, and it wasn’t a lie.';
  return cap(num(n)) + ' things. ' + (bad ? cap(num(bad)) + (bad > 1 ? ' of them were lies.' : ' of them was a lie.') : 'Not one of them was a lie.');
};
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
    out.push(['Told you', tally(told.length, wrong.length)]);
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
