import { hash } from '../rules/dice.js';
import { BIG, PARTS, T, AIMS } from '../rules/table.js';
import { cardFor } from '../rules/day.js';
import { lines } from '../rules/deals.js';
import { WHY } from '../rules/after.js';
import { charges } from '../rules/court.js';
import { Table } from '../table/table.js';

// Somebody who does anything that they're allowed to do, for no reason at all. Good for finding holes.
export function wild(salt = '') {
  return (pg, q) => {
    let n = 0;
    const roll = () => hash([salt, pg.luck, pg.id, q.ask, q.id ?? '', pg.log.length, pg.today?.left ?? '', JSON.stringify(pg.today?.said ?? ''), n++].join('|')),
      pick = (list) => list[Math.floor(roll() * list.length)],
      yes = (p = 0.5) => roll() < p,
      others = pg.here.filter((x) => x !== pg.id);
    const claim = (who = pick([...others, pg.id])) => {
      const seen = pg.log.filter((e) => e.k === 'trouble');
      const k = pick(['night', 'signed', 'sore', 'case', 'aim', 'trust', 'short', 'means', 'blame', 'plan']);
      const v = { night: () => pick([0, ...BIG]), signed: () => yes(), sore: () => pick(PARTS), case: () => yes(), aim: () => pick(AIMS), trust: () => yes(), short: () => yes(), means: () => pick(others), blame: () => pick(others), plan: () => pick(['stay', 'up']) }[k]();
      return { k, who, v, ...(k === 'blame' && seen.length ? { key: pick(seen).key } : {}) };
    };
    const terms = (a, b) => {
      const list = lines(pg, a, b);
      return yes(0.8) && list.length ? [pick(list)] : [];
    };
    const card = () => Object.fromEntries(Object.entries(cardFor(pg)).map(([k, list]) => [k, k === 'go' ? yes(0.93) : pick(list)]));
    switch (q.ask) {
      case 'day': {
        if (yes(0.2)) return { card: card() };
        const to = pick(others);
        return pick([
          () => ({ to, ask: { k: 'night', who: to } }),
          () => ({ to, tell: claim() }),
          () => ({ to, offer: { give: terms(pg.id, to), want: terms(to, pg.id) } }),
          () => ({ to: pg.has.tin, loan: pick(T.borrow) }),
          () => ({ to: pg.has.tin, back: 10 }),
          () => ({ office: pick(['sign', 'borrow', 'pay']) }),
          () => ({ dip: pick([-10, 10, 20, 40]) }),
          () => ({ light: 20 }),
          () => ({ buy: pick(['boots', 'tape', 'robe', 'pictures', 'razor', 'cigars', 'coins', 'padlock', 'case', 'camera']), to: yes(0.3) ? to : undefined }),
          () => ({ alley: true }),
          () => ({ own: yes(0.1) }),
          () => ({ listen: [pick(others), pick(others)] }),
          () => ({ card: card() })
        ])();
      }
      case 'office':
        return { sign: yes(0.3) };
      case 'favour':
        return { yes: yes() };
      case 'question':
        return yes(0.8) ? { say: { ...claim(q.who), ...(q.k === 'night' ? { k: 'night', v: pick([0, ...BIG]) } : {}) } } : {};
      case 'offer':
        return yes() ? { yes: true } : { offer: { give: terms(pg.id, q.from), want: terms(q.from, pg.id) } };
      case 'loan':
        return { yes: yes(), written: yes() };
      case 'date':
        return { day: pick(q.nights) };
      case 'own':
        return { own: yes(0.3) };
      case 'names':
        return q.pairs.length ? { pair: Math.floor(roll() * q.pairs.length), who: pick(others) } : { who: pick(others) };
      case 'count': {
        const bank = yes();
        const who = pick(others);
        return { bank, why: pick(WHY[bank ? 'yes' : 'no']), tin: pick(q.able), shirt: q.shirt ? pick(q.shirt) : null, pay: q.owes.map(() => yes()), ...(q.sue && yes(0.25) ? { sue: { who, charge: pick(charges(pg, who)) } } : {}) };
      }
      case 'plead':
        return { plea: pick(['own', 'deny', 'point']), point: pick(q.points) };
      case 'witness':
        return { fact: q.facts.length && yes() ? Math.floor(roll() * q.facts.length) : null };
      case 'jury':
        return { guilty: yes() };
      case 'sentence':
        return { what: pick(q.choices) };
      case 'cars':
        return { want: yes(0.8) ? [pick(q.free), pick(q.free)] : [], alone: yes(0.2) };
      case 'garage':
        return { does: q.checks.open && Object.values(q.checks).every(Boolean) ? 'ring' : pick(['in', 'in', 'in', 'wait', 'wait', 'leave', 'break', 'ring']) };
      case 'motel':
        return { bed: pick(q.beds), pack: pick([true, false, undefined]), call: q.call.length && yes(0.1) ? pick(q.call) : null, home: q.home && yes(0.3) };
    }
  };
}
export const table = (seed, more = {}) => new Table({ seed, brain: wild(), standin: wild('stand'), ...more });
