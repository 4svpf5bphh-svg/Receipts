import { officeTopics, officeReplies } from './office-talk.js';
import { pages, row, back as previousLink } from './steps.js';
import { small } from './ui.js';
import { AIMS, NAMED, SEATS, T } from '../rules/table.js';
import { others, matchOf } from '../rules/state.js';
import { N, aimNames } from '../story/start.js';
import { role } from '../story/plain.js';
import { problem } from '../story/trouble.js';
import { askAbout, aimWords, action } from '../story/said.js';
import { WHO } from '../story/people.js';

export const topics = {
  blame: 'What went wrong',
  plan: 'Tonight’s finish',
  aim: 'What they came for',
  trust: 'Who to trust',
  case: 'A packed case',
  bought: 'The second case'
};
export function say(ctx, to, v, send) {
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
    if (!v.other && !v.ask && !v.pass && !v.change && ctx.q.pass)
      qs.pass = 'Ask ' + WHO[to].him + ' to pass something on';
    if (pg.log.some((e) => e.k === 'shelfGone' && e.item === 'case')) qs.bought = v.ask ? 'Did you buy the second case?' : 'What I bought';
    if (pg.log.some((e) => e.k === 'trouble')) qs.blame = v.ask ? 'Who do you think did it?' : 'Say who did it';
    return stage(
      v.ask ? 'Ask ' + N(to) : 'Tell ' + N(to),
      Object.keys(v.other ? topics : qs).filter(
        (k) => (k !== 'blame' || !v.other) && (k !== 'bought' || qs.bought) && (k !== 'case' || pg.day >= T.cars) && (k !== 'plan' || !who || canPlan(who))
      ),
      (k) => (v.other ? topics : qs)[k],
      (k) => {
        if (k === 'pass') return view({ offer: v.offer, pass: true });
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
      const xs = ['barn', 'loser'].includes(m?.kind) ? ['self', 'other'] : m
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
    ['say', 'saw', 'overheard', ...others('you').filter((x) => x !== to)],
    (x) => (x === 'say' ? 'I just think so' : x === 'saw' ? 'I saw it' : x === 'overheard' ? 'I heard them say it' : N(x) + ' told me'),
    (src) => send({ tell: { ...c, src } })
  );
}
