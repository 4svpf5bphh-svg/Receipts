import { WHO, cap } from './people.js';
import { spoken } from './bench.js';
import { N, aimName } from './start.js';
import { cashOf } from '../rules/deals.js';

export const terms = {
  stay: 'Stay down',
  light: 'Cover light',
  care: 'Look after you',
  straight: 'Count straight',
  bend: 'Bend it your way',
  vote: 'Name you for the tin',
  ride: 'Ride together',
  favour: 'Owe you one',
  quiet: 'Keep it off the wall',
  tear: 'Tear up the receipt',
  callin: 'Call in a favour'
};
export const term = (k) => terms[k] || '$' + cashOf(k) + (k.startsWith('after') ? ' afterwards' : ' now');
export function promise(k, to) {
  if (!to || to === 'you') return term(k);
  return (
    {
      care: 'Look after ' + N(to),
      bend: 'Count for ' + N(to),
      vote: 'Name ' + N(to) + ' for the tin',
      favour: 'Owe ' + N(to) + ' one'
    }[k] || term(k)
  );
}
export const slip = (xs, to) => xs.map((k) => promise(k, to)).join(' · ') || 'Nothing';
export const plans = {
  stay: 'stay down',
  light: 'cover light',
  up: 'get up',
  hold: 'hold on',
  bend: 'bend the count',
  straight: 'count straight',
  take: 'take from the tin',
  count: 'count every penny'
};
export function fact(c, by) {
  const mine = by === c.who,
    name = mine ? 'I' : N(c.who);
  if (c.k === 'plan') return name + ' will ' + plans[c.v] + '.';
  if (c.k === 'case') return (mine ? 'My' : name === 'You' ? 'Your' : name + '’s') + ' case is ' + (c.v ? 'packed.' : 'open.');
  if (c.k === 'aim') return name + ' came for ' + aimName({ aim: c.v, pick: c.pick }) + '.';
  return 'I ' + (c.v ? 'trust ' : 'wouldn’t trust ') + WHO[c.who].n + '.';
}
// Both the face and the reveal use the same public statement.
export function quote(e) {
  const { by, c } = e;
  if (by !== 'you' && !WHO[c.src]) return spoken(e, fact(c, by));
  const src = c.src === 'saw' ? 'I saw it' : WHO[c.src] ? N(c.src) + ' told me' : '';
  return '“' + (src ? src + '. ' : '') + fact(c, by) + '”';
}
export const attribution = (e) => N(e.by) + ' · ' + quote(e);
export const action = (k) => cap(plans[k] || terms[k] || k);
