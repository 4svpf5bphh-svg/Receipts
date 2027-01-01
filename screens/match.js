// The match. Two rounds of what to show them, and then somebody has to lie down.
import { before as warning } from '../story/officeCost.js';
import { holds } from '../rules/quit.js';
import { holdLabel, holdTitle } from '../story/quit.js';
import { options } from '../rules/scrap.js';
import { heading, pact, scrapLabel } from '../story/scrap.js';
import { layNote } from '../story/lay.js';
import { board, SPOT } from '../story/falls.js';
import { MOVES, SLOTS } from '../rules/moves.js';
import { answers, endings, kit, preview } from '../rules/match.js';
import { collared } from '../rules/special.js';
import { COLLAR, DIRT } from '../rules/table.js';
import { askText, beat, chained, cost, endingText, entrance, inTen, ready, slot } from '../story/match.js';
import { ahead, KIND } from '../story/kinds.js';
import { MOMENT } from '../story/moments.js';
import { MOVE, PART } from '../story/moves.js';
import { fill, N, obj } from '../story/people.js';
import { caughtLabel, earlyFinish } from '../story/referee.js';
import { starText, verdict } from '../story/after.js';
import { btn, call, draw, head, mug, place, row, snd, warm } from './ui.js';
import { four, outRow, own, pick, rulesBox } from './kinds.js';
import { film } from './film.js';
import { count } from './count.js';
import { crowd, heel, landing } from './bumps.js';
import { G, play } from '../solo/game.js';
import { did, go, stages, view } from './play.js';
import { dueBox, planScreen } from './work.js';

const ticks = (n) => `<span class="ticks" aria-label="Noise ${n} out of 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const word = (p) => (p.risk <= 0 ? 'Safe' : p.risk < 0.09 ? `A small risk to your ${PART[p.part]}` : p.risk < 0.25 ? `Could hurt your ${PART[p.part]}` : `Likely to hurt your ${PART[p.part]}`);
function bars(S) {
  const m = S.match, x = m.x, you = S.people.you, them = S.people[x];
  const bar = (n, c = '') => `<div class="meter ${c}"><i style="width:${Math.max(2, Math.min(100, n))}%"></i></div>`;
  return `<div class="bars">${mug('you')}<div><p class="small">The crowd <span class="stars">${starText(Math.round(Math.min(100, Math.max(5, m.meter)) / 10) / 2)}</span></p>${bar(m.meter)}</div>${mug(x)}</div>
<div class="two small dim"><div>Your body${bar(you.body, 'body')}</div><div>${N(x)}’s body${bar(them.body, 'body')}</div></div>` + four(S) + (m.third ? `<p class="small">${N(m.third)}’s body${bar(S.people[m.third].body, 'body')}</p>` : '') + (m.pins ? `<p class="small">${board(m)}</p>` : m.where ? `<p class="small">Teddy’s with you ${SPOT[m.where]}</p>` : '') + (m.kind === 'rope' ? `<p class="small">${ahead(S)}</p>` : '');
}
const loud = (pop) => ticks(Math.max(pop > 0 ? 1 : 0, Math.min(5, Math.round(pop / 7))));
const already = (part) => `Your ${PART[part]} ${part === 'knees' ? 'are' : 'is'} already hurt`;
// Whatever they've just done, and the three things that you could do about it. Every cost is on the button.
const signed = n => (n > 0 ? 'up ' : 'down ') + Math.abs(n);
function answer(S) {
  const x = S.match.x, side = S.people.you.side, words = MOMENT[S.match.moment].a, f = (t) => fill(t, { X: x }).replace(/^./, (c) => c.toUpperCase());
  const list = answers(S).map((o, i) => {
    const notes = [o.hit && f('{His} Body down ' + o.hit), o.body && 'Body ' + signed(o.body),
      o.office && 'Office ' + signed(o.office), o.word && 'Word ' + signed(o.word),
      o.p && Math.round(o.p * 100) + '% to work. Miss and lose 4 Body',
      o.risk && word(o), o.hurt && already(o.part), o.like && f(o.like > 0 ? '{He}’ll like you more' : '{He}’ll like you less'),
      o.style === 'dirty' && caughtLabel(S, DIRT.answer), o.style === 'dirty' && side === 'face' && 'Over down 2'].filter(Boolean);
    const label = S.match.moment === 'ringMan' && i === 2 && S.burden === 'drink' ? 'Pour his drink out' : words[i][0];
    return row('m', f(label), notes.join('. ') || 'Safe', i, { hot: o.liked, end: loud(o.pop) });
  });
  return `<div class="head later"><b>What do you do?</b><span>10 noise for half a star</span></div><div class="list later move">${list.join('')}</div>`;
}
function moves(S) {
  const p = S.people.you, m = S.match, have = kit(S);
  const list = SLOTS.slice(0, 3).map((k) => {
    const id = have[k], v = preview(S, id);
    const notes = [MOVES[id].hit && N(m.x) + ' loses ' + MOVES[id].hit + ' Body', id === m.open && 'Only now', v.liked && !(k === 'trick' && p.side === 'face') && 'They like this here', v.seen && 'They’ve seen it', v.hurt && already(v.part),
      k === 'trick' ? caughtLabel(S, MOVES[id].dq) : word(v),
      k === 'trick' && p.side === 'face' && 'You’ll lose some fans',
      MOVES[id].rest && 'Gets your breath back', MOVES[id].office && 'The booker likes it'].filter(Boolean);
    return row('m', MOVE[id].n, notes.join('. '), k, { hot: v.liked || id === m.open, end: loud(v.pop) });
  });
  const x = m.x;
  // On a chain, you can pull it instead of wrestling. It never takes the place of the one that's only there now.
  if (collared(S, m.title)) list[have.work === m.open ? 2 : 0] = row('m', 'Pull the chain', fill('It wears {him} out, and you a bit', { X: x }), 'chain', { end: loud(COLLAR.pop) });
  // With everybody round the ring, you can put them out, and see who's waiting.
  if (m.kind === 'jacks' && m.phase === 'two') list[have.work === m.open ? 2 : 0] = outRow(S, loud);
  return `<div class="head later"><b>${m.phase === 'one' ? m.pins ? 'How do you start this fall?' : 'What do you show them first?' : 'And then?'}</b><span>10 noise for half a star</span></div><div class="list later move">${list.join('')}</div>`;
}
function finish(S) {
  const x = S.match.x, f = (t) => fill(t, { X: x }).replace(/^./, (c) => c.toUpperCase());
  const special = ['jacks', 'rope'].includes(S.match.kind);
  const belt = S.match.title ? (S.champ === 'you' ? ' It’s your belt.' : ' It’s for the belt.') : '';
  const all = endings(S);
  const odds = all.some(o => ['coins', 'kick'].includes(o.k)) ? '<p class="small">Body, injuries, toughness, moves and the referee count. Each refusal this tour makes it harder.</p>' : '';
  const canSplit = all.length > 4 && all.some(o => o.k === 'give');
  const tricks = o => ['frame', 'ankle'].includes(o.k);
  const extra = canSplit && view.finishTricks;
  const choices = canSplit ? all.filter(o => tricks(o) === !!extra) : all;
  const toggle = canSplit ? row('finishTricks', extra ? 'Back to the finish' : 'Try a trick') : '';
  return `<div class="later"><h3>${f(askText(S))}${belt}</h3>${odds}<p>${warning(S)}</p></div><div class="list later">${choices.map((o) => row('l', f(endingText(S, o.k)[0]), o.k === 'dq' ? caughtLabel(S, o.k) + '. ' + f(endingText(S, o.k)[1]) : o.k === 'kick' && !special ? collared(S, S.match.title) ? chained : S.people.you.marks.times && !S.match.enforcer ? ready : !S.match.title ? cost : f(endingText(S, o.k)[1]) : f(endingText(S, o.k)[1]), o.k, { end: o.p && o.k !== 'dq' ? x === 'apollo' ? Math.round(o.p * 100) + '%' : inTen(o.p).replace('About ', '') : '' })).join('')}${toggle}</div>`;
}
// Behind the curtain, on your own, with the noise coming through it.
function walkOut(S) {
  place('curtain').then(() => film('curtain-opening'));
  warm(['ring', 'threecount', S.card.collar ? 'collar' : 'cage']);
  const b = S.card.bouts.find(b => b.third);
  draw(head(slot(S, S.card.bouts.find(b => [b.a, b.b].includes('you'))), S.match.title ? 'For the belt' : KIND[S.match.kind] || '') + `<h2>${S.match.mate ? `You and ${obj(S.match.mate)}, against ${obj(S.match.x)} and ${obj(S.match.foe)}` : `You against ${obj(S.match.x)}${b ? ' and ' + obj(b.third) : ''}`}</h2><p class="say">${b ? pact(S, b) : entrance(S)}</p>` + (S.match.kind === 'tag' ? '' : rulesBox(S)) + btn('ring', 'Walk out'), {
    ring: () => { view.out = S.show; snd.hit('bell'); return stages.match(S); }
  });
}
// What gets shouted when it's over.
const cry = (S) => { const r = S.match.res; return r.title && S.champ === 'you' && S.wonAt === S.show ? 'Champion!' : r.how === 'quit' ? 'I quit!' : r.how === 'count' ? 'Ten!' : r.how === 'dq' ? 'Out!' : r.how === 'climb' && r.winner === 'you' ? 'Over!' : r.how === 'stop' ? 'Stopped' : r.kind === 'rope' ? 'Four!' : r.walk ? 'Gone!' : 'Three!'; };
// If that was the end of it, nobody's told how it came out until it's been counted.
async function act(S, a) {
  const from = S.match.log.length, before = bars(S), sure = ['stay', 'bleed', 'take', 'refuse', 'give'].includes(a.k);
  view.finishTricks = false;
  play(a);
  if (G.S.match.phase !== 'over') {
    if (G.S.match.phase === 'refused' || S.match.phase === 'rush' || a.k === 'lay' || G.S.match.pins?.length > S.match.pins?.length) await count(G.S, before, from, false);
    return go();
  }
  await count(G.S, before, from, sure && !S.card.guest);
  Object.assign(view, { from, seen: G.S.match.log.length, revealed: G.S.match });
  await go();
  snd.bells();
  const c = cry(G.S), r = G.S.match.res;
  // The bell does the hitting here. The crowd only joins in.
  if (c !== 'Three!') call(c, r.winner === 'you' || r.stars >= 4 ? heel(G.S, r.winner) ? 'boo' : 'roar' : '');
}
stages.match = (S) => {
  const m = S.match, over = m.phase === 'over';
  if (m.phase === 'pick') return pick(S);
  if (m.phase === 'plan') return planScreen(S);
  if (m.log.length === 1 && view.out !== S.show) return walkOut(S);
  const special = { jacks: 'jacks', tag: 'tagmatch', rope: 'bullrope', quit: 'iquit' };
  const ending = over && (m.res.title && m.res.chair && m.res.shooter === 'you' ? 'chair' : m.res.winner !== 'you' ? 'lights' : null);
  const ring = m.phase === 'yard' ? 'hall-barn' : m.where || m.phase === 'market' ? 'market' : S.card.cage && m.title
    ? (S.card.collar ? 'collar' : 'cage') : over && m.log.some(e => e.k === 'bled') ? 'ring-blood' : special[m.kind] || 'ring';
  if (view.seen > m.log.length) view.seen = 0;
  const from = view.seen === m.log.length ? view.from || 0 : view.seen;
  const fresh = m.log.slice(from), again = view.seen === m.log.length;
  view.from = from;
  view.seen = m.log.length;
  const beats = `<div class="beats${again ? ' still' : ''}" >${fresh.map((e) => `<p>${beat(S, e)}</p>`).join('')}</div>`;
  if (!again) {
    call('');
    // Opened again after it's over, the whole match is on the page. The result's at the bottom of it, so nothing gets shouted over the top.
    if (over && from) {
      const r = m.res;
      setTimeout(() => G.S === S && call(cry(S), r.winner === 'you' || r.stars >= 4 ? heel(S, r.winner) ? 'bad' : 'big' : 'count'), 300);
    } else if (!over) snd.land(fresh.map((e, i) => ({ kind: landing(S, e), at: 150 + 450 * Math.min(i, 3), loud: crowd(e) })).filter((o) => o.kind || o.loud));
  }
  const early = over && earlyFinish(S);
  const end = over ? `<div class="later"><p class="wide">${verdict(m.res)}</p>${early ? `<p>${early}</p>` : m.res.title && S.champ === 'you' ? '<p class="lab">You’re the champion.</p>' : ''}</div>` + btn('ok', 'Back through the curtain') : '';
  const opts = options(S), sum = layNote(S, opts.find(o => o.k === 'lay'));
  const scrapRows = () => opts.map(o => {
    const [label, ...notes] = scrapLabel(S, o);
    return row('m', label, notes.join('<br>'), o.k);
  }).join('');
  const choice = holds(S).length ? `<h3>${holdTitle(m)}</h3><p>${warning(S)}</p><div class="list">${holds(S).map(k => row('m', ...holdLabel(S, k), k)).join('')}</div>` : opts.length && `<h3>${heading(m)}</h3><div class="list">${scrapRows()}</div>${sum ? `<p class="small">${sum}</p>` : ''}`;
  draw(bars(S) + beats + (choice || (over ? end : m.phase === 'due' ? dueBox(S) : m.phase === 'answer' ? answer(S) : ['firstFall', 'secondFall', 'market', 'floor', 'corner', 'rope'].includes(m.phase) ? own(S, loud, inTen) : m.phase === 'one' || m.phase === 'two' ? moves(S) : finish(S))), {
    m: (k) => act(S, { do: 'round', k }), l: (k) => act(S, { do: 'last', k }), finishTricks: () => { view.finishTricks = !view.finishTricks; return go(); }, ok: () => { call(''); view.seen = 0; view.from = 0; return did({ do: 'ok' }); }
  });
  if (!ending || view.revealed === m) {
    place(ending || ring);
    return;
  }
  place(ring);
  const verdictLine = document.querySelector('#pane .later .wide');
  const watcher = new IntersectionObserver(([entry]) => {
    if (verdictLine.isConnected && G.S === S && entry.intersectionRatio < 0.6) return;
    watcher.disconnect();
    if (verdictLine.isConnected && G.S === S) {
      view.revealed = m;
      place(ending);
    }
  }, { root: document.querySelector('#pane'), threshold: 0.6 });
  watcher.observe(verdictLine);
};

import { options as replies } from '../rules/receipts.js';
import { account, label } from '../story/receipts.js';
stages.receipt = S => {
  const r = S.returning, [name, words] = account(S);
  place(r.where === 'back' ? 'stagedoor' : 'ring');
  draw(head('Receipts', name) + '<div class="bout">' + mug(r.x) + '</div><p class="say">' + words +
    '</p><div class="list">' + replies(S, 'you').map(k => row('answer', ...label(S, k), k)).join('') +
    '</div>', { answer: k => { if (r.where === 'back' && k === 'take') snd.land([{ kind: 'shot', at: 0 }]); return did({ do: 'answer', k }); } });
};
