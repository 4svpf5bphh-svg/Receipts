import { draw, btn, face, place, mem, small, setLooks } from './ui.js';
import { AIMS, NAMED, SEATS, T } from '../rules/table.js';
import { lines, valid } from '../rules/deals.js';
import { seatOf, others, matchOf } from '../rules/state.js';
import { N, aimNames } from '../story/start.js';
import { promise, quote, action } from '../story/said.js';
import { remember } from '../story/remember.js';
import { atBench } from '../story/bench.js';
import { lookOf } from '../story/looks.js';

const choices = (xs, label = N) =>
  '<div class="opt">' + xs.map((x) => '<button data-a="pick" data-v="' + x + '">' + label(x) + '</button>').join('') + '</div>';
const topics = { plan: 'Tonight’s finish', aim: 'What they came for', trust: 'Who to trust', case: 'A packed case' };
const slot = (side, label, xs, to) =>
  `<div class="slot"><p>${label}</p>${Array.from(
    { length: T.terms },
    (_, i) =>
      `<button class="chip ${xs[i] ? '' : 'add'}" data-a="${side}" data-v="${i}">${xs[i] ? promise(xs[i], to) : '＋ Add something'}</button>`
  ).join('')}</div>`;
function say(ctx, to, v, send) {
  const { pg, view } = ctx,
    t = pg.tonight,
    c = v.claim || {};
  const stage = (title, xs, label, change) =>
    draw(btn('back', 'Back', '', 'alt') + '<h2>' + title + '</h2>' + choices(xs, label), {
      back: () => view(v.prev || {}),
      pick: (x) => change(x)
    });
  const next = (data) => view({ ...v, claim: { ...c, ...data } });
  if (!c.k)
    return stage(
      v.ask ? 'Ask ' + N(to) : 'Tell ' + N(to),
      Object.keys(topics).filter((x) => x !== 'case' || pg.day >= T.cars),
      (x) => topics[x],
      (k) => next({ k })
    );
  if (!c.who) {
    const xs = v.ask ? others('you') : SEATS;
    return stage(
      topics[c.k],
      xs.filter((x) => c.k !== 'trust' || x !== (v.ask ? to : 'you')),
      (x) => small(x) + N(x),
      (who) => {
        if (v.ask) send({ ask: { k: c.k, who } });
        else next({ who });
      }
    );
  }
  if (c.v == null) {
    if (c.k === 'aim')
      return stage(
        N(c.who),
        AIMS,
        (x) => aimNames[x],
        (x) => next({ v: x })
      );
    if (c.k === 'plan') {
      const m = matchOf(t, c.who);
      const xs = m
        ? m.w === c.who
          ? ['light', 'hold']
          : ['stay', 'up']
        : t.ref === c.who
          ? ['straight', 'bend']
          : ['count', 'take'];
      return stage(N(c.who), xs, action, (x) => next({ v: x }));
    }
    return stage(
      N(c.who),
      ['yes', 'no'],
      (x) => (c.k === 'case' ? (x === 'yes' ? 'Packed' : 'Open') : x === 'yes' ? 'Trust' : 'Don’t trust'),
      (x) => next({ v: x === 'yes' })
    );
  }
  if (NAMED.includes(c.v) && !c.pick) return stage('Whose name?', others(c.who), N, (x) => next({ pick: x }));
  stage(
    'How do you know?',
    ['say', 'saw', ...others('you').filter((x) => x !== to)],
    (x) => (x === 'say' ? 'My word' : x === 'saw' ? 'I saw it' : N(x) + ' told me'),
    (src) => send({ tell: { ...c, src } })
  );
}
export function question(ctx) {
  const { q, v, go } = ctx;
  place('arena');
  if (v.claim) return say(ctx, q.from, v, (a) => go(a.tell));
  draw(face(q.from, '<h3>' + topics[q.k] + ' · ' + N(q.who) + '</h3>') + btn('talk', 'Tell them') + btn('leave', 'Say nothing'), {
    talk: () => ctx.view({ claim: { k: q.k, who: q.who } }),
    leave: () => go(null)
  });
}
export function talk(ctx) {
  const { pg, q, g, v, go, view } = ctx,
    to = q.to,
    p = seatOf(pg, to),
    previous = g.trail.at(-1);
  place('arena');
  const ride = previous?.a?.ride && lines(pg, 'you', to).includes('ride');
  const offer = v.offer || previous?.a?.draft || q.offer || { give: ride ? ['ride'] : [], want: [] };
  const back = () => view({ offer });
  if (v.say) return say(ctx, to, v, (a) => go({ ...a, draft: offer }));
  if (v.side) {
    const give = v.side === 'give',
      options = lines(pg, give ? 'you' : to, give ? to : 'you');
    const update = (x) => ({ ...offer, [v.side]: offer[v.side].filter((_, i) => i !== v.i).concat(x ? [x] : []) });
    const xs = options.filter((x) => {
      const o = update(x);
      return valid(pg, 'you', to, o.give, o.want);
    });
    return draw(
      btn('close', 'Back to the deal', '', 'alt') +
        '<h2>' +
        (give ? 'You give' : 'You get') +
        '</h2>' +
        choices(xs, (x) => promise(x, give ? to : 'you')) +
        (offer[v.side][v.i] ? btn('clear', 'Take it out') : ''),
      { close: back, pick: (x) => view({ offer: update(x) }), clear: () => view({ offer: update() }) }
    );
  }
  const last = pg.log.findLast((e) => e.day === pg.day && e.by === to && e.to === 'you' && ['claim', 'silent'].includes(e.k));
  const greeting = last ? (last.k === 'silent' ? atBench(pg, to, 'quiet') : quote(last)) : atBench(pg, to, 'hello');
  const text = previous?.a?.tell ? 'You said ' + quote({ by: 'you', c: previous.a.tell, day: pg.day }) : greeting;
  const accepted = q.offer && JSON.stringify(offer) === JSON.stringify(q.offer);
  const can = accepted || (q.rounds <= T.counters && valid(pg, 'you', to, offer.give, offer.want));
  const edit = (side) => (i) => view({ offer, side, i: Number(i) });
  const chat = (ask) => () => view({ offer, say: true, ask, prev: { offer } });
  setLooks({ [to]: q.rounds ? 'guarded' : lookOf(pg, to) });
  draw(
    `<div class="head"><button data-a="leave">‹ Room</button> ${N(to)} · Over ${p.over} · Word ${p.word}</div>
    ${face(to, '<p class="say">' + text + '</p>')}${mem(remember(pg, to))}
    ${q.offer ? '<p class="lab">' + (q.rounds ? 'Instead' : 'On the table') + '</p>' : ''}
    <div class="hand">${slot('give', 'You give', offer.give, to)}${slot('want', 'You get', offer.want)}</div>
    ${can ? btn('shake', accepted ? 'Shake on it' : 'Hold out your hand') : '<p>Tap a slot to set the terms.</p>'}
    <div class="two">${btn('ask', 'Ask', '', 'alt')}${btn('tell', 'Tell', '', 'alt')}</div>`,
    {
      leave: () => go(null),
      give: edit('give'),
      want: edit('want'),
      shake: () => go(accepted ? { yes: true } : { offer }),
      ask: chat(true),
      tell: chat(false)
    },
    'low'
  );
}
