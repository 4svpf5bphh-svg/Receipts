import { WHO } from './people.js';
import { N, date } from './start.js';
import { obj, names } from './plain.js';
import { missed } from './season.js';
import { ribText, troubles } from './life.js';
export function problem(e) {
  const [a, b] = e.near;
  if (e.job === 'rib') return date(e.day) + '. ' + ribText(e);
  if (e.job === 'tag') return date(e.day) + '. ' + missed(e);
  if (e.job === 'road')
    return date(e.day) + '. The company paid $' + e.n + ' for ' + troubles[e.kind].noun + '. ' + names(e.near) + (b || a === 'you' ? ' were' : ' was') + ' in the car.';
  return (
    date(e.day) +
    '. ' +
    {
      truck: 'The truck was late. ' + N(a) + ' had the keys. The company lost $20 and nobody stopped.',
      shirt: 'The count went wrong for ' + obj(e.forWhom) + '. ' + N(a) + ' had the shirt. The company lost $10.',
      tin: 'The tin was $20 short. ' + N(a) + ' had it' + (b ? ' and ' + obj(b) + ' rode along.' : '.'),
      drop:
        N(e.victim) +
        (e.victim === 'you' ? ' were' : ' was') +
        ' hurt. ' +
        N(a) +
        (a === 'you' ? ' were' : ' was') +
        ' meant to catch ' +
        WHO[e.victim]?.him +
        '.'
    }[e.job]
  );
}
export function news(e) {
  if (e.k === 'trouble') return problem(e);
  if (e.k === 'bank') return N(e.who) + ' banked $' + e.n + '. The money is safe. ' + N(e.who) + ' gained 1 Word.';
  if (e.k === 'inspection')
    return (
      N(e.by) +
      ' asked the office to open ' +
      (e.who === 'you' ? 'your' : N(e.who) + '’s') +
      ' case. ' +
      (e.packed
        ? 'It was packed. ' +
          N(e.who) +
          (e.who === 'you' ? ' are' : ' is') +
          ' caught. ' +
          N(e.by) +
          ' gained 1 Word and 1 Office.'
        : 'It was empty. ' + N(e.by) + ' lost 2 Word and ' + obj(e.who) + ' got a receipt.')
    );
  return '';
}
