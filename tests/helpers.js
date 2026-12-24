import { hash, pick } from '../rules/dice.js';
import { lines, valid } from '../rules/deals.js';
import { others } from '../rules/state.js';
import { open } from '../rules/receipts.js';
import { T } from '../rules/table.js';

export function anything(seed) {
  let attempts = 0;
  return (q) => {
    const pg = q.page,
      id = q.seat;
    const any = (xs, label) => pick(xs, hash([seed, pg.day, id, q.ask, q.to, q.rounds, label].join('|')));
    const coin = (label) => any([false, true], label);
    switch (q.ask) {
      case 'plea':
        return coin('plea');
      case 'defend':
        return any(['open', 'silent', { point: 0 }], 'defend');
      case 'bench':
      case 'testify':
        return coin('give') ? 0 : null;
      case 'sentence':
        return any(q.choices, 'sentence');
      case 'approach':
        return { wait: true };
      case 'room': {
        attempts = 0;
        const to = any([...q.available, null], 'visit');
        return to ? { to } : null;
      }
      case 'talk': {
        if (!attempts++) {
          if (coin('ask')) return { ask: { k: any(['case', 'plan', 'trust', 'aim'], 'question'), who: q.to } };
          if (coin('tell')) return { tell: { k: 'case', who: id, v: coin('packed'), src: 'say' } };
        }
        if (q.offer && coin('yes')) return { yes: true };
        if (q.rounds > T.counters || coin('leave')) return null;
        const terms = (x, y) =>
          lines(pg, x, y)
            .map((k) => [hash(pg.luck + '|' + x + k), k])
            .sort(([a], [b]) => a - b)
            .slice(0, any([1, 2], x))
            .map(([, k]) => k);
        const give = [],
          want = [];
        for (const k of terms(id, q.to)) if (valid(pg, id, q.to, [...give, k], want)) give.push(k);
        for (const k of terms(q.to, id)) if (valid(pg, id, q.to, give, [...want, k])) want.push(k);
        return { offer: { give, want } };
      }
      case 'officeList':
        return any([null, ...q.names.map((who) => ({ who, kind: coin('push') ? 'push' : 'bury' }))], 'word');
      case 'officeRequest':
      case 'slate':
        return coin(q.ask);
      case 'alignment':
        return any(['good', 'bad'], 'alignment');
      case 'turn':
        return any(['sorry', 'enjoy'], 'turn');
      case 'hat':
        return any(q.amounts, 'gift');
      case 'cupboard': {
        if (q.loan && coin('loan')) return { borrow: true };
        const item = any([null, ...q.shelf.filter((k) => !q.blocked[k])], 'buy');
        return item ? { item, tape: any(['slow', 'fast', 'nasty'], 'tape') } : null;
      }
      case 'mattress':
      case 'alley':
        return any([null, ...q.choices], q.ask);
      case 'card':
        if (q.jury)
          return { ...Object.fromEntries(Object.entries(q.allowed).map(([k, xs]) => [k, any(xs, k)])), jury: coin('jury') };
        return Object.fromEntries(Object.entries(q.allowed).map(([k, xs]) => [k, any(xs, k)]));
      case 'debt':
        return any([...others(id), 'hammer', ...(q.tin ? ['tin'] : [])], 'help');
      case 'help':
      case 'owed':
        return q.can && coin('pay');
      case 'night':
        return {
          office: q.office ? any([null, ...others(id)], 'office') : null,
          bed: any(Object.keys(q.prices), 'bed'),
          pack: q.pack && coin('pack'),
          look: coin('look'),
          vote: any(q.names, 'name') || null,
          pin: any([null, ...open(pg, id).keys()], 'pin')
        };
      case 'accuse':
        return { who: any([...q.names, null], 'accuse') };
      case 'home':
        return 'due' in q && coin('home');
      case 'names':
        return q.names ? { who: any(q.names, 'names') } : null;
      case 'mic':
        return any([{ kind: 'sell' }, ...others(id).map((who) => ({ kind: 'over', who })), ...q.targets.map((who) => ({ kind: 'shoot', who }))], 'mic');
      case 'rib':
        return any([null, ...others(id).map((who) => ({ who }))], 'rib');
      case 'boot':
        return any(['mine', 'theirs'], 'boot');
      case 'trouble':
        return { self: coin('self') };
      case 'fire':
        return { bring: coin('bring') };
      case 'scene':
        return { reply: any(T.life.scene[q.key].does.map((_, i) => i), 'reply') };
      case 'bar':
        return { show: coin('show') };
      case 'route':
      case 'dip':
        return coin(q.ask);
      case 'ring':
        return any([false, ...(q.can ? [true] : []), ...(q.bank ? ['bank'] : []), ...(q.sit ? ['sit'] : [])], 'ring');
      default:
        return null;
    }
  };
}
