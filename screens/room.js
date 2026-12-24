import { apart, rowMate } from '../rules/rows.js';
import { boilerResult, shut, socialNotice } from './social.js';
import { lessons, alley } from '../rules/cupboard.js';
import { hearing } from './court.js';
import { account } from './you.js';
import { read, portrait, crew, back, row } from './steps.js';
import { notices, pinned } from './notes.js';
import { matchOf } from '../rules/state.js';
import { carrying } from '../story/warning.js';
import { problem } from '../story/trouble.js';
import { draw, btn, small, place } from './ui.js';
import { SEATS, T } from '../rules/table.js';
import { seatOf } from '../rules/state.js';
import { haul } from '../rules/cars.js';
import { N, town } from '../story/start.js';
import { VOICE } from '../story/voices/index.js';
import { role, fixture } from '../story/plain.js';
import { tagLine } from '../story/season.js';
import { speeches } from '../story/ordinary.js';
import { handshake } from '../story/said.js';
import { programme } from './profile.js';
import { lines } from '../rules/deals.js';
import { lookOf } from '../story/looks.js';
import { atBench } from '../story/bench.js';
import { rideLine } from '../story/road.js';
import { WHO } from '../story/people.js';

export function bar(total, d, from = total, bank) {
  const mark = T.note * d,
    max = Math.max(T.note * T.last, total, from),
    diff = total - mark;
  return `<div class="tin"><div>Company${bank == null ? ' money' : ' · $' + bank + ' banked'} <strong>$${total}</strong></div>
    <div class="meter"><i style="--from:${(Math.max(0, from) / max) * 100}%;width:${(Math.max(0, total) / max) * 100}%"></i>
    <u style="left:min(${(mark / max) * 100}%, calc(100% - 3px))"></u></div>
    <p>${diff ? '$' + Math.abs(diff) + (diff > 0 ? ' ahead of' : ' short of') : 'On'} tonight’s mark of $${mark}</p></div>`;
}
export function board(t) {
  return (
    (t.speech != null ? '<p>' + speeches[t.speech] + '</p>' : '') +
    '<div class="board">' +
    t.matches
      .map((m, i) => '<div class="bout">' + small(m.w) + '<p>' + fixture(t, m, i) + '</p>' + small(m.l) + '</div>')
      .join('') +
    '<p>' +
    N(t.tin || 'rev') +
    (t.tin === 'you' ? ' have' : ' has') +
    ' the tin.</p></div>'
  );
}
export function room(ctx) {
  const { pg, q, v, g, go, view } = ctx,
    t = pg.tonight,
    p = pg.me,
    d = pg.day;

  place('locker');
  const previous = g.trail.at(-1),
    last = previous?.ask === 'talk' && g.fresh.find((e) => e.k === 'deal' || e.k === 'refused');
  const id = previous?.to,
    ok = last?.k === 'deal';
  if (previous?.ask === 'boiler' && previous.a && !v.seen) return boilerResult(ctx, () => view({ seen: true }));
  if (last && !v.seen) {
    const ride = ok
      ? last.give.concat(last.want).includes('ride')
      : previous.offer?.give.concat(previous.offer.want).includes('ride') ||
        previous.a?.offer?.give.concat(previous.a.offer.want).includes('ride');
    const text = last.rumour
      ? '“' + N(last.rumour) + ' says your case is packed. I’ll find another car.”'
      : last.by === 'you'
        ? 'You turned down the offer.'
        : previous.a?.yes
          ? VOICE[id].glad
          : ride
            ? rideLine(pg, id, ok)
            : ok
              ? atBench(pg, id, 'yes')
              : id === 'presidente' && last.why === 'price'
                ? atBench(pg, id, 'no')
                : VOICE[id].no[last.why] || VOICE[id].no.price;
    draw(
      `<div class="who">${small(id)}<h2>${ok ? 'Shaken on' : 'No deal'}</h2></div><p class="say">${text}</p>` +
        btn('close', 'Back to the room') +
        (ok ? '<p>' + handshake(last) + '</p>' : ''),
      { close: () => view({ seen: true }) }
    );
    return;
  }
  const notes = pinned(pg),
    mate = t.cars.you,
    m = matchOf(t, 'you');
  const tags = (x) =>
    Object.entries({ Tin: t.tin, Keys: t.keys, Belt: pg.belt, Shirt: t.ref })
      .filter(([, id]) => id === x)
      .map(([k]) => k)
      .join(' · ');
  const close = () => room({ ...ctx, v: { seen: true } });
  const card = () => {
    place('board');
    const trouble = pg.log
      .filter((e) => e.k === 'trouble')
      .reverse()
      .map(problem);
    draw(
      back('Room', 'close') +
        '<div></div><div class="chalk">' +
        t.matches
          .map(
            (b) =>
              '<div>' +
              (b.title ? '★ ' : '') +
              (b.kind === 'loser' ? N(b.w) + ' or ' + (b.l === 'you' ? 'you' : N(b.l)) + ' leaves town' : b.kind === 'barn' ? N(b.w) + ' v ' + N(b.l) + ' in the barn' :
              N(b.w) +
              ' to beat ' +
              (b.l === 'you' ? 'you' : N(b.l))) +
              '<small>' +
              (t.ref === 'you' ? 'You count' : N(t.ref || 'rev') + ' counts') +
              '</small></div>'
          )
          .join('') +
        '</div>' +
        '<div class="rows"><p>Tin · ' +
        N(t.tin || 'rev') +
        '<span>$' +
        pg.tin +
        '</span></p><p>Bank<span>$' +
        pg.bank +
        '</span></p><p>Wanted tonight<span>$' +
        T.note * d +
        '</span></p><p>National<span>' +
        (d < T.phone || d > T.lastCall ? 'Closed' : '$' + T.ask(d, p.over) + ' from you') +
        '</span></p></div>' +
        row('trouble', 'What went wrong (' + trouble.length + ')'),
      { close, trouble: () => read('What went wrong', trouble, card) },
      'fixture'
    );
  };
  const meet = (to) => apart(pg, 'you', to) ? shut(ctx, to, close) :
    q.available.includes(to) ? go({ to }) : programme(pg, close, to);
  const cars = () => {
    place('car');
    const free = q.available.filter((x) => lines(pg, 'you', x).includes('ride'));
    const pairs = SEATS.filter((x) => x < t.cars[x]).map(
      (x) => '<p>' + N(x) + ' and ' + N(t.cars[x]) + ' · $' + haul(pg, x).value + '</p>'
    );
    draw(
      back('Room', 'close') +
        '<p class="lab">$' +
        haul(pg, 'you').value +
        ' in your car</p><h2>' +
        (mate ? 'Riding together' : 'Who rides with you?') +
        '</h2>' +
        (mate
          ? ''
          : free.length
            ? crew(free, (x) =>
                portrait(x, 'ride', haul(pg, x, null).value ? 'brings $' + haul(pg, x, null).value : 'empty hands', false, tags(x))
              )
            : '<p>' + (d < T.cars ? 'Rides start tomorrow.' : 'Nobody free to ask.') + '</p>') +
        pairs.join(''),
      { close, ride: (to) => go({ to, ride: true }) },
      'steps'
    );
  };
  const you = () => account(ctx, close);
  const total = pg.tin + pg.bank,
    diff = total - T.note * d,
    max = Math.max(T.note * T.last, total);
  const match = t.trial
    ? (t.trial === 'you' ? 'You are' : N(t.trial) + ' is') +
      ' in court. Three votes open ' +
      (t.trial === 'you' ? 'your' : 'the') +
      ' case.'
    : m?.kind === 'tag'
      ? tagLine(t) + '.'
    : m?.kind === 'loser'
      ? 'You or ' + N(m.w === 'you' ? m.l : m.w) + '. One of you leaves town tonight.'
    : m?.kind === 'barn'
      ? 'You face ' + N(m.w === 'you' ? m.l : m.w) + ' in the barn.'
    : m
      ? (m.w === 'you' ? 'You beat ' + N(m.l) : 'You lose to ' + N(m.w)) + '. ' + N(t.ref || 'rev') + ' counts.'
      : 'You ' +
        role(t, 'you')
          .replace(/^drives/, 'drive')
          .replace(/^has/, 'have')
          .replace(/^counts/, 'count')
          .replace(/^off/, 'are off') +
        '.';
  draw(
    '<div class="head">Night ' +
      d +
      ' of ' +
      T.last +
      '<span>' +
      town(d) +
      '</span></div><button class="match" data-a="charge">' +
      match +
      ' ›</button>' +
      '<button class="money" data-a="card"><span>Company money, $' +
      Math.abs(diff) +
      (diff >= 0 ? ' ahead' : ' short') +
      '<b>$' +
      total +
      '</b></span><i class="meter"><i style="width:' +
      (100 * total) / max +
      '%"></i><u style="left:min(' +
      (100 * T.note * d) / max +
      '%, calc(100% - 3px))"></u></i></button>' +
      crew(SEATS.slice(1), (x) => {
        const message = q.carryTo === x;
        const wants = q.available.includes(x) && q.visitors.some((y) => y.from === x);
        const row = rowMate(pg, x);
        const label = message ? 'message for ' + WHO[x].him : pg.tonight.home.includes(x) ? 'at home' : row ? apart(pg, 'you', x) ? 'won’t speak to you' : 'not speaking to ' + N(row.a === x ? row.b : row.a) : !q.available.includes(x)
          ? 'visited'
          : wants
            ? 'wants a word'
            : role(t, x)
                .replace('both matches', 'both')
                .replace('your match', 'yours')
                .replace('wrestles El Presidente', 'v Presidente');
        return portrait(
          x,
          'meet',
          label === 'yours' ? 'your match' : label,
          false,
          tags(x),
          small(x).replace(x + '.jpg', x + (lookOf(pg, x) ? '-' + lookOf(pg, x) : '') + '.jpg'),
          wants || message
        );
      }) +
      '<div class="nav"><button data-a="cars">The cars<small>' +
      (d < T.cars ? 'Tomorrow' : mate ? N(mate) : 'Seat empty') +
      '</small></button><button data-a="board">The board<small>' +
      (notes.length || 'No') +
      ' note' +
      (notes.length === 1 ? '' : 's') +
      '</small></button><button data-a="lockers">Locker room<small>Who’s who</small></button><button data-a="you">You<small>$' +
      p.cash +
      '</small></button></div>' +
      '<div class="room-extras">' +
      (q.boiler ? '<button data-a="boiler">' + N(q.boiler.a) + ' and ' + N(q.boiler.b) + ' are by the boiler ›</button>' : '') +
      (carrying(pg) ? '<p class="warn">' + carrying(pg) + '</p>' : '') +
      (socialNotice(pg, true) ? '<p>' + socialNotice(pg, true) + '</p>' : '') +
      (lessons(pg).length && !q.tried?.includes('mattress') ? '<button data-a="mattress">Rev has put a mattress down ›</button>' : '') +
      (alley(pg).length && !q.tried?.includes('alley') ? '<button data-a="alley">There’s a man in the alley ›</button>' : '') +
      '</div>' + btn('ring', 'Go to the ring'),
    {
      charge: () => (t.trial ? hearing(pg, close, true) : card()),
      ring: () => go(null),
      boiler: () => go({ boiler: true }),
      mattress: () => go({ morning: 'mattress' }),
      alley: () => go({ morning: 'alley' }),
      meet,
      card,
      cars,
      lockers: () => programme(pg, close),
      board: () => notices(pg, close),
      you
    },
    'room'
  );
}
