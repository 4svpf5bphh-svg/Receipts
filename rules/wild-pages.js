// Wild night pages registry. Every number comes from WILD in rules/table.js.
import { chance, clamp } from './dice.js';
import { BURNOUT, npcs, partner, SHOWS, tourOf, WILD, YEAR } from './table.js';
import { accuse, both, change, even, fit, grudge, log, oweFavour, receipt, warm } from './state.js';

export const PAGES = {};

export const brawlOdds = (S, id) =>
  clamp(WILD.brawl.base + S.people[id].body * WILD.brawl.body, WILD.brawl.min, WILD.brawl.max);

export function applyFx(S, id, fx = {}) {
  for (const k of ['over', 'office', 'word', 'body', 'burn', 'cash']) if (fx[k]) change(S, id, k, fx[k]);
}

const roomStep = (S) => WILD.room.steps[Math.min(S.wild?.rooms || 0, WILD.room.steps.length - 1)];
const okHost = (S, x) => !!S.people[x] && !S.people[x].out && S.champ !== x && !Object.values(S.people[x].hurt).some(Boolean);

function roomSetup(tour) {
  return (S, id) => {
    if (tourOf(S.show) !== tour) return null;
    let who = null;
    if (tour === 1) { if (S.people.silk?.out) return null; who = 'silk'; }
    if (tour === 2) { if (S.people.dutch?.out) return null; who = 'dutch'; }
    if (tour === 4) {
      who = okHost(S, 'chip') ? 'chip' : okHost(S, 'colt') ? 'colt' : null;
      if (!who) return null;
    }
    const weight = S.people[id].burn >= BURNOUT.frayed.at ? 2 : 1;
    const pillsLine = S.burden === 'pills' && !S.wild?.pillsLine;
    return { who, tour, weight, ...(pillsLine ? { pillsLine: true } : {}) };
  };
}
function roomChoices(S, w, id) {
  const step = roomStep(S), autumn = w.tour === 4;
  const missShow = S.show < YEAR - 1 ? step.wake : 0;
  const join = {
    k: 'in', wild: true,
    climber: S.people[id].burn >= BURNOUT.frayed.at && !missShow,
    cost: { body: step.body ?? WILD.room.body, burn: step.burn },
    owe: step.owe, missShow
  };
  const mid = autumn
    ? { k: 'sit', climber: true, cost: { ...WILD.room.sit }, favour: w.who }
    : { k: 'one', climber: true, cost: { ...WILD.room.one }, drink: S.burden === 'drink' };
  const shut = {
    k: 'shut', safe: true,
    ...(w.tour <= 2 ? { like: -1 } : {}),
    ...(autumn && S.champ !== w.who ? { hospitalOdds: WILD.room.hospital } : {})
  };
  return [join, mid, shut];
}
function roomResolve(S, w, c, id) {
  const R = WILD.room;
  if (c.k === 'in') {
    const first = !S.wild.rooms;
    S.wild.rooms++;
    change(S, id, 'body', c.cost.body);
    change(S, id, 'burn', c.cost.burn);
    for (let i = 0; i < c.owe.length; i++) S.wild.owe[i] = (S.wild.owe[i] || 0) + c.owe[i];
    if (c.missShow) S.wild.wake = c.missShow;
    let photo = false, packet = false;
    if (w.tour !== 4 && chance(S.wild, R.photo)) {
      log(S, { k: 'photo', who: id });
      photo = true;
    } else if (chance(S.wild, R.packet)) {
      S.people[id].packet = S.show;
      S.people[id].packetKind = 'wild';
      packet = true;
    }
    return { first, photo, packet };
  }
  if (c.k === 'one') {
    change(S, id, 'burn', c.cost.burn);
    change(S, id, 'word', c.cost.word);
    return { drink: !!c.drink };
  }
  if (c.k === 'sit') {
    change(S, id, 'burn', c.cost.burn);
    change(S, id, 'word', c.cost.word);
    oweFavour(S, w.who, id, 'room');
    S.wild.satWith = w.who;
    return {};
  }
  S.wild.shut = (S.wild.shut || 0) + 1;
  if (w.tour <= 2 && w.who) warm(S, w.who, id, -1);
  if (w.tour === 4) {
    const hospital = S.champ !== w.who && chance(S.wild, R.hospital);
    if (hospital) S.people[w.who].out = 2;
    return { hospital };
  }
  return {};
}
for (const tour of [1, 2, 3, 4]) {
  PAGES['room' + tour] = {
    when: 'late', where: ['motel', 'bar'],
    setup: roomSetup(tour), choices: roomChoices, resolve: roomResolve
  };
}

PAGES.carMan = {
  when: 'yard',
  setup(S, id) {
    const p = S.people[id];
    if (p.side !== 'heel') return null;
    const won = S.results.some(r => r.show === S.show && r.winner === id);
    if (!won && p.over < WILD.carMan.over) return null;
    const mate = partner(S, id);
    const who = mate && fit(S, mate) ? mate : null;
    return { who, weight: 1 };
  },
  choices(S, w, id) {
    const C = WILD.carMan;
    const list = [{ k: 'hit', wild: true, odds: brawlOdds(S, id), win: C.hit.win, lose: C.hit.lose }];
    if (w.who) {
      const tough = WILD.tough.includes(w.who);
      list.push({
        k: 'mate', climber: tough, tough,
        ...(tough ? { owe: w.who } : { mateBody: C.mate.body, receiptOdds: C.mate.receipt })
      });
    }
    list.push({ k: 'wait', safe: true, climber: !w.who || !WILD.tough.includes(w.who), cost: { ...C.wait } });
    return list;
  },
  resolve(S, w, c, id) {
    if (c.k === 'hit') {
      const lucky = chance(S.wild, c.odds);
      applyFx(S, id, lucky ? c.win : c.lose);
      return { lucky };
    }
    if (c.k === 'mate') {
      if (c.tough) {
        oweFavour(S, id, w.who, 'wild');
        return { tough: true };
      }
      change(S, w.who, 'body', c.mateBody);
      const gotReceipt = chance(S.wild, c.receiptOdds);
      if (gotReceipt) grudge(S, w.who, id, 'wild');
      return { tough: false, receipt: gotReceipt };
    }
    applyFx(S, id, c.cost);
    return {};
  }
};

PAGES.carCrowd = {
  when: 'yard',
  setup(S, id) {
    if (S.people[id].side !== 'heel' || !WILD.carCrowd.towns.includes(SHOWS[S.show - 1].town)) return null;
    return { weight: 1.4 };
  },
  choices(S) {
    const C = WILD.carCrowd;
    return [
      { k: 'pay', climber: true, need: C.pay, cost: { cash: -C.pay } },
      { k: 'drive', wild: true, odds: C.drive.odds, win: { over: C.drive.over }, loseBill: C.drive.bill, due: C.drive.due },
      { k: 'sit', safe: true, cost: { ...C.sit } }
    ];
  },
  resolve(S, w, c, id) {
    if (c.k === 'pay') {
      applyFx(S, id, c.cost);
      return {};
    }
    if (c.k === 'drive') {
      const lucky = chance(S.wild, c.odds);
      if (lucky) applyFx(S, id, c.win);
      else S.bills.push({ who: 'glass', n: c.loseBill, due: S.show + c.due, i: 0 });
      return { lucky };
    }
    applyFx(S, id, c.cost);
    return {};
  }
};

const heldPay = (S, id) => Math.max(0, Math.min(S.people[id].cash, S.pay?.total || 0));

PAGES.gunBonnet = {
  when: 'yard',
  setup(S, id) {
    const G = WILD.gun;
    if (S.wild?.gun || S.show < G.from || S.show > G.to) return null;
    for (const x of G.who) {
      if (!S.people[x] || S.people[x].out || S.like[x][id] > G.like) continue;
      const r = receipt(S, x, id);
      if (r && r.show && S.show - r.show >= G.age && SHOWS[r.show - 1]) {
        return { who: x, town: SHOWS[r.show - 1].town, age: S.show - r.show, moneyWhy: ['money', 'favour', 'lie'].includes(r.why), weight: 3 };
      }
    }
    return null;
  },
  choices(S, w, id) {
    const B = WILD.gun.bonnet, pay = heldPay(S, id);
    const lose = S.people[id].cash >= B.car ? { cash: -B.car, burn: B.burn } : { body: B.body, burn: B.burn };
    return [
      { k: 'pay', climber: pay > 0 && pay <= 35, off: pay <= 0, cost: pay ? { cash: -pay } : {}, settles: w.who },
      { k: 'say', safe: true, climber: pay <= 0 || pay > 35, cost: { ...B.say }, settles: w.who },
      { k: 'away', wild: true, odds: B.odds, win: B.win, lose }
    ];
  },
  resolve(S, w, c, id) {
    if (c.k === 'pay') {
      applyFx(S, id, c.cost);
      even(S, w.who, id);
      return {};
    }
    if (c.k === 'say') {
      applyFx(S, id, c.cost);
      even(S, w.who, id);
      return {};
    }
    const lucky = chance(S.wild, c.odds);
    applyFx(S, id, lucky ? c.win : c.lose);
    return { lucky };
  }
};

PAGES.gunTakings = {
  when: 'yard',
  setup(S) {
    const G = WILD.gun;
    if (S.wild?.gun || S.show < G.from || S.show > G.to) return null;
    if (S.wild.gunTakings === undefined) S.wild.gunTakings = chance(S.wild, G.takings.rate);
    return S.wild.gunTakings ? { weight: 1.5 } : null;
  },
  choices(S, w, id) {
    const T = WILD.gun.takings, pay = heldPay(S, id);
    return [
      { k: 'pay', climber: pay > 0, off: pay <= 0, cost: { ...(pay ? { cash: -pay } : {}), office: T.office } },
      { k: 'still', safe: true, climber: pay <= 0, cost: { ...T.still } },
      { k: 'talk', wild: true, odds: T.odds, win: T.win, lose: { ...(pay ? { cash: -pay } : {}), burn: T.burn } }
    ];
  },
  resolve(S, w, c, id) {
    if (c.k === 'pay' || c.k === 'still') {
      applyFx(S, id, c.cost);
      return {};
    }
    const lucky = chance(S.wild, c.odds);
    applyFx(S, id, lucky ? c.win : c.lose);
    if (lucky) S.wild.talkedGun = true;
    return { lucky };
  }
};

const coachFit = (S, x) => !!S.people[x] && !S.people[x].out && !Object.values(S.people[x].hurt).some(Boolean);

PAGES.coach = {
  when: 'yard',
  forced: (S) => S.show === WILD.coach.show,
  setup(S, id) {
    const who = coachFit(S, 'silk') ? 'silk' : coachFit(S, 'dutch') ? 'dutch'
      : S.people.silk ? 'silk' : npcs(S).find(x => x !== id && x !== 'apollo');
    const other = coachFit(S, 'colt') && who !== 'colt' ? 'colt' : coachFit(S, 'chip') && who !== 'chip' ? 'chip'
      : S.people.colt && who !== 'colt' ? 'colt' : npcs(S).find(x => x !== id && x !== who && x !== 'apollo');
    return who && other ? { who, other } : null;
  },
  choices(S, w) {
    const C = WILD.coach;
    return [
      { k: 'front', safe: true, climber: true, cost: { ...C.front }, hair: C.hair },
      { k: 'back', wild: true, cost: { ...C.back }, hair: C.hair, receipt: w.other, courtOdds: C.court },
      { k: 'scissors', cost: { ...C.scissors } }
    ];
  },
  resolve(S, w, c, id) {
    applyFx(S, id, c.cost);
    if (c.k === 'front') {
      grudge(S, w.other, w.who, 'wild');
      change(S, w.other, 'over', c.hair);
      return {};
    }
    if (c.k === 'back') {
      grudge(S, w.other, w.who, 'wild');
      grudge(S, w.other, id, 'wild');
      change(S, w.other, 'over', c.hair);
      const court = chance(S.wild, c.courtOdds);
      if (court) accuse(S, id, 'coach', w.other, 2);
      return { court };
    }
    both(S, id, w.other, 2);
    warm(S, w.who, id, -2);
    return {};
  }
};
