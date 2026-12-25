// The match. Two rounds of what to show them, and then somebody has to lie down.
import { MOVES, SLOTS } from '../rules/moves.js';
import { endings, preview } from '../rules/match.js';
import { receipt } from '../rules/state.js';
import { beat, ending, entrance, inTen, SLOTTED } from '../story/match.js';
import { MOVE, PART, SLOT } from '../story/moves.js';
import { fill, N, WHO } from '../story/people.js';
import { starText, verdict } from '../story/after.js';
import { btn, call, draw, head, mug, place, row, snd, warm } from './ui.js';
import { film } from './film.js';
import { G } from '../solo/game.js';
import { did, stages, view } from './play.js';

const ticks = (n) => `<span class="ticks" aria-label="Noise ${n} out of 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const word = (p) => (p.risk <= 0 ? 'Safe' : p.risk < 0.09 ? `A small risk to your ${PART[p.part]}` : p.risk < 0.25 ? `Could hurt your ${PART[p.part]}` : `Likely to hurt your ${PART[p.part]}`);
function bars(S) {
  const m = S.match, x = m.x, you = S.people.you, them = S.people[x];
  const bar = (n, c = '') => `<div class="meter ${c}"><i style="width:${Math.max(2, Math.min(100, n))}%"></i></div>`;
  return `<div class="bars">${mug('you')}<div><p class="small">The crowd <span class="stars">${starText(Math.round(Math.min(100, Math.max(5, m.meter)) / 10) / 2)}</span></p>${bar(m.meter)}</div>${mug(x)}</div>
<div class="two small dim"><div>Your body${bar(you.body, 'body')}</div><div>${N(x)}’s body${bar(them.body, 'body')}</div></div>`;
}
function moves(S) {
  const p = S.people.you, m = S.match;
  const list = SLOTS.slice(0, 3).map((k) => {
    const id = p.slots[k], v = preview(S, id);
    const notes = [v.liked && !(k === 'trick' && p.side === 'face') && 'They like this here', v.seen && 'They’ve seen it', v.hurt && `Your ${PART[v.part]} ${v.part === 'knees' ? 'are' : 'is'} already hurt`,
      k === 'trick' ? (S.bribe === 'you' ? 'Teddy won’t see' : S.card.cage ? 'Nobody’s thrown out of a cage' : S.card.ref === 'teddy' ? 'Teddy won’t notice' : `If ${WHO[S.card.ref].n} sees, you’re out`) : word(v),
      k === 'trick' && p.side === 'face' && 'You’ll lose some fans',
      MOVES[id].rest && 'Gets your breath back', MOVES[id].office && 'The booker likes it'].filter(Boolean);
    return row('m', MOVE[id].n, notes.slice(0, 2).join('. '), k, { hot: v.liked, end: ticks(Math.max(v.pop > 0 ? 1 : 0, Math.min(5, Math.round(v.pop / 7)))) });
  });
  const x = m.x;
  if (!m.gave && (receipt(S, 'you', x) || m.stiff)) list.push(row('m', fill('Give {him} one back', { X: x }), 'For real. The boys would understand', 'receipt', { hot: 1 }));
  return `<div class="head later"><b>${m.phase === 'one' ? 'What do you show them first?' : 'And then?'}</b><span>Noise</span></div><div class="list later move">${list.join('')}</div>`;
}
const ask = {
  cover: 'You’re booked to win. {He}’s on {his} back.', under: 'You’re booked to lose. {He}’s covering you.', gift: 'You’re booked to lose. {He}’s letting you win.'
};
function finish(S) {
  const x = S.match.x, f = (t) => fill(t, { X: x }).replace(/^./, (c) => c.toUpperCase());
  const belt = S.match.title ? (S.champ === 'you' ? ' It’s your belt.' : ' It’s for the belt.') : '';
  return `<div class="later"><h3>${f(ask[S.match.phase])}${belt}</h3></div><div class="list later">${endings(S).map((o) => row('l', f(ending[o.k][0]), f(ending[o.k][1]), o.k, { end: o.p ? inTen(o.p).replace('About ', '') : '' })).join('')}</div>`;
}
// Behind the curtain, on your own, with the noise coming through it.
function walkOut(S) {
  place('curtain').then(() => film('curtain-opening'));
  warm(['ring', 'cage']);
  draw(head(SLOTTED[S.match.pos], S.match.title ? 'For the belt' : '') + `<h2>You against ${WHO[S.match.x].n}</h2><p class="say">${entrance(S)}</p>` + btn('ring', 'Walk out'), {
    ring: () => { view.out = S.show; return stages.match(S); }
  });
}
stages.match = (S) => {
  const m = S.match, over = m.phase === 'over';
  if (m.log.length === 1 && view.out !== S.show) return walkOut(S);
  place(S.card.cage && m.title ? 'cage' : 'ring');
  if (view.seen > m.log.length) view.seen = 0;
  const from = view.seen === m.log.length ? view.from || 0 : view.seen;
  const fresh = m.log.slice(from), again = view.seen === m.log.length;
  view.from = from;
  view.seen = m.log.length;
  const beats = `<div class="beats${again ? ' still' : ''}" >${fresh.map((e) => `<p>${beat(S, e)}</p>`).join('')}</div>`;
  if (!again) {
    call('');
    if (over) {
      const r = m.res;
      setTimeout(() => G.S === S && call(r.title && S.champ === 'you' && S.wonAt === S.show ? 'Champion!' : r.how === 'dq' ? 'Out!' : r.how === 'stop' ? 'Stopped' : 'Three!', r.winner === 'you' || r.stars >= 4 ? 'big' : 'count'), 300);
    } else if (fresh.some((e) => ['move', 'receipt', 'myfin', 'theirfin', 'crossfin', 'stiff', 'wrong'].includes(e.k))) snd.hit(fresh.some((e) => e.v === 'liked') ? 'big' : 'count');
  }
  const end = over ? `<div class="later"><p class="wide">${verdict(m.res)}</p>${m.res.title && S.champ === 'you' ? '<p class="lab">You’re the champion.</p>' : ''}</div>` + btn('ok', 'Back through the curtain') : '';
  draw(bars(S) + beats + (over ? end : m.phase === 'one' || m.phase === 'two' ? moves(S) : finish(S)), {
    m: (k) => did({ do: 'round', k }), l: (k) => did({ do: 'last', k }), ok: () => { call(''); view.seen = 0; view.from = 0; return did({ do: 'ok' }); }
  });
};
