import { HALL, SHOWS } from '../rules/table.js';
import { memory } from '../rules/tours.js';
import { bias } from '../rules/halls.js';

export function local(S, town) {
  const n = bias(town, S.people.you.side);
  if (!n) {
    const last = memory(S, 'you', town)?.n;
    return 'They go by last time.' + (last ? last > 0 ? ' A loud start.' : ' A quiet start.' : '');
  }
  const likes = HALL.side[town] === 'heel' ? 'Heels' : 'Babyfaces';
  return likes + ' start louder.' + (n > 0 ? '' : likes === 'Heels'
    ? ' Four stars wins them over.' : ' Two and a half or less and they walk.');
}

const street = {
  calder: ['The fish stall keeps a supper hot for you. No charge.', 'They’ve tied the market gate up with a bit of fishing line. It takes you ten minutes to find it.'],
  fork: ['Mrs Pruitt has kept you a bowl of soup. She takes the price off the board.', 'Somebody’s waiting by your car. He’d like to go through the match again, blow by blow.'],
  lakes: ['The boatman gives you a lift across. He won’t take a penny.', 'The boatman sees you coming. You walk the long way round.'],
  kettle: ['The sentry carries your bag out. He salutes it.', 'The sentry makes you sign out for every boot.'],
  fallow: ['The caretaker opens the staff room. There’s a bed made up on the benches.', 'The caretaker hands you a mop. “Those are your footprints.”'],
  halloway: ['The doorman waves you through to the warm seats by the boiler.', 'The doorman sends you round to the stage door. It’s a long building.']
};

export function reception(r) {
  const h = r?.hall?.you;
  if (!h) return [];
  const cost = (label, n) => n ? ' ' + label + (n > 0 ? ' up ' : ' down ') + Math.abs(n) + '.' : '';
  const lines = [];
  if (h.cheer) lines.push('They came to boo you. By the bell they’re on your side.' + cost('Over', h.over));
  if (h.walk) lines.push('At the bell the seats are tipping up all the way to the back.' + cost('Over', h.over));
  if (h.outside) lines.push(street[SHOWS[r.show - 1].town][h.outside === 'warm' ? 0 : 1] + cost('Burnout', h.burn));
  return lines;
}
