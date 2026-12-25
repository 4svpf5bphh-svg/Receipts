// The cars, the garage at Fallow Cross, and the telephone box outside it.
import { BIG, T, price } from '../rules/table.js';
import { garageBill, shotgun, youWent } from '../story/road.js';
import { the } from '../story/calendar.js';
import { packedSeen } from '../rules/record.js';
import { tag } from '../story/hub.js';
import { vow } from '../story/deals.js';
import { N, Poss, and, cap, he, him, his, num, obj, turn } from '../story/people.js';
import { done, page } from './app.js';
import { film } from './film.js';
import { ask, crew, row } from './steps.js';
import { btn, call, draw, link, mem, place, ps, snd } from './ui.js';

// Tap them in the order that you'd want them.
export function cars(q) {
  const pg = page(),
    want = [];
  place('car');
  call('');
  const words = pg.deals.filter((d) => d.day === pg.day).flatMap((d) => [[d.a, d.b, d.give], [d.b, d.a, d.want]].filter(([a, , t]) => a === 'you' && t.includes('ride')).map(([a, b]) => vow(a, b, 'ride')));
  const tomorrow = { ...pg, tonight: { keys: null, ref: null } };
  const paint = () =>
    draw(
      '<p class="sub">Four cars</p><h2>Who do you go with?</h2>' + ps([want.length ? 'You’ve asked for ' + and(want.map(obj)) + (want.length < 3 ? '. Tap somebody else, in case.' : '.') : shotgun(q.first) || 'Tap whoever you’d want, in order. You might not get them.'], 'say') + mem([...new Set(words)]) +
        crew(q.free, { on: (id) => (want.includes(id) ? num(want.indexOf(id) + 1).replace('one', '1st').replace('two', '2nd').replace('three', '3rd') : ''), tag: (id) => tag(tomorrow, id), line: (id) => (q.first.includes(id) ? 'on top tomorrow' : '') }) +
        (want.length ? btn('go', 'That’ll do') : '') + link('alone', 'Go on your own' + (want.length ? '' : ', if there’s a car left')),
      { who: (id) => (want.includes(id) ? want.splice(want.indexOf(id), 1) : want.length < 3 && want.push(id), paint()), go: () => done(0, { want, alone: false }), alone: () => done(0, { want, alone: true }) },
      'steps'
    );
  paint();
}
const visits = (pg) => pg.nights.filter((n) => n.day >= T.garage && n.cars.you).length - 1;
export function garage(q) {
  const pg = page(),
    { mate } = q,
    back = () => garage(q);
  place('garageCar');
  call('');
  const seen = packedSeen(pg, mate);
  const goes = pg.day >= T.go && !pg.gone;
  const first = [
    turn(garageBill, Math.max(0, visits(pg))), N(mate) + ' looks at you. You look at ' + him(mate) + '. Somebody has to get the coffees.' + (goes ? ' Whoever stays has got the car.' : '')
  ];
  const known = seen?.packed ? [Poss(mate) + ' case was packed, the last time that you saw it.'] : [];
  ask({
    place: 'garageCar', sub: 'You and ' + obj(mate), h: 'Fallow Cross', lines: first, more: mem(known),
    options: [{ v: 'in', t: 'Go in for the coffees', hint: goes ? 'You’d be leaving ' + him(mate) + ' with the car' : '' }, { v: 'sit', t: 'Stay in the car' }],
    done: (v) => (v === 'in' ? done(0, { does: 'in' }) : sit(q, back))
  });
}
function sit(q, back) {
  const { mate } = q,
    pg = page(),
    c = q.checks;
  ask({
    place: 'garageCar', h: cap(he(mate)) + '’s got your money for the coffees', lines: ['If ' + he(mate) + ' goes in, you’ll be on your own out here for as long as it takes to fill two cups.'], back,
    options: [
      { v: 'wait', t: 'Wait for ' + him(mate) },
      { v: 'ring', t: 'Walk over to the phone', hint: c.signed ? 'There’s $' + q.value + ' in the car' : 'It’s only any use to somebody who has signed' },
      { v: 'leave', t: 'Drive off without ' + him(mate), hint: 'You can say that you thought ' + he(mate) + ' was in the back. ' + cap(he(mate)) + '’ll probably miss the next show' },
      { v: 'break', t: 'Do something to the car', hint: 'Neither of you will get far. Cars do that' }
    ],
    done: (v) => (v === 'ring' ? phone(q, () => sit(q, back)) : done(0, { does: v }))
  });
  return pg;
}
// What they'll ask you, and what you'd say. It's never a surprise on the telephone.
function phone(q, back) {
  const pg = page(),
    p = pg.me,
    c = q.checks,
    fallen = pg.fell.length;
  place('phone').then(() => film('phonebox-rain', true));
  const night = p.night,
    list = [
      [c.signed, 'You signed', c.signed ? '' : p.owned ? 'You’ve owned up' : 'They’ve never heard of you'],
      [c.fell, 'Your night went wrong', p.signed ? cap(the(night)) + (c.fell ? '' : ' hasn’t') : ''],
      [c.packed, 'Your case has been packed for ' + num(T.packed) + ' nights', c.packed ? '' : p.packed ? 'Not long enough' : 'It isn’t packed'],
      [c.call, 'You’ve still got your call', c.call ? '' : 'You haven’t'],
      [c.open && c.going, 'The job’s still going', c.open ? (c.going ? '' : N(pg.gone) + ' got it') : 'Not until ' + the(T.go)],
      [c.enough, 'They want $' + q.price, 'There’s $' + q.value + ' in the car' + (p.cash ? ', and $' + p.cash + ' in your pocket' : '')]
    ];
  const ok = list.every(([x]) => x);
  draw(
    link('back', '‹ Walk back to the car') + '<h2>One call</h2><div class="check">' + list.map(([yes, t, d]) => '<p class="' + (yes ? 'yes' : 'no') + '"><b>' + (yes ? '✓' : '✗') + '</b><span>' + t + (d ? '<small>' + d + '</small>' : '') + '</span></p>').join('') + '</div>' +
      (ok ? '<p class="say">' + N(q.mate) + ' will still be at the counter. Whatever’s in the car goes with you.</p>' + btn('ring', 'Ring the National', '', 'red') : '<p class="hint">There’s no use ringing them yet.</p>'),
    { back, ring: () => (snd.signal('coin'), done(0, { does: 'ring' })) },
    'steps'
  );
  return price(pg.me.over, fallen);
}
export { BIG, Poss, his, row, youWent };
