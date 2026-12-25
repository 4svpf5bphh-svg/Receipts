// The cupboard at the end of the corridor. It sells things to anybody with the money, and it never asks what for.
import { T } from '../rules/table.js';
import { N, obj } from './people.js';

export const goods = {
  boots: ['Boots', 'The next two bad landings won’t hurt you. Everybody sees the boots.'],
  tape: ['An entrance tape', 'Up 1 Over, for good. Everybody hears it on the way in.'],
  robe: ['A robe', 'Up 1 Over. It has somebody else’s name on the inside.'],
  pictures: ['Pictures to sign', 'You sell them after your next four matches. $' + T.photo + ' a night for each point of Over.'],
  cigars: ['A box of cigars', 'For the booker. He never says thank you in front of anybody.'],
  coins: ['A roll of coins', 'It goes in your fist. If you get up and somebody’s holding you down, you get up anyway. Works once.'],
  razor: ['A razor and tape', 'A bit of blood. Up 1 Over, and your neck pays for it. Twice.'],
  padlock: ['A padlock', 'Nobody you share a room with can see in your case. The owner can cut it off.'],
  case: ['A second case', 'Whoever opens your case gets this one instead. There’s a clean shirt in it. Works once.'],
  camera: ['A camera', 'Point it at somebody tonight. If they do something on purpose, you’ll have a picture of it.']
};
export const tapes = { slow: ['Something slow', 'The lights go down.'], fast: ['Something fast', 'They stand on the chairs.'], nasty: ['Something nasty', 'They throw things.'] };
export const picturesWorth = (over) => 'Forty pictures of your face. At ' + over + ' Over, that’s $' + T.photo * over + ' a match, for four matches.';
export const seen = (e) => N(e.who) + ({ boots: ' has got new boots.', tape: ' has got new music.', robe: ' has got a new robe.', pictures: ' is signing pictures.', padlock: ' has got a padlock on ' + ({ birdie: 'her' }[e.who] || 'his') + ' case.' }[e.item] || ' has bought something.');
export const gift = (e) => N(e.by) + ' ' + (e.by === 'you' ? 'give ' + obj(e.who) : 'gives you') + ' ' + goods[e.item][0].toLowerCase() + '. ' + (e.by === 'you' ? '' : 'It’s wrapped in a programme.');
