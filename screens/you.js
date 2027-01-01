import { lotText } from '../story/shop.js';
import { marks } from './year.js';
import { permanent } from '../story/injury.js';
// Everything about you: what the scores mean, what you know, who you owe, and what you came for.
import { BASICS, MOVES, SLOTS } from '../rules/moves.js';
import { burnout, firstOf, TOUR } from '../rules/table.js';
import { G, play } from '../solo/game.js';
import { MOVE, PART, SLOT } from '../story/moves.js';
import { aim, BURNOUT_NAME, BURDENS, soFar, STATS, STYLE } from '../story/start.js';
import { perk } from '../story/debts.js';
import { lost } from '../rules/debts.js';
import { billWho } from '../story/after.js';
import { GOOD } from '../story/office.js';
import { cap, N, obj } from '../story/people.js';
import { change } from './faces.js';
import { always, back, call, draw, esc, face, head, ps, row, snd } from './ui.js';
import { go, top } from './play.js';
import { title } from './start.js';

const risk = (m) => (m.risk ? `${m.risk > 0.1 ? 'Hard' : 'Fairly hard'} on your ${PART[m.part]}` : 'Safe');
function owed(S) {
  const l = [];
  for (const b of S.bills) l.push(`$${b.n} to ${billWho(S, b).replace(/^The/, 'the')}, ${b.due <= S.show ? 'after tonight' : b.due >= firstOf(S.show) + TOUR ? 'next tour' : `after show ${b.due - firstOf(S.show) + 1}`}`);
  for (const m of S.money) if (m.from === 'you') l.push(`$${m.n} to ${obj(m.to)}`);
  for (const m of S.money) if (m.to === 'you') l.push(`${N(m.from)} owes you $${m.n}`);
  for (const f of S.favours) if (f.from === 'you') l.push(`You owe ${obj(f.to)} a favour`);
  for (const f of S.favours) if (f.to === 'you') l.push(`${N(f.from)} owes you a favour`);
  for (const r of S.receipts) if (r.on === 'you') l.push(`${N(r.by)} has a receipt for you`);
  for (const r of S.receipts) if (r.by === 'you') l.push(`You’ve got a receipt for ${obj(r.on)}`);
  return l;
}
export function you(again) {
  const S = G.S, p = S.people.you, can = S.stage === 'back' && !S.said;
  if (!again) {
    call('');
    top(S);
  }
  const level = BURNOUT_NAME[burnout(p.burn).key];
  const hurt = Object.keys(p.hurt).filter(k => p.hurt[k] && !p.lasting?.[k]);
  const moves = SLOTS.map((s) => {
    const own = [...p.moves, ...BASICS].filter((m) => MOVES[m].slot === s), choose = s === 'fin' && own.length > 1;
    return `<div><p class="lab">${SLOT[s]}</p><div class="list">${own.map((m) => row('swap', MOVE[m].n, [STYLE[MOVES[m].style].word, p.lasting?.[MOVES[m].part] ? 'Hard on your injured ' + PART[MOVES[m].part] : risk(MOVES[m])].filter(Boolean).join('. '), m, { hot: choose && p.slots[s] === m, off: !can || !choose || p.slots[s] === m, end: choose && p.slots[s] === m ? 'Using' : '' })).join('')}</div></div>`;
  }).join('');
  const [t, d] = aim(p.agenda), items = Object.keys(p.items).map((k) => GOOD[k][0]), l = owed(S);
  for (const q of p.papers || []) items.push(lotText(S, q)[0]);
  draw(back('Back', 'shut') + face('you', `<h2>${esc(cap(S.name))}</h2><p class="dim">${p.side === 'heel' ? 'A heel. Dirty tricks get more noise' : 'A babyface. Dirty tricks cost you fans'}. Champion for ${p.nights} night${p.nights === 1 ? '' : 's'} this year.</p>${level ? `<p class="lab">${level}</p>` : ''}<button class="link" data-a="looks">${p.face ? 'Change your face' : 'Pick a face'}</button>`) +
    `<div class="goal"><p class="lab">What you came for</p><b>${t}</b><p>${d}</p><p>${soFar(S)}</p></div>` +
    (S.show >= 19 ? marks(S) : '') +
    permanent(p).map(t => `<p class="lab">${t}</p>`).join('') +
    (hurt.length ? `<p class="lab">Hurt: ${hurt.map((k) => PART[k]).join(', ')}. Go easy, or sleep in a bed</p>` : '') +
    (perk(S).length ? `<div class="goal"><p class="lab">${lost(S, 'you', S.burden) ? 'What you’ve lost' : 'Why you need the money'}</p><b>${BURDENS[S.burden][0]}</b>${lost(S, 'you', S.burden) ? '<p>It’s gone, for the rest of the year.</p>' : ps(perk(S))}</div>` : '') +
    (l.length ? `<div><p class="lab">Who owes who</p>${ps(l, 'small')}</div>` : '') +
    `<div class="table">${Object.entries(STATS).map(([k, [n, s]]) => `<p><b>${p[k]}</b><span><strong>${n}</strong>. ${s}</span><em></em></p>`).join('')}</div>` +
    head('Your moves', '') + '<p class="dim small">In the ring you’re shown whichever ones that town would like best. You choose your finisher here, before the bell.</p>' + moves +
    (items.length ? `<p><span class="lab">In your bag</span> ${items.join(', ')}</p>` : '') + (p.dog ? '<p><span class="lab">On a lead</span> A dog</p>' : '') +
    `<div class="two"><button class="link" data-a="sound">Sound: ${snd.state.mode}</button><button class="link" data-a="leave" style="text-align:right">Title page</button></div>`, {
    shut: go, looks: () => change('change', [['About you'], () => you(1)], () => you(1)), sound: () => { snd.toggle(); you(1); }, leave: title, swap: (m) => { play({ do: 'swap', move: m }); you(1); }
  }, 'full');
}
always.you = () => you();
