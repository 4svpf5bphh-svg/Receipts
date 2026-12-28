// Wild night pages: section 4 (bar and motel) and section 5 (Connie).
import { chance } from './dice.js';
import { npcs, partner, tourOf, WILD } from './table.js';
import { accuse, both, change, grudge, log, owe, oweFavour, receipt } from './state.js';
import { handle } from './dirt.js';
import { applyFx, brawlOdds } from './wild-pages.js';

const rankOf = (S, x) => {
  if (x === S.champ) return -1;
  const i = S.line.findIndex(l => l.id === x);
  return i < 0 ? 99 : i;
};

export const EXTRA_PAGES = {
  fake: {
    when: 'late', where: ['bar'],
    setup(S, id) {
      const who = WILD.tough.find(x => x !== id && S.night.bar.includes(x) && S.people[x] && !S.people[x].out) || null;
      return { who, weight: 1.3 };
    },
    choices(S, w, id) {
      const F = WILD.fake, pay = S.people[id].cash >= F.drink ? F.drink : 0;
      const list = [{ k: 'hold', wild: true, odds: brawlOdds(S, id), win: F.win, lose: F.lose }];
      if (w.who) list.push({ k: 'tough', climber: true, owe: w.who });
      list.push({ k: 'drink', safe: true, climber: !w.who, cost: pay ? { cash: -pay } : {}, courtOdds: F.seen });
      return list;
    },
    resolve(S, w, c, id) {
      if (c.k === 'hold') {
        const lucky = chance(S.wild, c.odds);
        applyFx(S, id, lucky ? c.win : c.lose);
        return { lucky };
      }
      if (c.k === 'tough') { oweFavour(S, id, w.who, 'wild'); return {}; }
      applyFx(S, id, c.cost);
      const seen = chance(S.wild, c.courtOdds);
      if (seen) {
        const by = S.night.bar.find(x => x !== id && S.people[x]) || npcs(S).find(x => x !== id && !S.people[x].out) || npcs(S)[0];
        accuse(S, id, 'laughed', by, 2);
      }
      return { seen };
    }
  },
  hotelBill: {
    when: 'late', where: ['bar', 'motel'],
    setup(S) {
      const pool = WILD.hotel.who.filter(x => S.people[x] && !S.people[x].out && (S.night.motel.includes(x) || S.night.bar.includes(x)));
      if (!pool.length) return null;
      return { who: pool[(S.first + S.show) % pool.length], weight: 1 };
    },
    choices(S, w, id) {
      const H = WILD.hotel, flush = S.people[id].cash >= H.pay + 20;
      return [
        { k: 'pay', climber: flush, need: H.pay, cost: { cash: -H.pay, word: H.word }, owedCash: H.pay },
        { k: 'tell', climber: !flush, cost: { ...H.tell }, receipt: w.who },
        { k: 'window', safe: true, wild: true, cost: { ...H.win } }
      ];
    },
    resolve(S, w, c, id) {
      applyFx(S, id, c.cost);
      if (c.k === 'pay') owe(S, w.who, id, c.owedCash);
      if (c.k === 'tell') grudge(S, w.who, id, 'wild');
      return {};
    }
  },
  wrongDoor: {
    when: 'late', where: ['motel'],
    setup(S, id) {
      const pool = WILD.door.who.filter(x => S.people[x] && !S.people[x].out && S.night.motel.includes(x));
      if (!pool.length) return null;
      const who = pool.sort((a, b) => rankOf(S, a) - rankOf(S, b))[0];
      const other = npcs(S).find(x => x !== who && x !== id && x !== 'apollo' && !S.people[x].out) || npcs(S).find(x => x !== who);
      return { who, other, weight: 1.1 };
    },
    choices(S, w) {
      const D = WILD.door;
      return [
        { k: 'shut', safe: true, climber: true, odds: D.shut },
        { k: 'film', wild: true, need: D.film, cost: { cash: -D.film }, photo: w.who },
        { k: 'tell', receipt: w.who, logPhoto: w.who }
      ];
    },
    resolve(S, w, c, id) {
      if (c.k === 'shut') {
        const lucky = chance(S.wild, c.odds);
        if (lucky) oweFavour(S, w.who, id, 'wild');
        return { lucky };
      }
      if (c.k === 'film') {
        applyFx(S, id, c.cost);
        handle(S, id, { k: 'photo', who: w.who });
        return {};
      }
      const others = [w.other, ...npcs(S).filter(x => x !== w.who && x !== w.other && x !== id && !S.people[x].out)].filter(Boolean).slice(0, 2);
      for (const y of others) both(S, id, y, 1);
      grudge(S, w.who, id, 'wild');
      log(S, { k: 'photo', who: w.who });
      return {};
    }
  },
  snake: {
    when: 'late', where: ['motel'],
    setup(S) {
      if (tourOf(S.show) !== 3) return null;
      const who = S.night.motel.includes('dutch') && !S.people.dutch?.out ? 'dutch'
        : S.night.motel.find(x => S.people[x] && !S.people[x].out) || npcs(S).find(x => !S.people[x].out);
      return who ? { who, weight: 1.4 } : null;
    },
    choices() {
      const K = WILD.snake;
      return [
        { k: 'leave', safe: true, cost: { ...K.leave } },
        { k: 'bed', wild: true, climber: true, odds: K.odds, win: K.win, lose: K.lose },
        { k: 'desk', cost: { ...K.desk } }
      ];
    },
    resolve(S, w, c, id) {
      if (c.k === 'bed') {
        const lucky = chance(S.wild, c.odds);
        applyFx(S, id, lucky ? c.win : c.lose);
        return { lucky };
      }
      applyFx(S, id, c.cost);
      return {};
    }
  },
  cells: {
    when: 'late', where: ['bar', 'motel', 'car'],
    setup(S, id) {
      const cand = [...new Set([partner(S, id), S.champ, ...S.line.slice(0, 4).map(l => l.id)])];
      const who = cand.find(x => x && x !== id && x !== 'apollo' && S.people[x] && !S.people[x].out && S.night.bar.includes(x));
      return who ? { who, weight: 1.1 } : null;
    },
    choices(S, w, id) {
      const C = WILD.cells, champ = S.champ === w.who, flush = S.people[id].cash >= C.pay + 20 && partner(S, id) === w.who;
      return [
        { k: 'pay', wild: true, climber: flush, need: C.pay, cost: { cash: -C.pay }, favour: w.who },
        { k: 'booker', climber: !flush, cost: { office: C.booker.office }, themOffice: C.booker.them, receipt: w.who },
        { k: 'sleep', safe: true, champ, ...(champ ? { themBody: C.champ.body, themOffice: C.champ.office } : { themOut: true }), receipt: w.who }
      ];
    },
    resolve(S, w, c, id) {
      if (c.k === 'pay') {
        applyFx(S, id, c.cost);
        oweFavour(S, w.who, id, 'wild');
        return {};
      }
      if (c.k === 'booker') {
        applyFx(S, id, c.cost);
        change(S, w.who, 'office', c.themOffice);
        grudge(S, w.who, id, 'wild');
        return {};
      }
      const champ = S.champ === w.who;
      if (champ) {
        change(S, w.who, 'body', WILD.cells.champ.body);
        change(S, w.who, 'office', WILD.cells.champ.office);
      } else S.people[w.who].out = 2;
      grudge(S, w.who, id, 'wild');
      const r = receipt(S, w.who, id);
      if (r) r.weight = WILD.cells.weight;
      return { champ };
    }
  }
};
