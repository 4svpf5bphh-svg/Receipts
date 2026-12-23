import { T } from '../rules/table.js';
import { VOICE } from './voices/index.js';
import { obj } from './plain.js';
import { WHO, cap, fill } from './people.js';
import { spoken } from './bench.js';
import { N, aimName } from './start.js';
import { cashOf } from '../rules/deals.js';

export const terms = {
  unpack: 'Unpack the case now',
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
export const verb = (k, to) => (cashOf(k) ? 'pay ' + obj(to) + ' ' + term(k) : promise(k, to).replace(/^./, (c) => c.toLowerCase()));
export const slip = (xs, to) => xs.map((k) => verb(k, to)).join(' and ') || 'nothing';
export const handshake = (d) =>
  [
    [d.a, d.b, d.give],
    [d.b, d.a, d.want]
  ]
    .filter(([a, b, xs]) => xs.length)
    .map(([a, b, xs]) => N(a) + ' promised to ' + slip(xs, b) + '.')
    .join(' ');
export const outcome = (a, b, k, f) =>
  N(a) +
  ' promised to ' +
  verb(k, b) +
  '. ' +
  {
    kept: N(a) + ' kept that promise.',
    broken: N(a) + ' broke it.',
    unknown: 'Nobody knows if it was kept.',
    lapsed: 'The promise lapsed.',
    pending: 'The season ended first.'
  }[f];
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
export function aimWords(aim, pick) {
  const who = pick ? obj(pick) : 'somebody';
  return {
    receipt: 'leave ' + who + ' behind',
    kingmaker: 'make ' + who + ' champion',
    shepherd: 'give ' + who + ' $' + T.fund + ' and see them paid up',
    company: 'keep the company alive and earn the office’s trust',
    lastrun: 'have one last great match',
    outlaw: 'steal two wins',
    draw: 'be the biggest name on the poster',
    climber: 'take the belt'
  }[aim];
}
export function fact(c, by) {
  const mine = by === c.who,
    name = mine ? 'I' : N(c.who);
  if (c.k === 'plan') return name + ' will ' + plans[c.v] + '.';
  if (c.k === 'case') return (mine ? 'My' : name === 'You' ? 'Your' : name + '’s') + ' case is ' + (c.v ? 'packed.' : 'open.');
  if (c.k === 'aim') return name + ' came to ' + aimWords(c.v, c.pick) + '.';
  if (c.k === 'blame') return c.v === 'nobody' ? 'Nobody did it on purpose.' : (by === c.v ? 'I' : N(c.v)) + ' did it.';
  return 'I ' + (c.v ? 'trust ' : 'wouldn’t trust ') + WHO[c.who].n + '.';
}
// Both the face and the reveal use the same public statement.
export const quote = (e) =>
  line(e)
    .replace(/"([^"]*)"/g, '“$1”')
    .replace(/(\w)'(\w)/g, '$1’$2');
function line(e) {
  const { by, c } = e;
  if (c.k === 'blame')
    return (
      '“' + fact(c, by) + ' ' + (c.src === 'say' ? 'I just think so.' : c.src === 'saw' ? 'I saw it.' : N(c.src) + ' told me.') + '”'
    );
  if (by !== 'you' && by !== c.who && c.who !== 'you') {
    const voice = VOICE[by],
      text = c.k === 'aim' ? voice.aim[c.v] : c.k === 'plan' && c.v === 'up' ? voice.up : null;
    if (text) return fill(text, { X: c.who, P: c.pick });
  }
  if (by !== 'you' && !WHO[c.src]) return spoken(e, fact(c, by));
  const src = c.src === 'saw' ? 'I saw it' : WHO[c.src] ? N(c.src) + ' told me' : '';
  return '“' + (src ? src + '. ' : '') + fact(c, by) + '”';
}
export const attribution = (e) => N(e.by) + ' said ' + quote(e);
export const action = (k) => cap(plans[k] || terms[k] || k);
