import { noDQ, referee, sight } from '../rules/referee.js';
import { fill, N, obj } from './people.js';
import { freeHand } from './kinds.js';

export function caughtLabel(S, trick) {
  if (trick !== 'dq') {
    if (noDQ(S)) {
      if (!S.match.noDQ && S.match.title && S.card.cage)
        return S.card.collar ? 'Nobody’s thrown out of this one' : 'Nobody’s thrown out of a cage';
      return freeHand;
    }
    if (S.bribe === S.match.id) return 'Teddy won’t see';
  }
  const ref = N(referee(S)), p = Math.round(sight(S, trick) * 100);
  return p ? `${p}% that ${ref} sees it, and you’re out` : `${ref} won’t call it`;
}

const MOVE = {
  rake: 'the eye rake', ropes: 'you use the ropes', fingers: 'you bend the fingers back',
  buckle: 'what you did to the corner', tights: 'you pull the tights',
  rail: 'you use the rail', ropesArms: 'you hit {him} while {his} arms were caught', beg: 'the low blow'
};
const ANSWER = {
  vicArm: 'you stamp on the foot', vicHand: 'you kick instead of shaking hands', birdieWaits: 'you poke her in the eye',
  oxChain: 'you grab the chain', presMask: 'you go for the mask', revLies: 'you bite him', gold: 'you stamp on his instep',
  matronPulse: 'you take the thermometer', calder: 'the mackerel', fork: 'you use the bucket',
  calder2: 'you push {his} face into the puddle', belt: 'you use the belt', norris: 'you hit over his shoulder',
  teddy: 'what you did while he was looking away'
};
function cause(S) {
  const { log, res } = S.match;
  const ref = N(res.ref || referee(S));
  if (res.how === 'stop') {
    return res.kind === 'quit' || log.some(e => e.k === 'silent')
      ? `Dot stopped it when ${obj(res.loser)} gave no answer.`
      : `Dot stopped it. ${N(res.loser)} ${res.loser === 'you' ? 'were' : 'was'} too hurt to go on.`;
  }
  if (res.how === 'count') return log.some(e => e.k === 'ankle')
    ? `${ref} counted ${obj(res.loser)} out while ${obj(res.winner)} held on to a foot.`
    : `${ref} counted ${obj(res.loser)} out.`;
  if (log.some(e => e.k === 'outChair')) return `${ref} found ${obj(res.loser)} holding the chair.`;
  const caught = log.findLastIndex(e => e.k === 'caught' || e.k === 'thrown');
  const trick = log.slice(0, caught < 0 ? 0 : caught).findLast(e => ['move', 'answer', 'coins'].includes(e.k));
  const saw = res.chair || log[caught]?.k === 'thrown' ? 'the chair' : trick?.k === 'coins'
    ? 'the coins' : (trick?.k === 'answer' ? ANSWER : MOVE)[trick?.id];
  return fill(`${ref} saw ${saw || 'it'}.`, { X: res.loser === 'you' ? S.match.x : res.loser });
}
export function earlyFinish(S) {
  const r = S.match.res;
  if (!['dq', 'count', 'stop'].includes(r.how)) return '';
  const win = r.kind === 'tag' && r.mate
    ? r.winner === 'you' ? `You and ${obj(r.mate)} win.` : `${N(r.winner)} and ${obj(r.foe)} win.`
    : r.winner === 'you' ? 'You win.' : `${N(r.winner)} wins.`;
  const belt = !r.title ? '' : S.champ === 'you' ? ' You have the belt.' : S.champ ? ` ${N(S.champ)} has the belt.` : ' The belt is vacant.';
  return `${win} ${cause(S)}${belt}`;
}
