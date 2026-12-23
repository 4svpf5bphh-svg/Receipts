import {problem} from '../story/trouble.js';
import { draw, btn, small, mem, item, place, $ } from './ui.js';
import { SEATS, PARTS, T } from '../rules/table.js';
import { balance, hurts, foeOf, seatOf } from '../rules/state.js';
import { haul } from '../rules/cars.js';
import { N, date, town, aimName, target, progress } from '../story/start.js';
import { VOICE } from '../story/voices/index.js';
import { lesson, help, role, fixture, carStory } from '../story/plain.js';
import { seen, towns } from '../story/ordinary.js';
import { notice } from '../story/match.js';
import { wall as pinned } from '../story/morning.js';
import { handshake } from '../story/said.js';
import { remember } from '../story/remember.js';
import { lookOf } from '../story/looks.js';
import { morningNotes, proof } from '../story/morning.js';
import { paperLines } from '../story/match.js';
import { atBench } from '../story/bench.js';
import { rideLine } from '../story/road.js';

export function paper({ pg, go, v, view }) {
  if (v.lesson) {
    document.body.dataset.screen = 'lesson';
    place('phone');
    return draw('<h2>One job at the National</h2><p>' + lesson + '</p>' + btn('room', 'Into the room'), {
      room: () => go({ wait: true })
    });
  }
  place('motel');
  const news = paperLines(pg),
    notes = morningNotes(pg);
  draw(
    `<div class="paper"><h2>The Courier</h2><p>${date(pg.day)} · ${town(pg.day)}</p>
    ${news.map((x) => '<div class="sec"><p>' + x + '</p></div>').join('')}</div>${btn('room', pg.day === T.cars ? 'What’s the call?' : 'Into the room')}<div class="paper"><p>Small court notices</p><p>${notice(pg.day)}</p></div><div class="rem">${notes.map((x) => '<p>' + x + '</p>').join('')}</div>`,
    { room: () => (pg.day === T.cars ? view({ lesson: true }) : go({ wait: true })) }
  );
}
export function bar(total, d, from = total) {
  const mark = T.note * d,
    max = Math.max(T.note * T.last, total, from),
    diff = total - mark;
  return `<div class="tin"><div>Company money <strong>$${total}</strong></div>
    <div class="meter"><i style="--from:${(Math.max(0, from) / max) * 100}%;width:${(Math.max(0, total) / max) * 100}%"></i>
    <u style="left:${(mark / max) * 100}%"></u></div>
    <p>${diff ? '$' + Math.abs(diff) + (diff > 0 ? ' ahead of' : ' short of') : 'On'} tonight’s mark of $${mark}</p></div>`;
}
const mug = (x) => (x ? small(x) : '<i class="mug empty">–</i>');
function car(pg, a, b) {
  const { value } = haul(pg, a, b),
    hot = pg.day >= T.phone && value >= T.ask;
  const label = N(a) + (b ? ' and ' + N(b) : ', empty seat');
  return `<button class="car ${hot ? 'hot' : ''}" aria-label="${label} · $${value}" data-a="car" data-v="${a}">
    <span>${mug(a)}${mug(b)}</span>${hot ? '★ ' : ''}$${value} ${b ? 'together' : 'open'}</button>`;
}
function cars(pg) {
  const c = pg.tonight.cars,
    used = new Set(),
    groups = [];
  for (const x of SEATS) {
    if (used.has(x) || (!c[x] && x !== 'you')) continue;
    groups.push(car(pg, x, c[x]));
    used.add(x);
    used.add(c[x]);
  }
  return groups.join('');
}
function badge(pg, q, id) {
  const t = pg.tonight,
    x = seatOf(pg, id);
  if (!q.available.includes(id)) return 'you’ve talked';
  if (id === t.ref) return role(t, id);
  if (q.visitors.some((y) => y.from === id)) return 'wants a word';
  if (x.caught) return 'caught';
  if (x.limp) return 'limping';
  if (x.out) return 'off tonight';
  if (t.cars.you === id) return 'with you';
  if (foeOf(t, id) === 'you') return 'your match';
  if (pg.receipts.some((r) => r.by === 'you' && r.on === id && r.open)) return 'receipt';
  if (pg.favours.some((f) => f.by === id && f.to === 'you' && f.open)) return 'owes you';
  return t.cars[id] ? 'riding' : role(t, id);
}
const info = {
  tin: 'The boys write one name tonight. Most votes win. Two free beds.',
  keys: 'Highest Office gets the keys and petrol money. The truck is worth $' + T.keys + '.',
  belt: 'Win the title match. The belt travels with you. It’s worth $' + T.belt + '.',
  over: 'The crowd. Brings money through the door and into your envelope.',
  word: 'What they believe about you. Break a deal in public and they’ll remember.',
  office: 'Lose as booked and the office takes note. Steal a win and it costs you.',
  cash: 'Yours to keep, spend or give away. Only you know how much.',
  body: 'A bed mends one box on each of the two worst parts.',
  arrears: 'If you fall behind they come back with a hammer.'
};
const reason = {
  paid: 'Payment',
  gave: 'Given away',
  given: 'Received',
  due: 'Due',
  late: 'Late fee',
  robbed: 'Stolen finish',
  booked: 'As booked',
  deal: 'Kept a deal',
  danger: 'A drop',
  big: 'Big landing',
  win: 'Win',
  twice: 'Two losses',
  bed: 'Room',
  tin: 'From the tin',
  keys: 'Petrol',
  pay: 'Envelope',
  bent: 'Bent count',
  caught: 'Caught',
  wall: 'On the wall',
  dropped: 'Dropped them'
};
const effect = ['Next time out', 'Nothing big', 'Half go wrong', 'No holding', 'Stay down'];
export function board(t) {
  return (
    '<div class="board">' +
    t.matches.map((m, i) => '<div class="bout">' + small(m.w) + '<p>' + fixture(t, m, i) + '</p>' + small(m.l) + '</div>').join('') +
    '<p>' +
    N(t.tin || 'rev') +
    (t.tin === 'you' ? ' have' : ' has') +
    ' the tin.</p></div>'
  );
}
function details({ pg, q, v, go, view, again }) {
  const { panel: k } = v,
    t = pg.tonight,
    p = pg.me;
  const faces = q.available.filter((x) => !t.cars[x]);
  place(k === 'board' ? 'board' : 'locker');
  let h = '';
  if (k === 'help')
    return draw(
      btn('close', 'Back to the room') +
        '<h2>How it works</h2>' +
        Object.entries(help)
          .map(([k, t]) => '<h3>' + k + '</h3><p>' + t + '</p>')
          .join(''),
      { close: () => view({ seen: true }) }
    );
  if (k === 'restart')
    return draw(
      '<h2>Leave this season?</h2><p>Choosing another envelope replaces this season.</p>' +
        btn('close', 'Keep playing') +
        btn('again', 'Yes, start a new season', '', 'red'),
      { close: () => view({ seen: true }), again }
    );
  if(k==='trouble')return draw(btn('close','Back to the room')+'<h2>What went wrong</h2>'+ (pg.log.filter(e=>e.k==='trouble').map(e=>'<p>'+problem(e)+'</p>').join('')||'<p>Nothing yet.</p>'),{close:()=>view({seen:true})});
  if (k === 'board') {
    h = board(t) + '<p>' + target(p) + '</p><h3>On the wall</h3>';
    const wall = pg.log.filter((e) => e.k === 'wall');
    h += wall.map((e) => '<p>' + pinned(pg, e) + '</p>').join('') || '<p>No receipts pinned up.</p>';
    h += '<h3>In your pocket</h3>';
    h +=
      pg.receipts
        .filter((r) => r.by === 'you' && r.open)
        .map((r) => '<p>' + proof(r) + '</p>')
        .join('') || '<p>No receipts.</p>';
  } else if (k === 'car') {
    const x = v.id,
      y = t.cars[x];
    h = y
      ? `<div class="got">${small(x)}${small(y)} ${N(x)} and ${N(y)}</div>
      <p>${
        haul(pg, x)
          .cargo.map((z) => 'The ' + z.k + ' · $' + z.value)
          .join(' / ') || 'Nothing to take.'
      }</p>`
      : `<div class="crew">${faces.map((f) => `<button data-a="meet" data-v="${f}">${small(f)}${N(f)}<span>${role(t, f)}</span></button>`).join('')}</div>
      <p>${faces.length ? 'Ask for a ride. A handshake settles it.' : 'No more offers today.'}</p>`;
    h += '<p>' + carStory(pg, x, y, haul(pg, x).value) + '</p>';
  } else if (info[k]) {
    h = '<p>' + info[k] + '</p>';
    if (k === 'body')
      h +=
        `<div class="bump">${item('bumpcard')}<div>${PARTS.map((x) => `<p><b>${N(x)}</b><span class="box" role="img" aria-label="${p.body[x]} boxes left">${Array.from({ length: T.start.box }, (_, i) => '<i class="' + (p.body[x] <= i ? 'x' : '') + '"></i>').join('')}</span></p>`).join('')}</div></div>` +
        PARTS.map((x, i) => '<p>' + N(x) + ' — ' + effect[i] + ' at zero</p>').join('');
    if (k === 'arrears')
      h += Object.entries(T.due)
        .map(([d, n]) => '<p>' + date(+d) + ' · $' + n + '</p>')
        .join('');
    if (['tin', 'keys', 'belt'].includes(k))
      h += pg.nights
        .map(
          (n, i) =>
            '<p>' +
            date(i + 1) +
            ', ' +
            (n[k] === 'you' ? 'you' : N(n[k] || (k === 'tin' ? 'rev' : null))) +
            ' held the ' +
            k +
            '.' +
            '</p>'
        )
        .join('');
    else
      h += p.changes
        .filter((e) => e.k === k)
        .reverse()
        .map((e) => '<p>' + date(e.day) + ', ' + (reason[e.why] || N(e.why)) + ' ' + (e.n > 0 ? '+' : '') + e.n + '</p>')
        .join('');
  } else h = mem(remember(pg, k)) || '<p>Nothing else to say today.</p>';
  draw(btn('close', 'Back to the room', '', 'alt') + '<h2>' + N(k) + '</h2>' + h, {
    close: () => view({ seen: true }),
    meet: (to) => go({ to, ride: true })
  });
}
export function room(ctx) {
  const { pg, q, v, g, go, view } = ctx,
    t = pg.tonight,
    p = pg.me,
    d = pg.day;
  if (v.panel) return details(ctx);
  place('locker');
  const previous = g.trail.at(-1),
    last = previous?.ask === 'talk' && g.fresh.find((e) => e.k === 'deal' || e.k === 'refused');
  const id = previous?.to,
    ok = last?.k === 'deal';
  if (last && !v.seen) {
    const ride = ok
      ? last.give.concat(last.want).includes('ride')
      : previous.offer?.give.concat(previous.offer.want).includes('ride') ||
        previous.a?.offer?.give.concat(previous.a.offer.want).includes('ride');
    const text =
      last.rumour?'“'+N(last.rumour)+' says your case is packed. I’ll find another car.”':last.by === 'you'
        ? 'You turned down the offer.'
        : previous.a?.yes
          ? VOICE[id].glad
          : ride
            ? rideLine(pg, id, ok)
            : ok
              ? atBench(pg, id, 'yes')
              : VOICE[id].no[last.why] || VOICE[id].no.price;
    draw(
      `<div class="who">${small(id)}<h2>${ok ? 'Shaken on' : 'No deal'}</h2></div><p class="say">${text}</p>` +
        btn('close', 'Back to the room') +
        (ok ? '<p>' + handshake(last) + '</p>' : ''),
      { close: () => view({ seen: true }) }
    );
    return;
  }
  const stats = {
    over: p.over,
    word: p.word,
    office: p.office,
    cash: '$' + p.cash,
    body: hurts(p),
    arrears: '$' + balance(p, d - 1)
  };
  const own = { tin: t.tin, keys: t.keys, belt: pg.belt };
  const newCars = previous?.ask === 'approach' && g.fresh.some((e) => e.k === 'ride') && !v.seen;
  draw(
    `<div class="head">Night ${d} of ${T.last} <span>${date(d)} · ${town(d)}</span></div>
    <button class="pinboard" data-a="panel" data-v="board">${t.matches
      .slice()
      .sort((a, b) => Number([b.w, b.l].includes('you')) - Number([a.w, a.l].includes('you')))
      .map((m, i) => fixture(t, m, i))
      .join('<br>')} ›</button>
    ${bar(pg.tin+pg.bank,d)}<button data-a="panel" data-v="trouble">What went wrong › <span>$${pg.bank} banked. $${pg.tin} in the tin. ${p.called?'Call spent.':'One call left.'}</span></button>
    <div class="three">${Object.entries(own)
      .map(
        ([k, x]) =>
          `<button data-a="panel" data-v="${k}">${mug(x)}<b>The ${k}</b>${x ? N(x) : k === 'tin' ? 'Rev' : k === 'belt' ? 'Vacant' : 'Nobody'}</button>`
      )
      .join('')}</div>
    <div class="local"><p>${towns[d - 1]}</p><p>${seen[d - 1]}</p>${d === T.first && q.available.includes('vic') ? '<p>Tap Vic to hear his offer.</p>' : d === T.phone ? '<p>From tonight, a packed case and $300 aboard let a caller take the job and leave their passenger.</p>' : ''}</div>
    ${d >= T.cars ? `<div class="lab">Who’s riding together</div><div class="cars" aria-live="polite">${cars(newCars ? previous.page : pg)}</div>` : ''}
    <div class="crew">${SEATS.slice(1)
      .map(
        (x) =>
          `<button data-a="meet" data-v="${x}">${small(x).replace(x + '.jpg', x + (lookOf(pg, x) ? '-' + lookOf(pg, x) : '') + '.jpg')}<b>${N(x)}</b>${badge(pg, q, x)}</button>`
      )
      .join('')}</div>
    <div class="stats">${Object.entries(stats)
      .map(
        ([k, n]) =>
          `<button data-a="panel" data-v="${k}"><b>${n}</b>${k === 'body' ? 'Hurts' : k === 'arrears' ? 'Owe' : N(k)}</button>`
      )
      .join('')}</div>
    <p class="aim"><b>${aimName(p)}.</b> ${progress(pg)} ${p.caught ? 'Caught.' : p.packed ? 'Packed.' : ''}</p>
    <div class="ticket">${btn('ring', 'Go to the ring')}</div><div class="two"><button data-a="panel" data-v="help">How it works</button><button data-a="panel" data-v="restart">Start a new season</button></div>`,
    {
      ring: () => go(null),
      meet: (to) => (q.available.includes(to) ? go({ to }) : view({ panel: to })),
      panel: (k) => view({ panel: k }),
      car: (id) => view({ panel: 'car', id })
    },
    'room'
  );
  if (newCars) {
    const carsNode = $('.cars');
    setTimeout(() => {
      if (carsNode.isConnected) {
        carsNode.innerHTML = cars(pg);
        carsNode.classList.add('arrived');
      }
    }, 700);
  }
}
