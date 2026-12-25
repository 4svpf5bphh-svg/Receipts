// Going to see somebody. You can say three things to them, and then they've got things to do.
import { T } from '../rules/table.js';
import { foeOf, matchOf } from '../rules/state.js';
import { troubles } from '../rules/record.js';
import { fact, question } from '../story/claims.js';
import { ack, says, told } from '../story/bench.js';
import { doing } from '../story/hub.js';
import { about, asking, dossier, trouble } from '../story/memory.js';
import { N, cap, he, him, his, num, obj } from '../story/people.js';
import { lent } from '../story/tin.js';
import { answer, app, page, save } from './app.js';
import { build, offered } from './deal.js';
import { day, later } from './day.js';
import { choose } from './say.js';
import { ask, people, read, tell } from './steps.js';
import { btn, call, draw, face, link, mem, place, ps } from './ui.js';
import { row } from './steps.js';

const others = (pg, id) => pg.cast.filter((x) => x !== 'you' && x !== id);
const recent = (pg) => troubles(pg).slice(-5).reverse();
export function talk(id) {
  const pg = page(),
    n = pg.today.said[id],
    more = n == null ? (pg.today.left ? T.words : 0) : T.words - n,
    where = doing(pg, id);
  place('locker');
  call('');
  const why = pg.seats.find((p) => p.id === id).missing === 'late' ? N(id) + ' isn’t here yet.' : n != null ? cap(he(id)) + '’s got things to do.' : 'There’s no more time to see anybody.';
  const rows = [
    row('ask', 'Ask ' + him(id) + ' something', questions(pg, id).length ? '' : 'There’s nothing left to ask today', '›', '', { off: !questions(pg, id).length }),
    row('tell', 'Tell ' + him(id) + ' something'),
    row('deal', 'Make a deal'),
    ...(pg.has.tin === id ? [row('loan', 'Borrow from the tin', 'It says $' + pg.lid + ' on the lid', '›', '', { off: pg.lid < T.borrow[0] }), ...(pg.me.tinDebt && pg.me.cash >= 10 ? [row('repay', 'Put some back in the tin', 'You’ve had $' + pg.me.tinDebt + ' out of it')] : [])] : [])
  ];
  const known = dossier(pg, id);
  draw(
    link('back', '‹ Back') + face(id, '<h2>' + N(id) + '</h2>' + (where ? '<p class="sub">' + where + '</p>' : '') + (n ? '' : ps([says(pg, id, 'hello')], 'say'))) +
      (more > 0 && pg.seats.find((p) => p.id === id).missing !== 'late' ? '<div class="list">' + rows.join('') + '</div><p class="hint">You can say ' + num(more) + (more > 1 ? ' things' : ' more thing') + ' to ' + him(id) + '.' + (n == null ? ' You’ve got time to see ' + num(pg.today.left) + (pg.today.left > 1 ? ' people.' : ' person.') : '') + '</p>' : '<p class="say">' + why + '</p>') +
      (known.length ? '<div class="list">' + row('known', 'What you know about ' + him(id), known.length > 1 ? num(known.length)[0].toUpperCase() + num(known.length).slice(1) + ' things' : 'One thing') + '</div>' : ''),
    {
      back: day, ask: () => asks(id), tell: () => tells(id), deal: () => build(id, () => talk(id)), loan: () => loan(id), repay: () => repay(id),
      known: () => read({ h: N(id), back: () => talk(id), lines: known, limit: 5 })
    },
    'steps'
  );
}
const again = (id) => () => {
  const pg = page();
  return (pg.today.said[id] ?? 0) < T.words ? talk(id) : day();
};
// What came back, in their words, and anything that's been said about it before.
export function reply(id, h, lines, extra = '') {
  place('locker');
  draw(face(id, (h ? '<p class="sub">' + h + '</p>' : '') + ps(lines, 'say')) + extra + btn('on', 'Go on'), { on: again(id) }, 'steps low');
}
// There's no point in asking the same thing twice in a day. You'd get the same answer.
const asked = (pg, id, k, who = id) => pg.log.some((e) => e.day === pg.day && e.by === id && e.to === 'you' && (e.k === 'silent' ? e.about === k && e.who === who : e.k === 'claim' && e.c.who === who && (e.c.k === k || (k === 'case' && e.c.k === 'locks') || (e.c.k === 'dunno' && e.c.v === k))));
function questions(pg, id) {
  const m = matchOf(pg.tonight, id),
    due = Object.keys(T.due).map(Number).find((d) => d >= pg.day);
  const list = [
    pg.day >= 2 && ['night'], pg.day >= 2 && ['signed'], pg.day >= 3 && ['case'], m?.l === id && ['plan', 'You could always believe it'], foeOf(pg.tonight, 'you') === id && ['sore', 'So that you can keep off it'],
    due - pg.day <= 1 && ['short'], pg.held.some((x) => x.id === id) && ['took'], ['aim']
  ].filter((x) => x && !asked(pg, id, x[0])).map(([k, hint]) => ({ v: { k }, t: question(k, id, id), hint }));
  if (pg.day >= 2) list.splice(Math.min(2, list.length), 0, { v: 'who', t: 'Ask about somebody else' });
  if (recent(pg).length) list.splice(Math.min(3, list.length), 0, { v: 'blame', t: 'Ask about something that went wrong' });
  return list;
}
function asks(id) {
  const pg = page(),
    back = () => talk(id),
    list = questions(pg, id);
  ask({ place: 'locker', h: 'What do you ask ' + him(id) + '?', back, options: list, done: (v) => (v === 'who' ? asksWho(id) : v === 'blame' ? asksBlame(id) : send(id, v)) });
}
function asksWho(id) {
  people({
    h: 'Who about?', back: () => asks(id), ids: others(page(), id),
    done: (who) => ask({ h: 'What about ' + obj(who) + '?', back: () => asksWho(id), options: ['night', 'signed', ...(page().day >= 3 ? ['case'] : []), 'trust', 'means'].filter((k) => !asked(page(), id, k, who)).map((k) => ({ v: { k, who }, t: question(k, id, who) })), done: (v) => send(id, v) })
  });
}
const asksBlame = (id) => ask({ h: 'What about?', back: () => asks(id), options: recent(page()).map((e) => ({ v: { k: 'blame', key: e.key }, t: asking(e), hint: trouble(e) })), done: (v) => send(id, v) });
function send(id, { k, who = id, key }) {
  const before = about(page(), k, who);
  answer(0, { to: id, ask: { k, who, ...(key != null ? { key } : {}) } });
  const subject = (e) => e.k === 'silent' || (e.c && (e.c.k === 'dunno' ? e.c.v === k : (k === 'case' ? ['case', 'locks'] : [k]).includes(e.c.k)) && (k === 'blame' ? e.c.key === key : e.c.who === who));
  const [e] = app.game.take((x) => ['claim', 'silent'].includes(x.k) && x.by === id && x.to === 'you' && x.day === page().day && subject(x));
  save();
  const q = '“' + (k === 'blame' ? asking(troubles(page()).find((x) => x.key === key)) : question(k, id, who)) + '”';
  if (!e || e.k === 'silent') return reply(id, q, [says(page(), id, 'quiet')], mem(before));
  reply(id, q, [told(page(), id, fact(e.c, id, 'you'))], mem(before));
}

function tells(id) {
  const pg = page(),
    list = [
      pg.day >= 2 && ['night', 'Which night he asked you about'], pg.day >= 2 && ['signed', 'Whether you signed'], pg.day >= 2 && ['who', 'Something about somebody else'], recent(pg).length && ['blame', 'Who was behind something'],
      ['means', 'That somebody means to hurt ' + him(id)], matchOf(pg.tonight, 'you')?.l === 'you' && ['plan', 'What you’re doing tonight'], ['sore', 'Where it hurts'], pg.day >= 3 && ['case', 'Whether your case is packed'], ['aim', 'What you came here for'], pg.held.some((x) => x.id === 'you') && ['took', 'Whether you’ve been in the tin']
    ].filter(Boolean);
  const back = () => talk(id);
  ask({
    place: 'locker', h: 'What do you tell ' + him(id) + '?', back, options: list.map(([v, t]) => ({ v, t })),
    done(k) {
      if (k === 'who') return tellsWho(id);
      if (k === 'blame') return ask({ h: 'What about?', back: () => tells(id), options: recent(pg).map((e) => ({ v: e.key, t: trouble(e) })), done: (key) => choose({ k, to: id, key, h: 'Who was behind it?', back: () => tells(id), done: (c) => speak(id, c) }) });
      choose({ k, to: id, h: k === 'means' ? 'Who means to hurt ' + him(id) + '?' : 'What do you say?', back: () => tells(id), done: (c) => speak(id, c) });
    }
  });
}
function tellsWho(id) {
  people({
    h: 'Who about?', back: () => tells(id), ids: others(page(), id),
    done: (who) =>
      ask({
        h: 'What about ' + obj(who) + '?', back: () => tellsWho(id),
        options: [['night', 'Which night ' + he(who) + ' was asked about'], ['signed', 'Whether ' + he(who) + ' signed'], page().day >= 3 && ['case', 'Whether ' + his(who) + ' case is packed'], ['trust', 'Whether to get in a car with ' + him(who)]].filter(Boolean).map(([v, t]) => ({ v, t })),
        done: (k) => choose({ k, who, to: id, h: 'What do you say about ' + obj(who) + '?', back: () => tellsWho(id), done: (c) => speak(id, c) })
      })
  });
}
function speak(id, c) {
  answer(0, { to: id, tell: c });
  app.game.take((e) => e.k === 'claim' && e.by === 'you');
  save();
  reply(id, 'You say, “' + fact(c, 'you', id) + '”', [ack(page(), id)]);
}

function loan(id) {
  const pg = page();
  ask({
    place: 'tin', h: 'How much do you ask for?', lines: [N(id) + ' has got the tin. It says $' + pg.lid + ' on the lid. You’ll owe it, and it has to be paid back.'], back: () => talk(id),
    options: T.borrow.filter((n) => n <= pg.lid).map((n) => ({ v: n, t: '$' + n })),
    done(n) {
      answer(0, { to: id, loan: n });
      const [e] = app.game.take((x) => ['tinLoan', 'noLoan'].includes(x.k) && x.to === 'you' && x.by === id);
      app.game.take((x) => x.k === 'askLoan');
      save();
      if (e?.k === 'tinLoan') return reply(id, '$' + n + ' out of the tin', [says(page(), id, 'yes'), lent.yes(e)]);
      reply(id, '$' + n + ' out of the tin', [says(page(), id, 'no'), e?.had != null && e.had < n ? '“There’s only $' + e.had + ' in it.”' : '']);
    }
  });
}
function repay(id) {
  const pg = page(),
    most = Math.min(pg.me.tinDebt, pg.me.cash);
  ask({ place: 'tin', h: 'How much do you put back?', lines: ['You owe the tin $' + pg.me.tinDebt + '. You’ve got $' + pg.me.cash + '.'], back: () => talk(id), options: [10, 20, 30, 40, 50].filter((n) => n < most).concat(most).map((n) => ({ v: n, t: '$' + n, hint: n === pg.me.tinDebt ? 'All of it' : '' })), done: (n) => (answer(0, { to: id, back: n }), app.game.take((x) => x.k === 'tinBack' && x.who === 'you'), save(), tell({ place: 'tin', h: 'It’s back in the tin', lines: ['$' + n + '. ' + N(id) + ' watches it go in.'], then: again(id) })) });
}

// Somebody has come to see you.
export function wants(q) {
  const pg = page(),
    id = q.from,
    foot = '<div class="pager">' + link('quiet', 'Say nothing') + link('later', 'Not now') + '</div>';
  place('locker');
  call('');
  if (q.ask === 'offer') return offered(q);
  if (q.ask === 'loan') return lend(q);
  const e = q.k === 'blame' && troubles(pg).find((x) => x.key === q.key),
    words = e ? asking(e) : question(q.k, 'you', q.who);
  const back = () => wants(q);
  const opening = face(id, '<p class="sub">' + N(id) + ' wants a word</p>' + ps(['“' + words + '”'], 'say'));
  const picked = (c) => {
    answer(q.id, { say: c });
    app.game.take((x) => x.k === 'claim' && x.by === 'you');
    save();
    place('locker');
    draw(face(id, '<p class="sub">You say, “' + fact(c, 'you', id) + '”</p>' + ps([ack(page(), id)], 'say')) + btn('on', 'Go on'), { on: day }, 'steps low');
  };
  choose({
    k: q.k, who: q.who === 'you' || e ? 'you' : q.who, to: id, key: q.key, h: '', label: '', asked: true, done: picked, foot: foot,
    acts: { quiet: () => (answer(q.id, {}), app.game.take((x) => x.k === 'silent' && x.by === 'you'), save(), day()), later: () => later(q) }, more: opening
  });
  return back;
}
function lend(q) {
  const pg = page(),
    id = q.from,
    can = pg.tin >= q.n;
  const say = (a) => () => {
    answer(q.id, a);
    app.game.take((x) => ['tinLoan', 'noLoan'].includes(x.k) && x.by === 'you' && x.to === id);
    save();
    if (a.yes) return tell({ place: 'tin', who: id, h: '$' + q.n, lines: [says(page(), id, 'yes'), a.written ? 'It’s on the lid, so everybody knows.' : 'It isn’t on the lid. If it’s counted, you’re the one who had it.'], then: day });
    day();
  };
  place('tin');
  draw(
    face(id, '<p class="sub">' + N(id) + ' wants a word</p>' + ps(['“Can you lend me $' + q.n + ' out of the tin?”'], 'say')) + '<p class="say">It says $' + pg.lid + ' on the lid. There’s $' + pg.tin + ' in it.' + (can ? '' : ' That isn’t enough.') + '</p>' +
      '<div class="list">' + row('lid', 'Lend it, and write it on the lid', 'Everybody will know that ' + he(id) + ' owes it', '›', '', { off: !can }) + row('quiet', 'Lend it, and say nothing', 'Only the two of you know. The tin will be light', '›', '', { off: !can }) + row('no', 'Say no') + '</div>' + '<div class="pager">' + link('later', 'Not now') + '</div>',
    { lid: say({ yes: true, written: true }), quiet: say({ yes: true, written: false }), no: say({ yes: false }), later: () => later(q) },
    'steps'
  );
}
