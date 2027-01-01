// Wild night pages: section 4 (bar and motel) and section 5 (Connie).
import { chance } from './dice.js';
import { npcs, partner, tourOf, WILD } from './table.js';
import { accuse, both, change, grudge, log, owe, oweFavour, receipt } from './state.js';
import { evidence, handle } from './dirt.js';
import { learn } from './stir.js';
import { applyFx, brawlOdds } from './wild-pages.js';

const rankOf = (S, x) => {
  if (x === S.champ) return -1;
  const i = S.line.findIndex(l => l.id === x);
  return i < 0 ? 99 : i;
};

function pickTip(S, id) {
  const fit = (x) => x && x !== id && x !== 'apollo' && S.people[x] && !S.people[x].out;
  for (const x of npcs(S)) {
    if (!fit(x)) continue;
    const a = S.people[x].agenda;
    if (['stop', 'receipt'].includes(a?.k) && fit(a.who) && a.who !== x) {
      return { k: 'agenda', who: x, agenda: a, other: a.who, kind: a.k };
    }
  }
  const dig = S.log.findLast(e => e.k === 'buried' && S.show - e.show <= 3 && fit(e.by) && fit(e.who) && e.by !== e.who);
  if (dig) return { k: 'dig', who: dig.by, on: dig.who, other: dig.who, kind: 'dig' };
  const rec = S.receipts.find(r => fit(r.by) && fit(r.on) && r.by !== r.on);
  if (rec) return { k: 'agenda', who: rec.by, agenda: { k: 'receipt', who: rec.on }, other: rec.on, kind: 'receipt' };
  return null;
}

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
  },
  connie1: {
    when: 'late', where: ['motel', 'bar'],
    setup(S) {
      if (tourOf(S.show) > 2) return null;
      return { weight: 1.5 };
    },
    choices(S, w, id) {
      const C = WILD.connie;
      return [
        { k: 'in', climber: true, cost: { word: C.in.word }, photoOdds: C.in.photo },
        { k: 'man', wild: true, odds: brawlOdds(S, id), win: C.man.win, lose: C.man.lose },
        { k: 'desk', safe: true }
      ];
    },
    resolve(S, w, c, id) {
      if (c.k === 'in') {
        applyFx(S, id, c.cost);
        const photo = chance(S.wild, c.photoOdds);
        if (photo) log(S, { k: 'photo', who: id });
        S.wild.connie = 'helped';
        S.wild.connieAt = S.show;
        return { photo };
      }
      if (c.k === 'man') {
        const lucky = chance(S.wild, c.odds);
        applyFx(S, id, lucky ? c.win : c.lose);
        S.wild.connie = 'helped';
        S.wild.connieAt = S.show;
        return { lucky };
      }
      S.wild.connie = 'refused';
      S.wild.connieAt = S.show;
      return {};
    }
  },
  connie2: {
    when: 'late', where: ['bar', 'motel', 'car'],
    setup(S, id) {
      if (S.wild?.connie !== 'helped' || S.show < (S.wild.connieAt || 0) + WILD.connie.gap) return null;
      const tour = tourOf(S.show);
      if (tour !== 2 && tour !== 3) return null;
      const photos = evidence(S).filter(e => e.k === 'photo' && e.who !== 'apollo' && e.who !== 'presidente');
      const mine = photos.some(e => e.who === id);
      const who = mine ? id : photos.map(e => e.who).sort((a, b) => rankOf(S, a) - rankOf(S, b))[0];
      return who ? { who, mine, weight: 2.2 } : null;
    },
    choices(S, w, id) {
      const C = WILD.connie;
      const loseCash = Math.min(S.people[id].cash, -C.talk.lose.cash);
      const lose = { over: C.talk.lose.over, ...(loseCash ? { cash: -loseCash } : {}) };
      return [
        { k: 'talk', wild: true, climber: true, odds: C.talk.odds, lose, mine: w.mine },
        { k: 'pay', need: C.pay, cost: { cash: -C.pay }, mine: w.mine },
        { k: 'out', safe: true, mine: w.mine }
      ];
    },
    resolve(S, w, c, id) {
      const takeFilm = () => {
        log(S, { k: 'sold', who: id, what: 'photo', subject: w.who, burned: true });
        if (!w.mine) handle(S, id, { k: 'photo', who: w.who });
      };
      if (c.k === 'talk') {
        const lucky = chance(S.wild, c.odds);
        if (lucky) takeFilm();
        else applyFx(S, id, c.lose);
        return { lucky };
      }
      if (c.k === 'pay') {
        applyFx(S, id, c.cost);
        S.wild.connieLoan = true;
        takeFilm();
        return {};
      }
      if (w.mine) log(S, { k: 'sold', who: id, what: 'photo', subject: id, burned: true });
      return {};
    }
  },
  connie3: {
    when: 'yard', counts: false,
    forced: (S) => S.show >= 19 && S.show !== 20 && !!S.wild?.connie,
    setup(S, id) {
      const helped = S.wild?.connie === 'helped';
      if (!helped) return { helped: false };
      const tip = pickTip(S, id);
      return { helped: true, loan: !!S.wild.connieLoan, ...(tip ? { tip, who: tip.who, other: tip.other } : {}) };
    },
    choices(S, w) {
      const C = WILD.connie;
      const cost = w.helped ? { ...C.helped, ...(w.loan ? { cash: C.pay } : {}) } : { ...C.refused };
      return [{ k: 'ok', safe: true, wild: true, climber: true, instant: true, cost }];
    },
    resolve(S, w, c, id) {
      applyFx(S, id, c.cost);
      if (w.helped && w.tip) learn(S, id, w.tip, 'connie', true);
      return {};
    }
  }
};
