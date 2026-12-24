import { T } from '../rules/table.js';
import { N, date, town } from '../story/start.js';
import { quote } from '../story/said.js';
import { draw, face, btn, esc, place, held } from './ui.js';
import { back, crew, portrait, row } from './steps.js';

const office = (text) => face('office', '<p class="say">' + esc(text) + '</p>');
export function officeList({ pg, q, v, view, go }) {
  place('office');
  if (q.names.includes(v.who)) {
    return draw(
      back('List') + face(v.who, '<h2>What will you say about ' + N(v.who) + '?</h2>') +
        '<p>It costs 1 Office. He keeps your name to himself.</p><div class="options">' +
        row('push', 'Push them', 'Up 1 Over. Booked to win their next two.') +
        row('bury', 'Bury them', 'Down 1 Over. Booked to lose their next two.') + '</div>',
      { back: () => view({}), push: () => go({ who: v.who, kind: 'push' }), bury: () => go({ who: v.who, kind: 'bury' }) }, 'steps');
  }
  draw('<div class="head">' + date(pg.day) + '<span>' + town(pg.day) + '</span></div>' +
    '<h2>He’s making a list</h2><p>Whose name will you give him?</p>' +
    crew(q.names, (id) => portrait(id, 'name', pg.seats.find((p) => p.id === id).over + ' Over')) +
    '<button class="link" data-a="pass">Say nothing</button>',
  { name: (who) => view({ who }), pass: () => go(null) }, 'steps');
}

export function booking({ q, v, go, view }) {
  place('office');
  const reason = q.mentions
    ? q.mentions === 1 ? 'Somebody ' + (q.decision === 'push' ? 'spoke up for you.' : 'spoke against you.')
      : q.mentions + ' people ' + (q.decision === 'push' ? 'spoke up for you.' : 'spoke against you.')
    : q.decision === 'push' ? 'I trust your work.' : 'I trust the others more at present.';
  draw('<div class="head">After the show</div>' +
    office(v.asked ? '“I don’t give out names,” he says. He closes the book.' :
      '“You’re ' + (q.decision === 'push' ? 'winning' : 'losing') + ' your next two,” he says. “' + reason + '”') +
    (v.asked ? '' : row('ask', 'Ask who it was')) + btn('next', 'Back to the others'),
  { ask: () => view({ asked: true }), next: () => go(null) });
}

export function slate({ q, go, close = () => go(false) }) {
  place('cupboard');
  draw((q.short ? '<h2>You’re $' + q.short + ' short</h2>' : '<h2>Put it on the slate?</h2>') +
    '<p>He lends $' + T.slate.advance + ' at a time. He takes $' + T.slate.payment +
    ' out of each envelope and can ask you for favours.</p><div class="options">' +
    row('borrow', 'Borrow it', '', '$' + T.slate.advance) + row('pass', 'Leave it') + '</div>',
  { borrow: () => go(true), pass: close }, 'steps');
}

export function officeRequest({ q, go }) {
  place('arena');
  const { kind, who, claim } = q.request;
  const text = kind === 'up' ? '“I told ' + N(who) + ' they’re beating you. I’d like you to get up. They can’t know I asked.”'
    : kind === 'look' ? '“Have a look in ' + N(who) + '’s case if you share the room tonight.”'
      : '“' + N(who) + ' had a word with you. What did they say?”';
  const accept = { up: 'Say you’ll get up', look: 'Say you’ll look', tell: 'Tell him' }[kind];
  draw(office(text) + (claim ? '<p>' + esc(quote(claim)) + '</p>' : '') + '<div class="options">' +
    row('yes', accept, 'Off the slate', '−$' + T.slate.payment) +
    row('no', 'Say no', '', '−' + T.penalty + ' Office') + '</div>',
    { yes: () => go(true), no: () => go(false) }, 'steps');
}

export function hat({ q, go }) {
  place('locker');
  draw('<div class="head">After the show</div>' + held('hat', '<h2>The hat is going round</h2>') +
    '<p>The company is $' + q.gap + ' short. The amounts are folded.</p><div class="options">' +
    q.amounts.map((n, i) => row('gift', ['Nothing', 'Something', 'What you can'][i], '', n ? '$' + n : '›', n)).join('') +
    '</div>', { gift: (n) => go(Number(n)) }, 'steps');
}

export function alignment({ go }) {
  place('ring');
  draw('<h2>What will the crowd call you?</h2><div class="options">' +
    row('good', 'A good guy', 'The crowd is on your side when you’re robbed.') +
    row('bad', 'A bad guy', 'Up 2 Over when you steal a win.') + '</div>',
  { good: () => go('good'), bad: () => go('bad') }, 'steps');
}

export function turn({ q, pg, go }) {
  place('ring');
  draw('<div class="head">You stole that one from ' + N(q.foe) + '</div><h2>They’re throwing cups</h2>' +
    '<p>You’re a ' + pg.me.alignment + ' guy. You can turn once.</p><div class="options">' +
    row('sorry', 'Say sorry to them', pg.me.alignment === 'bad' ? 'A good guy from tomorrow. Up 1 Over.' : 'Stay a good guy.') +
    row('enjoy', 'Enjoy it', pg.me.alignment === 'good' ? 'A bad guy from tomorrow. Up 1 Over.' : 'Stay a bad guy.') + '</div>',
  { sorry: () => go('sorry'), enjoy: () => go('enjoy') }, 'steps');
}
