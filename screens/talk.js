// The day. People come to you, and you can go and find one of them.
import { draw, btn, ln, place, ps, face, small, mem } from './ui.js';
import { VOICE } from '../story/voices/index.js';
import { WHO, one, cap } from '../story/people.js';
import { offerLine, priceLine, claimLine, iWill, theyWill, told as toldLine, AIM_SAID } from '../story/said.js';
import { remember, oneLine } from '../story/remember.js';
import { fill } from '../story/people.js';
import { lines, sane, same } from '../rules/deals.js';
import { matchOf, foeOf } from '../rules/state.js';

const N = id => WHO[id].n;
const key = e => `${e.k}|${e.i}`;
/* what somebody has just said or done, in their own voice */
function reply(e) {
  if (e.k === 'claim' && e.by !== 'you') return claimLine(e);
  if (e.k === 'silent' && e.who !== 'you') return fill(one(VOICE[e.who].quiet || VOICE[e.who].nothing, key(e)), { X: e.about || e.who });
  if (e.k === 'refused' && e.who !== 'you') return VOICE[e.who].no[e.why];
  if (e.k === 'deal') { const x = e.a === 'you' ? e.b : e.a; return e.a === 'you' ? one(VOICE[x].yes, key(e)) : VOICE[x].glad; }
  return null;
}
const withYou = e => [e.a, e.b, e.by, e.to, e.who].includes('you') || ['deal', 'refused', 'claim', 'silent'].includes(e.k);
const other = e => [e.a, e.b, e.by, e.to, e.who].find(x => x && x !== 'you');
const talk = g => g.fresh.filter(e => ['deal', 'refused', 'claim', 'silent'].includes(e.k) && withYou(e));
const inTalk = g => g.q && ['move', 'answer', 'counter', 'told', 'question'].includes(g.q.ask) ? g.q.to || g.q.from : null;

const CORNER = [['You weren\'t listening. You were only standing there.', 'They both stop when they see you. One of them asks if it is still snowing.'], ['You are looking for the toilet. It is a church hall, and every door is a cupboard.', 'You shut the door very quietly. It is a cupboard. You have to stay in there until they have gone.'], ['You have stopped to do up your boot. It was already done up.', 'They go off in different directions, and both of them say goodnight to Dutch.']];
/* the end of a conversation, and the thing that you overhear once a day */
export function between(g) {
  const out = [], now = inTalk(g), l = talk(g);
  const last = l.filter(e => reply(e)).at(-1);
  if (last && !(now && other(last) === now && !newVisit(g))) {
    const w = other(last), t = l.filter(e => other(e) === w).map(reply).filter(Boolean);
    if (last.k === 'deal') t.push(`<b>${sum(last)}</b>`);
    out.push({ place: 'locker', who: w, h: last.k === 'deal' ? 'You shake on it' : N(w), t });
  }
  for (const e of g.fresh) if (e.k === 'heard') out.push({ place: 'arena', h: 'Round a corner', t: [`${CORNER[e.day][0]} ${N(e.from)} is talking to ${N(e.to)}, and they are shaking hands on something.`, `<b>${cap(toldLine(e.term, e.from, e.to)).replace(/^(He|She)\b/, N(e.from))}</b>`, CORNER[e.day][1]] });
  return out;
}
const newVisit = g => g.fresh.some(e => e.k === 'met' && [e.a, e.b].includes('you'));
function sum(e) {
  const x = e.a === 'you' ? e.b : e.a, mine = e.a === 'you' ? e.give : e.want, his = e.a === 'you' ? e.want : e.give;
  return `${N(x)} will ${theyWill(his)}. You said, "${iWill(mine)}."`.replace(/will pay you \$(\d+) now/, 'gave you $$$1').replace(/will pay \$(\d+) now/, 'gave you $$$1').replace('will tear up', 'tore up').replace('will call in', 'called in');
}
/* how a person greets you, the first time in a visit */
function hello(pg, who, g) {
  if (!newVisit(g)) return []; const w = pg.log.filter(e => e.k === 'word' && e.from === 'you' && e.to === who && e.day < pg.day).at(-1), v = VOICE[who], k = `${who}|${pg.day}`;
  return [w?.fate === 'broken' ? one(v.broke, k) : w?.fate === 'kept' ? v.kept : one(v.hello, k)];
}
const role = (pg, x) => { const t = pg.tonight, f = foeOf(t, x); return t.ref === x ? 'has the shirt' : t.tin === x ? 'has the tin' : f === 'you' ? (matchOf(t, x).w === x ? 'wrestles you, and is printed to win' : 'wrestles you, and is printed to lose') : `wrestles ${N(f)}`; };

export async function approach({ page: pg, q }, answer) {
  await place('locker');
  draw(`<h2>Who do you want to see?</h2><p>You have time to go and find one person.</p><div class="as">${pg.seats.filter(s => s.id !== 'you').map(({ id }) => {
    const free = q.free.includes(id); return `<button class="ln p" data-a="go" data-v="${id}" ${free ? '' : 'disabled'}>${small(id)}<b>${N(id)} <span style="display:inline">${role(pg, id)}</span></b><span>${free ? oneLine(pg, id) || one(VOICE[id].about, id + pg.day) : 'Busy. There is a queue.'}</span></button>`; }).join('')}
    ${q.last ? '' : ln('wait', 'Leave it until just before the bell', 'You would be the last one that they talked to. They might be busy')}${ln('none', 'Keep yourself to yourself')}</div>`,
  { go: to => answer({ to }), wait: () => answer({ wait: true }), none: () => answer(null) });
}

/* you went to them */
export async function move(g, answer) {
  const { page: pg, q } = g, who = q.to, t = pg.tonight, foe = foeOf(t, 'you'), v = VOICE[who]; await place('locker');
  const said = newVisit(g) ? [one(v.about, who + pg.day), ...hello(pg, who, g)] : talk(g).map(reply).filter(Boolean), dealNow = g.fresh.find(e => e.k === 'deal'); if (dealNow) said.push(`<b>${sum(dealNow)}</b>`);
  if (!said.length && q.done.includes('tell')) said.push(v.heard);
  const mine = lines(pg, 'you', who), theirs = lines({ ...pg, me: { ...pg.me, id: null } }, who, 'you'), can = k => !q.done.includes(k), wants = theirs.filter(w => mine.some(m => sane(m, w))), opts = [];
  const quick = suggest(pg, who);
  if (can('ask') && t.tin !== who) opts.push(ln('plan', '"What are you going to do tonight?"'));
  if (can('ask')) opts.push(ln('about', 'Ask about somebody else'));
  if (can('offer') && !q.dealt) { if (quick) opts.push(ln('quick', `"${iWill(quick.give)}, and you ${theyWill(quick.want).replace(/\byour\b/, 'my').replace(/\byou\b/, 'me')}."`, 'Offer that')); if (wants.length) opts.push(ln('slip', quick ? 'Offer something else' : 'Offer a deal')); }
  if (can('tell')) opts.push(ln('tell', `Tell ${WHO[who].him} something`, 'It doesn\'t have to be true'));
  const main = () => draw(face(who, `<h2>${N(who)}</h2>${ps(said)}`) + mem(remember(pg, who, 3)) + `<div class="as">${opts.join('')}${ln('leave', 'Leave it there')}</div>`, {
    plan: () => answer({ do: 'ask', q: 'plan' }), about, tell, slip, quick: () => answer({ do: 'offer', ...quick }), leave: () => answer({ do: 'leave' })
  });
  const sub = (h, list, on) => draw(face(who, `<h2>${h}</h2>`) + `<div class="as">${list}${ln('back', 'Something else')}</div>`, { ...on, back: main });
  const about = () => sub('Who about?', pg.seats.filter(s => !['you', who].includes(s.id)).map(s => `<button class="ln p" data-a="x" data-v="${s.id}">${small(s.id)}<b>"What do you make of ${N(s.id)}?"</b><span>${cap(role(pg, s.id))}</span></button>`).join(''), { x: x => answer({ do: 'ask', q: 'about', about: x }) });
  const tell = () => { const l = stories(pg, who); sub(`What do you tell ${WHO[who].him}?`, l.map((s, i) => ln('x', s.t, s.s, i)).join(''), { x: i => answer({ do: 'tell', claim: l[i].c }) }); };
  const slip = () => { const l = wants; sub('What do you want?', l.map((w, i) => ln('x', cap(theyWill(w).replace(/\byour\b/, 'my').replace(/\byou\b/, 'me')), '', i)).join(''), { x: i => pay(l[i]) }); };
  const pay = want => { const l = mine.filter(m => sane(m, want)); sub(`What will you give ${WHO[who].him}?`, l.map((m, i) => ln('x', `"${iWill(m)}."`, ['now'].includes(m.k) ? 'It is gone as soon as you shake' : ['callin', 'tear'].includes(m.k) ? '' : 'Only your word', i)).join(''), { x: i => answer({ do: 'offer', give: l[i], want }) }); };
  main();
}
/* one offer worth making to this person, out of what tonight is */
function suggest(pg, who) {
  const m = matchOf(pg.tonight, 'you'); if (!m) return null; const foe = m.w === 'you' ? m.l : m.w, legal = lines(pg, 'you', who);
  const give = legal.find(l => same(l, who === foe ? { k: 'care' } : { k: 'now', n: 10 })) || { k: 'favour' };
  if (who === foe) return { give, want: { k: m.w === 'you' ? 'stay' : 'light' } };
  return who === pg.tonight.ref ? { give, want: { k: 'bend' } } : null;
}
/* things that you could say to somebody. Some of them you know, and some of them you would be making up */
function stories(pg, who) {
  const t = pg.tonight, foe = foeOf(t, who), out = [], me = matchOf(t, 'you');
  if (me) out.push(...(me.l === 'you' ? [['stay', '"I am going to stay down."'], ['up', '"I am going to get up."']] : [['light', '"I am going to cover light."'], ['hold', '"I am going to hold on."']]).map(([v, s]) => ({ t: s, s: 'About you, tonight', c: { k: 'plan', who: 'you', v, src: 'self' } })));
  if (foe && foe !== 'you') { const v = matchOf(t, foe).l === foe ? 'up' : 'hold'; out.push({ t: `"${N(foe)} is going to ${v === 'up' ? 'get up on you' : 'hold you down'} tonight."`, s: 'It might even be so', c: { k: 'plan', who: foe, v, src: 'saw' } }); }
  for (const e of pg.log) { const c = e.k === 'aim' ? { k: 'aim', who: e.who, v: e.aim, pick: e.pick } : e.k === 'claim' && e.by !== who && e.by !== 'you' && e.c.k === 'aim' ? e.c : null;
    if (c && c.who !== who && !out.some(o => o.c.k === 'aim' && o.c.who === c.who)) out.push({ t: `"${N(c.who)} ${fill(AIM_SAID[c.v], { X: c.who, P: c.pick === 'you' ? 'me' : c.pick === who ? 'you' : c.pick }).replace(/^./, m => m.toLowerCase())}."`, s: e.k === 'aim' ? 'You saw it for yourself' : `${N(e.by)} told you that`, c: { k: 'aim', who: c.who, v: c.v, pick: c.pick, src: e.k === 'aim' ? 'saw' : e.by } }); }
  const tin = pg.log.filter(e => e.k === 'count' && e.day < pg.day).at(-1)?.tin; if (tin && ![who, 'you'].includes(tin)) out.push({ t: `"${N(tin)} took money out of the tin."`, s: pg.log.some(e => e.k === 'stubs' && e.who === tin) ? 'You have the stubs' : `You don't know that`, c: { k: 'did', who: tin, v: 'took', src: 'saw' } });
  return out.slice(0, 6);
}

/* they came to you */
const visit = (g, who, own) => { const { page: pg } = g, said = newVisit(g) ? hello(pg, who, g) : talk(g).map(reply).filter(Boolean); return face(who, `<h2>${N(who)}</h2>${ps([...said, own])}`) + mem(remember(pg, who, 3)); };
export async function answer(g, done) {
  const { page: pg, q } = g, { from: who, give, want } = q; await place('locker');
  const top = visit(g, who, offerLine(who, give, want)), foe = foeOf(pg.tonight, 'you'), ask = foe && foe !== who ? foe : pg.tonight.ref !== who && pg.tonight.ref !== 'you' ? pg.tonight.ref : pg.tonight.tin;
  const more = lines({ ...pg, me: { ...pg.me, id: null } }, who, 'you').filter(l => sane(l, want) && !same(l, give) && l.k !== 'callin');
  const main = () => draw(top + `<div class="as">${ln('yes', `"${iWill(want)}."`, yesNote(pg, want))}${more.length ? ln('more', '"I want more than that."') : ''}${q.asked ? '' : (pg.tonight.tin !== who ? ln('plan', '"What are you going to do tonight?"') : '') + (ask && ask !== who && ask !== 'you' ? ln('about', `"What do you make of ${N(ask)}?"`) : '')}${ln('no', '"No."')}</div>`,
    { yes: () => done({ yes: true }), no: () => done({ no: true }), plan: () => done({ ask: { q: 'plan' } }), about: () => done({ ask: { q: 'about', about: ask } }),
      more: () => draw(face(who, '<h2>What would do it?</h2>') + `<div class="as">${more.map((m, i) => ln('x', cap(theyWill(m).replace(/\byour\b/, 'my').replace(/\byou\b/, 'me')), '', i)).join('')}${ln('back', 'Something else')}</div>`, { x: i => done({ counter: { give: more[i] } }), back: main }) });
  main();
}
const yesNote = (pg, w) => w.k === 'now' ? `You have $${pg.me.cash}` : ['tear', 'callin'].includes(w.k) ? '' : 'It is only your word';
export async function counter(g, done) {
  const { q } = g, who = q.from; await place('locker');
  draw(visit(g, who, priceLine(who, q.give, q.want)) + `<p class="small dim">${N(who)} will ${theyWill(q.want)}, if you agree.</p><div class="as">${ln('yes', `"${iWill(q.give)}."`, yesNote(g.page, q.give))}${ln('no', '"No."')}</div>`, { yes: () => done({ yes: true }), no: () => done({ no: true }) });
}
export async function told(g, done) {
  const who = g.q.from; await place('locker');
  const heard = talk(g).filter(e => e.k === 'claim').map(claimLine);
  draw(face(who, `<h2>${N(who)}</h2>${ps(newVisit(g) ? [...hello(g.page, who, g), ...heard] : heard)}`) + mem(remember(g.page, who, 2)) + btn('ok', '"Thank you."'), { ok: () => done(null) });
}
export async function question(g, done) {
  const { page: pg, q } = g, who = q.from, m = matchOf(pg.tonight, 'you'), t = pg.tonight; await place('locker');
  const l = m ? (m.l === 'you' ? [['stay', '"I am staying down."'], ['up', '"I am getting up."']] : [['light', '"I will cover light."'], ['hold', '"I am going to hold on."']]) : t.ref === 'you' ? [['straight', '"I will count it straight."'], ['bend', '"I might bend it."']] : [];
  draw(visit(g, who, `${N(who)} wants to know what you are going to do tonight.`) + `<div class="as">${l.map(([v, s]) => ln('x', s, '', v)).join('')}${ln('none', 'Say nothing')}</div><p class="small dim">${cap(WHO[who].he)} will remember what you said. You can still do something else.</p>`,
    { x: v => done({ k: 'plan', who: 'you', v, src: 'self' }), none: () => done(null) });
}
