import { truthOf } from '../rules/talk.js';
import { sides } from '../rules/deals.js';
import { balance } from '../rules/state.js';
import { N, date, town, burdens, aimName } from './start.js';
import { promise, quote, fact } from './said.js';
import { record } from './record.js';
import { near } from './road.js';

export const results = {
  win: 'You got what you came for',
  away: 'You got away',
  standing: 'Still standing',
  lost: 'Went under',
  left: 'Left behind'
};
export const ending = (S) =>
  S.gone
    ? N(S.gone) + ' took $' + S.value + ' and left ' + (S.left === 'you' ? 'you' : N(S.left)) + ' at Fallow Cross.'
    : S.end === 'under'
      ? 'The caretaker locks up. There is no next town.'
      : 'Midnight. The last bell of the year. $' + S.tin + ' in the tin.';
export function standings(S) {
  return S.seats.map((p) =>
    [
      N(p.id),
      aimName(p),
      burdens[p.burden][1],
      '$' + balance(p, S.day),
      p.id === 'you' ? results[p.end] : { win: 'Won', away: 'Got away' }[p.end] || results[p.end]
    ].join(' · ')
  );
}
export function lies(S, d) {
  return S.secret
    .filter((x) => x.day === d && x.k === 'said')
    .flatMap((x) => {
      const t = truthOf(S, x),
        e = x.said;
      if (t.true) return [];
      const actual = fact({ ...e.c, ...t.fact }, e.by);
      return [N(e.by) + ' to ' + N(e.to) + ' · ' + quote(e) + ' / ' + actual + (t.source ? '' : ' The source didn’t check out.')];
    });
}
export function nearly(S, d) {
  return S.secret
    .filter((x) => x.k === 'phone' && !x.yes && x.day === d)
    .map((x, i) => {
      const who = x.who === 'you' ? 'You' : N(x.who);
      return (
        date(d) +
        ' · ' +
        who +
        ' ' +
        near[(d + i - 1) % near.length]
          .replace('X was', x.mate === 'you' ? 'You were' : N(x.mate) + ' was')
          .replace('X had', N(x.mate) + ' had') +
        ' ($' +
        x.value +
        ')'
      );
    });
}
export function reveal(S, d) {
  const rows = [],
    data = S.secret.filter((x) => x.day === d),
    votes = data.find((x) => x.k === 'votes')?.votes;
  for (const x of S.deals.filter((x) => x.day === d)) {
    rows.push(
      sides(x)
        .map(
          ([a, b, terms]) =>
            N(a) +
            ' · ' +
            (terms.length
              ? terms
                  .map((k) => {
                    let fate = x.fate[a + k];
                    if (k === 'vote') fate = !votes ? 'lapsed' : votes[a] === b ? 'kept' : 'broken';
                    if (k === 'quiet' && fate === 'pending') fate = 'kept';
                    if (fate === 'unknown') {
                      const m = data.find((y) => y.k === 'cards' && [y.w, y.l].includes(a));
                      const card = a === m.w ? m.first : m.second;
                      fate = (k === 'stay' ? card.finish === 'stay' : card.treat === 'care') ? 'kept' : 'broken';
                    }
                    return promise(k, b) + ' (' + fate + ')';
                  })
                  .join(', ')
              : 'Nothing')
        )
        .join(' / ')
    );
  }
  for (const x of data) {
    if (x.k === 'took') rows.push(N(x.who) + ' took $' + x.n + ' from the tin.');
    if (x.k === 'cards') {
      for (const [id, card, other] of [
        [x.w, x.first, x.l],
        [x.l, x.second, x.w]
      ]) {
        if (!['big', 'small'].includes(x.necks[other]))
          rows.push(
            N(id) +
              ' dropped ' +
              (other === 'you' ? 'you' : N(other)) +
              ' · ' +
              { care: 'accident', liberty: 'liberty', hurt: 'on purpose' }[card.treat] +
              '.'
          );
      }
      if (x.hold) rows.push(N(x.l) + (x.up ? ' tried to get up.' : ' stayed down anyway.'));
    }
  }
  if (votes)
    rows.push(
      'Tin · ' +
        Object.entries(votes)
          .map(([id, x]) => N(id) + ' → ' + N(x))
          .join(', ')
    );
  return [...rows, ...lies(S, d)];
}
export function asText(S, name, trail, code) {
  const diary = record(trail, S);
  return [
    'RECEIPTS · December 1984',
    ending(S),
    ...standings(S),
    ...S.nights.flatMap((_, i) => ['', 'WHAT I DID ON ' + date(i + 1) + ' · ' + town(i + 1), ...diary[i], ...reveal(S, i + 1)]),
    '',
    'NOT TONIGHT',
    ...S.nights.flatMap((_, i) => nearly(S, i + 1)),
    code
  ].join('\n');
}
