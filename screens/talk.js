import { say, topics } from './claim.js';
import { relayPrompt, relaySend } from './social.js';
import { officeReplies } from './office-talk.js';
import { specialOffer } from './specials.js';
import { pages, row, read, back as previousLink } from './steps.js';
import { programme } from './profile.js';
import { draw, btn, face, place, setLooks } from './ui.js';
import { T } from '../rules/table.js';
import { stranded } from '../rules/cars.js';
import { lines, valid } from '../rules/deals.js';
import { seatOf } from '../rules/state.js';
import { N } from '../story/start.js';
import { promise, quote } from '../story/said.js';
import { remember } from '../story/remember.js';
import { doorWords, rowWords, relayWords } from '../story/talk-words.js';
import { VOICE } from '../story/voices/index.js';
import { fill, WHO } from '../story/people.js';
import { atBench } from '../story/bench.js';
import { lookOf } from '../story/looks.js';

const slot = (side, label, xs, to) =>
  `<div class="slot"><p>${label}</p>${Array.from(
    { length: T.terms },
    (_, i) =>
      `<button class="chip ${xs[i] ? '' : 'add'}" data-a="${side}" data-v="${i}">${xs[i] ? promise(xs[i], to) : '＋ Add something'}</button>`
  ).join('')}</div>`;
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
  if (v.pass) return relaySend(ctx, offer);
  if (q.delivery && !v.skipDelivery) return relayPrompt(ctx, offer);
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
  const keys = ['stole', 'robbed', 'hurt', 'sore', 'ourTin', 'theirTin', 'rode', 'silence'];
  const visit = pg.log.findLast((e) => e.k === 'greeting' && e.day === pg.day && e.who === 'you' && e.from === to);
  const hello = visit?.key === 'over' ? rowWords[to][1] : doorWords[to][keys.indexOf(visit?.key)] || atBench(pg, to, 'hello');
  const first = previous?.ask !== 'talk' || previous?.to !== to || previous?.a?.pause;
  const greeting = last && !first
    ? last.k === 'silent'
      ? last.who && last.who !== to
        ? fill(voice.nothing[pg.day % voice.nothing.length], { X: last.who })
        : atBench(pg, to, 'quiet')
      : quote(last)
    : hello;
  const relay = previous?.to === to && (previous?.a?.askRelay || previous?.a?.pass)
    ? pg.log.findLast((e) => e.day === pg.day && e.runner === to && ['relayReply', 'relayKept'].includes(e.k)) : null;
  const told = previous?.a?.tell;
  const denial = last?.c?.k === 'officeUp' || told?.k === 'officeUp';
  const text = (told ? 'You said ' + quote({ by: 'you', to, c: told }) + (denial ? '' : ' ' + voice.heard) :
    relay?.k === 'relayKept' ? '“I kept it to myself.”' : relay ? relayWords[to][1] : greeting) +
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
      row('tell', 'Tell ' + him + ' something') +
      (q.canAskRelay && !q.offer ? row('askRelay', 'Did you pass it on?') : ''),
    {
      profile: () => programme(pg, () => talk(ctx), to, true),
      memory: () => read('You remember', memory, () => talk(ctx), 2),
      leave: () => go({ pause: true, draft: offer }),
      hear: () => special ? view({ special: 'incoming' }) : view({ offer: q.offer, deal: true }),
      special: () => view({ special: true }),
      offer: () => view({ offer: accepted ? { give: [], want: [] } : offer, deal: true }),
      ask: chat(true),
      tell: chat(false),
      askRelay: () => go({ askRelay: true, draft: offer })
    },
    'steps chat'
  );
}
