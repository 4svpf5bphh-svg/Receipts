import { N, obj, v } from './people.js';
import { together, trust } from '../rules/scrap.js';
import { rival } from '../rules/booker.js';
import { layLabel } from './lay.js';

const per = p => Math.round(p * 100) + '%';
export const booked = b => `${N(b.win)} ${v(b.win, 'pins', 'pin')} ${obj(b.lose)}`;
export const prize = b => b.title ? 'For the belt. The champion needn’t be pinned.' : 'Winner gets the champion at Halloway. The booker’s given his word.';
export function pact(S, b) {
  const x = rival(b, 'you'), y = b.third;
  const likes = (a, c) => S.like[a][c] > 0 ? 'likes' : S.like[a][c] < 0 ? 'dislikes' : 'has no quarrel with';
  const deal = S.did.pair;
  return `${N(x)} ${likes(x, y)} ${obj(y)}. ${N(y)} ${likes(y, x)} ${obj(x)}. ` +
    (deal ? `${per(trust(S, deal, 'you'))} that ${obj(deal)} keeps the deal.` : !together(S, 'you', x, y) ? 'Those two won’t work together against you.' : `${per(together(S, 'you', x, y))} they’ll work together against you. Try Talk Business.`);
}
export const SCRAP = {
  barnBell: ['You’re in your jeans. {X} still has a coat on. Teddy rings the bell.', 'You keep your boots on. {X} rolls up both sleeves. Teddy calls for the bell.', 'The bell goes. {X} hands a set of car keys to Teddy. You’ve left yours in your jeans.'],
  tripleBell: ['“I’ve never seen one,” says the booker. “I thought of it.” “All at once?” says Norris. The booker beams.', '“Which two start?” says Norris. “All three.” The booker’s been waiting all day for somebody to ask.', '“I’ve invented a match,” says the booker. He draws three crosses on Norris’s palm. “They all start.”'],
  bales: ['{X} takes you through the ropes. You land together in the straw. Teddy stays in the ring.', 'You go through the ropes together. The bales stop you. Teddy leans on the top rope.', 'You take {X} over the ropes with you. There’s straw on the floor. Under it, concrete.'],
  drag: ['You haul {X} up by the belt and roll {him} under the rope. You follow.'],
  dragged: ['{X} gets you by the collar and rolls you in. {He} climbs in after you.'],
  inside: ['You catch {X} coming up and shove {him} under the bottom rope. You slide in beside {him}.'],
  bucketMine: ['You catch {X} across the ribs with the bucket. The handle comes off in your hand.'],
  bucketTheirs: ['{X} gets there first. The bucket folds round your ribs.'],
  gateMine: ['You swing the gate into {X}. The bottom hinge goes. Both of you sit down.'],
  gateTheirs: ['{X} shoves you into the gate. It comes off the post and you go with it.'],
  baleMine: ['You climb the steps and tip the bale off the loft. It bursts across {X}’s back.'],
  baleTheirs: ['{X}’s up the steps ahead of you. The bale knocks you flat. The string gives way.'],
  stoodBy: ['{X} gives you the nod. Between you, you send {T} hard into the corner.'],
  doubleCross: ['{X} gives you the nod you agreed on. Then {he} holds your arms for {T}.'],
  double: ['They send you over backwards. You roll to the ropes.', 'They lift you between them. You land on your back. They’re already looking at each other.'],
  loose: ['{X} catches {T} coming off the ropes. A slam. The boards lift at the other end.', '{T} goes for a dropkick. {X} steps back. Now {he}’s reaching for a leg.', '{X} takes {T} over the hip. Norris drops to his knees beside them.'],
  snatch: ['You shoulder {X} aside.', 'You pull {X} away by the ankle and take {his} place.'],
  backUp: ['All three of you get up. Two heads knock together. Norris gets down on one knee.'],
  sendOut: ['You pitch {X} through the ropes and roll {T} backwards over your knee.'],
  fallInThree: ['One. Two. Three. Norris calls for the bell.']
};
export function scrapBeat(e) {
  const { k, by, on } = e;
  const pin = () => e.again ? `${N(by)} ${v(by, 'hooks', 'hook')} a leg. ${v(on, N(on) + ' is', 'You’re')} flat on the mat.` : `${N(by)} ${v(by, 'covers', 'cover')} ${obj(on)}.`;
  if (k === 'onTop') return pin();
  if (k === 'kickFree') return `One. Two. ${N(on)} gets a shoulder up.`;
  if (k === 'leg') return `One. Two. A hand on the leg. ${e.again ? N(by) + v(by, ' gets there again.', ' get there again.') : N(by) + v(by, ' pulls', ' pull') + ' them apart.'}`;
}
const props = { bucket: 'Swing the feed bucket', gate: 'Use the gate', bale: 'Go up for the bale' };
export const heading = m => m.phase === 'yard' ? 'Back in the ring?' : m.phase === 'rush' ? 'Can you get there?' : 'Who takes the fall?';
export function scrapLabel(S, o) {
  const m = S.match, { k, p } = o;
  if (k === 'lay') return layLabel(S, o);
  if (k === 'in') return [m.down === 'you' ? 'Let yourself be dragged in' : 'Get both of you in', 'Only a pin in the ring counts'];
  if (props[k]) return [props[k], `${per(o.first)} you get there first. Body −${o.cost} for you, −${o.hit} for them. Last, reverse it`];
  if (k === 'steal') return ['Steal the pin', `${per(p)} to win. You’ll answer for it if you cross the booker`];
  if (k === 'save') return ['Break it up', `${per(p)} you get there. It’ll hurt`];
  if (k === 'wait') return m.npcLay ? ['Let it happen', `${N(m.npcLay.to)} takes the pin and the belt`] : ['Catch your breath', `${per(p)} that ${obj(m.third)} gets out alone`];
  if (k === 'booked') return ['As booked', booked(m) + '. Somebody could still get a hand in'];
  return [`Throw ${obj(k === m.x ? m.third : m.x)} out`, `${per(p)} to pin ${obj(k)}. Change the finish and you’ll answer for it`];
}
