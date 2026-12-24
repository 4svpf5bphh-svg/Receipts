import { say } from './claim.js';
import { back, crew, portrait, row } from './steps.js';
import { btn, draw, face, place, small } from './ui.js';
import { T } from '../rules/table.js';
import { caughtWords, relayWords, rowWords, stairsWords } from '../story/talk-words.js';
import { fill } from '../story/people.js';
import { N } from '../story/start.js';
import { fact, handshake, quote, slip } from '../story/said.js';

const line = (e) => !e.deal ? N(e.by) + ' to ' + N(e.to) + ' · ' + quote(e) :
  e.deal.k === 'offer' ? N(e.deal.a) + (e.deal.give.length ? ' offered to ' + slip(e.deal.give, e.deal.b) :
    ' wanted ' + N(e.deal.b) + ' to ' + slip(e.deal.want, e.deal.a)) + '.' : handshake(e.deal);

export function boilerResult(ctx, leave) {
  const events = ctx.g.fresh;
  const heard = events.find((e) => e.k === 'heard' && e.listener === 'you');
  const walk = events.find((e) => e.k === 'walkedIn');
  const reply = walk && events.find((e) => e.k === 'claim' && e.by === walk.by && e.to === 'you');
  const caught = heard && events.find((e) => e.k === 'listener' && e.listener === 'you');
  const lineFrom = caught && caughtWords[caught.a];
  place('boiler');
  draw(
    (heard ? face(heard.by || heard.a, '<p class="say">' + line(heard) + '</p>') + '<p>It was said. That doesn’t make it true.</p>' :
      walk ? face(walk.by, '<p class="say">' + (reply ? quote(reply) : 'They stop talking.') + '</p>') : '<p class="say">They stop talking.</p>') +
    (lineFrom ? '<p class="say">' + lineFrom + '</p>' : '') +
    btn('leave', 'Back to the room'),
    { leave }, 'steps'
  );
}

export function boiler({ q, go }) {
  place('boiler');
  draw('<div class="pair">' + small(q.a) + small(q.b) + '</div><h2>' + N(q.a) + ' and ' + N(q.b) + ' are by the boiler</h2>' +
    row('listen', 'Listen', 'You hear what was really said. 1 time in ' + 1 / T.social.caught + ', they catch you') +
    row('walk', 'Walk in', 'They stop, and one of them tells you what it was about') + row('leave', 'Leave them to it'),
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
  const x = N(q.to);
  draw(face(q.from, '<h2>' + N(q.from) + ' wants you to tell ' + x + ' something</h2>') +
    '<p class="say">' + fill(relayWords[q.from]?.[0] || '“Would you pass a word to {X}?”', { X: q.to }) + '</p>' +
    '<div class="message"><p>The message</p><p class="say">“' + fact(q.c, q.from, q.to) + '”</p></div>' +
    row('yes', 'Take it to ' + x, 'Pick ' + x + ' in the room. You can change it, or keep it') + row('no', 'Not now'),
    { yes: () => go({ ack: true }), no: () => go(null) }, 'steps');
}

export function shut(ctx, id, close) {
  place('arena');
  draw(back('Room') + face(id, '<p class="say">' + rowWords[id][0] + '</p>'), { back: close }, 'steps');
}

export function socialNotice(pg, inRoom = false) {
  const e = pg.log.findLast((e) => e.day === pg.day &&
    ((inRoom && e.k === 'claim' && e.to === 'you' && e.c.src !== 'you' && relayWords[e.c.src]) ||
      ['listener', 'relayFound', 'peacemaker', 'relayReply', 'relayKept'].includes(e.k)));
  if (e?.k === 'claim') return N(e.by) + ' ' + quote(e);
  if (!e) return '';
  if (e.k === 'listener') {
    if (e.listener === 'you') return '';
    const i = pg.log.filter((x) => x.k === 'listener' && x.listener !== 'you').indexOf(e);
    return fill(stairsWords[i % stairsWords.length], { X: e.listener });
  }
  if (e.k === 'relayFound') return e.first ? '“You could have misheard.”' : 'They compared notes.';
  if (e.k === 'peacemaker' && e.runner === 'you') return N(e.a) + ' and ' + N(e.b) + ' are speaking again. They thanked you.';
  if (e.k === 'relayReply' && relayWords[e.runner]) return fill(relayWords[e.runner][1], { X: e.to });
  if (e.k === 'relayKept') return N(e.runner) + ' said they kept it to themselves.';
  return '';
}
