import { pick } from '../rules/dice.js';
import { change, heal } from '../rules/state.js';
import { envKey } from './choices.js';
import { backstageFact } from './facts.js';
import { hasPerk, lostPerk, MT, PERK, T } from './table.js';

function shareableLie(lie) {
  return lie.kind !== 'env' || envKey(lie).k !== 'vote';
}

function carGroups(S, eff, agreed) {
  const groups = S.humans.map(id => [id]);
  const mutual = S.humans.flatMap(id => {
    const other = eff[id].ride;
    return other && eff[other]?.ride === id ? [[id, other]] : [];
  });
  for (const [a, b] of [...agreed, ...mutual]) {
    const group = groups.find(g => g.includes(a));
    const other = groups.find(g => g.includes(b));
    if (group !== other) {
      group.push(...other);
      groups.splice(groups.indexOf(other), 1);
    }
  }
  return groups;
}

export function resolveNights(S, eff, agreed, rng) {
  const groups = carGroups(S, eff, agreed);
  const nights = {};
  for (const seat of S.humans) {
    const p = S.people[seat];
    const car = groups.find(g => g.includes(seat)).filter(id => id !== seat);
    const mutual = car.length > 0;
    const ride = mutual ? pick(rng, car) : eff[seat].ride;
    let bed = eff[seat].bed || 'car';
    const roomCost = bed === 'motel' ? (mutual ? MT.mateMotel : T.cost.motel) : T.cost[bed];
    const petrol = mutual ? MT.matePetrol : ride ? T.petrol : T.petrol * 2;
    if (p.cash < roomCost) bed = 'car';
    const paidRoom = bed === 'motel' ? (mutual ? MT.mateMotel : T.cost.motel) : T.cost[bed];
    change(S, seat, 'cash', -Math.min(p.cash, paidRoom + petrol));
    const pillAfter = p.pilled ? T.pill.after : 0;
    const strapLoss = p.strapped === S.show ? MT.strapWear : 0;
    const drinkBody = hasPerk(S, seat, 'drink') ? PERK.drink.heal : lostPerk(S, seat, 'drink') ? PERK.drink.gone : 0;
    const famBurn = hasPerk(S, seat, 'family') ? PERK.family.ease : lostPerk(S, seat, 'family') ? PERK.family.gone : 0;
    change(S, seat, 'body', T.heal[bed] + pillAfter - strapLoss + drinkBody);
    change(S, seat, 'burn', T.ease[bed] + famBurn + (mutual ? -4 : 0));
    heal(p, 1);
    p.pilled = 0;
    p.out = p.awayUntil > S.show ? 1 : 0;
    if (!p.out) delete p.away;
    let learned = null;
    if (mutual) {
      const secret = S.audit.lies.filter(l => l.show === S.show && l.by === ride && shareableLie(l) && (l.to === seat || l.about === seat)).at(-1)
        || S.audit.lies.filter(l => l.show === S.show && l.by === ride && shareableLie(l)).at(-1)
        || S.audit.changes.filter(c => c.show === S.show && c.by === ride).at(-1)
        || (S.refBought === ride ? { show: S.show, kind: 'ref', by: ride } : null);
      if (secret) {
        learned = { kind: 'secret', about: ride, detail: secret };
        S.facts[seat].push({ show: S.show, about: ride, k: 'car', detail: secret });
      } else {
        const fact = backstageFact(S, seat, ride, ride);
        learned = fact ? { kind: 'fact', about: ride, fact } : { kind: 'asleep', about: ride };
        if (fact) S.facts[seat].push(fact);
      }
    }
    nights[seat] = { bed, ride: mutual ? ride : null, company: car, cost: paidRoom + petrol, learned };
  }
  for (const npc of S.npcs) {
    change(S, npc, 'body', T.heal.motel);
    change(S, npc, 'burn', T.ease.motel);
    heal(S.people[npc], 1);
    S.people[npc].out = 0;
  }
  return nights;
}

