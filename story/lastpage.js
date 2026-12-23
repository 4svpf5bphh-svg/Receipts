// The last page. Everything that was hidden, in order. This is the only file in story/ that is given the truth.
import { WHO, cap, fill } from './people.js';
import { theyWill, recall, AIM_SAID } from './said.js';
import { dayName } from './remember.js';
import { sides } from '../rules/deals.js';
import { truthOf } from '../rules/talk.js';
import { AIMS, BURDENS } from './start.js';
import { record } from './record.js';
import { SHOWS } from '../rules/table.js';

const N = id => WHO[id].n, C = id => cap(N(id)), to = (t, x) => x === 'you' ? theyWill(t) : theyWill(t).replace(/\byou\b/, WHO[x].him).replace(/\byour\b/, WHO[x].his), was = x => x === 'you' ? 'were' : 'was';
const aimLine = p => fill(AIM_SAID[p.aim], { X: p.id, P: p.pick }).replace(/^./, m => m.toLowerCase());

const heard = c => { const r = recall(c.c), P = WHO[c.by]; return `${C(c.by)} told ${N(c.to)} that ${c.c.k === 'plan' ? (c.c.who === c.by ? P.he : N(c.c.who)) + ' ' : ''}${c.to === 'you' ? r : r.replace('cover you', `cover ${WHO[c.to].him}`).replace('hold you', `hold ${WHO[c.to].him}`)}.`; };

export function lastPage(S) {
  const out = [];
  const E = S.over, others = S.seats.filter(p => p.id !== 'you');
  out.push(['What they came for', others.map(p => { const o = E.seats[p.id]; return `${N(p.id)} ${aimLine(p)}. ${o.got ? cap(WHO[p.id].he) + ' got it.' : cap(WHO[p.id].he) + ' didn\'t get it.'}`; })]);
  SHOWS.forEach((_, d) => {
    const l = [];
    for (const x of S.deals.filter(x => x.day === d)) for (const s of sides(x)) {
      const f = x.fate[s.from]; if (!f || f === 'void') continue; const t = S.secret.find(q => q.k === 'word' && q.day === d && q.from === s.from && q.to === s.to);
      if (f === 'broken') l.push([s.from === 'you' || s.to === 'you' ? 0 : 2, `${C(s.from)} told ${N(s.to)} that ${WHO[s.from].he} would ${to(s.term, s.to)}, and didn't.`]);
      if (f === 'unknown') l.push([0, `${C(s.from)} promised ${N(s.to)} to stay down, and was held down anyway. ${cap(WHO[s.from].he)} ${t.kept ? 'would have stayed there.' : `${was(s.from)} trying to get up.`}`]);
      if (f === 'kept' && (s.from === 'you' || s.to === 'you')) l.push([1, `${C(s.from)} told ${N(s.to)} that ${WHO[s.from].he} would ${to(s.term, s.to)}, and did.`]);
    }
    for (const x of S.secret.filter(x => x.day === d)) {
      if (x.k === 'finish' && x.hold && !S.deals.some(q => q.day === d && [q.a, q.b].includes(x.l) && q.fate[x.l] === 'unknown')) l.push([x.w === 'you' || x.l === 'you' ? 0 : 3, `${C(x.w)} held ${N(x.l)} down. ${x.up ? `${cap(WHO[x.l].he)} ${was(x.l)} trying to get up.` : `${cap(WHO[x.l].he)} would have stayed there.`}`]);
      if (x.k === 'took') l.push([1, `${C(x.who)} took $${x.n} from the tin.${x.lost ? ' That is what cost you the town.' : ''}`]);
    }
    for (const c of (S.said || []).filter(c => c.day === d && (c.to === 'you' || c.by === 'you'))) {
      if (truthOf(S, c) === false) l.push([0.5, `${heard(c)} It wasn't true.`]);
    }
    const ref = S.log.find(e => e.k === 'board' && e.day === d)?.ref;
    for (const m of S.log.filter(e => e.k === 'match' && e.day === d && e.lean)) l.push([ref === 'you' ? 1 : 2.5, `${C(ref)} bent the count for ${N(m.lean)}, against ${N(m.lean === m.w ? m.l : m.w)}.`]);
    if (l.length) out.push([dayName(d), l.sort((a, b) => a[0] - b[0]).map(x => x[1])]);
  });
  const open = S.receipts.filter(r => r.open && (r.on === 'you' || r.by === 'you')).map(r => `${C(r.by)} still ${r.by === 'you' ? 'have' : 'has'} a receipt on ${N(r.on)}.`);
  if (open.length) out.push(['Receipts that nobody has settled', [...new Set(open)]]);
  return out;
}
export function asText(S, name, trail, code) {
  const E = S.over.seats.you, me = S.seats[0], did = record(trail, S), told = d => (S.said || []).filter(c => c.day === d && c.to === 'you' && recall(c.c)).map(c => `${heard(c)} ${{ true: 'True.', false: 'Not true.' }[truthOf(S, c)] || 'Nobody can say.'}`);
  return [`RECEIPTS, three nights, as ${name}. ${AIMS[me.aim].n}${me.pick ? ` (${N(me.pick)})` : ''}. Tour ${S.seed}.`, `Burden: ${BURDENS[me.burden].n}.`, E.wins ? (E.clean ? 'Won, and got out clean.' : 'Won.') : 'Did not win.', `Towns kept: ${S.over.towns} of 3. Got what I came for: ${E.got ? 'yes' : 'no'}. Paid what I owed: ${E.paid ? 'yes' : 'no'}. Money left: $${me.cash}.`, '',
    ...did.flatMap((l, d) => [`WHAT I DID ON ${dayName(d).toUpperCase()}`, ...[...l, ...told(d)].map(x => '- ' + x), '']), 'WHAT WAS TRUE', '',
    ...lastPage(S).flatMap(([h, l]) => [h.toUpperCase(), ...l.map(x => '- ' + x), '']), `Replay code: ${code}`].join('\n');
}
