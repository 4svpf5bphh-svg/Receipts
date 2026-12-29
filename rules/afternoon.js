import { boutOf } from './booker.js';
import { chance, pick } from './dice.js';
import { doctorAt } from './debts.js';
import { change, fit, log, nextScore, warm } from './state.js';
import { seats, TOURS, tourOf } from './table.js';
import { PLUS, plusDraw, plusOn, plusState, tourDay } from './plus.js';

const A = PLUS.matinee;
const afternoon = (S, id) => S.plus?.afternoons?.[id];
function roomForRepeat(S, id) {
  const pages = PLUS.pages;
  const studio = plusOn('tv') ? (TOURS.length - tourOf(S.show) + 1) * pages.studio : 0;
  const belt = plusOn('bag') ? pages.belt : 0;
  // Keep room for the remaining studio mornings and the two pages of a single belt encounter.
  let reserved = studio + belt;
  for (const e of S.log) {
    if (e.by !== id) continue;
    if (e.k === 'afternoon') reserved++;
    if (e.k === 'studio') reserved += e.mic ? pages.studio : 1;
  }
  return reserved < pages.limit;
}
export function openAfternoon(S, id) {
  if (!plusOn('afternoon') || S.stage !== 'town' || tourDay(S) !== PLUS.clock.afternoon) return;
  const p = S.people[id], b = boutOf(S, id);
  if (!b || p.out || p.away || p.body < A.fit) return;
  const bill = S.bills.filter(q => q.due <= S.show + A.ahead).sort((a, b) => a.due - b.due)[0];
  if (afternoon(S, id)?.seen) {
    if (p.cash >= A.pay && (!bill || p.cash >= bill.n)) return;
    // A repeat needs both the shortfall and another opening at the venue.
    if (!roomForRepeat(S, id) || !chance(plusDraw(S, A.salt ^ A.repeatSalt), A.repeat)) return;
  }
  const rng = plusDraw(S, A.salt), pool = seats(S).filter(x => ![id, b.a, b.b, b.third].includes(x) && fit(S, x) && !S.people[x].away);
  if (!pool.length) return;
  const withBelt = S.champ === id, who = pick(rng, pool), trouble = chance(rng, A.trouble);
  const state = ((plusState(S).afternoons ??= {})[id] ??= {});
  state.seen = true;
  S.plus.page = { kind: 'afternoon', back: 'town', show: S.show, tour: tourOf(S.show), who, withBelt, trouble,
    wage: withBelt ? A.champion : A.pay, ...(bill ? { bill: { ...bill } } : {}) };
  S.stage = 'plus';
}
export const afternoonChoices = () => [...Object.keys(A.answers), 'no'];
export function afternoonBody(S, id, k) {
  const body = nextScore(S.people[id], 'body', A.answers[k].body);
  return { body, doctor: body < doctorAt(S, id) };
}
export function afternoonAct(S, id, k, close) {
  const q = S.plus.page, fx = A.answers[k];
  if (!afternoonChoices().includes(k)) throw new Error('That’s not on the telephone');
  let cash = 0;
  if (fx) {
    for (const [stat, n] of Object.entries(fx)) change(S, id, stat, n);
    cash = q.wage;
    change(S, id, 'cash', cash);
    if (k === 'proper') warm(S, q.who, id, A.like);
    const time = Math.max(A.lateFloor, S.time - A.late);
    S.time = q.trouble ? Math.min(time, A.lateFloor) : time;
    const { body } = S.people[id];
    if (body < doctorAt(S, id)) q.back = 'doctor';
  }
  afternoon(S, id).result = { ...q, answer: k };
  log(S, { k: 'afternoon', by: id, answer: k, cash, late: !!fx, trouble: !!fx && q.trouble });
  close();
}
export const afternoonResult = (S, id) => plusOn('afternoon') && afternoon(S, id)?.result?.show === S.show
  ? afternoon(S, id).result : null;
