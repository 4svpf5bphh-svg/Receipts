import { goods, worn, moveName, tapeNames } from './cupboard.js';
import { seatOf, hurts, balance } from '../rules/state.js';
import { sides } from '../rules/deals.js';
import { printed } from './programme.js';
import { N, date, aimName } from './start.js';
import { WHO } from './people.js';
import { quote, verb, handshake, slip } from './said.js';
import { obj } from './plain.js';
import { result } from './match.js';
import { proof } from './morning.js';
import { sight } from './notice.js';
import { heft, barFact } from './life.js';
import { problem } from './trouble.js';

function check(pg, { c, day, by }) {
  // A case can change overnight. A later inspection doesn't settle an earlier claim.
  if (c.k === 'aim' && c.who === 'you')
    return c.v === pg.me.aim && (c.pick ?? null) === (pg.me.pick ?? null) ? 'That is why you came.' : 'You know otherwise.';
  const seen = pg.log.find(
    (e) =>
      e.who === c.who &&
      ((c.k === 'aim' && e.aim) ||
        (c.k === 'case' && e.day === day && ['case', 'sight', 'heft'].includes(e.k) && e.packed != null && !e.unpacked))
  );
  if (seen) {
    const right = c.k === 'case' ? seen.packed === c.v : seen.aim === c.v && (seen.pick ?? null) === (c.pick ?? null);
    return (right ? 'You saw the same thing on ' : 'You saw otherwise on ') + date(seen.day) + '.';
  }
  if (c.k === 'plan') {
    const match = pg.nights[day - 1]?.results.find((r) => r.necks[c.who]);
    if (match && match.kind !== 'barn' && (match.w === c.who || match.robbed || (!match.hold && match.lean !== match.w))) {
      const actual = match.w === c.who ? (match.hold ? 'hold' : 'light') : match.robbed ? 'up' : 'stay';
      return actual === c.v ? 'That’s how it went.' : 'It went differently.';
    }
  }
  return 'You only have ' + WHO[by].his + ' word for it.';
}

export function profile(pg, id) {
  const mine = id === 'you',
    p = seatOf(pg, id),
    me = pg.me;
  const relevant = (a, b) => mine || a === id || b === id;
  const promises = pg.deals.flatMap((d) =>
    sides(d).flatMap(([a, b, terms]) =>
      a !== id ? [] : terms.map((k) => ({ fate: d.fate[a + k], text: date(d.day) + ' · ' + verb(k, b) }))
    )
  );
  const count = (f) => promises.filter((x) => x.fate === f).length;
  const kept = count('kept'),
    known = kept + count('broken');
  const word = !promises.length
    ? 'No promises yet.'
    : (known
        ? 'Kept ' + kept + ' of ' + known + (known === 1 ? ' settled promise.' : ' settled promises.')
        : 'None settled yet.') + (count('unknown') ? ' Nobody knows about ' + count('unknown') + '.' : '');
  const claims = pg.log.filter((e) => ((e.k === 'claim' && e.to === 'you') || ['heard', 'repeat'].includes(e.k)) &&
    e.c && !e.deal && (mine ? e.c.who === id || e.c.v === id : e.by === id));
  const throughDoor = pg.log.filter((e) => e.k === 'heard' && e.deal && (mine || [e.a, e.b].includes(id)))
    .map(({ deal: d, day }) => date(day) + ' · ' +
      (d.k === 'offer' ? N(d.a) + ' offered to ' + slip(d.give, d.b) + '.' : handshake(d)) +
      ' You heard it through a door.');
  const matches = pg.log.filter((e) => e.k === 'match' && e.necks[id]);
  const wins = matches.filter((r) => r.win === id);
  const jobs = [],
    rides = [];
  const nights = pg.nights.slice();
  if (pg.tonight && pg.day > nights.length) nights.push({ ...pg.tonight, belt: pg.belt });
  for (const [i, n] of nights.entries()) {
    const held = Object.entries({ tin: n.tin, truck: n.keys, shirt: n.ref, belt: n.belt })
      .filter(([, x]) => x === id)
      .map(([k]) => k);
    if (held.length) jobs.push(date(i + 1) + ' · ' + held.join(', '));
    const mate = n.cars[id];
    if (mate) rides.push(date(i + 1) + ' · ' + N(mate));
    else if (i + 1 === pg.day) rides.push('Tonight · No ride yet');
    else if (i > 0) rides.push(date(i + 1) + ' · Alone');
  }
  const privateNotes = mine
    ? ['Office ' + me.office, 'Cash $' + me.cash, 'Hurts ' + hurts(me), 'Owe $' + balance(me, pg.day - 1)]
    : [
        'Office · You don’t know.',
        'Cash and debts · You don’t know the amounts.',
        ...pg.log
          .filter((e) => e.k === 'sight' && e.who === id && e.short)
          .map((e) => date(e.day) + ' · You saw money was short.')
      ];
  if (!mine) {
    if (p.limp) privateNotes.push('You saw a limp tonight.');
    const injuries = pg.log.filter((e) => e.k === 'sight' && e.who === id && e.part);
    privateNotes.push(
      ...(injuries.length
        ? injuries.map((e) => date(e.day) + ' · You noticed a sore ' + e.part + '.')
        : ['Hurts · You don’t know.'])
    );
  }
  return {
    print: printed(pg, id),
    sections: {
      ...(throughDoor.length ? { 'Through a door': throughDoor } : {}),
      ['Over ' + p.over + ' · Word ' + p.word]: [
        'What the boys believe.',
        ...pg.log
          .filter((e) => e.k === 'reputation' && e.id === id)
          .map((e) => date(e.day) + ' · ' + e.reason + ' ' + (e.n > 0 ? '+' : '') + e.n)
      ],
      [mine ? 'Your word to them' : 'Their word to you']: [
        word,
        ...promises.map((x) => x.text + ' · ' + ({ unknown: 'Nobody knows', pending: 'Still open' }[x.fate] || x.fate))
      ],
      [mine ? 'What they have on you' : 'What they told you']: [
        ...claims.map((e) => date(e.day) + ' · ' + N(e.by) + ' ' + quote(e) + (e.k === 'heard' ? ' You heard it through a door.' : ' ' + check(pg, e))),
        ...pg.receipts
          .filter((r) => mine && r.on === id && r.open)
          .map((r) => N(r.by) + (r.by === 'you' ? ' hold a receipt. ' : ' holds a receipt. ') + proof(r))
      ],
      ...(!mine
        ? {
            'What you saw': pg.log
              .filter((e) => e.who === id && ['case', 'sight', 'inspection', 'heft', 'letterOut', 'bar'].includes(e.k) && e.by !== 'you')
              .map(
                (e) =>
                  date(e.day) +
                  ' · ' +
                  (e.k === 'sight'
                    ? sight(e, pg.log)
                    : e.k === 'heft'
                    ? heft(e)
                    : e.k === 'bar'
                    ? barFact(e)
                    : e.k === 'letterOut'
                    ? 'Got the letter from the National. ' + (e.packed ? 'Packed.' : 'Didn’t pack.')
                    : e.unpacked
                      ? 'Unpacked in front of you.'
                      : (e.k === 'inspection' ? 'The office checked.' : 'You looked.') +
                        (e.packed ? ' Packed.' : ' Open.') +
                        (e.aim ? ' The envelope said “' + aimName(e) + '”.' : ''))
              )
          }
        : {}),
      'In the ring': [
        wins.length + ' won, ' + matches.filter((r) => r.win && r.win !== id).length + ' lost, ' + wins.filter((r) => r.robbed).length + ' stolen.',
        ...matches
          .filter((r) => r.necks.you)
          .map(
            (r) =>
              date(r.day) +
              ' · ' +
              result(pg, r) +
              (['small', 'big'].includes(r.necks.you) ? ' You landed safely.' : ' You got hurt.')
          )
      ],
      'Trusted with': [...jobs, ...pg.log.filter((e) => e.k === 'trouble' && e.job !== 'rib' && e.near.includes(id)).map(problem)],
      Riding: rides.reverse(),
      ...(!mine ? { 'On the road': pg.log.filter((e) => e.who === id && e.k === 'roadChoice').map((e) => date(e.day) + ' · ' + (e.self ? 'Paid for the trouble. The company didn’t.' : 'Let the company pay.')) } : {}),
      'Between you': [
        ...pg.receipts
          .filter((r) => relevant(r.by, r.on))
          .map((r) => N(r.by) + (r.open ? (r.by === 'you' ? ' hold' : ' holds') : ' used') + ' a receipt. ' + proof(r)),
        ...pg.favours
          .filter((f) => relevant(f.by, f.to))
          .map((f) => N(f.by) + (f.by === 'you' ? ' owe ' : ' owes ') + obj(f.to) + ' a favour.' + (f.open ? '' : ' Called in.'))
      ],
      'What they brought': [
        ...(id === 'presidente' ? ['The Veto · off the top'] : []),
        ...pg.log.filter((e) => e.who === id && ['gear', 'gearLost', 'learned'].includes(e.k))
        .map((e) => e.k === 'learned' ? moveName(pg, id, e.move) + ' · ' + date(e.day) : worn(e))],
      ...(mine ? { 'Your bag': Object.entries(me.bag).map(([k, n]) =>
        goods[k][0] + (k === 'tape' ? ' · ' + tapeNames[n] : ['boots', 'razor', 'pictures'].includes(k) ? ' · ' + n + ' left' : '')) } : {}),
      'Off the card': privateNotes
    }
  };
}
