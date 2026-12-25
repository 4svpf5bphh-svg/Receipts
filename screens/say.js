// Everything that you could say about something, true or not. The one that's so says that it is.
import { BIG, PARTS } from '../rules/table.js';
import { packedSeen, stories, troubles } from '../rules/record.js';
import { the, town } from '../story/calendar.js';
import { parts } from '../story/claims.js';
import { aimNames, named } from '../story/goals.js';
import { mine } from '../story/memory.js';
import { N, cap, he, him } from '../story/people.js';
import { page } from './app.js';
import { ask, people } from './steps.js';
import { mem } from './ui.js';

const so = 'That’s the truth';
const list = {
  night(pg, who) {
    const own = who === 'you',
      asked = pg.me.asked ? pg.me.first || pg.me.night : 0,
      heard = stories(pg, who).findLast((s) => s.to === 'you');
    const real = own ? asked : heard?.v;
    return [...BIG.map((d) => ({ v: { v: d }, t: cap(the(d)), hint: d === real ? (own ? so : 'That’s what ' + he(who) + ' told you') : town(d) })), { v: { v: 0 }, t: own ? 'He never asked me' : 'That ' + he(who) + ' was never asked', hint: real === 0 ? so : '' }].map((o) => ({ ...o, v: { ...o.v, ...(own ? {} : { from: 'you' }) } }));
  },
  signed: (pg, who) => (who === 'you' ? [{ v: { v: true }, t: 'I signed', hint: pg.me.signed ? so : '' }, { v: { v: false }, t: 'I didn’t sign', hint: pg.me.signed ? '' : so }] : [{ v: { v: true }, t: 'I think that ' + he(who) + ' signed' }, { v: { v: false }, t: 'I don’t think that ' + he(who) + ' signed' }]),
  sore: (pg) => PARTS.map((k) => ({ v: { v: k }, t: 'My ' + parts[k], hint: pg.me.body[k] ? so : '' })),
  case(pg, who) {
    if (who === 'you') return [{ v: { v: false }, t: 'It isn’t packed', hint: pg.me.packed ? '' : so }, { v: { k: 'locks', v: true }, t: 'She’s changed the locks', hint: pg.me.locks ? so : 'So it’s always packed' }, { v: { v: true }, t: 'It’s packed', hint: pg.me.packed ? so : '' }];
    const seen = packedSeen(pg, who);
    return [{ v: { v: true }, t: 'I’ve seen it, and it’s packed', hint: seen?.packed ? so : '' }, { v: { v: false }, t: 'I’ve seen it, and it isn’t packed', hint: seen && !seen.packed ? so : '' }];
  },
  aim: (pg) => Object.entries(aimNames).map(([k, t]) => ({ v: { v: k }, t, hint: pg.me.aim === k ? so : '' })).sort((a, b) => Number(!!b.hint) - Number(!!a.hint)),
  plan: () => [{ v: { v: 'stay' }, t: 'I’ll do as I’m told' }, { v: { v: 'up' }, t: 'I’m getting up' }],
  trust: (pg, who) => [{ v: { v: true }, t: 'I’d get in a car with ' + him(who) }, { v: { v: false }, t: 'I wouldn’t get in a car with ' + him(who) }],
  short: () => [{ v: { v: true }, t: 'I can’t pay him' }, { v: { v: false }, t: 'I can pay him' }],
  took: (pg) => [{ v: { v: false }, t: 'I haven’t touched it', hint: pg.me.tinDebt ? '' : so }, { v: { v: true }, t: 'I’ve had some out of it', hint: pg.me.tinDebt ? so : '' }],
  blame(pg, who, to, key) {
    const e = troubles(pg).find((x) => x.key === key);
    return [{ v: { v: 'nobody', who: e.near[0] }, t: 'Nobody meant it' }, ...e.near.map((id) => ({ v: { v: id, who: id }, t: id === 'you' ? 'That was me, and I meant it' : N(id) + ' meant it' })), { v: 'else', t: 'It was somebody else' }];
  }
};
const known = (pg, k, who) => (k === 'night' ? stories(pg, who).some((s) => s.to === 'you') : k === 'case' ? !!packedSeen(pg, who) : k === 'signed');
// c is the whole claim by the time that it gets to done. asked: somebody has asked you, so you can say that you don't know.
export function choose(s) {
  const { k, who = 'you', to, key, h, back, done, foot = '', acts = {}, label, more = '' } = s;
  const pg = page();
  const dunno = { night: 'That ' + he(who) + ' hasn’t told me', signed: 'I don’t know', case: 'I haven’t seen in it' }[k];
  if (k === 'means') return people({ h, back, label, more, ids: pg.here.filter((x) => x !== 'you' && x !== to), done: (id) => done({ k, who: id, v: to }), foot, acts });
  const out = (v) => {
    const c = { k, who, ...(key != null ? { key } : {}), ...v };
    const again = () => choose(s);
    if (v === 'else') return people({ h: 'Who meant it?', back: again, ids: pg.cast.filter((x) => x !== 'you' && x !== to), done: (id) => done({ k, who: id, v: id, key }) });
    if (c.k === 'aim' && named(c.v)) return people({ h: aimNames[c.v] + '. Who’s it about?', back: again, ids: pg.cast.filter((x) => x !== 'you'), line: (id) => (pg.me.aim === c.v && pg.me.pick === id ? so : ''), done: (id) => done({ ...c, pick: id }) });
    done(c);
  };
  const before = ['night', 'signed', 'case', 'took', 'aim'].includes(k) ? mem(mine(pg, k, who), 'You’ve already said…') : '';
  ask({ h, back, label, more: more + before, options: [...list[k](pg, who, to, key), ...(s.asked && who !== 'you' && dunno ? [{ v: { k: 'dunno', v: k, from: undefined }, t: dunno, hint: known(pg, k, who) ? '' : so }] : [])], done: out, foot, acts, cls: ['night', 'sore'].includes(k) ? 'two' : '' });
}
