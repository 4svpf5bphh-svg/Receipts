import { officeTopics, officeReplies } from './office-talk.js';
import { specialOffer } from './specials.js';
import { pages, row, read, back as previousLink } from './steps.js';
import { programme } from './profile.js';
import { draw, btn, face, place, small, setLooks } from './ui.js';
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

const topics = {
  blame: 'What went wrong',
  plan: 'Tonight’s finish',
  aim: 'What they came for',
  trust: 'Who to trust',
  case: 'A packed case',
  bought: 'The second case'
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
  const stage = (title, xs, label, change) => {
    const faces = xs.every((x) => SEATS.includes(x));
    pages(
      previousLink() + '<h2>' + title + '</h2>',
      xs,
      (x) =>
        faces
          ? '<button data-a="pick" data-v="' + x + '" aria-pressed="' + (v.chosen === x) + '">' + label(x) + '</button>'
          : row('pick', String(label(x)).replace('<span>', '<small>').replace('</span>', '</small>'), '', '›', x, v.chosen === x),
      {
        back: () => view(v.prev || {}),
        pick: (x) => {
          chosen = x;
          change(x);
        }
      },
      faces ? 6 : xs.some((x) => String(label(x)).length > 95) ? 2 : 4,
      faces ? 'crew' : 'options',
      xs.indexOf(v.chosen)
    );
  };
  let chosen;
  const next = (data) => view({ ...v, chosen: null, prev: { ...v, chosen }, claim: { ...c, ...data } });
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
    if (!v.other) Object.assign(qs, officeTopics(pg, v.ask));
    if (pg.log.some((e) => e.k === 'shelfGone' && e.item === 'case')) qs.bought = v.ask ? 'Did you buy the second case?' : 'What I bought';
    if (pg.log.some((e) => e.k === 'trouble')) qs.blame = v.ask ? 'Who do you think did it?' : 'Say who did it';
    return stage(
      v.ask ? 'Ask ' + N(to) : 'Tell ' + N(to),
      Object.keys(v.other ? topics : qs).filter(
        (k) => (k !== 'blame' || !v.other) && (k !== 'bought' || qs.bought) && (k !== 'case' || pg.day >= T.cars) && (k !== 'plan' || !who || canPlan(who))
      ),
      (k) => (v.other ? topics : qs)[k],
      (k) => {
        if (k === 'blame') return next({ k });
        if (k === 'other') return view({ ...v, chosen: null, prev: { ...v, chosen }, other: true });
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
    const reply = officeReplies[c.k];
    if (reply) return stage(reply[0], ['yes', 'no'], (x) => reply[x === 'yes' ? 1 : 2],
      (x) => send({ tell: { ...c, src: 'say', v: x === 'yes', ...(c.k === 'buried' ? { target: to } : {}) } }));

    if (c.k === 'aim')
      return stage(
        N(c.who),
        AIMS,
        (x) => aimNames[x] + '<span>To ' + aimWords(x) + '.</span>',
        (x) => next({ v: x })
      );
    if (c.k === 'plan') {
      const m = matchOf(t, c.who);
      const xs = m?.kind === 'barn' ? ['self', 'other'] : m
        ? m.w === c.who
          ? ['light', 'hold']
          : ['stay', 'up']
        : t.ref === c.who
          ? ['straight', 'bend']
          : ['count', 'take'];
      return stage(N(c.who), xs, action, (x) => next({ v: x }));
    }
    if (c.k === 'bought')
      return stage('The second case', ['yes', 'no'], (x) => x === 'yes' ? 'Bought it' : 'Passed it up',
        (x) => c.who === 'you' ? send({ tell: { ...c, v: x === 'yes', src: 'say' } }) : next({ v: x === 'yes' }));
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
  stage(
    'How do you know?',
    ['say', 'saw', ...others('you').filter((x) => x !== to)],
    (x) => (x === 'say' ? 'I just think so' : x === 'saw' ? 'I saw it' : N(x) + ' told me'),
    (src) => send({ tell: { ...c, src } })
  );
}
export function question(ctx) {
  const { q, v, go } = ctx;
  place('arena');
  if (v.claim) return say(ctx, q.from, v, (a) => go(a.tell));
  const subject = q.who === q.from ? WHO[q.from].him : q.who === 'you' ? 'you' : N(q.who);
  draw(
    face(q.from, '<h3>' + (topics[q.k] || officeReplies[q.k]?.[0]) + ' about ' + subject + '</h3>', '', 'profile') +
      btn('talk', 'Tell them') +
      btn('leave', 'Say nothing'),
    {
      profile: () => programme(ctx.pg, () => question(ctx), q.from, true),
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
  const offer =
    v.offer || (ride ? { give: ['ride'], want: [] } : previous?.a?.draft || q.draft || q.offer || { give: [], want: [] });
  const back = () => view({ offer, deal: true });
  if (v.say) return say(ctx, to, v, (a) => go({ ...a, draft: offer }));
  if (v.side) {
    const give = v.side === 'give',
      options = lines(pg, give ? 'you' : to, give ? to : 'you');
    const update = (x) => ({ ...offer, [v.side]: offer[v.side].filter((_, i) => i !== v.i).concat(x ? [x] : []) });
    const xs = options.filter((x) => {
      const o = update(x);
      return valid(pg, 'you', to, o.give, o.want);
    });
    if (offer[v.side][v.i]) xs.unshift('');
    return pages(
      previousLink('Deal', 'close') + '<h2>' + (give ? 'You give' : 'You get') + '</h2>',
      xs,
      (x) => row('pick', x ? promise(x, give ? to : 'you') : 'Take it out', '', '›', x, offer[v.side][v.i] === x),
      { close: back, pick: (x) => view({ offer: update(x), deal: true }) },
      4,
      'options'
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
  const told = previous?.a?.tell;
  const denial = last?.c?.k === 'officeUp' || told?.k === 'officeUp';
  const text = (told ? 'You said ' + quote({ by: 'you', to, c: told }) + (denial ? '' : ' ' + voice.heard) : greeting) +
    (denial ? ' The office says he has no idea what anybody means.' : '');
  const phrase = (keys, side) =>
    keys.map((k) => fill(voice[side][k.replace(/\d/g, '')] || '', { n: k.replace(/\D/g, '') })).find(Boolean);
  const pitch = q.offer ? [phrase(q.offer.give, 'want'), phrase(q.offer.want, 'give')].filter(Boolean).join(' ') : '';
  const accepted = q.offer && JSON.stringify(offer) === JSON.stringify(q.offer);
  const can = accepted || (q.rounds <= T.counters && valid(pg, 'you', to, offer.give, offer.want));
  const edit = (side) => (i) => view({ offer, side, i: Number(i) });
  const chat = (ask) => () => view({ offer, say: true, ask, prev: { offer, home: true } });
  setLooks({ [to]: q.rounds ? 'guarded' : lookOf(pg, to) });
  const him = WHO[to].him;
  const special = q.offer?.give.some((k) => T.specials.includes(k));
  if (!v.home && (v.special || special && q.rounds && !v.deal)) return specialOffer(ctx, v.special === true);
  if (v.deal || (!v.home && (ride || (q.rounds && !v.say)))) {
    return draw(
      previousLink(N(to)) +
        '<h2>' +
        (accepted ? 'On the table' : 'Make a deal') +
        '</h2>' +
        (accepted && pitch ? '<p>“' + pitch + '”</p>' : '') +
        '<div class="hand">' +
        slot('give', 'You give', offer.give, to) +
        slot('want', 'You get', offer.want) +
        '</div>' +
        (can ? btn('shake', accepted ? 'Shake on it' : 'Hold out your hand') : '<p>Tap a slot to set the terms.</p>') +
        (q.offer ? '<button class="link" data-a="refuse">Turn down the offer</button>' : ''),
      {
        back: () => view({ home: true, offer }),
        refuse: () => go({ no: 'price' }),
        give: edit('give'),
        want: edit('want'),
        shake: () => go(accepted ? { yes: true } : { offer })
      },
      'steps'
    );
  }
  const memory = remember(pg, to);
  if (alone) memory.unshift('That would leave ' + N(alone) + ' alone.');
  if (pg.receipts.some((r) => r.by === 'you' && r.on === to && r.why === 'case' && r.open))
    memory.unshift('You have proof of packing. Offer silence for a promise to unpack.');
  draw(
    '<div class="head"><button data-a="leave">‹ Room</button>' +
      N(to) +
      ' › · ' +
      p.over +
      ' Over · ' +
      p.word +
      ' Word</div>' +
      face(to, '<p class="say">' + text + '</p>', '', 'profile') +
      (memory.length ? '<button class="memory" data-a="memory">You remember · ' + memory[0] + ' ›</button>' : '') +
      (q.offer ? row('hear', 'Hear ' + WHO[to].his + ' offer') : '') +
      '<div class="talk-terms">' + row('offer', 'Offer ' + him + ' something') +
      (lines(pg, 'you', to).some((k) => T.specials.includes(k)) ? row('special', 'Kind of match') : '') + '</div>' +
      row('ask', 'Ask ' + him + ' something') +
      row('tell', 'Tell ' + him + ' something'),
    {
      profile: () => programme(pg, () => talk(ctx), to, true),
      memory: () => read('You remember', memory, () => talk(ctx), 2),
      leave: () => go({ pause: true, draft: offer }),
      hear: () => special ? view({ special: 'incoming' }) : view({ offer: q.offer, deal: true }),
      special: () => view({ special: true }),
      offer: () => view({ offer: accepted ? { give: [], want: [] } : offer, deal: true }),
      ask: chat(true),
      tell: chat(false)
    },
    'steps chat'
  );
}
