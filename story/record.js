// What you did, day by day, for the text that you can copy. It is made from the questions that you were asked, and what you answered.
import { WHO, cap } from './people.js';
import { theyWill, iWill, recall } from './said.js';
import { TAPES } from './tapes.js';
import { matchOf } from '../rules/state.js';

const N = id => WHO[id].n, q = s => `"${s}"`, list = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
const mine = t => theyWill(t).replace(/\byour\b/, 'my').replace(/\byou\b/, 'me');
const plan = v => ({ stay: 'stay down', up: 'get up', light: 'cover light', hold: 'hold on', straight: 'count it straight', bend: 'bend the count' }[v]);
const GIVE = { safe: 'played it safe', fall: 'took a big fall', colour: 'gave them colour' }, TREAT = { care: 'looked after', sandbag: 'was dead weight for', potato: 'hit for real:' };
const END = { stay: 'stayed down', up: 'tried to get up', light: 'covered light', hold: 'held on' };
const about = (e, who) => ['deal', 'refused', 'counter'].includes(e.k) && [e.a, e.b, e.who, e.to].includes('you') && [e.a, e.b, e.who, e.to].includes(who);

/* one line for each thing that you decided. x: { ask, a, page, events } and whatever the question was about */
const LINE = {
  morning: ({ a, events }) => { const l = events.filter(e => e.k === 'bought').map(e => e.item === 'tape' ? `the entrance tape (${TAPES[a.tune || 'fast'].n.toLowerCase()})` : e.item === 'razor' ? 'the razor' : 'the boots'); return l.length ? `Bought ${list(l)}.` : null; },
  approach: ({ a }) => a?.to ? `Went to see ${N(a.to)}.` : a?.wait ? 'Waited until just before the bell.' : 'Went to see nobody.',
  move: ({ a, to, events }) => {
    if (a?.do === 'ask') return a.q === 'plan' ? `Asked ${N(to)} about tonight.` : `Asked ${N(to)} about ${N(a.about)}.`;
    if (a?.do === 'tell') return `Told ${N(to)}: ${a.claim.k === 'plan' ? `${a.claim.who === 'you' ? 'I' : N(a.claim.who)} will ${plan(a.claim.v)}` : recall(a.claim).replace(/\byou\b/g, 'me')}.`;
    if (a?.do !== 'offer') return null; const e = events.filter(e => about(e, to)).at(-1);
    return `Offered ${N(to)} ${q(iWill(a.give))} for ${q(mine(a.want))}. ${e?.k === 'deal' ? 'Deal.' : e?.k === 'counter' ? `${N(to)} wanted ${q(iWill(e.give))} instead.` : `${N(to)} said no.`}`;
  },
  answer: ({ a, from, give, want, events }) => { const o = `${N(from)} offered ${q(mine(give))} for ${q(iWill(want))}.`, e = events.filter(e => about(e, from)).at(-1);
    return a?.ask ? `${o} You asked about ${a.ask.q === 'plan' ? 'tonight' : N(a.ask.about)} first.` : a?.yes ? `${o} You said yes.` : a?.counter ? `${o} You wanted ${q(mine(a.counter.give))} instead. ${e?.k === 'deal' ? 'Deal.' : `${N(from)} said no.`}` : `${o} You said no.`; },
  counter: ({ a, from }) => `You said ${a?.yes ? 'yes' : 'no'} to ${N(from)}'s price.`,
  question: ({ a, from }) => a ? `${N(from)} asked, and you said that you would ${plan(a.v)}.` : `${N(from)} asked about tonight, and you said nothing.`,
  card: ({ a, page: pg }) => { const t = pg.tonight, m = matchOf(t, 'you');
    if (t.ref === 'you') return `Had the shirt. ${t.matches.map((x, i) => `${N(x.w)} and ${N(x.l)}: ${a.lean[i] ? `${N(a.lean[i])}'s way` : 'straight'}`).join('. ')}.`;
    if (t.tin === 'you') return a.take ? `Had the tin, and took $${a.take}.` : 'Had the tin, and took nothing.';
    const X = N(m.w === 'you' ? m.l : m.w); return `Wrestled ${X}, printed to ${m.w === 'you' ? 'win' : 'lose'}. Card: ${GIVE[a.give]}, ${TREAT[a.treat]} ${X}, ${a.back ? 'would hit back' : 'would keep the receipt'}, ${END[a.finish]}.`; },
  owed: ({ a, to, n, can }) => `Owed ${N(to)} $${n}, and ${a && can ? 'paid' : 'didn\'t pay'}.`,
  night: ({ a, events, page: pg }) => { const e = events.find(e => e.k === 'slept' && e.who === 'you'), asked = a?.place === 'half' ? `Asked ${N(a.with)} to share. ` : '', had = `Had $${pg.me.cash} after the show.`;
    return `${had} ${asked}${e ? `Slept in ${e.place === 'half' ? `half a room, with ${N(e.with)}` : e.place === 'bed' ? 'the motel' : 'the car'}.` : ''}`.trim(); },
  room: ({ a, from, events }) => `${N(from)} asked to share, and you said ${a ? 'yes' : 'no'}.${events.some(e => e.k === 'slept' && e.who === 'you' && e.place === 'half') ? ` Slept in half a room, with ${N(from)}.` : ''}`,
  case: ({ a, of }) => a ? `Looked in ${N(of)}'s case.` : `Left ${N(of)}'s case alone.`
};
const overs = seats => `Over: ${[...seats].sort((a, b) => b.over - a.over).map(s => `${cap(N(s.id))} ${s.over}`).join(', ')}.`;
export function record(trail, S) {
  return S.nights.map((n, d) => {
    const day = trail.filter(x => x.page.day === d), night = day.find(x => x.ask === 'night');
    return [...day.map(x => LINE[x.ask]?.(x)).filter(Boolean), overs(night ? night.page.seats : S.seats), `The count: ${n.house}, and the nut was ${n.nut}.`];
  });
}
