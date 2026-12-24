import { N } from './start.js';
import { WHO } from './people.js';
import { names, obj } from './plain.js';
import { record } from './record.js';
import { missed } from './season.js';
import { ribTruth, troubles } from './life.js';
import { promoNote } from './promos.js';

const was = (id) => (id === 'you' ? ' were' : ' was');
function incident(e, culprit, events) {
  const [a, b] = e.near;
  if (e.job === 'rib') return ribTruth(e, culprit);
  if (e.job === 'tag') return culprit ? N(culprit) + ' saw ' + (e.victim === 'you' ? 'your' : N(e.victim) + '’s') + ' hand, and let ' + WHO[e.victim].him + ' reach.' : missed(e) + ' An accident.';
  if (e.job === 'road') return N(culprit) + ' let the company pay for ' + troubles[e.kind].noun + '.';
  if (culprit) {
    const who = N(culprit);
    const purpose = culprit === 'you' ? '.' : ', on purpose.';
    if (e.job === 'tin') return who + ' took $' + e.n + ' from the tin' + purpose;
    if (e.job === 'truck') return who + ' took the long road' + purpose + ' The truck was late.';
    if (e.job === 'shirt') {
      const match = events.find((r) => r.k === 'match' && r.lean === e.forWhom);
      return who + ' bent the count for ' + obj(e.forWhom) + purpose +
        (match?.win === e.forWhom ? ' ' + (e.forWhom === 'you' ? 'You' : WHO[e.forWhom].he.replace(/^./, (x) => x.toUpperCase())) + ' won.' : '');
    }
    return who + ' dropped ' + obj(e.victim) + purpose;
  }
  const cause = 'An accident.';
  if (e.job === 'tin')
    return N(a) + ' had the tin' + (b ? ' and ' + obj(b) + ' rode along' : '') + '. $' + e.n + ' went. ' + cause;
  if (e.job === 'truck') return N(a) + ' drove the late truck. ' + cause;
  if (e.job === 'shirt') return N(a) + ' miscounted for ' + obj(e.forWhom) + '. ' + cause;
  return N(e.victim) + ' landed wrong. ' + N(a) + was(a) + ' meant to catch ' + WHO[e.victim].him + '. ' + cause;
}
function visits(events, questions) {
  const ids = [...new Set(events.filter((e) => e.k === 'met' && [e.a, e.b].includes('you')).map((e) => (e.a === 'you' ? e.b : e.a)))];
  if (!ids.length) return '';
  const lead = 'You saw ' + names(ids);
  const first = questions[0]?.a.ask;
  if (
    first?.k === 'case' &&
    !ids.includes(first.who) &&
    ids.every((id) => questions.some((q) => q.to === id && q.a.ask.k === 'case' && q.a.ask.who === first.who))
  )
    return (
      lead +
      ' and asked ' +
      (ids.length === 1 ? WHO[ids[0]].him : ids.length === 2 ? 'both' : 'all of them') +
      ' about ' +
      N(first.who) +
      '’s case.'
    );
  if (ids.length === 1 && questions.length) return record(questions.slice(0, 1));
  return lead + '.' + (questions.length ? ' ' + record(questions.slice(0, 1)) : '');
}

export function diary({ day, log, data, winner, trail, reports, promises, social = [] }) {
  const events = log.filter((e) => e.day === day);
  const votes = data.find((x) => x.k === 'votes')?.votes;
  const rows = [];
  let left = 74; // Leave space for the date and town.
  function add(line) {
    if (!line) return;
    const size = line.split(/\s+/).length;
    if (size > left) return;
    rows.push(line);
    left -= size;
  }
  if (social.length) add('What got changed on the way. ' + social.join(' '));
  const actions = trail.filter((q) => q.page.day === day);
  if (votes) {
    const chosen = actions.find((q) => q.ask === 'night')?.a?.vote;
    const count = Object.values(votes).filter((x) => x === winner).length;
    const tally = count ? ' with ' + count + (count === 1 ? ' vote' : ' votes') : ' by reserve draw';
    add(
      (winner ? N(winner) + ' got the tin' + tally + '.' : 'Rev kept the tin.') +
        (votes.you ? (chosen ? ' You wrote ' : ' Your vote went to ') + obj(votes.you) + '.' : ' You left it blank.')
    );
  }
  add(
    visits(
      events,
      actions.filter((q) => q.ask === 'talk' && q.a?.ask)
    )
  );
  for (const e of events.filter((e) => e.k === 'trouble')) {
    const choice = e.road && data.find((x) => x.k === 'road' && !x.self && troubles[x.kind] && !troubles[x.kind].noun);
    add(choice ? N(choice.who) + ' kept everybody waiting. The truck was late.' : incident(e, data.find((x) => x.k === 'cause' && x.key === e.key)?.culprit, events));
    const blame = log.find((x) => x.k === 'claim' && x.c.k === 'blame' && x.c.key === e.key);
    if (blame) add(N(blame.by) + ' blamed ' + (blame.c.v === 'nobody' ? 'nobody' : obj(blame.c.v)) + '.');
  }
  for (const x of data.filter((x) => x.k === 'road' && x.self)) add(N(x.who) + ' saw to the ' + (troubles[x.kind].noun ? 'car.' : 'truck.'));
  for (const e of events.filter((e) => e.k === 'match' && e.win))
    add(N(e.win) + (e.robbed ? ' stole the win from ' : ' pinned ') + obj(e.win === e.w ? e.l : e.w) + '.');
  for (const line of reports) add(line);
  for (const line of promises) add(line);
  const packed = Object.entries(data.find((e) => e.k === 'cases')?.packed || {})
    .filter(([, d]) => d === day)
    .map(([x]) => x);
  if (packed.length) add(names(packed) + ' packed.');
  for (const e of events) {
    if (e.k === 'home' && e.home.length) add(names(e.home) + (e.home.length > 1 || e.home.includes('you') ? ' were' : ' was') + ' let off to go home.');
    if (e.k === 'engaged') add(names(e.rang) + ' rang together and got caught.');
    if (e.k === 'bank') add(N(e.who) + ' banked $' + e.n + '.');
    if (e.k === 'blocked') add(N(e.mate) + ' stopped ' + obj(e.id) + ' from ringing.');
    if (e.k === 'gone') add(N(e.id) + ' left ' + obj(e.mate) + ' behind.');
    if (e.k === 'inspection') add(N(e.by) + ' named ' + obj(e.who) + (e.packed ? '. Packed.' : '. Empty.'));
  }
  for (const e of events.filter((e) => e.k === 'promo')) add(promoNote(e));
  for (const q of actions.filter((q) => ['ring', 'owed', 'debt', 'help', 'route', 'dip'].includes(q.ask))) add(record([q]));
  return rows;
}
