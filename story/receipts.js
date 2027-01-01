import { N, obj, turn } from './people.js';
import { RETURN as R } from '../rules/table.js';

const reasons = {
  dq: 'a disqualification', lie: 'a broken promise', shoot: 'a finish taken against the booking', tale: 'a lie passed on',
  tales: 'what went round the room', told: 'a confidence passed on', money: 'money still owing',
  court: 'a night in court', turn: 'a friend turned on', hurt: 'an injury', count: 'a crooked count',
  walk: 'a partner left in the ring', royal: 'the battle royal', buried: 'a word with the booker',
  blind: 'a blind tag', favour: 'a favour refused', heard: 'what came back', quit: 'the microphone',
  studio: 'a shoulder up in the studio',
  cardsCall: 'a wrong word about the cards',
  beltBag: 'the belt taken from your bag',
  road: 'what happened on the road', stiff: 'a blow that went in hard'
};
const curtain = [
  'The curtain drops. There’s a hand on your shoulder.',
  'The boot of the car is open. Your bag is on the ground.',
  'There’s room for one at the stage door. There are two of you.',
  'The boys take their tea outside. One of them shuts the door.',
  'You can still hear the bell through the wall.',
  'Somebody has moved the chairs back against the wall.',
  'The caretaker puts his bucket down and goes back inside.',
  'One light left on in the car park. You’re both under it.'
];
export function account(S) {
  const r = S.returning, mine = r.by === 'you', name = N(r.x);
  if (r.source) return [name, 'The receipt is for ' + obj(r.source) + '. A seat in the same car will do.'];
  if (r.where === 'chip') return ['Chip', 'That blow went in. Chip says it was an accident.'];
  const start = r.where === 'ring' ? turn([
    'You lock up again.', 'The referee comes round for a better look.',
    'Nobody in the cheap seats can see this.', 'The ropes are still shaking.',
    'There’s a word in your ear.', 'The front row goes quiet.',
    'You’re close enough to hear the breathing.', 'Somebody at the curtain whistles.'
  ], r.i) : turn(curtain, r.i);
  const fact = S.log.find(e => e.show === r.show && e.k === 'set' && e.by === r.on && e.on === r.by);
  const why = fact && ['told', 'tales'].includes(r.why) ? '“You told ' + obj(fact.who) + ' about me.”' :
    r.why === 'stiff' ? 'A forearm coming in hard. You can see it in time.' :
    (mine ? 'Your receipt' : name + ' has a receipt') + ' for ' + (reasons[r.why] || 'show ' + r.show) + '.';
  return [name, start + ' ' + why];
}
export function label(S, k) {
  const r = S.returning, ring = r.where === 'ring';
  return {
    accident: ['Let it go', 'It could happen to anybody'],
    owed: ['Remember it', 'A receipt for Chip'],
    wait: ['Leave it', 'Keep the receipt'],
    stiff: ['A stiff one', 'That makes you straight'],
    proper: ['A proper one', 'It could leave a hurt neck'],
    take: ['Take it', 'All square. The boys saw'],
    back: ['Give one back', ring ? 'Both hurt. A worse match' : 'Both hurt. Still owing. It could mean court'],
    easy: ['“Easy.”', S.people.you.word >= R.respect || S.like[r.x].you >= 0 ? 'You’ll get a hearing' : 'You won’t get a hearing'],
    pay: ['Pay $' + R.pay, 'That settles it'],
    owe: ['“I’ll owe you one.”', 'A favour instead']
  }[k];
}
