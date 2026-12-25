// What the dressing room looks like today, in as few words as possible.
import { SHOWS, T } from '../rules/table.js';
import { foeOf, matchOf, partnerOf } from '../rules/state.js';
import { topMen } from '../rules/record.js';
import { nextDue, owedTo } from './goals.js';
import { the } from './calendar.js';
import { seen as gear } from './shop.js';
import { light, lidOff, loan, lent } from './tin.js';
import { N, cap, has, he, him, his, names, obj } from './people.js';

const jobsOf = (pg, id) => [pg.has.tin === id && 'the tin', pg.tonight.keys === id && 'the truck', pg.tonight.ref === id && 'the shirt'].filter(Boolean);
const list = new Intl.ListFormat('en-GB');
// What you're doing tonight, and whether it matters.
export function tonight(pg) {
  const t = pg.tonight,
    m = matchOf(t, 'you'),
    foe = foeOf(t, 'you'),
    big = SHOWS[pg.day].big,
    top = t.matches.find((x) => x.top),
    missing = pg.seats.find((p) => p.id === 'you').missing;
  const out = [];
  if (missing === 'hurt') out.push(pg.me.patched === pg.day ? 'You shouldn’t be going on tonight, and you are.' : 'You’re hurt. You aren’t going on tonight.');
  if (m) {
    const owed = m.ret != null && m.w === 'you' && pg.board.find((r) => r.id === m.ret)?.from,
      owes = m.ret != null && m.l === 'you' && pg.board.find((r) => r.id === m.ret)?.from;
    out.push((m.kind === 'loser' ? 'It’s Loser Leaves Town. You v ' + obj(foe) + '.' : 'You’re down to ' + (m.w === 'you' ? 'beat ' : 'lose to ') + obj(foe) + '.') + (owed ? ' ' + cap(he(foe)) + ' owes you this one.' : owes ? ' You owe ' + him(foe) + ' this one.' : ''));
    if (m.kind === 'tag') out.push('Your partner’s ' + obj(partnerOf(t, 'you')) + '.');
    if (m.title) out.push('The belt’s on it.');
  }
  const jobs = jobsOf(pg, 'you');
  if (jobs.length) out.push('You’ve got ' + list.format(jobs) + '.');
  if (!m && !jobs.length && missing !== 'hurt') out.push('You’ve got the night off.');
  if (big && top) out.push(m?.top ? 'It’s the main event.' : N(top.w) + ' v ' + obj(top.l) + ' is on top.');
  return out.join(' ');
}
export const heading = (pg) => (SHOWS[pg.day].big ? 'Big night' : pg.tonight.matches.some((m) => m.kind === 'tag') ? 'Tag night' : SHOWS[pg.day].last ? 'The last show' : 'Tonight');
// The one word that hangs off somebody's picture.
export const tag = (pg, id) => {
  const at = [pg.has.tin === id && 'Tin', pg.tonight?.keys === id && 'Truck', pg.tonight?.ref === id && 'Shirt', pg.belt === id && 'Belt'].filter(Boolean);
  return at.slice(0, 2).join(' · ');
};
export function status(pg, id) {
  const p = pg.seats.find((x) => x.id === id),
    foe = foeOf(pg.tonight, id);
  if (p.missing) return { gone: 'gone', home: 'at home', late: 'not here', hurt: 'hurt' }[p.missing];
  if (p.known) return 'caught';
  if (p.owned) return 'owned up';
  if (p.alone >= pg.day) return 'on ' + his(id) + ' own';
  return foe ? 'v ' + (foe === 'you' ? 'you' : obj(foe)) : '';
}
// The same thing in full, for when you're standing in front of them.
export function doing(pg, id) {
  const foe = foeOf(pg.tonight, id),
    at = [...jobsOf(pg, id), pg.belt === id && 'the belt'].filter(Boolean),
    first = pg.seats.find((x) => x.id === id).missing || !foe ? status(pg, id) : 'wrestling ' + (foe === 'you' ? 'you' : obj(foe)) + ' tonight';
  const all = [first, at.length && has(id) + ' got ' + list.format(at)].filter(Boolean).join(', and ');
  return cap(all);
}
export function owing(pg) {
  const d = nextDue(pg);
  if (!d) return { text: 'Nobody’s waiting for money', short: false };
  const when = d.day === pg.day ? 'today' : d.day === pg.day + 1 ? 'on ' + the(d.day) + ', next show' : d.day ? 'by ' + the(d.day) : 'at the end';
  const short = pg.me.cash < d.n && !!d.day && d.day - pg.day <= 1;
  const late = short && d.day === pg.day ? '. Miss it and you owe $' + T.late + ' more' : '';
  return { text: owedTo(pg.me.burden) + ' wants $' + d.n + ' ' + when + late, short, now: d.day === pg.day };
}
const looks = {
  met: (e) => ![e.a, e.b].includes('you') && names([e.a, e.b]) + ' have been talking.',
  atOffice: (e) => 'You saw ' + obj(e.who) + ' coming out of the booker’s office.',
  calledIn: (e) => e.who.some((x) => x !== 'you') && 'The booker has had ' + names(e.who.filter((x) => x !== 'you')) + ' in.',
  lidOff: (e) => lidOff(e.who),
  light: (e) => light(e),
  gear: (e) => (e.who === 'you' ? '' : gear(e)),
  tinLoan: (e) => !e.quiet && loan(e),
  tinBack: (e) => lent.back(e),
  heardNothing: (e) => 'You stood by the boiler. ' + names([e.a, e.b]) + ' talked about the weather.'
};
// What you've seen today, newest first. The things that matter come before who has been talking to whom.
export function seen(pg) {
  const all = pg.log.filter((e) => e.day === pg.day && looks[e.k]).map((e) => [e.k === 'met' || e.k === 'calledIn' ? 0 : 1, looks[e.k](e)]).filter(([, t]) => t);
  return all.reverse().sort((a, b) => b[0] - a[0]).map(([, t]) => t);
}
export const talkers = (pg) => [...new Map(pg.log.filter((e) => e.day === pg.day && e.k === 'met' && ![e.a, e.b].includes('you')).map((e) => [e.a + e.b, [e.a, e.b]])).values()];
export const visits = (n) => (n ? (n > 1 ? 'You can go and see ' + ['', 'one', 'two', 'three'][n] + ' people' : 'You can go and see one more person') : 'There’s no more time to see anybody');
export const topTomorrow = (pg) => (SHOWS[pg.day + 1]?.big ? topMen(pg, pg.day + 1) : []);
