import { N, obj } from './people.js';

export const SPOT = { scales: 'by the scales', ice: 'on the ice', hatch: 'at the tea hatch' };
export const FALL_HIT = {
  marketkick: ['One. Two. Your shoulder comes off the floor. Teddy’s down there to see it.'],
  marketwon: ['One. Two. Three. Teddy holds your hand up. The fish porter holds the door.'],
  marketlost: ['One. Two. Three. There’s a draught down here. You stay for a bit.'],
  market: ['Teddy follows you across the market floor. Where do you take it?'],
  scales: ['You tip the scales over. You both land on the iron plate. The needle goes round twice.'],
  ice: ['You sweep {X}’s legs on the wet floor. {He} lands in a box of ice. You land on the edge.'],
  hatch: ['You steer {X} into the tea hatch. You get your breath back against the counter.'],
  trip: ['{X} sticks a foot out. Down goes {T}.'],
  tripme: ['A boot catches you in the ribs. It belongs to {X}.'],
  twostraight: ['The minute’s up. Another pin for the same side and it’s over.'],
  firstFall: ['Norris holds up two fingers. “That many pins,” he says. “I’ll give you a minute between.”'],
  longfall: ['You make {X} carry your weight in a side headlock. By the end you’re both blowing.'],
  fallmine: ['You hook the far leg. One. Two. Three. Norris points to your corner.', 'You roll {X} up tight. One. Two. Three. A fall to you.'],
  falltheirs: ['{X} folds you up. One. Two. Three. A fall to {X}.', 'You feel the boards on both shoulders. One. Two. Three. {X} lets go.'],
  level: ['A fall apiece. A minute on the stool. There’s the bell for the last one.']
};
const PLACE = { scales: 'Over the scales', ice: 'Into the ice', hatch: 'To the tea hatch' };
export function routeLabel(o) {
  return [PLACE[o.k], `${N(o.who)} ${o.friend ? 'helps you' : o.enemy ? 'helps them' : 'watches'}. You ${o.body > 0 ? '+' : '−'}${Math.abs(o.body)}. Them −${o.hit}`];
}
export function board(m) {
  const n = m.pins.filter(x => x === m.x).length;
  return `Falls so far · You ${m.pins.length - n} · ${N(m.x)} ${n}`;
}
export function fallLabel(m, k) {
  const other = obj(m.x), lead = m.pins[0] !== m.x;
  return {
    press: ['Take the first fall', 'Work hard for it. More noise. Both of you pay for it'],
    save: ['Let the first one go', 'Get your breath back. You’ll need both the others'],
    straight: [lead ? 'Go for two straight' : 'Go to the finish', lead ? 'You’re booked to win. Get the second pin now' : 'Stay down and it’s over. You can still fight'],
    split: [lead ? 'Give up a fall' : 'Get one back', lead ? 'Save your strength for the last one' : 'Make it one apiece. You’ll have to beat ' + other + ' again to win'],
    short: [lead ? 'Let one go quickly' : 'Take a quick fall', 'One apiece. Save your strength'],
    long: ['Make it a long fall', 'One apiece. Wear each other out. They’ll hear it outside']
  }[k];
}
