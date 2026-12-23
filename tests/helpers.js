// A person who presses anything that they are allowed to press.
import { hash } from '../rules/dice.js';
import { lines, sane } from '../rules/deals.js';
import { matchOf } from '../rules/state.js';
export function anything(seed) {
  let n = 0; const d = () => hash(`any|${seed}|${n++}`), any = l => l[Math.floor(d() * l.length)];
  return ({ ask, page: pg, ...q }) => {
    const term = (a, b) => any(lines(a === 'you' ? pg : { ...pg, me: { ...pg.me, id: null } }, a, b)), m = matchOf(pg.tonight || { matches: [] }, pg.me.id);
    switch (ask) {
      case 'morning': return { buy: any([[], ['boots'], ['tape'], ['razor'], ['razor', 'boots']]) };
      case 'approach': return any([null, { wait: true }, { to: any(q.free) }, { to: any(q.free) }, { to: any(q.free) }]);
      case 'move': { const give = term('you', q.to), want = term(q.to, 'you'), third = any(pg.seats.map(s => s.id).filter(x => x !== q.to && x !== 'you'));
        return any([{ do: 'ask', q: 'plan' }, { do: 'ask', q: 'about', about: third }, sane(give, want) ? { do: 'offer', give, want } : null, sane(give, want) ? { do: 'offer', give, want } : null, { do: 'tell', claim: { k: 'plan', who: third, v: any(['up', 'hold']), src: 'saw' } }, { do: 'tell', claim: { k: 'did', who: third, v: 'took', src: 'saw' } }, { do: 'leave' }]); }
      case 'answer': { const g = term(q.from, 'you'); return any([{ yes: true }, { yes: true }, { no: true }, { ask: { q: 'plan' } }, sane(g, q.want) ? { counter: { give: g } } : { no: true }]); }
      case 'question': return any([null, { k: 'plan', who: 'you', v: m ? any(m.l === 'you' ? ['stay', 'up'] : ['light', 'hold']) : 'straight', src: 'self' }]);
      case 'counter': case 'owed': case 'room': case 'case': return ask === 'counter' ? any([{ yes: true }, { no: true }]) : any([true, false]);
      case 'card': return { give: any(['safe', 'fall', 'colour']), treat: any(['care', 'sandbag', 'potato']), back: any([true, false]), finish: any(m?.l === 'you' ? ['stay', 'up'] : ['light', 'hold']), lean: pg.tonight.matches.map(x => any([null, x.w, x.l])), take: any([0, 20, 40]) };
      case 'night': return any([{ place: 'bed' }, { place: 'car' }, { place: 'half', with: any(pg.seats.map(s => s.id).filter(x => x !== 'you')), or: any(['bed', 'car']) }]);
      default: return null;
    }
  };
}
