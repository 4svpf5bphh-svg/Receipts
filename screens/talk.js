import { programme } from './profile.js';
import { draw, btn, face, place, mem, small, setLooks } from './ui.js';
import { AIMS, NAMED, SEATS, T } from '../rules/table.js';
import { stranded } from '../rules/cars.js';
import { lines, valid } from '../rules/deals.js';
import { seatOf, others, matchOf } from '../rules/state.js';
import { N, aimNames } from '../story/start.js';
import { problem } from '../story/trouble.js';
import { askAbout, aimWords, promise, quote, action } from '../story/said.js';
import { remember } from '../story/remember.js';
import { VOICE } from '../story/voices/index.js';
import { fill, WHO } from '../story/people.js';
import { role } from '../story/plain.js';
import { atBench } from '../story/bench.js';
import { lookOf } from '../story/looks.js';

const choices = (xs, label = N) =>
  '<div class="opt">' + xs.map((x) => '<button data-a="pick" data-v="' + x + '">' + label(x) + '</button>').join('') + '</div>';
const topics = {
  blame: 'What went wrong',
  plan: 'Tonight’s finish',
  aim: 'What they came for',
  trust: 'Who to trust',
  case: 'A packed case'
};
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
  const canPlan = (x) => matchOf(t, x) || t.ref === x || t.tin === x;
  const faceLabel = (x) => small(x) + N(x) + '<span>' + role(t, x) + '</span>';
  if (!c.k) {
    const who = v.other ? null : v.ask ? to : 'you';
    const qs = v.ask
      ? {
          plan: askAbout('plan', to),
          aim: askAbout('aim', to),
          case: askAbout('case', to),
          other: 'Ask about somebody else'
        }
      : {
          plan: 'My plan for tonight',
          aim: 'What I came for',
          case: 'My case',
          trust: 'Who I trust',
          other: 'Tell about somebody else'
        };
    if (pg.log.some((e) => e.k === 'trouble')) qs.blame = v.ask ? 'Who do you think did it?' : 'Say who did it';
    return stage(
      v.ask ? 'Ask ' + N(to) : 'Tell ' + N(to),
      Object.keys(v.other ? topics : qs).filter(
        (k) => (k !== 'blame' || !v.other) && (k !== 'case' || pg.day >= T.cars) && (k !== 'plan' || !who || canPlan(who))
      ),
      (k) => (v.other ? topics : qs)[k],
      (k) => {
        if (k === 'blame') return next({ k });
        if (k === 'other') return view({ ...v, other: true });
        if (!who || k === 'trust') return next({ k });
        if (v.ask) return send({ ask: { k, who } });
        next({ k, who });
      }
    );
  }
  if (c.k === 'blame' && c.key == null) {
    const events = pg.log.filter((e) => e.k === 'trouble').reverse();
    return stage(
      'Which night?',
      events.map((e) => e.key),
      (key) => problem(events.find((e) => e.key === key)),
      (value) => {
        const key = Number(value),
          who = events.find((e) => e.key === key).near[0];
        if (v.ask) return send({ ask: { k: c.k, who, key } });
        next({ who, key });
      }
    );
  }
  if (c.k === 'blame' && !c.v)
    return stage(
      'Who did it?',
      [...SEATS, 'nobody'],
      (x) => (x === 'nobody' ? 'Nobody' : faceLabel(x)),
      (v) => next({ v })
    );
  if (!c.who)
    return stage(
      topics[c.k],
      others('you').filter((x) => (!v.ask || x !== to) && (c.k !== 'plan' || canPlan(x))),
      faceLabel,
      (who) => (v.ask ? send({ ask: { k: c.k, who } }) : next({ who }))
    );
  if (c.v == null) {
    if (c.k === 'aim')
      return stage(
        N(c.who),
        AIMS,
        (x) => aimNames[x] + '<span>To ' + aimWords(x) + '.</span>',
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
    if (c.k === 'trust' && c.who === to)
      return stage(
        'Your word',
        ['yes', 'no'],
        (x) => 'Tell ' + N(to) + ' that you ' + (x === 'yes' ? 'trust ' : 'don’t trust ') + WHO[to].him,
        (x) => next({ v: x === 'yes' })
      );
    return stage(
      N(c.who),
      ['yes', 'no'],
      (x) => (c.k === 'case' ? (x === 'yes' ? 'Packed' : 'Open') : x === 'yes' ? 'Trust' : 'Don’t trust'),
      (x) => next({ v: x === 'yes' })
    );
  }
  if (NAMED.includes(c.v) && !c.pick) return stage('Whose name?', others(c.who), faceLabel, (x) => next({ pick: x }));
  if (c.src)
    return draw(
      btn('back', 'Back', '', 'alt') +
        '<h2>Tell ' +
        N(to) +
        '</h2><p class="say">' +
        quote({ by: 'you', to, c }) +
        '</p>' +
        btn('confirm', 'Say it'),
      { back: () => next({ src: null }), confirm: () => send({ tell: c }) }
    );
  stage(
    'How do you know?',
    ['say', 'saw', ...others('you').filter((x) => x !== to)],
    (x) => (x === 'say' ? 'I just think so' : x === 'saw' ? 'I saw it' : N(x) + ' told me'),
    (src) => next({ src })
  );
}
export function question(ctx) {
  const { q, v, go } = ctx;
  place('arena');
  if (v.claim) return say(ctx, q.from, v, (a) => go(a.tell));
  const subject = q.who === q.from ? WHO[q.from].him : q.who === 'you' ? 'you' : N(q.who);
  draw(
    face(q.from, '<h3>' + topics[q.k] + ' about ' + subject + '</h3>', '', 'profile') +
      btn('talk', 'Tell them') +
      btn('leave', 'Say nothing'),
    {
      profile: () => programme(ctx.pg, () => question(ctx), q.from),
      talk: () => ctx.view({ claim: { k: q.k, who: q.who } }),
      leave: () => go(null)
    }
  );
}
export function talk(ctx) {
  const { pg, q, g, v, go, view } = ctx,
    to = q.to,
    p = seatOf(pg, to),
    previous = g.trail.at(-1);
  place('arena');
  const ride = previous?.a?.ride && lines(pg, 'you', to).includes('ride');
  const offer = v.offer || previous?.a?.draft || q.draft || q.offer || { give: ride ? ['ride'] : [], want: [] };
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
  const alone = pg.day >= T.cars && !pg.tonight.cars.you && !pg.tonight.cars[to] && stranded(pg.tonight, 'you', to);
  const last = pg.log.findLast((e) => e.day === pg.day && e.by === to && e.to === 'you' && ['claim', 'silent'].includes(e.k));
  const voice = VOICE[to];
  const greeting = last
    ? last.k === 'silent'
      ? last.who && last.who !== to
        ? fill(voice.nothing[pg.day % voice.nothing.length], { X: last.who })
        : atBench(pg, to, 'quiet')
      : quote(last)
    : atBench(pg, to, 'hello');
  const text = previous?.a?.tell ? 'You said ' + quote({ by: 'you', to, c: previous.a.tell }) + ' ' + voice.heard : greeting;
  const phrase = (keys, side) =>
    keys.map((k) => fill(voice[side][k.replace(/\d/g, '')] || '', { n: k.replace(/\D/g, '') })).find(Boolean);
  const pitch = q.offer ? [phrase(q.offer.give, 'want'), phrase(q.offer.want, 'give')].filter(Boolean).join(' ') : '';
  const accepted = q.offer && JSON.stringify(offer) === JSON.stringify(q.offer);
  const can = accepted || (q.rounds <= T.counters && valid(pg, 'you', to, offer.give, offer.want));
  const edit = (side) => (i) => view({ offer, side, i: Number(i) });
  const chat = (ask) => () => view({ offer, say: true, ask, prev: { offer } });
  setLooks({ [to]: q.rounds ? 'guarded' : lookOf(pg, to) });
  draw(
    `<div class="head"><button data-a="leave">‹ Room</button> ${N(to)} has ${p.over} Over and ${p.word} Word</div>
    ${face(to, '<p class="say">' + text + '</p>', '', 'profile')}${pg.receipts.some((r) => r.by === 'you' && r.on === to && r.why === 'case' && r.open) ? '<p>You have proof of a packed case. Offer to keep quiet for money, a vote or a promise to unpack now.</p>' : ''}${alone ? '<p>That would leave ' + N(alone) + ' alone with the ' + (alone === pg.tonight.tin ? 'tin' : 'keys') + '.</p>' : ''}${mem(remember(pg, to))}
    ${pitch ? '<p>“' + pitch + '”</p>' : ''}${q.offer ? '<p class="lab">' + (q.rounds ? 'Instead' : 'On the table') + '</p>' : ''}
    <div class="hand">${slot('give', 'You give', offer.give, to)}${slot('want', 'You get', offer.want)}</div>
    ${can ? btn('shake', accepted ? 'Shake on it' : 'Hold out your hand') : '<p>Tap a slot to set the terms.</p>'}
    <div class="two">${btn('ask', 'Ask', '', 'alt')}${btn('tell', 'Tell', '', 'alt')}</div>${q.offer ? btn('refuse', 'Turn down the offer', '', 'alt') : ''}`,
    {
      profile: () => programme(pg, () => talk(ctx), to),
      leave: () => go({ pause: true, draft: offer }),
      refuse: () => go({ no: 'price' }),
      give: edit('give'),
      want: edit('want'),
      shake: () => go(accepted ? { yes: true } : { offer }),
      ask: chat(true),
      tell: chat(false)
    },
    'low'
  );
}
