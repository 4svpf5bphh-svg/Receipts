import assert from 'node:assert/strict';
import { roll } from '../rules/dice.js';
import { act, newGame } from '../rules/flow.js';
import { join } from '../rules/tours.js';
import { ALL_PAGES, wildChoices } from '../rules/wild.js';
import { wildFace, wildOutcomeText, wildPlace, wildView } from '../story/wild.js';
import { play } from './bots.js';

const scenarios = {
  room1: [{ who: 'silk', tour: 1, show: 3, rooms: 0, burden: 'pills', pillsLine: true },
    { who: 'silk', tour: 1, show: 3, rooms: 0, burden: 'drink' }],
  room2: [{ who: 'dutch', tour: 2, show: 8, rooms: 0 }, { who: 'dutch', tour: 2, show: 8, rooms: 1 },
    { who: 'dutch', tour: 2, show: 8, rooms: 1, burden: 'drink' }],
  room3: [{ tour: 3, show: 14, rooms: 2 }, { tour: 3, show: 14, rooms: 2, burden: 'drink' }],
  room4: [{ who: 'chip', tour: 4, show: 21, rooms: 3 }, { who: 'colt', tour: 4, show: 23, rooms: 2 }],
  carMan: [{ who: 'matron' }, { who: 'presidente' }, {}],
  carCrowd: [{}],
  fake: [{ who: 'matron' }, {}],
  hotelBill: [{ who: 'dutch' }],
  wrongDoor: [{ who: 'matron', other: 'presidente' }],
  snake: [{ who: 'dutch', show: 15 }, { who: 'presidente', show: 15 }],
  cells: [{ who: 'matron' }, { who: 'presidente' }],
  connie1: [{}],
  connie2: [{ who: 'you', mine: true }, { who: 'matron', mine: false }],
  connie3: [{ show: 19, helped: true, who: 'presidente', other: 'matron', loan: true, tip: { k: 'dig', kind: 'dig', who: 'presidente', on: 'matron' } },
    { show: 19, helped: true, who: 'presidente', other: 'matron', tip: { k: 'agenda', kind: 'stop', who: 'presidente', agenda: { k: 'stop', who: 'matron' } } },
    { show: 19, helped: true, who: 'presidente', other: 'matron', tip: { k: 'agenda', kind: 'receipt', who: 'presidente', agenda: { k: 'receipt', who: 'matron' } } },
    { show: 19, helped: true }, { show: 19, helped: false }],
  gunBonnet: [{ who: 'dutch', town: 'lakes', moneyWhy: true }, { who: 'silk', town: 'kettle', moneyWhy: false }],
  gunTakings: [{}],
  coach: [{ show: 20, who: 'silk', other: 'colt' }, { show: 20, who: 'dutch', other: 'chip' }]
};

const longName = 'WWWWWWWWWWWWWWWWWW';
function fixture(k, { show = 10, rooms = 0, burden = 'business', ...ctx }, champ, cash) {
  const S = newGame({ seed: 99, side: 'heel', burden, name: longName });
  S.show = show;
  if (show >= 7) join(S, 'matron');
  S.champ = champ === 'holder' ? 'you' : champ === 'guest' ? ctx.who : 'vic';
  S.pay = { total: 35 };
  S.people.you.cash = cash;
  S.people.you.body = 80;
  S.people.you.burn = 55;
  S.wild.rooms = rooms;
  S.night = {
    id: 'you', step: 'ride', where: ALL_PAGES[k].where?.[0] || 'motel',
    bar: ['matron', 'presidente', 'dutch'], motel: ['silk', 'matron', 'dutch'], car: [],
    wild: { k, when: ALL_PAGES[k].when, step: 'ask', ...ctx }
  };
  S.stage = 'wild';
  return S;
}

const rolls = [n => n < 0.1, n => n > 0.9].map(test => {
  let rng = 1;
  while (!test(roll({ rng }))) rng++;
  return rng;
});

export function wildScreens(save) {
  assert.deepEqual(Object.keys(scenarios).sort(), Object.keys(ALL_PAGES).sort(), 'One fixture for every wild page');
  for (const [k, variants] of Object.entries(scenarios)) {
    const seen = new Set();
    for (const [i, ctx] of variants.entries()) {
      for (const champ of k === 'cells' ? ['holder', 'other', 'guest'] : ['holder', 'other']) {
        const key = `wild-${k}-${i + 1}-${champ}`;
        for (const cash of [100, 0]) {
          const S = fixture(k, ctx, champ, cash);
          const opts = wildChoices(S);
          if (cash && k === 'connie3') assert.equal(wildView(S, S.night.wild).lines.length, 1 + Number(!!ctx.tip) + Number(!!ctx.loan));
          if (cash || opts.some(o => o.off) || ['fake', 'gunBonnet', 'gunTakings', 'connie2'].includes(k)) {
            save(key + (cash ? '-ask' : '-skint'), S);
          }
          for (const c of opts.filter(o => !o.off && !o.instant)) {
            for (const rng of rolls) {
              const Q = structuredClone(S);
              Q.wild.rng = rng;
              act(Q, { do: 'wild', k: c.k });
              const w = Q.night.wild;
              const result = JSON.stringify([champ, wildFace(Q, w), wildPlace(Q, w), wildOutcomeText(Q, w)]);
              if (seen.has(result)) continue;
              seen.add(result);
              const branch = w.lucky ?? (w.out.photo ?? w.out.seen ?? w.out.hospital ?? '');
              save(`${key}-${c.k}${branch === '' ? '' : '-' + branch}${cash ? '' : '-skint'}`, Q);
            }
          }
        }
      }
    }
  }

  const extras = new Map();
  for (let seed = 1; seed <= 48 && extras.size < 5; seed++) {
    play(seed, 'wild', { shows: 24, partner: 'loyal', each(S) {
      if (S.stage === 'match' && S.match.phase === 'answer' && S.match.moment === 'ringMan') {
        if (!extras.has('ring')) extras.set('ring', structuredClone(S));
      }
      if (S.stage === 'notice' && ['family', 'ex'].includes(S.burden) && !extras.has(S.burden)) {
        extras.set(S.burden, structuredClone(S));
      }
      if (S.stage === 'car' && S.car === 'police' && S.stopped.owner === 'you' && !extras.has('police')) {
        extras.set('police', structuredClone(S));
      }
      if (S.stage === 'memories' && !extras.has('memories')) extras.set('memories', structuredClone(S));
    } });
  }
  assert.equal(extras.size, 5, 'Ring, phone, roadblock and year fixtures');
  for (const S of extras.values()) S.name = longName;
  for (const champ of ['holder', 'other']) {
    for (const burden of ['business', 'drink']) {
      const S = structuredClone(extras.get('ring'));
      S.burden = burden;
      S.champ = champ === 'holder' ? 'you' : S.match.x;
      save(`wild-ringMan-${champ}-${burden}`, S);
      for (const k of [0, 1, 2]) {
        const Q = structuredClone(S);
        act(Q, { do: 'round', k });
        save(`wild-ringMan-${champ}-${burden}-${k}`, Q);
      }
    }
    for (const burden of ['family', 'ex']) {
      const S = structuredClone(extras.get(burden));
      S.champ = champ === 'holder' ? 'you' : 'vic';
      S.request.photo = true;
      save(`wild-photoCall-${champ}-${burden}`, S);
    }
    const S = structuredClone(extras.get('police'));
    S.champ = champ === 'holder' ? 'you' : 'vic';
    S.stopped.kind = 'wild';
    save(`wild-packet-${champ}`, S);
    for (const [i, rng] of [...rolls, rolls[1]].entries()) {
      const Q = structuredClone(S);
      Q.rng = rng;
      if (i === 2) Q.like[Q.stopped.x].you = 0;
      act(Q, { do: 'drive', k: 'watch' });
      save(`wild-packet-${champ}-${Q.stopped.misses || 'quiet'}`, Q);
    }
    const after = fixture('carCrowd', { show: 10 }, champ, 100);
    after.bills = [];
    after.wild.rng = rolls[1];
    act(after, { do: 'wild', k: 'drive' });
    assert.equal(after.bills[0]?.who, 'glass');
    after.show += 2;
    after.stage = 'bill';
    save(`wild-glass-${champ}`, after);
    const missed = newGame({ seed: 99, name: longName });
    missed.show = 14;
    missed.stage = 'missed';
    missed.people.you.slept = 1;
    if (champ === 'holder') missed.lost = { who: 'you', show: missed.show };
    save(`wild-slept-${champ}`, missed);
    for (const k of ['laughed', 'coach']) {
      const court = newGame({ seed: 99, name: longName });
      court.show = 21;
      court.champ = champ === 'holder' ? 'you' : 'vic';
      court.stage = 'court';
      court.court = { k, who: 'you', by: k === 'coach' ? 'colt' : 'presidente', judge: 'rev', step: 'charge', weight: 2 };
      save(`wild-court-${k}-${champ}`, court);
      const Q = structuredClone(court);
      act(Q, { do: 'plead', k: 'own' });
      save(`wild-court-${k}-${champ}-own`, Q);
    }
    for (const [i, patch] of [{ talkedGun: true }, { connie: 'helped' }, { satWith: 'chip' }, { rooms: 4 }, { rooms: 2 }, { doors: 4, shut: 4 }].entries()) {
      const Q = structuredClone(extras.get('memories'));
      Q.champ = champ === 'holder' ? 'you' : 'vic';
      Q.year.winner = Q.champ;
      Q.wild = { rooms: 0, ...patch };
      save(`wild-memory-${champ}-${i + 1}`, Q);
    }
  }
}
