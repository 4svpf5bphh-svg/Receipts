// The show, the count and the morning after. All of it is told from what is new on your page.
import { yours, theirs } from '../story/match.js';
import { WHO, cap, fill } from '../story/people.js';
import { theyWill, AIM_SAID } from '../story/said.js';
import { TOWNS, BURDENS } from '../story/start.js';
import { KEEP, T } from '../rules/table.js';
import { TAPES, tuneOf } from '../story/tapes.js';
import { small, held } from './ui.js';

const N = id => WHO[id].n, C = id => cap(N(id));
export function show(g) {
  const { fresh, page: pg } = g, out = [], t = pg.tonight, all = k => fresh.filter(e => e.k === k), mine = all('match').find(e => [e.w, e.l].includes('you'));
  for (const e of all('match')) {
    if (e === mine) continue; const i = all('match').indexOf(e);
    out.push({ place: 'ring', h: 'The other match', t: theirs(e, { seed: g.save.seed, n: pg.day * 2 + i, first: !i }, t.ref), after: pair(e) });
  }
  if (mine) {
    const r = fresh.find(e => e.k === 'ring'), beats = yours(mine, r, g.save.answers.at(-1)[1]?.finish, { seed: g.save.seed, n: pg.day }, t.ref);
    if (all('true').some(e => [e.w, e.l].includes('you'))) beats[2].t.push('And they can tell. A hall always can, when two people have looked after each other. They stand up for both of you, and <b>you both go up one</b>.');
    else if (mine.great) beats[2].t.push('That was the one. You both know it. Neither of you says so, because it would frighten it away.');
    if (pg.me.tape) beats[0].t.unshift(TAPES[tuneOf(g.save)].in[pg.last ? 1 : 0]);
    beats.forEach(b => out.push({ place: 'ring', ...b }));
    out.push(after(g, mine));
  }
  const c = all('count')[0]; if (c) out.push(count(g, c));
  const n = night(g); if (n) out.push(n);
  for (const e of all('stubs')) out.push({ place: 'office', top: held('receipt', `<h2>${pg.log.some(x => x.k === 'owing') ? 'Before anybody goes home' : 'Rev is up early'}</h2>`), t: [`Rev gives you a roll of ticket stubs with a rubber band round it. "I counted them, and I counted the tin," he says. "They do not agree."`, `<b>${C(e.who)} took $${e.n} last night.</b> You have a receipt on ${WHO[e.who].him}, and ${WHO[e.who].he} doesn't know that.`] });
  for (const e of all('owing')) out.push({ place: 'phone', h: e.paid ? 'You paid' : 'You couldn\'t pay', t: [BURDENS[pg.me.burden][e.paid ? 'paid' : 'short']] });
  return out;
}
const pair = e => `<div class="bout">${small(e.w)}<div><b>${C(e.win)} won</b><span>${e.robbed ? 'It wasn\'t meant to happen' : 'As it was printed'}</span></div>${small(e.l)}</div>`.replace('As it was printed', e.win === e.w ? 'As it was printed' : 'It wasn\'t meant to happen');

/* who kept their word, and what it did to you */
function after(g, m) {
  const { fresh, page: pg } = g, foe = m.w === 'you' ? m.l : m.w, r = fresh.find(e => e.k === 'ring'), good = '<b>+</b>', bad = '<b>−</b>', l = [], put = (s, x) => l.push(`<p>${s}<span>${x}</span></p>`);
  for (const e of fresh.filter(e => e.k === 'word' && ['stay', 'light', 'care', 'bend', 'straight'].includes(e.term.k))) {
    const X = e.from === 'you' ? e.to : e.from, did = theyWill(e.term);
    if (e.from === 'you') put(e.fate === 'kept' ? good : e.fate === 'broken' ? bad : '<b>?</b>', e.fate === 'kept' ? `You kept your word to ${N(X)}.` : e.fate === 'broken' ? `You broke your word to ${N(X)}. ${cap(WHO[X].he)} has a receipt on you.` : e.fate === 'void' ? 'Nobody will ask you about your word tonight.' : `${N(X)} held you down, so ${WHO[X].he} will never know if you kept your word.`);
    else put(e.fate === 'kept' ? good : e.fate === 'broken' ? bad : '<b>?</b>', e.fate === 'kept' ? `${N(X)} said that ${WHO[X].he} would ${did}, and ${WHO[X].he} did.` : e.fate === 'broken' ? `${N(X)} said that ${WHO[X].he} would ${did}. ${cap(WHO[X].he)} didn't. You have a receipt on ${WHO[X].him}.` : e.fate === 'void' ? `You will never know if ${N(X)} would have kept ${WHO[X].his} word.` : `${N(X)} gave you ${WHO[X].his} word, and you held on anyway. You don't know if ${WHO[X].he} would have stayed down.`);
  }
  if (r.treat[foe] === 'potato' && !r.squared.includes('you') && r.treat.you !== 'potato' && !r.squared.includes(foe)) put(good, `You have a receipt on ${N(foe)}, for the one that was real.`);
  if (r.treat.you === 'potato' && !r.squared.includes(foe) && r.treat[foe] !== 'potato' && !r.squared.includes('you')) put(bad, `${N(foe)} has a receipt on you.`);
  const me = pg.seats.find(s => s.id === 'you'), them = pg.seats.find(s => s.id === foe);
  const got = l.some(x => /receipt on/.test(x)), h = 'Behind the curtain';
  return { place: 'arena', ...(got ? { top: held('receipt', `<h2>${h}</h2>`) } : { h }), t: [`Your Over is <b>${me.over}</b>. ${N(foe)}'s is <b>${them.over}</b>.${me.lost && !pg.last ? ' You lost. If you lose again next time, they will start to forget you.' : ''}`], after: l.length ? `<div class="sum">${l.join('')}</div>` : '' };
}
function count(g, c) {
  const { page: pg, fresh } = g, pay = fresh.find(e => e.k === 'pay'), gap = c.house - c.nut, who = c.tin === 'you' ? 'You count' : `${N(c.tin)} counts`, kept = pg.nights.filter(n => n.ok).length, left = 2 - pg.day;
  const line = c.ok ? (gap === 0 ? 'Not one over. Somebody laughs, and then has to sit down.' : gap < 20 ? 'It is close enough that nobody claps until it has been counted again.' : 'Dutch claps. Dutch claps at everything, but this time some other people do as well.') : `It is ${-gap} short. ${-gap <= 40 ? 'Everybody looks at the tin, and then everybody looks at something else.' : 'Nobody looks at the tin. It is much too much to be the tin.'}`;
  const hope = kept >= KEEP ? 'You have kept two. The company is safe.' : kept + left < KEEP ? `That is two towns gone, and the company won't see the spring.${left ? ' You can still get what you came for, for whatever that is worth.' : ''}` : left ? `You have kept ${kept} of ${pg.day + 1}, and you need two.` : '';
  return { place: 'count', h: `${c.house}, and the nut was ${c.nut}`, t: [`${who} it out on the table, and nobody sits down.`, line, `<b>${TOWNS[c.town].n} is ${c.ok ? 'safe' : 'lost'}.</b> ${hope}`, `There is $${pay.pay} in your envelope${pay.ok ? '.' : ', because everybody gets half.'} ${pg.log.some(e => e.k === 'owing') ? '' : `You owe $${T.owe} on Thursday night.`}`] };
}
/* what the night did, told the next morning */
function night(g) {
  const { fresh, page: pg } = g, s = fresh.filter(e => e.k === 'slept'), me = s.find(e => e.who === 'you'), t = []; if (!me) return null;
  const no = fresh.find(e => e.k === 'noroom' && e.from === 'you'); if (no) t.push(`${N(no.to)} wouldn't share. "I have made other arrangements," ${WHO[no.to].he} said. It was the first that ${WHO[no.to].he} had heard of them.`);
  if (me.place === 'car') { const by = s.filter(e => e.place === 'car' && e.who !== 'you').map(e => N(e.who)); t.push(by.length ? `You sleep in the car, with your boots on your hands. ${by.join(', ').replace(/, (\w+)$/, ' and $1')} ${by.length > 1 ? 'are' : 'is'} doing the same, two spaces along. Nobody waves.` : 'You sleep in the car, with your boots on your hands. In the morning, the windows have frozen on the inside.'); }
  if (me.place === 'bed') t.push('It is a real bed, with a hole in the middle, where somebody bigger than you used to sleep. <b>The two worst parts of you get a box back.</b>');
  if (me.place === 'half') t.push(`You split the room with ${N(me.with)}. It is $10, and there is one towel. <b>The two worst parts of you get a box back.</b>`);
  for (const e of fresh.filter(e => e.k === 'aim' && e.src === 'saw')) t.push(`${N(e.who)} was in the bath. It was on top, in an envelope like yours. <b>${N(e.who)} ${fill(AIM_SAID[e.aim], { X: e.who, P: e.pick }).replace(/^./, m => m.toLowerCase())}.</b> You put it back, nearly straight.`);
  for (const e of fresh.filter(e => e.k === 'moved')) t.push(`Your case isn't how you left it. Your envelope is the wrong way up. ${N(e.by)} is asleep, and is being very good at it.`);
  return { place: me.place === 'car' ? 'carnight' : 'room', h: 'The night', t };
}
