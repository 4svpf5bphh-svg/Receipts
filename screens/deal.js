// Making a deal. What you want, what you'll give for it, and a note with both of them on. One thing at a time.
import { T } from '../rules/table.js';
import { cashOf, lines, valid } from '../rules/deals.js';
import { says } from '../story/bench.js';
import { note, promise, wish } from '../story/deals.js';
import { N, Poss, cap, he, him } from '../story/people.js';
import { answer, app, page, save } from './app.js';
import { day, later } from './day.js';
import { ask, row } from './steps.js';
import { btn, call, draw, face, link, place, ps } from './ui.js';

const money = /^(now|after|loan)\d/;
const kind = (k) => k.replace(/\d/g, '');
const amount = { now: 'Some money, now', after: 'Some money, after the show', loan: 'A loan out of the tin' };
// Handwriting, on a bit of paper. Whoever wrote it signs it.
export const paper = (by, words) => '<div class="note" style="font-family:hand-' + by + '">' + ps(words) + '<span>' + (by === 'you' ? 'You' : N(by)) + '</span></div>';
// Choose one thing that somebody could promise. Money asks how much.
function term({ from, to, taken, h, lines: said, text, none, back, then }) {
  const pg = page(),
    ok = (k) => valid(pg, 'you', from === 'you' ? to : from, ...(from === 'you' ? [[...taken.give, k], taken.want] : [taken.give, [...taken.want, k]]));
  const can = lines(pg, from, to).filter(ok),
    sums = [...new Set(can.filter((k) => money.test(k)).map(kind))];
  const options = [...can.filter((k) => !money.test(k)).map((k) => ({ v: k, t: text(k) })), ...sums.map((k) => ({ v: k, t: amount[k] }))];
  const again = () => term({ from, to, taken, h, lines: said, text, none, back, then });
  ask({
    place: 'locker', h, lines: said, back, options: none ? [...options, { v: '', t: none }] : options,
    done: (k) => (sums.includes(k) ? ask({ h: amount[k], back: again, options: can.filter((x) => kind(x) === k).map((x) => ({ v: x, t: '$' + cashOf(x), hint: text(x) })), done: then }) : then(k))
  });
}
export function build(id, back, d = { give: [], want: [] }, send = offer) {
  const pg = page(),
    again = (more) => build(id, back, { ...d, ...more }, send);
  const wanting = (after) => term({ from: id, to: 'you', taken: d, h: 'What do you want?', lines: d.give.length || d.want.length ? [] : ['Anybody can break a promise. They only have to live with you afterwards.'], text: (k) => wish(pg, id, 'you', k), none: d.give.length ? '' : 'Nothing. It’s a present', back: after, then: (k) => (k ? again({ want: [...d.want, k] }) : giving(() => wanting(after))) });
  const giving = (after) => term({ from: 'you', to: id, taken: d, h: 'What do you give ' + him(id) + ' for it?', lines: [], text: (k) => promise(pg, 'you', id, k), none: d.want.length ? 'Nothing. Just ask ' + him(id) : '', back: after, then: (k) => preview(id, back, { ...d, give: k ? [...d.give, k] : d.give }, send) });
  if (!d.want.length && !d.give.length) return wanting(back);
  giving(() => build(id, back, undefined, send));
}
function preview(id, back, d, send) {
  const pg = page(),
    more = (side) => d[side].length < T.terms && lines(pg, ...(side === 'give' ? ['you', id] : [id, 'you'])).some((k) => valid(pg, 'you', id, ...(side === 'give' ? [[...d.give, k], d.want] : [d.give, [...d.want, k]])));
  const add = (side) =>
    term({ from: side === 'give' ? 'you' : id, to: side === 'give' ? id : 'you', taken: d, h: side === 'give' ? 'What else do you give?' : 'What else do you want?', lines: [], text: (k) => (side === 'give' ? promise(pg, 'you', id, k) : wish(pg, id, 'you', k)), back: () => preview(id, back, d, send), then: (k) => preview(id, back, { ...d, [side]: [...d[side], k] }, send) });
  place('locker');
  draw(
    link('back', '‹ Start again') + '<h2>For ' + N(id) + '</h2>' + paper('you', note(pg, 'you', id, d.give, d.want)) + '<div class="pager">' + (more('want') ? link('want', '+ Want more') : '') + (more('give') ? link('give', '+ Give more') : '') + '</div>' + btn('send', 'Give ' + him(id) + ' the note'),
    { back: () => build(id, back, undefined, send), want: () => add('want'), give: () => add('give'), send: () => send(id, d) },
    'steps'
  );
}
const ours = (id) => (e) => (e.k === 'deal' && [e.a, e.b].includes(id) && [e.a, e.b].includes('you')) || (['refused', 'offer', 'tinLoan'].includes(e.k) && [e.a, e.b, e.by, e.to].includes(id) && [e.a, e.b, e.by, e.to].includes('you'));
function outcome(id, then) {
  const events = app.game.take(ours(id)),
    deal = events.find((e) => e.k === 'deal'),
    no = events.find((e) => e.k === 'refused' && e.by === id);
  save();
  if (deal) return said(id, 'You shake on it', says(page(), id, 'yes'), then, paper('you', note(page(), 'you', id, deal.a === 'you' ? deal.give : deal.want, deal.a === 'you' ? deal.want : deal.give)));
  if (no) return said(id, 'No', says(page(), id, 'no'), then, '<p class="hint">' + (no.why === 'trust' ? cap(he(id)) + ' won’t shake your hand on anything today.' : 'It isn’t enough for ' + him(id) + '.') + '</p>');
  then(); // They've asked for something else, and it's waiting
}
function said(id, h, line, then, extra = '') {
  place('locker');
  draw(face(id, '<p class="sub">' + h + '</p>' + ps([line], 'say')) + extra + btn('on', 'Go on'), { on: then }, 'steps low');
}
function offer(id, d) {
  answer(0, { to: id, offer: d });
  outcome(id, day);
}

// Somebody has written you one.
export function offered(q) {
  const pg = page(),
    id = q.from,
    say = (a) => () => {
      answer(q.id, a);
      if (a.no) {
        app.game.take(ours(id));
        save();
        return day();
      }
      outcome(id, day);
    };
  const ok = valid(pg, id, 'you', q.want, q.give);
  place('locker');
  call('');
  draw(
    face(id, '<p class="sub">' + (q.rounds ? N(id) + ' wants to change it' : N(id) + ' wants a word') + '</p>' + ps([q.rounds ? '“How about this?”' : Poss(id) + ' got a note for you.'.replace('’s got', '’s got')], 'say')) + paper(id, note(pg, id, 'you', q.want, q.give)) +
      '<div class="list">' + row('yes', 'Shake on it', ok ? '' : 'It can’t be done any more', '›', '', { off: !ok }) + (q.rounds < T.counters ? row('change', 'Ask for something different') : '') + row('no', 'Say no') + '</div>' + '<div class="pager">' + link('later', 'Not now') + '</div>',
    {
      yes: say({ yes: true }), no: say({ no: 'price' }), later: () => later(q),
      change: () => build(id, () => offered(q), undefined, (_, d) => say({ offer: d })())
    },
    'steps'
  );
}
