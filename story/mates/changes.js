import { SCORES } from '../../mates/changes.js';
import { STATS } from '../start.js';

export const signed = n => (n < 0 ? '−' : '+') + Math.abs(n);

const REASONS = {
  cards: 'cards', studio: 'television', bagHold: 'the bag', beltTheft: 'the missing belt',
  vicFriend: 'Vic', oxFriend: 'Ox', dutchFriend: 'Dutch', presidenteFriend: 'El Presidente', birdieFriend: 'Birdie',
  road: 'the road', sharedRoad: 'the lift', offer: 'the word backstage', rope: 'dragging them round', cowbell: 'the cowbell', ringside: 'the wrestlers on the floor', match: 'the match', motel: 'the motel', bar: 'the bar', car: 'the car', carCost: 'the room and petrol',
  injury: 'the injury', stiff: 'a stiff shot', dirty: 'the dirty work', cross: 'the exchange',
  dive: 'giving the finish away', chair: 'the chair', refusal: 'refusing the finish', win: 'the win',
  loss: 'the loss', stars: 'the crowd', work: 'how you worked it', parents: 'what you came for',
  business: 'what you put into it', court: 'court', tin: 'the tin', pay: 'your wage', bill: 'the bill',
  home: 'word from home', loan: 'a loan', lesson: 'the lesson', funeral: 'the funeral', medicine: 'the doctor',
  strapping: 'strapping', envelope: 'an envelope', microphone: 'the microphone', errand: 'the errand',
  coach: 'the coachload', story: 'the story', booker: 'the booker', ref: 'the referee', lie: 'a broken word'
};

export function sumChanges(changes = []) {
  const totals = {};
  for (const { stat, amount } of changes) totals[stat] = (totals[stat] || 0) + amount;
  return totals;
}

export function changeLines(changes) {
  const total = sumChanges(changes);
  return SCORES.flatMap(stat => {
    if (!total[stat]) return [];
    const parts = new Map();
    for (const change of changes) {
      if (change.stat === stat) parts.set(change.reason, (parts.get(change.reason) || 0) + change.amount);
    }
    const unit = stat === 'cash' ? '$' : '';
    const format = amount => signed(amount).replace(/^(.)/, '$1' + unit);
    const detail = [...parts].filter(([, n]) => n).map(([reason, n]) => `${REASONS[reason]} ${format(n)}`);
    return [`${STATS[stat][0]} ${format(total[stat])}: ${detail.join(', ')}.`];
  });
}
