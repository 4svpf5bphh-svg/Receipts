// "You remember..." The game does the remembering. It says what you were told and by whom, and never whether it is so.
import { WHO, cap } from './people.js';
import { recall, theyWill, iWill } from './said.js';
import { sight } from './notice.js';
import { wordsOf } from '../rules/deals.js';
import { TOWNS } from './start.js';
import { SHOWS } from '../rules/table.js';

export const dayName = d => TOWNS[SHOWS[d].id].d;
const when = (pg, d) => d === pg.day ? 'today' : `on ${dayName(d)}`, N = id => WHO[id].n;
const lower = s => /^(I|I'|\$)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);

/* everything that you know about one person, most useful first: [weight, words, day] */
function known(pg, who) {
  const out = [], me = pg.me.id, X = N(who), P = WHO[who], add = (w, t, d) => out.push([w + (d === pg.day ? 2 : 0), cap(t), d]);
  for (const e of pg.log) {
    if (e.k === 'word' && e.from === who && e.to === me && e.fate === 'broken') add(8, `${when(pg, e.day)}, ${X} gave you ${P.his} word that ${P.he} would ${theyWill(e.term)}. ${cap(P.he)} didn't.`, e.day);
    if (e.k === 'word' && e.from === who && e.to === me && e.fate === 'kept') add(5, `${when(pg, e.day)}, ${X} said that ${P.he} would ${theyWill(e.term)}, and ${P.he} did.`, e.day);
    if (e.k === 'word' && e.from === who && e.to === me && e.fate === 'unknown') add(5, `${when(pg, e.day)}, ${X} said that ${P.he} would stay down. You held on, so you don't know if ${P.he} would have.`, e.day);
    if (e.k === 'word' && e.from === me && e.to === who && e.fate === 'broken') add(7, `${when(pg, e.day)}, you gave ${X} your word that you would ${theyWill(e.term).replace('you', P.him)}, and you didn't.`, e.day);
    if (e.k === 'ring' && e.treat[who] === 'potato' && e.treat[me]) add(6, `${when(pg, e.day)}, ${X} hit you for real.`, e.day);
    if (e.k === 'match' && e.robbed && e.win === who && e.l !== me && e.w !== me) add(5, `${when(pg, e.day)}, ${X} got up on ${N(e.w)}, and won a match that ${P.he} was printed to lose.`, e.day);
    if (e.k === 'match' && e.hold && e.w === who && e.l !== me) add(4, `${when(pg, e.day)}, ${X} held ${N(e.l)} down.`, e.day);
    if (e.k === 'stubs' && e.who === who) add(7, `Rev gave you the ticket stubs. ${X} took $${e.n} from the tin.`, e.day);
    if (e.k === 'claim' && e.to === me && e.c.who === who && recall(e.c)) add(e.by === who ? 6 : 6.5, `${when(pg, e.day)}, ${e.by === who ? X : N(e.by)} told you that ${e.by === who ? P.he + ' ' : e.c.k === 'plan' ? P.he + ' ' : ''}${recall(e.c)}.`, e.day);
    if (e.k === 'heard' && e.from === who) add(6, `${when(pg, e.day)}, you heard ${X} say to ${e.to === who ? 'somebody' : N(e.to)}: "${iWill(e.term).replace(/you\b/g, 'you')}."`, e.day);
    if (e.k === 'aim' && e.who === who) add(9, `You looked in ${X}'s case. ${cap(recall({ k: 'aim', who, v: e.aim, pick: e.pick }))}.`, e.day);
    if (e.k === 'sight' && e.who === who) add(e.sight.k === 'aim' ? 5.5 : 3, `${e.day === pg.day ? '' : `${dayName(e.day)}: `}${sight(e.sight)}`, e.day);
    if (e.k === 'moved' && e.by === who) add(6, `${when(pg, e.day)}, somebody had been in your case. You were sharing with ${X}.`, e.day);
  }
  return out;
}
/* what was agreed between the two of you today, and who has been to see them since */
export function standingDeal(pg, who) {
  const me = pg.me.id, X = N(who), d = pg.deals.find(d => d.day === pg.day && (d.a === who || d.b === who)); if (!d) return [];
  const mine = d.a === me ? d.give : d.want, theirs = d.a === me ? d.want : d.give, word = wordsOf([d], pg.day, who).length, out = [];
  out.push(word ? `${X} has given you ${WHO[who].his} word that ${WHO[who].he} will ${theyWill(theirs)}.` : `${X} ${{ now: `gave you $${theirs.n}`, tear: 'tore up a receipt', callin: 'called in a favour' }[theirs.k]}.`);
  if (['stay', 'light', 'care', 'bend', 'straight', 'after', 'favour'].includes(mine.k)) out.push(`You said, "${iWill(mine)}."`);
  const since = pg.log.filter(e => e.k === 'met' && e.day === pg.day && e.i > d.at && [e.a, e.b].includes(who) && ![e.a, e.b].includes(me)).map(e => N(e.a === who ? e.b : e.a));
  if (since.length) out.push(`Since then, ${[...new Set(since)].join(' and ')} ${new Set(since).size > 1 ? 'have' : 'has'} been in a room with ${WHO[who].him}, with the door shut.`);
  return out;
}
export function remember(pg, who, n = 3, not = []) {
  const deal = standingDeal(pg, who), l = known(pg, who).filter(x => !not.includes(x[1])).sort((a, b) => b[0] - a[0] || b[2] - a[2]).map(x => x[1]);
  return [...deal, ...[...new Set(l)].slice(0, Math.max(1, n - deal.length))];
}
/* one line about somebody, for the list of who is about */
export const oneLine = (pg, who) => known(pg, who).sort((a, b) => b[0] - a[0])[0]?.[1];
/* the diary: all of it, by day */
export const diary = pg => { const all = Object.keys(WHO).filter(x => x !== 'you' && x !== 'me').flatMap(w => known(pg, w)); return [...Array(pg.day + 1).keys()].reverse().map(d => [dayName(d), [...new Set(all.filter(x => x[2] === d).map(x => x[1]))]]).filter(x => x[1].length); };
