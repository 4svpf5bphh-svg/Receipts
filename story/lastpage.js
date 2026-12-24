import { officeRecord } from './office.js';
import { letter } from './keepsakes.js';
import { warning } from './warning.js';
import { goods, pictureText } from './cupboard.js';
import {records} from './court.js';
import { truthOf } from '../rules/talk.js';
import { sides } from '../rules/deals.js';
import { T } from '../rules/table.js';
import { haul } from '../rules/cars.js';
import { N, date, town } from './start.js';
import { WHO } from './people.js';
import { outcome, saidOnly, fact, plans, verb } from './said.js';
import { obj, names } from './plain.js';
import { changedWords, heardWarning } from './social.js';
import { diary } from './diary.js';
import { closing, waiting } from './burdens.js';
import { inSeason, seasonName } from './calendar.js';

import { bank, champion, why, results, ticks } from './goals.js';
export { results, ticks };

const packed = (S, id) => S.secret.find((x) => x.k === 'cases' && x.packed[id]);
const missed = (S) => S.secret.filter((x) => x.k === 'phone' && !x.yes);
const departures = (S) => S.secret.filter((x) => x.k === 'phone' && x.yes);
export function ending(S) {
  const taken = (S.cargo || []).map(x => x.k === 'tin' ? '$' + x.value + ' from the tin' : x.k === 'keys' ? 'the truck' : 'the belt');
  const start = S.gone
    ? N(S.gone) + ' drove off with ' + new Intl.ListFormat('en-GB').format(taken) + ' and left ' + obj(S.left) + ' at Fallow Cross.'
    : S.end === 'under'
      ? 'The company folded after show ' + S.day + '.'
      : departures(S).length
        ? 'Ten shows, and nobody got away.'
        : 'Ten shows, and nobody rang the National.';
  return (
    start +
    ' ' +
    (S.tin < 0
      ? 'The tin was $' + -S.tin + ' in the red'
      : 'The company had $' + (S.tin + S.bank) + (S.bank ? ' including $' + S.bank + ' banked' : '')) +
    ', and the bank wanted $' +
    bank(S) +
    '. ' +
    champion(S)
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
      if (value < Math.min(...[a, b].map((id) => T.ask(day, (n.over || {})[id] ?? 0)))) continue;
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
function report(S, x, short = false) {
  const t = truthOf(S, x),
    e = x.said;
  const subject =
    e.c.k === 'blame'
      ? short ? 'the trouble' : 'the trouble on ' + date(S.log.find((x) => x.event.k === 'trouble' && x.event.key === e.c.key).event.day)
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
    (e.c.k !== 'blame' && [e.by,e.to].includes(e.c.who) ? ' ' : ' about ' + subject + '. ') +
    saidOnly(e) +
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
  const keptWithPassenger = S.deals.flatMap(d => sides(d).flatMap(([a,b,terms]) =>
    a === S.gone && b === S.left ? terms.filter(k => d.fate[a+k] === 'kept') : []));
  const term = keptWithPassenger.find(k => /\d/.test(k)) || keptWithPassenger[0];
  if (term) rows.push(N(S.gone) + ' kept the promise to ' + verb(term,S.left) +
    ', then left ' + obj(S.left) + ' at the garage.');
  const rival = S.seats.find(p => p.aim === 'receipt' && p.pick === 'you');
  if (rival) rows.push(N(rival.id) + ' came to leave you behind. ' + hidden(S,rival));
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
  for (const {event:e} of S.log) {
    if (e.k !== 'claim' || e.c.k !== 'blame' || e.c.v === 'nobody') continue;
    const cause = S.secret.find(x => x.k === 'cause' && x.key === e.c.key);
    if (cause?.culprit && cause.culprit !== e.c.v) {
      rows.push(N(e.by) + ' blamed ' + obj(e.c.v) + '. It was ' + obj(cause.culprit) + '.');
      break;
    }
  }
  const broken = S.log.map((x) => x.event).find((e) => e.k === 'word' && e.to === 'you' && e.fate === 'broken');
  if (broken) rows.push(date(broken.day) + '. ' + outcome(broken.from, broken.to, broken.term, 'broken'));
  const closest = missed(S).sort((a, b) => (a.margin ?? Infinity) - (b.margin ?? Infinity) || b.value - a.value)[0];
  if (closest) rows.push(near(closest));
  const stolen = S.log.map(x => x.event).find(e => e.k === 'match' && e.robbed && e.necks.you);
  if (stolen && rows.length < 2) rows.push(date(stolen.day) + '. ' + N(stolen.win) + ' stole the finish from ' + obj(stolen.w) + '.');
  if (rows.length < 2) {
    const banked = S.log.map(x => x.event).find(e => e.k === 'bank' && e.n > 0);
    if (banked) rows.push(date(banked.day) + '. ' + N(banked.who) + ' put $' + banked.n + ' beyond the National’s reach.');
  }
  return rows.slice(0,3);
}
export function summary(S, trail) {
  const key = moments(S, trail);
  const cupboard = S.secret.flatMap((e) => {
    if (e.k === 'purchase') return [date(e.day) + ' · ' + N(e.who) + ' bought ' + goods[e.item][0].toLowerCase() + (e.tape ? ' (' + e.tape + ')' : '') + '.'];
    if (e.k === 'caseOpened' && e.decoy)
      return [date(e.day) + ' · ' + N(e.who) + ' had a second case. ' +
        (e.place === 'room' ? 'The roommate' : 'The ' + e.place) + ' opened it. The real case was ' + (e.actual ? 'packed.' : 'empty.')];
    if (e.k === 'barn')
      return [date(e.day) + ' · ' + Object.entries(e.names).map(([who, choice]) => N(who) + ' wrote ' + (who === choice ? WHO[who].his + ' own name' : obj(choice))).join('. ') + '.'];
    if (e.k === 'names')
      return [date(e.day) + ' · ' + Object.entries(e.names).map(([who, name]) => N(who) + ' wrote ' + obj(name)).join('. ') + '.'];
    if (e.k === 'picture') return [date(e.day) + ' · ' + N(e.by) + ' took a picture. ' + pictureText(e)];
    return [];
  });
  return [
    { title: waiting[S.seats[0].burden], lines: [closing(S)] },
    { title: 'How close it came', lines: closeCalls(S) },
    ...(S.gone && S.gone !== 'you' ? [{ title: 'What gave them away', lines: warning(S, S.secret, heardWarning(S.secret, S.gone, (e) => truthOf(S, e).true)) }] : []),
    ...(key.length ? [{ title: 'What mattered', lines: key }] : []),
    ...records(S.secret),
    ...officeRecord(S.secret),
    ...(cupboard.length ? [{ title: 'Bought, and written down', lines: cupboard }] : []),
    ...S.seats.slice(1).map((p) => ({ title: N(p.id), id: p.id, lines: [...why(S, p), hidden(S, p)] }))
  ];
}
function promises(S,d,data) {
  const votes = data.find(x => x.k === 'votes')?.votes;
  const rows = [];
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
              : k === 'tag'
                ? card.tag === 'take'
              : k === 'stay'
                ? card.finish === 'stay'
                : card.treat === 'care'
          )
            ? 'kept'
            : 'broken';
        }
        if (f === 'broken') rows.push(outcome(a, b, k, f));
      }
  }
  return rows;
}
export function asText(S, name, trail, code) {
  const sent = letter(S);
  return inSeason([
    'RECEIPTS · ' + seasonName(),
    results[S.seats[0].marks.level],
    ...(sent ? ['', 'A letter for ' + N(sent.to), sent.prose, sent.signed, ''] : []),
    ...why(S, S.seats[0]),
    ending(S),
    ...summary(S, trail).flatMap((x) => ['', x.title, ...x.lines]),
    '',
    'Every night, one by one',
    ...S.nights.flatMap((_, i) => ['', date(i + 1) + ' · ' + town(i + 1), ...reveal(S,i+1,trail)]),
    code
  ]
    .join('\n'))
    .replace(/"([^"\n]*)"/g, '“$1”')
    .replace(/(\w)'(\w)/g, '$1’$2');
}
export function reveal(S, day, trail = []) {
  const data = S.secret.filter(x => x.day === day);
  const reports = data.filter(x => {
    if (x.k !== 'said') return false;
    const verdict = truthOf(S,x);
    return !verdict.true || verdict.changed;
  }).sort((a,b) => Number(b.said.to === 'you') - Number(a.said.to === 'you'));
  return diary({
    day, data, trail,
    log: S.log.map(x => x.event),
    winner: S.nights[day]?.tin,
    reports: reports.map(x => report(S,x,true)),
    promises: promises(S,day,data),
    social: changedWords((S.relays || []).filter((m) => m.day === day), data.filter((x) => x.k === 'listen'), new Set(S.secret.filter((x) => x.k === 'wordsMattered').map((x) => x.event)))
  });
}
