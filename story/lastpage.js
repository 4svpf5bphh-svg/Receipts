import { problem, news } from './trouble.js';
import { truthOf } from '../rules/talk.js';
import { sides } from '../rules/deals.js';
import { T } from '../rules/table.js';
import { haul } from '../rules/cars.js';
import { N, date, town } from './start.js';
import { WHO } from './people.js';
import { outcome, quote, fact, plans } from './said.js';
import { obj, names } from './plain.js';
import { record } from './record.js';

import { bank, alive, champion, why } from './goals.js';
export { results } from './goals.js';

const packed = (S, id) => S.secret.find((x) => x.k === 'cases' && x.packed[id]);
const missed = (S) => S.secret.filter((x) => x.k === 'phone' && !x.yes);
const departures = (S) => S.secret.filter((x) => x.k === 'phone' && x.yes);
export function ending(S) {
  const start = S.gone
    ? N(S.gone) + ' drove off with $' + S.value + ' and left ' + obj(S.left) + ' at Fallow Cross.'
    : S.end === 'under'
      ? 'The company folded after show ' + S.day + '.'
      : departures(S).length
        ? 'Ten shows, and nobody got away.'
        : 'Ten shows, and nobody rang the National.';
  const p = S.seats[0];
  const result =
    p.aim === 'company'
      ? 'You came to keep the company alive, and ' + (alive(S) ? 'you did.' : 'it folded.')
      : p.end === 'win'
        ? 'You got what you came for.'
        : 'You didn’t get what you came for.';
  return (
    start +
    ' ' +
    (S.tin < 0
      ? 'The tin was $' + -S.tin + ' in the red'
      : 'The company had $' + (S.tin + S.bank) + ' including $' + S.bank + ' banked') +
    ', and the bank wanted $' +
    bank(S) +
    '. ' +
    champion(S) +
    ' ' +
    result
  );
}
function hidden(S, p) {
  const pack = packed(S, p.id),
    took = S.secret.find((x) => x.k === 'took' && x.who === p.id);
  return (
    N(p.id) +
    (pack ? ' first packed on ' + date(pack.day) + '.' : ' never packed.') +
    (took ? ' On ' + date(took.day) + ', ' + WHO[p.id].he + ' took $' + took.n + ' from the tin.' : '')
  );
}
export const standings = (S) => S.seats.map((p) => why(S, p).join(' ') + ' ' + hidden(S, p));
function closeCalls(S) {
  const rows = [];
  for (const [i, n] of S.nights.entries()) {
    const day = i + 1;
    if (day < T.phone || day > T.lastCall || n.late || n.total < 0) continue;
    for (const [a, b] of Object.entries(n.cars)) {
      if (a > b) continue;
      const value = haul({ tonight: n, tin: n.total, belt: n.belt }, a).value;
      if (value < T.ask) continue;
      const packed = S.secret.find((e) => e.k === 'cases' && e.day === day - 1)?.packed;
      const calls = S.secret.filter((e) => e.day === day && e.k === 'phone' && [a, b].includes(e.who));
      const action = calls
        .map(
          (x) =>
            N(x.who) +
            ' had packed and ' +
            (x.blocked
              ? x.who === 'you'
                ? 'were stopped before dialling.'
                : 'was stopped before dialling.'
              : x.yes
                ? 'rang the National.'
                : x.action === 'bank'
                  ? 'banked the tin.'
                  : x.action === 'sit'
                    ? 'sat with the car.'
                    : 'got the coffees.')
        )
        .join(' ');
      rows.push(
        date(day) +
          ', leaving ' +
          town(day) +
          '. ' +
          names([a, b]) +
          ' carried $' +
          value +
          '. ' +
          (action || ([a, b].some((id) => packed?.[id]) ? 'Neither could use the call.' : 'Neither had packed.'))
      );
    }
  }
  return rows.length ? rows : ['No pair carried enough on a night the truck reached the garage in time.'];
}
function report(S, x) {
  const t = truthOf(S, x),
    e = x.said;
  const subject =
    e.c.k === 'blame'
      ? 'the trouble on ' + date(S.log.find((x) => x.event.k === 'trouble' && x.event.key === e.c.key).event.day)
      : obj(e.c.who);
  const actual = { ...e.c, ...t.fact };
  const truth =
    actual.k === 'plan'
      ? N(actual.who) + ' chose to ' + plans[actual.v] + '.'
      : actual.k === 'trust'
        ? N(e.by) + (actual.v ? ' trusted ' : ' didn’t trust ') + obj(actual.who) + '.'
        : fact(actual, null);
  return (
    N(e.by) +
    ' told ' +
    obj(e.to) +
    ' about ' +
    subject +
    '. ' +
    quote(e) +
    ' ' +
    (t.changed
      ? N(e.by) + ' changed plans after a handshake. '
      : t.source
        ? 'The truth was different. '
        : 'The source didn’t check out. ') +
    truth
  );
}
export function lies(S, d) {
  return S.secret.filter((x) => x.day === d && x.k === 'said' && !truthOf(S, x).true).map((x) => report(S, x));
}
const near = (x) =>
  x.blocked
    ? N(x.mate) + ' stopped ' + obj(x.who) + ' before dialling on ' + date(x.day) + '.'
    : 'On ' +
      date(x.day) +
      ', ' +
      obj(x.who) +
      ' could have gone with $' +
      x.value +
      ' and left ' +
      obj(x.mate) +
      ' at the garage, but passed up the call.';
export const nearly = (S, d) =>
  missed(S)
    .filter((x) => x.day === d)
    .map(near);
function moments(S, trail) {
  const rows = [];
  // Only describe a subsequent choice visible in the record. Belief itself is private.
  const acted = S.secret
    .filter((x) => x.k === 'said' && x.said.to === 'you' && !truthOf(S, x).true)
    .flatMap((x) => {
      const e = x.said,
        c = e.c;
      const q = trail.find(
        (q) =>
          q.page.day === x.day &&
          q.page.log.includes(e) &&
          ((c.k === 'case' && !c.v && q.ask === 'night' && q.a?.vote === c.who) ||
            (c.k === 'plan' &&
              q.ask === 'card' &&
              q.page.tonight.matches.some((m) => [m.w, m.l].includes('you') && [m.w, m.l].includes(c.who)) &&
              ((c.v === 'stay' && q.a?.finish === 'light') ||
                (c.v === 'light' && q.a?.finish === 'up') ||
                (c.v === 'up' && q.a?.finish === 'hold'))))
      );
      return q ? [{ x, q }] : [];
    })
    .sort((a, b) => b.q.page.tin - a.q.page.tin);
  if (acted.length) {
    const { x, q } = acted[0];
    rows.push(
      date(x.day) +
        '. ' +
        report(S, x) +
        ' ' +
        (q.ask === 'night'
          ? 'You voted for ' + obj(q.a.vote) + '.'
          : 'You then chose to ' + { light: 'cover light', up: 'get up', hold: 'hold on' }[q.a.finish] + '.')
    );
  }
  const broken = S.log.map((x) => x.event).find((e) => e.k === 'word' && e.to === 'you' && e.fate === 'broken');
  if (broken) rows.push(date(broken.day) + '. ' + outcome(broken.from, broken.to, broken.term, 'broken'));
  const closest = missed(S).sort((a, b) => (a.margin ?? Infinity) - (b.margin ?? Infinity) || b.value - a.value)[0];
  if (closest) rows.push(near(closest));
  return rows;
}
export function summary(S, trail) {
  const key = moments(S, trail);
  return [
    { title: 'Why it ended this way', lines: why(S, S.seats[0]) },
    { title: 'How close it came', lines: closeCalls(S) },
    ...(key.length ? [{ title: 'What mattered', lines: key }] : []),
    ...S.seats.slice(1).map((p) => ({ title: N(p.id), id: p.id, lines: [...why(S, p), hidden(S, p)] }))
  ];
}
export function reveal(S, d) {
  const data = S.secret.filter((x) => x.day === d),
    votes = data.find((x) => x.k === 'votes')?.votes,
    rows = [];
  for (const { event: e } of S.log) {
    if (e.day !== d) continue;
    if (e.k === 'trouble') {
      const cause = data.find((x) => x.k === 'cause' && x.key === e.key);
      const blame = S.log.map((x) => x.event).filter((x) => x.k === 'claim' && x.c.k === 'blame' && x.c.key === e.key);
      rows.push(
        problem(e) +
          ' ' +
          (cause.culprit ? N(cause.culprit) + ' did it on purpose.' : 'It was an accident.') +
          ' ' +
          blame.map((x) => N(x.by) + ' blamed ' + (x.c.v === 'nobody' ? 'nobody' : obj(x.c.v)) + '.').join(' ')
      );
    } else if (news(e)) rows.push(news(e));
    if (e.k === 'blocked') rows.push(N(e.mate) + ' stopped ' + obj(e.id) + ' from ringing.');
    if (e.k === 'sat') rows.push(N(e.id) + ' sat with the car for nothing.');
  }
  rows.push(...lies(S, d));
  const cases = data.find((x) => x.k === 'cases')?.packed;
  if (cases) {
    const ids = Object.keys(cases).filter((id) => cases[id] === d);
    if (ids.length) rows.push(names(ids) + ' packed.');
  }
  let kept = false;
  for (const deal of S.deals.filter((x) => x.day === d)) {
    for (const [a, b, terms] of sides(deal))
      for (const k of terms) {
        let f = deal.fate[a + k];
        if (k === 'vote') f = !votes ? 'lapsed' : votes[a] === b ? 'kept' : 'broken';
        if (k === 'quiet' && f === 'pending') f = 'kept';
        if (f === 'unknown') {
          const m = data.find((y) => y.k === 'cards' && [y.w, y.l].includes(k === 'straight' ? b : a));
          const card = a === m.w ? m.first : m.second;
          f = (
            k === 'straight'
              ? !data.find((x) => x.k === 'shirt')?.card?.[m.w]
              : k === 'stay'
                ? card.finish === 'stay'
                : card.treat === 'care'
          )
            ? 'kept'
            : 'broken';
        }
        if (f === 'kept') kept = true;
        else rows.push(outcome(a, b, k, f));
      }
  }
  if (kept) rows.push('The other promises were kept.');
  for (const x of data) {
    if (x.k === 'said' && truthOf(S, x).changed) rows.push(report(S, x));
    if (x.k === 'cards' && x.hold) rows.push(N(x.l) + (x.up ? ' tried to get up.' : ' stayed down anyway.'));
  }
  if (votes)
    for (const [id, x] of Object.entries(votes)) rows.push(N(id) + (x ? ' named ' + obj(x) + ' for the tin.' : ' wrote no name.'));
  return [...rows, ...nearly(S, d)];
}
export function asText(S, name, trail, code) {
  const diary = record(trail, S);
  return [
    'RECEIPTS',
    ending(S),
    ...summary(S, trail).flatMap((x) => ['', x.title, ...x.lines]),
    '',
    'Every night, one by one',
    ...S.nights.flatMap((_, i) => ['', date(i + 1) + ' · ' + town(i + 1), ...reveal(S, i + 1), ...diary[i]]),
    code
  ]
    .join('\n')
    .replace(/"([^"\n]*)"/g, '“$1”')
    .replace(/(\w)'(\w)/g, '$1’$2');
}
