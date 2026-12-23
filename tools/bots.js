// Stand-in players for the automated tours. The careful one plays exactly as well whether it is right or wrong about the five:
// the only thing that changes is who it thinks it is dealing with.
import { TEMPER } from '../seats/temper.js';
import { SEATS } from '../rules/table.js';
import { matchOf, foeOf } from '../rules/state.js';
import { lines, same, wordsOf } from '../rules/deals.js';
import { hash } from '../rules/dice.js';

const FIVE = SEATS.slice(1);
/* right: knows who is who. wrong: has all five of them muddled up. same: thinks that everybody is alike */
export function beliefs(kind, seed) {
  if (kind === 'right') return TEMPER;
  if (kind === 'same') { const avg = Object.fromEntries(Object.keys(TEMPER.vic).filter(k => k !== 'likes').map(k => [k, FIVE.reduce((n, f) => n + TEMPER[f][k], 0) / 5])); avg.likes = {}; return Object.fromEntries(FIVE.map(f => [f, avg])); }
  for (let n = 0; ; n++) { const l = [...FIVE].sort((a, b) => hash(`${seed}|${n}|${a}`) - hash(`${seed}|${n}|${b}`)); if (l.every((x, i) => x !== FIVE[i])) return Object.fromEntries(FIVE.map((f, i) => [f, TEMPER[l[i]]])); }
}

export function careful(B) {
  const mine = pg => pg.me.id;
  /* who has made this promise to me today, and how much of it is left */
  const word = (pg, who, k) => {
    const all = wordsOf(pg.deals, pg.day, who).filter(s => s.to === mine(pg) && s.term.k === k).at(-1); if (!all) return null;
    const d = all.deal, back = d.a === who ? d.want : d.give, t = B[who];
    const since = pg.log.filter(e => e.k === 'met' && e.day === pg.day && e.i > d.at && (e.a === who || e.b === who) && e.a !== mine(pg) && e.b !== mine(pg)).length;
    return back.k === 'after' ? t.paid : since ? t.crowded * .7 + t.word * .3 : t.word;
  };
  const said = (pg, who, v) => pg.log.filter(e => e.k === 'claim' && e.day === pg.day && e.c.k === 'plan' && e.c.who === who && e.to === mine(pg) && e.by === who).at(-1)?.c.v;
  const aims = (pg, who) => pg.log.filter(e => e.k === 'aim' && e.who === who).at(-1) || pg.log.filter(e => e.k === 'claim' && e.c.k === 'aim' && e.c.who === who && B[e.by].about > .8).map(e => ({ aim: e.c.v, pick: e.c.pick })).at(-1);
  const pullOf = (pg, who) => { const a = aims(pg, who); return !a ? .1 : a.aim === 'outlaw' ? .45 : a.aim === 'draw' ? .2 : a.aim === 'receipt' ? (a.pick === 'you' ? .6 : 0) : a.aim === 'shepherd' ? (a.pick === 'you' ? -.9 : 0) : -.3; };
  const pUp = (pg, who) => {
    const t = B[who], lost = pg.seats.find(s => s.id === who).lost, need = pullOf(pg, who), w = word(pg, who, 'stay'), v = said(pg, who);
    let p = t.nerve * (lost ? 1 : t.calm) + need; p = Math.max(0, Math.min(1, p)); if (w !== null) p *= 1 - w * (need > .3 ? t.bends : 1);
    if (v === 'up') p = Math.max(p, .9); if (v === 'stay') p *= t.plan > .5 ? .1 : 1; return p;
  };
  const pHold = (pg, who) => { const t = B[who], w = word(pg, who, 'light'), v = said(pg, who); let p = .75 * t.tight + (pullOf(pg, who) > .55 ? .4 : 0) - (pullOf(pg, who) < -.25 ? .4 : 0); p = Math.max(.02, p); if (w !== null) p = Math.max(p, .35) * (1 - w); if (v === 'hold') p = .95; if (v === 'light') p *= t.plan > .5 ? .2 : 1; return p; };
  /* what each finish is worth, for what I came for */
  const value = (pg, foe) => {
    const m = pg.me, A = m.aim, on = m.pick === foe, robbedMe = { outlaw: .1, lastrun: .2, draw: 2.4, receipt: on ? 3 : 1.8, shepherd: 2 }[A];
    return { light: { outlaw: .1, lastrun: 1, draw: 1, receipt: .8, shepherd: 1 }[A], hold: { outlaw: 0, lastrun: -1, draw: .7, receipt: on ? 1.2 : 0, shepherd: on ? -1 : 0 }[A], robbed: -robbedMe - .35,
      rob: { outlaw: m.robs ? .1 : 3, lastrun: -.5, draw: 2.2, receipt: on ? 2.6 : 1, shepherd: on ? -1.5 : 1.2 }[A], stay: { outlaw: 0, lastrun: 1, draw: word(pg, foe, 'light') || word(pg, foe, 'care') ? 1 : -.2, receipt: 0, shepherd: on ? 1.5 : word(pg, foe, 'light') || word(pg, foe, 'care') ? 1 : 0 }[A], caught: { outlaw: -.2, lastrun: -.7, draw: -1, receipt: -.8, shepherd: -.9 }[A] };
  };
  const wantsUp = pg => { const foe = foeOf(pg.tonight, 'you'), v = value(pg, foe), h = pHold(pg, foe), bent = refLean(pg) === 'you'; const pr = bent ? .95 : 1 - h; return pg.me.body.knee > 0 && pr * v.rob + (1 - pr) * v.caught > v.stay * (1 - h) + (v.stay > 0 ? 0 : -.3 * h) + .15; };
  const refLean = pg => { const r = pg.tonight.ref; if (r === 'you') return null; const w = word(pg, r, 'bend'); return w !== null && w > .55 ? 'you' : null; };

  const best = (pg, to) => {                                                    // the right deal for this person
    const t = B[to], cash = pg.me.cash, m = matchOf(pg.tonight, 'you'), foe = m && foeOf(pg.tonight, 'you'); let want = null, val = 0;
    if (to === foe && m.w === 'you') { want = { k: 'stay' }; val = pUp(pg, to) * Math.max(t.word, t.paid * .95) * (['draw', 'shepherd', 'receipt'].includes(pg.me.aim) ? 2 : .9); if (pg.me.aim === 'lastrun') { want = { k: 'care' }; val = 1.4 - t.care; } }
    else if (to === foe) { const v = value(pg, to); want = v.rob > 1 ? { k: 'light' } : pg.me.aim === 'lastrun' ? { k: 'care' } : { k: 'light' }; val = (v.rob > 1 ? 1.3 : .4) * Math.max(t.word, t.paid * .95) * Math.max(.3, pHold(pg, to)) * 1.5; }
    else if (m && to === pg.tonight.ref) { const v = value(pg, foe); if (v.rob > 1 && m.l === 'you') { want = { k: 'bend' }; val = 1.2 * Math.max(t.word, t.paid * .95); } else if (m.w === 'you' && v.robbed < -1) { want = { k: 'straight' }; val = .1; } }
    if (!want) return null;
    const base = { care: .3, favour: .25, after: .35, now: .4, light: .35, stay: .4 }, held = g => g.k === 'after' ? t.paid : t.word;
    const pay = [...(m && to === foe ? [{ k: 'care' }, { k: m.w === 'you' ? 'light' : 'stay' }] : []), { k: 'favour' }, { k: 'after', n: 10 }, ...(cash > 30 ? [{ k: 'now', n: 10 }] : [])]
      .filter(g => g.k !== want.k && !(g.k === 'stay' && value(pg, to).rob > 1)).map(g => [Math.min(1, t.yes - .3 + base[g.k] * (t.likes[g.k] ?? 1)) * held(g), g]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    return { val: val * (.5 + .5 * t.yes), want, pay };
  };
  /* a word in the right ear. The person I wrote down is in the other match */
  const whisper = (pg, to) => {
    const p = pg.me.pick, x = p && matchOf(pg.tonight, p); if (!x || p === 'you' || foeOf(pg.tonight, 'you') === p) return null; const foe = x.w === p ? x.l : x.w;
    if (pg.me.aim === 'receipt' && x.l === p && to === foe) return { val: .5 + B[foe].belief * .8 - B[foe].tight * .3, c: { k: 'plan', who: p, v: 'up', src: 'saw' } };
    if (pg.me.aim === 'shepherd' && x.w === p && to === p) { const up = pUp(pg, foe); return up > .45 ? { val: up, c: { k: 'plan', who: foe, v: 'up', src: 'saw' } } : null; }
    return null;
  };
  const spare = pg => pg.me.cash - (pg.day === 0 ? 0 : pg.day === 1 ? 5 : 30);
  const D = {
    morning(pg) { if (pg.day < 1) return {}; if (pg.me.aim === 'draw' && !pg.me.tape && pg.me.cash >= 40) return { buy: ['tape'] }; return {}; },
    approach(pg, { free, last }) {
      const l = free.map(to => { const b = best(pg, to), w = whisper(pg, to); return { to, b: w && w.val > (b?.val || 0) ? w : b }; }).filter(x => x.b && x.b.val > .12).sort((a, b) => b.b.val - a.b.val);
      const top = l[0] || (foeOf(pg.tonight, 'you') && free.includes(foeOf(pg.tonight, 'you')) ? { to: foeOf(pg.tonight, 'you') } : null); if (!top) return null;
      if (!last && B[top.to].crowded < B[top.to].word - .3) return { wait: true };
      return { to: top.to };
    },
    move(pg, { to, done, dealt }) {
      const m = matchOf(pg.tonight, 'you'), foe = m && foeOf(pg.tonight, 'you');
      if (!done.includes('ask')) return to === foe && B[to].plan > .5 ? { do: 'ask', q: 'plan' } : { do: 'ask', q: 'about', about: foe && foe !== to ? foe : SEATS.find(x => x !== 'you' && x !== to) };
      const w = whisper(pg, to); if (w && !done.includes('tell')) return { do: 'tell', claim: w.c };
      const b = best(pg, to); if (b && !done.includes('offer') && !dealt) { const g = b.pay.find(x => lines(pg, 'you', to).some(l => same(l, x))); if (g) return { do: 'offer', give: g, want: b.want }; }
      return null;
    },
    question: pg => ({ k: 'plan', who: 'you', v: matchOf(pg.tonight, 'you') ? (matchOf(pg.tonight, 'you').l === 'you' ? 'stay' : 'light') : 'straight', src: 'self' }),
    answer(pg, { from, give, want, asked }) {
      const m = matchOf(pg.tonight, 'you'), foe = m && foeOf(pg.tonight, 'you'), t = B[from];
      if (from === foe && !asked && t.plan > .5) return { ask: { q: 'plan' } };
      if (want.k === 'now' && want.n > 10 || want.k === 'after' && want.n > 10) return { no: 1 };
      if (want.k === 'stay' && value(pg, from).rob > 1) return { no: 1 };
      if (want.k === 'light' && pUp(pg, from) > .3 && give.k !== 'stay') return { no: 1 };
      if (want.k === 'bend') return give.k === 'now' && give.n >= 10 ? { yes: 1 } : { no: 1 };
      if (give.k === 'after' && t.pays < .7) return { no: 1 };
      return { yes: 1 };
    },
    counter: (pg, { give }) => (give.k === 'now' || give.k === 'after') && give.n > Math.max(10, spare(pg) / 2) ? { no: 1 } : { yes: 1 },
    told: () => null,
    card(pg) {
      const t = pg.tonight; if (t.ref === 'you') { const pr = wordsOf(pg.deals, pg.day, 'you').filter(s => s.term.k === 'bend').at(-1);
        return { lean: t.matches.map(x => { if (pr && [x.w, x.l].includes(pr.to)) return pr.to; const p = pg.me.pick; if (![x.w, x.l].includes(p)) return null; if (pg.me.aim === 'shepherd') return x.l === p ? p : null; return pg.me.aim === 'receipt' ? (x.w === p ? x.l : null) : null; }) }; }
      if (t.tin === 'you') return { take: 0 };
      const foe = foeOf(t, 'you'), m = matchOf(t, 'you'), v = value(pg, foe); let finish;
      if (m.l === 'you') finish = wantsUp(pg) ? 'up' : 'stay';
      else { const p = pUp(pg, foe); finish = pg.me.body.hands > 0 && v.hold > (1 - p) * v.light + p * v.robbed ? 'hold' : 'light'; }
      const give = pg.me.aim === 'lastrun' || pg.me.body.back > 1 || pg.me.bag.boots ? 'fall' : 'safe';
      return { give, treat: 'care', back: false, finish };
    },
    owed: () => true,
    night(pg) { const low = Math.min(...Object.values(pg.me.body)); return low === 0 && pg.me.cash >= 20 ? { place: 'bed' } : { place: 'car' }; },
    room: () => false, case: () => true
  };
  return q => D[q.ask](q.page, q);
}
/* one habit, every night, whoever it is */
export function habit(h) {
  const base = careful(beliefs('same', 1));
  return q => { const a = base(q); if (q.ask === 'card') Object.assign(a, h.card?.(q.page) || {}); if (h.alone && ['approach'].includes(q.ask)) return null; if (h.alone && q.ask === 'answer') return { no: 1 }; return h[q.ask] ? h[q.ask](q.page, q) : a; };
}
