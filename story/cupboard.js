import { N, date } from './start.js';
import { printed } from './programme.js';

export const goods = {
  boots: ['Boots', 'Four drops won’t hurt your back. Everybody sees the boots.'],
  tape: ['An entrance tape', 'Up 1 Over. Everybody hears it on your way in.'],
  robe: ['A robe', 'Up 1 Over until somebody bleeds on it.'],
  razor: ['A razor and tape', 'Two chances to bring more money into the house.'],
  padlock: ['A padlock', 'Keeps a roommate out. The office and the court can cut it off.'],
  case: ['A second case', 'Whoever opens yours gets this one. A clean shirt is all they’ll find. Works once.'],
  camera: ['A camera', 'One picture. If they do something on purpose, you’ll have proof.']
};
export const tapeNames = { slow: 'Slow', fast: 'Fast', nasty: 'Nasty' };
export const moveName = (pg, id, move) => {
  if (move === 'lift') return 'The big lift';
  const p = printed(pg, id);
  return id === 'presidente' ? p.fin : /top-rope/i.test(p.detail) ? p.detail : p.big.find((x) => x.startsWith('top-rope')) || 'Off the top';
};
const jobNames = { tin: 'with the tin', shirt: 'with the shirt', truck: 'with the keys', ring: 'by the ring', drop: 'at the catch' };
export function pictureText(e) {
  return Object.hasOwn(e, 'key') ? 'The picture shows ' + N(e.who) + ' ' + ({
    tin: 'taking the money.',
    shirt: 'bending the count.',
    truck: 'taking the long road.',
    drop: 'letting the fall go wrong.'
  }[e.job]) : 'It’s ' + N(e.who) + ', ' + jobNames[e.job] + '.';
}
export function worn(e) {
  const name = goods[e.item][0];
  const then = date(e.day).split(' ')[0];
  if (e.k === 'gearLost') return name + ' gone since ' + then + '.';
  return (e.item === 'tape' ? tapeNames[e.tape] + ' entrance tape' : name) + ' since ' + then + '.';
}
