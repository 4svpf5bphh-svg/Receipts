import { say } from './claim.js';
import { back, crew, portrait, row } from './steps.js';
import { btn, draw, face, place } from './ui.js';
import { N } from '../story/start.js';
import { fact, handshake, quote, slip } from '../story/said.js';

const line = (e) => e.c ? N(e.by) + ' to ' + N(e.to) + ' · ' + quote(e) : e.deal.k === 'offer' ? N(e.deal.a) + ' offered to ' + slip(e.deal.give, e.deal.b) + '.' : handshake(e.deal);

export function boilerResult(ctx, leave) {
  const events = ctx.g.fresh;
  const heard = events.find((e) => e.k === 'heard' && e.listener === 'you');
  const walk = events.find((e) => e.k === 'walkedIn');
  const reply = walk && events.find((e) => e.k === 'claim' && e.by === walk.by && e.to === 'you');
  place('boiler');
  draw(
    '<h2>By the boiler</h2><p class="say">' +
    (heard ? line(heard) : reply ? quote(reply) : 'They stop talking.') + '</p>' +
    (heard && events.some((e) => e.k === 'listener' && e.listener === 'you') ? '<p>They heard you on the stairs.</p>' : '') +
    btn('leave', 'Back to the room'),
    { leave }, 'steps'
  );
}

export function boiler({ q, go }) {
  place('boiler');
  draw('<h2>By the boiler</h2><p>' + N(q.a) + ' and ' + N(q.b) + '</p>' +
    row('listen', 'Listen') + row('walk', 'Walk in') + row('leave', 'Leave them to it'),
    { listen: () => go('listen'), walk: () => go('walk'), leave: () => go(null) }, 'steps');
}

export function relaySend(ctx, offer) {
  const { q, v, go, view } = ctx;
  if (v.target) return say(ctx, v.target, v, (a) => go({ pass: { to: v.target, c: a.tell }, draft: offer }));
  draw(back(N(q.to)) + '<h2>Who should hear it?</h2>' +
    crew(q.pass, (id) => portrait(id, 'pick')),
    { back: () => view({ offer, home: true }), pick: (target) => view({ ...v, target, prev: v }) }, 'steps');
}

export function relayPrompt(ctx, offer) {
  const { q, v, go, view } = ctx;
  if (v.change) return say(ctx, q.to, v, (a) => go({ deliver: { change: a.tell }, draft: offer }));
  draw(back('Room', 'leave') +
    face(q.to, '<h2>Pass it on?</h2><p>' + N(q.delivery.from) + ' asked you to tell ' + N(q.to) + ' something.</p>') +
    '<p class="say">“' + fact(q.delivery.c, q.delivery.from, q.to) + '”</p>' +
    row('carry', 'Say it as it was said') + row('change', 'Change it') + row('keep', 'Keep it to yourself'),
    {
      leave: () => go({ pause: true, draft: offer }),
      carry: () => go({ deliver: { carry: true }, draft: offer }),
      change: () => {
        const { k, who, key, target } = q.delivery.c;
        view({ offer, change: true, claim: { k, who, key, target }, prev: { offer } });
      },
      keep: () => go({ deliver: { keep: true }, draft: offer })
    }, 'steps');
}

export function relayResponse({ q, go }) {
  place('arena');
  draw(face(q.from, '<p class="say">' + N(q.from) + ' asks you to take a word to ' + N(q.to) + '.</p>') +
    row('yes', 'I’ll look for them') + row('no', 'Not now'),
    { yes: () => go({ ack: true }), no: () => go(null) }, 'steps');
}

export function shut(ctx, id, close) {
  place('arena');
  draw(back('Room') + face(id, '<p class="say">“I’m not speaking to you.”</p>'), { back: close }, 'steps');
}

export function socialNotice(pg) {
  const e = pg.log.findLast((e) => e.day === pg.day && ['listener', 'relayFound', 'peacemaker', 'relayReply', 'relayKept'].includes(e.k));
  if (!e) return '';
  if (e.k === 'listener') return e.listener === 'you' ? '' : N(e.listener) + ' was on the stairs.';
  if (e.k === 'relayFound') return e.first ? '“You could have misheard.”' : 'They compared notes.';
  if (e.k === 'peacemaker' && e.runner === 'you') return N(e.a) + ' and ' + N(e.b) + ' are speaking again.';
  if (e.k === 'relayReply') return N(e.runner) + ' said they would look for ' + N(e.to) + '.';
  if (e.k === 'relayKept') return N(e.runner) + ' said they kept it to themselves.';
  return '';
}
