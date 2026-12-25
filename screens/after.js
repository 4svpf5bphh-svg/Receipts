// When everybody has been paid. Which night, whose hand goes up, who has what tomorrow, and who owes whom.
import { T } from '../rules/table.js';
import { charges } from '../rules/court.js';
import { reasons as past } from '../rules/record.js';
import { WHY } from '../rules/after.js';
import { lastNight, the, town } from '../story/calendar.js';
import { charges as named } from '../story/court.js';
import { off, vow } from '../story/deals.js';
import { tag } from '../story/hub.js';
import { spring } from '../story/office.js';
import { reasons } from '../story/tin.js';
import { N, cap, he, him, names, obj } from '../story/people.js';
import { done, page } from './app.js';
import { faces } from './day.js';
import { ask, people, row } from './steps.js';
import { btn, call, draw, face, link, mem, place, ps } from './ui.js';
import { look } from './wall.js';

// Whoever beat you owes you one. Which night do you want it on?
export function when(q) {
  const pg = page();
  ask({
    place: 'board', cls: 'two', h: 'Which night do you want it?', lines: [N(q.by) + ' beat you, so ' + he(q.by) + ' owes you one. Pick a big night, and ' + he(q.by) + '’s booked to lose to you on it.'],
    options: q.nights.map((d) => {
      const on = pg.board.filter((r) => r.day === d);
      return { v: d, t: cap(the(d)), hint: town(d) + '. ' + (on.length ? names([on[0].a, on[0].b]).replace(' and ', ' v ') + ' is on it. Whoever has more fans goes on top' : 'Nobody’s on it yet') };
    }),
    done: (d) => done(0, { day: d })
  });
}
const promised = (pg, terms) => pg.deals.filter((d) => d.day === pg.day).flatMap((d) => [[d.a, d.b, d.give], [d.b, d.a, d.want]].flatMap(([a, b, list]) => (a === 'you' ? list.filter((k) => terms.includes(k)).map((k) => vow(a, b, k) + (d.fate[a + k] === 'lapsed' && off[k] ? ' ' + off[k](b) : '')) : [])));
export function count(q) {
  const pg = page(),
    a = { bank: false, why: null, tin: null, shirt: null, pay: [], sue: null };
  faces(pg);
  const list = [q.bank && bank, q.able.some((x) => x !== 'you') && tin, q.shirt?.length && shirt, ...q.owes.map((x, i) => () => pay(x, i)), last].filter(Boolean);
  let i = 0;
  const next = () => list[i++]?.() ?? null;
  const back = () => {
    i = Math.max(0, i - 2);
    next();
  };
  const back_ = () => (i > 1 ? back : null);
  function bank() {
    const wary = pg.cast.filter((id) => id !== 'you' && past(pg, id).at(-1)?.so === false);
    const before = wary.length ? [names(wary) + ' wanted money kept by for a ring last time. The truck got there.'] : [];
    ask({
      place: 'votes', sub: '$' + pg.lid + ' in the tin', h: '“Let’s bank it”', back: back_(), more: mem([...promised(pg, ['bank', 'keep']), ...before].slice(0, 3)),
      lines: ['Whoever gets the tin takes it to the bank tomorrow morning. Then it’s safe until ' + lastNight() + ', and nobody can borrow it.'],
      options: [{ v: true, t: 'Put your hand up', hint: 'Bank it' }, { v: false, t: 'Keep your hand down', hint: 'Leave it in the tin' }],
      done(up) {
        a.bank = up;
        ask({ place: 'votes', h: 'Somebody asks you why', back: bank, options: WHY[up ? 'yes' : 'no'].map((k) => ({ v: k, t: reasons[k][0], hint: reasons[k][1] })), done: (k) => ((a.why = k), next()) });
      }
    });
  }
  function tin() {
    const day = pg.day + 1;
    people({
      place: 'tin', sub: 'For ' + the(day), h: 'Who has the tin next?', lines: ['You each say a name. It’s somebody who isn’t wrestling, and you can’t say yourself.'], back: back_(), more: mem(promised(pg, ['tin'], q.able)),
      ...look(tin), ids: q.able.filter((x) => x !== 'you'), line: (id) => (pg.has.tin === id ? 'has got it now' : pg.belt === id ? 'has got the belt' : ''), done: (id) => ((a.tin = id), next())
    });
  }
  function shirt() {
    people({ place: 'locker', sub: 'For ' + the(pg.day + 1), h: 'Who’s your referee?', lines: chooses(pg), back: back_(), ...look(shirt), more: mem(promised(pg, ['shirt'], q.shirt)), ids: q.shirt, done: (id) => ((a.shirt = id), next()) });
  }
  function pay(x, n) {
    place('locker');
    const can = pg.me.cash >= x.n;
    draw((back_() ? link('back', '‹ Back') : '') + face(x.to, '<p class="sub">You said after the show</p>' + ps(['You owe ' + obj(x.to) + ' $' + x.n + '. ' + cap(he(x.to)) + '’s waiting. You’ve got $' + pg.me.cash + '.'], 'say')) + '<div class="list">' + row('yes', 'Pay ' + him(x.to), can ? '' : 'You haven’t got it', '$' + x.n, '', { off: !can }) + row('no', 'Walk past ' + him(x.to), 'You gave your word') + '</div>', { back, yes: () => ((a.pay[n] = true), next()), no: () => ((a.pay[n] = false), next()) }, 'steps');
  }
  function last() {
    const send = () => done(0, a);
    if (!q.sue) return send();
    place('court');
    call('');
    draw((back_() ? link('back', '‹ Back') : '') + '<h2>Does anybody want a word?</h2><p class="say">Once a season, you can take somebody to wrestlers’ court. The referee judges unless it’s their own case. If the accused denies it, the rest of you vote.</p>' + btn('on', 'Not tonight') + btn('sue', 'Stand up', 'It only counts if your case is heard', 'alt'), { back, on: send, sue: () => sue(pg, last, (x) => ((a.sue = x), send())) }, 'steps');
  }
  next();
}
function chooses(pg) {
  const tags = pg.nights.at(-1).results.filter((r) => r.kind === 'tag' && r.win).map((r) => r.win),
    top = pg.next.matches.find((x) => x.top),
    other = (tags.length ? tags : [top.w, top.l]).find((x) => x !== 'you');
  return [(tags.length ? 'You won tonight, so you choose.' : 'You’re on top, so you choose.') + (other ? ' So does ' + obj(other) + '. If you don’t agree, the booker picks.' : '')];
}
function sue(pg, back, then) {
  const again = () => sue(pg, back, then);
  people({
    place: 'court', h: 'Who is it?', back, ...look(again), ids: pg.here.filter((x) => x !== 'you' && charges(pg, x).length),
    done: (who) => ask({ place: 'court', h: 'What did ' + he(who) + ' do?', back: again, options: charges(pg, who).map((k) => ({ v: k, t: named[k], hint: { word: 'You’ve got the poster, so it’s as good as proved', signed: 'Guilty, and ' + he(who) + '’s off the posters, and nobody gives ' + him(who) + ' a job or a seat for ' + ['', 'one night', 'two nights', 'three nights'][T.court.alone] }[k] || '' })), done: (charge) => then({ who, charge }) })
  });
}
// The night before the last show. You can say that you signed, or you can hope.
export const own = () =>
  ask({
    place: 'votes', h: 'You signed', lines: ['There’s one more show. At midnight on ' + lastNight() + ' the owner reads out everybody who signed, and they’re finished.', 'Own up and the $' + T.sign + ' goes back to the tin. Anything you’re short goes on your bill. You’ll need to win Loser Leaves Town.'],
    options: [{ v: true, t: 'Own up', hint: 'Win and you stay. If too many hands go up together, you draw lots for the places left' }, { v: false, t: 'Say nothing' }], done: (v) => done(0, { own: v })
  });
export function pair(q) {
  const pg = page(),
    level = q.pairs.map((p, i) => ({ v: i, t: names(p).replace(' and ', ' v '), hint: 'They’ve beaten each other once each' }));
  const one = (back) =>
    people({ place: 'votes', h: 'Loser Leaves Town', ...look(() => one(back)), lines: [q.sure.length ? names(q.sure) + ' owned up, so ' + (q.sure[0] === 'you' ? 'you’re' : he(q.sure[0]) + '’s') + ' in it. Who goes in with ' + him(q.sure[0]) + '?' : 'Whoever loses goes home, and doesn’t come back. Who do you want in it?'], back, ids: q.free, tag: (id) => tag({ ...pg, tonight: null }, id), line: (id) => (pg.here.includes(id) ? '' : 'has gone home, and can’t argue'), done: (who) => done(0, { who }) });
  if (q.sure.length || !level.length) return one();
  const list = () => ask({ place: 'votes', h: 'Loser Leaves Town', lines: ['Pick a pair or write one name. The two with the most votes wrestle on ' + lastNight() + '. Whoever loses goes home.'], options: [...level, { v: 'who', t: 'Somebody else', hint: 'Pick one person' }], done: (v) => (v === 'who' ? one(list) : done(0, { pair: v })) });
  list();
}
// The last thing you ever have to decide. It's about two people.
export function sheet(q) {
  const pg = page(),
    again = (id) => (pg.seats.find((x) => x.id === id).owned ? 'owned up' : '');
  const first = () =>
    people({
      place: 'office', sub: lastNight(), h: 'Who have you got for the spring?', lines: spring, ...look(first), ids: q.free, line: again,
      done: (a) => second(a)
    });
  const second = (a) => people({ place: 'office', sub: lastNight(), h: 'And who else?', lines: ['You’ve put ' + obj(a) + ' down for the first night.'], back: first, ...look(() => second(a)), ids: q.free.filter((x) => x !== a), line: again, done: (b) => done(0, { who: [a, b] }) });
  first();
}
