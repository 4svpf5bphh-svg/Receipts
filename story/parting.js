import { N, num, obj, fill, him } from './people.js';
import { PART } from './moves.js';

export function secret(q) {
  if (q.k === 'report') return 'you’d hurt your ' + PART[q.part];
  if (q.k === 'pills') return 'the pills in the glove box were yours';
  if (q.k === 'lie') return 'you’d lied to ' + obj(q.on) + ' about ' + obj(q.about);
  if (q.k === 'page') return 'you’d run ' + obj(q.on) + ' down to the booker';
  const a = q.agenda, x = obj(a.who);
  return 'you meant to ' + ({
    hold: 'keep the belt for ' + num(a.n || 4) + ' nights', belt: 'get a night with the belt', draw: 'go on last ' + num(a.n || 3) + ' times',
    stars: 'put on ' + num(a.n || 2) + ' four-star matches', steal: 'win a match you were told to lose',
    receipt: 'beat ' + x, maker: 'see ' + x + ' win the belt', shepherd: 'get ' + x + ' home in one piece',
    stop: 'keep the belt off ' + x, company: 'do as you were told' + (a.once ? ', bar once,' : '') + ' and finish on at least 60 Office',
    money: 'finish clear of debt with $' + (a.n || 100), scout: 'give the scout ' + (a.times > 1 ? num(a.times) + ' matches' : 'a match') + ' worth ' + (a.n || 3.5) + ' stars'
  })[a.k];
}

function deal(t, q) {
  const to = q.to || (q.on !== t.by && q.on) || 'office';
  const who = to === 'doctor' ? 'the doctor' : obj(to);
  const v = q.price;
  const reward = v.k === 'thanks' ? N(to) + ' took it badly.' : v.k === 'loan' ? 'The booker paid off the $' + v.n + ' debt to ' + obj(v.to) + '.' :
    v.k === 'shot' ? 'The booker promised ' + obj(t.x) + ' a shot while ' + obj(v.champ) + ' holds the belt.' :
    v.k === 'line' ? 'That moved ' + obj(t.x) + ' up the line for the next show.' :
    v.paid === 0 ? 'The booker offered a better standing. There was no further up to go.' :
    'The booker thinks more of ' + obj(t.x) + ' now.';
  const told = q.k === 'page' && q.on === t.x
    ? 'you’d run ' + him(t.x) + ' down in the office' : secret(q);
  return [N(t.x) + ' told ' + who + ' that ' + told + '.', reward];
}

// What they wanted, when it was their own plans that did it.
const PLAN = {
  belt: '{X} wanted the belt. So did you.',
  draw: '{X} wanted to go on last. There’s only room for one match there.',
  steal: '{X} wanted a win that nobody had offered {him}. Yours would do.',
  company: '{X} had plans with the office. You weren’t in them.',
  stop: '{X} had made up {his} mind that you weren’t having the belt.'
};
export function parting(S) {
  const t = S.trips.at(-1), q = t.box.find(f => f.used), x = t.x;
  const lines = t.broken ? [t.by === x
    ? N(x) + ' made a promise in the car last night. In the ring at Fallow Cross you had to fight for it.'
    : 'You’d promised to stay down at Fallow Cross. You didn’t. ' + N(x) + ' waits for you at the curtain.']
    : q ? deal(t, q) : [N(x) + ' took the booker’s offer and turned on you in front of the whole hall.'];
  if (t.by === x && t.reason) lines.push(fill(PLAN[t.plan] || {
    hurt: '{X} still had a receipt for you.',
    cold: 'You’d left {X} to travel alone more than once.',
    ahead: 'You’d had more nights with the belt than {X}.',
    ambition: '{X} had plans for the year. You were in the way.',
    offer: 'The booker had asked. That was enough for {X}.'
  }[t.reason], { X:x }));
  lines.push(fill(t.broken ? '“You can have this back.” {X} puts the spare key in your hand.' :
    'The spare key is on your bag. {X} walks past you to the door.', { X:x }));
  const lift = t.lift && N(t.lift) + ' stops beside you. “Need a lift?”';
  return { x, title: t.broken ? 'Last night’s word' : 'The spare key', lines, lift };
}
