import { T } from '../rules/table.js';
import { VOICE } from './voices/index.js';
import { obj } from './plain.js';
import { WHO, cap, fill } from './people.js';
import { spoken } from './bench.js';
import { N } from './start.js';
import { cashOf } from '../rules/deals.js';

export const terms = {
  putInWord: 'Put in a word for you',
  cage: 'Make it a cage',
  collar: 'Make it a dog collar',
  name: 'Write your name',
  tag: 'Take the tag',
  open: 'Vote to open the case',
  shut: 'Vote to leave it shut',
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
      putInWord: 'Put in a word for ' + N(to),
      name: 'Write ' + N(to) + '’s name',
      bend: 'Count for ' + N(to),
      vote: 'Name ' + N(to) + ' for the tin',
      favour: 'Owe ' + N(to) + ' one'
    }[k] || term(k)
  );
}
export const verb = (k, to) =>
  cashOf(k) ? 'pay ' + obj(to) + ' ' + term(k) : promise(k, to).replace(/^./, (c) => c.toLowerCase());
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
  self: 'write my own name',
  other: 'write the other wrestler’s name',
  stay: 'stay down',
  light: 'cover light',
  up: 'get up',
  hold: 'hold on',
  bend: 'bend the count',
  straight: 'count straight',
  take: 'take from the tin',
  count: 'count every penny'
};
export function aimWords(aim, pick, to, by) {
  const who = pick ? (pick === to ? 'you' : pick === by ? 'me' : obj(pick)) : 'somebody';
  return {
    receipt: 'leave ' + who + ' behind or get them caught',
    kingmaker: 'get ' + who + ' the belt once',
    shepherd: 'give ' + who + ' $' + T.fund + (pick === to ? ' and see you paid up' : ' and see them paid up'),
    company: 'keep the company alive and earn the office’s trust',
    lastrun: 'have one last great match',
    outlaw: 'steal ' + ['no', 'one', 'two', 'three', 'four'][T.outlaw] + ' wins',
    draw: 'be one of the two biggest names on the poster',
    climber: 'take the belt'
  }[aim];
}
export function askAbout(k, to, past = false) {
  const he = WHO[to].he;
  const clause = {
    plan: past ? 'what ' + he + ' would do' : 'what ' + he + ' is going to do',
    bought: 'about the second case',
    buried: 'who was named to the office',
    officeUp: 'whether the office wanted a stolen finish',
    slate: 'about the slate',
    case: 'if ' + he + (past ? ' had' : ' has') + ' packed',
    aim: 'why ' + he + ' came',
    trust: 'who to trust',
    blame: 'who did it'
  }[k];
  return (past ? 'You asked ' : 'Ask ') + N(to) + ' ' + clause + (past ? '.' : '');
}

export function fact(c, by, to) {
  const subject = (id) => (id === by ? 'I' : id === to ? 'You' : N(id));
  const name = subject(c.who);
  if (c.k === 'plan') return name + ' will ' +
    (c.v === 'self' && name !== 'I' ? 'write ' + (name === 'You' ? 'your' : WHO[c.who].his) + ' own name' : plans[c.v]) + '.';
  if (c.k === 'case') {
    const whose = name === 'I' ? 'My' : name === 'You' ? 'Your' : name + '’s';
    return whose + ' case is ' + (c.v ? 'packed.' : 'open.');
  }
  if (c.k === 'hatGift') return name + ' put $' + c.v + ' in the hat.';
  if (c.k === 'slate') return (name === 'I' ? 'I am' : name === 'You' ? 'You are' : name + ' is') + (c.v ? ' on' : ' off') + ' the slate.';
  if (c.k === 'officeUp') return c.v ? 'The office told ' + (name === 'I' ? 'me' : name === 'You' ? 'you' : WHO[c.who].him) + ' to get up.' : 'The office never asked.';
  if (c.k === 'buried') return name + (c.v ? ' asked' : ' didn’t ask') + ' him to bury ' + (c.target === to ? 'you' : obj(c.target)) + '.';
  if (c.k === 'bought') return name + (c.v ? ' bought' : ' passed up') + ' the second case.';
  if (c.k === 'aim') return name + ' came to ' + aimWords(c.v, c.pick, to, by) + '.';
  if (c.k === 'blame') return c.v === 'nobody' ? 'Nobody did it on purpose.' : subject(c.v) + ' did it.';
  return 'I ' + (c.v ? 'trust ' : 'wouldn’t trust ') + (c.who === to ? 'you' : WHO[c.who].n) + '.';
}
// Both the face and the reveal use the same public statement.
export const quote = (e, to = e.to) =>
  line(e, to)
    .replace(/"([^"]*)"/g, '“$1”')
    .replace(/(\w)'(\w)/g, '$1’$2');
export const saidOnly = (e) => {
  const text = quote(e);
  const speech = [...text.matchAll(/“([^”]+)”/g)].map((m) => m[1]);
  return speech.length ? '“' + speech.join(' ') + '”' : '“' + fact(e.c, e.by, e.to) + '”';
};
function line(e, to) {
  const { by, c } = e;
  const src = c.src === 'overheard' ? 'I heard them say it' : c.src === 'saw' ? 'I saw it' : WHO[c.src] ? (c.src === to ? 'You' : N(c.src)) + ' told me' : '';
  if (c.k === 'trust' && WHO[c.src]) {
    // Somebody else's trust, passed on. It must never read as the runner's own.
    const yours = c.src === to || c.src === 'you';
    const whom = c.src === 'you' ? obj(c.who) : c.who === to ? 'you' : c.who === by ? 'me' : obj(c.who);
    return '“' + (yours ? 'You said you ' : N(c.src) + ' says ' + WHO[c.src].he + ' ') + (c.v ? (yours ? 'trust ' : 'trusts ') : 'wouldn’t trust ') + whom + '.”';
  }
  if (c.k === 'blame') return '“' + fact(c, by, to) + ' ' + (src || 'I just think so') + '.”';
  if (by !== 'you' && by !== c.who && c.who !== 'you' && c.who !== to && (!c.pick || ![by, to].includes(c.pick))) {
    const voice = VOICE[by],
      text = c.k === 'aim' ? voice.aim[c.v] : c.k === 'plan' && c.v === 'up' ? voice.up : null;
    if (text) return fill(text, { X: c.who, P: c.pick });
  }
  if (by !== 'you' && c.src !== 'overheard' && !WHO[c.src]) return spoken(e, fact(c, by, to));
  return '“' + (src ? src + '. ' : '') + fact(c, by, to) + '”';
}
export const attribution = (e) => N(e.by) + ' said ' + quote(e);
export const action = (k) => cap(plans[k] || terms[k] || k);
