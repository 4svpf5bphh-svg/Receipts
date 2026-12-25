// Getting changed. What you'll do tonight, one decision at a time, and then it's sealed.
import { PARTS, T } from '../rules/table.js';
import { foeOf, matchOf, partnerOf, sealedName } from '../rules/state.js';
import { cardFor } from '../rules/day.js';
import { soreAt } from '../rules/record.js';
import { parts } from '../story/claims.js';
import { vow } from '../story/deals.js';
import { printed } from '../story/moves.js';
import { N, Poss, he, him, his, names, num, obj, poss } from '../story/people.js';
import { done, page } from './app.js';
import { day } from './day.js';
import { ask, people } from './steps.js';
import { btn, call, draw, link, mem, place } from './ui.js';

// Whatever you've promised about tonight, and whatever you've been promised.
function vows(pg, kinds) {
  const out = [];
  for (const d of pg.deals.filter((d) => d.day === pg.day))
    for (const [a, b, terms] of [[d.a, d.b, d.give], [d.b, d.a, d.want]]) for (const k of terms) if (kinds.includes(k)) out.push(vow(a, b, k, foeOf(pg.tonight, a)));
  return out;
}
const steps = {
  go: (pg, foe) => ({
    place: 'arena', h: 'Are you going on?', lines: ['You’re on top tonight, against ' + obj(foe) + '. If you don’t go on, it falls through.'],
    options: [{ v: true, t: 'Go on' }, { v: false, t: 'Say that your back’s gone', hint: 'Nobody can prove that it hasn’t. It happens to people' }]
  }),
  door: (pg) => ({
    place: 'collector', h: 'The man’s in the door', lines: ['He wants $' + (T.due[pg.day] + pg.me.arrears) + '. You’ve got $' + pg.me.cash + '.'],
    options: [{ v: 'pay', t: 'Pay him' }, { v: 'short', t: 'Tell him you haven’t got it', hint: 'You don’t go on, so it falls through. You’ll owe him $' + T.late + ' more. Somebody might see that you had it' }]
  }),
  land(pg, foe) {
    const move = printed(pg, 'you').big[0].split(',')[0].toLowerCase(),
      sore = soreAt(pg, foe);
    return {
      place: 'ring', h: 'How do you land on ' + obj(foe) + '?', more: mem(vows(pg, ['care', 'wild', 'hurt'])),
      options: [
        { v: 'safe', t: 'Look after ' + him(foe), hint: 'Hardly ever goes wrong' },
        { v: 'big', t: 'Go big', hint: 'Up 1 Over, and $' + T.bigMove + ' in the tin, if it lands. One time in ' + num(Math.round(1 / T.wrong)) + ' it doesn’t, and ' + he(foe) + '’s hurt' },
        { v: 'hurt', t: 'Hurt ' + him(foe), hint: 'It’ll look the same as if it went wrong' }
      ],
      then: { hurt: (put, back) => ask({ h: 'Where?', lines: ['If it’s sore there already, ' + he(foe) + ' misses the next show.'], back, options: PARTS.map((k) => ({ v: k, t: cap(parts[k]), hint: sore[k] ? { told: cap(he(foe)) + ' told you that it’s sore', room: 'You’ve seen the tape on it', seen: 'You saw it go' }[sore[k].how] : '' })), done: put }) },
      name: move
    };
  },
  finish(pg, foe, m) {
    const promised = m.ret != null && pg.board.find((r) => r.id === m.ret),
      told = vows(pg, ['stay', 'up', 'light', 'name']);
    if (promised?.from) told.unshift(promised.b === 'you' ? 'You owe ' + obj(foe) + ' this one. It says so on the back of the poster.' : N(foe) + ' owes you this one. It says so on the back of the poster.');
    const more = mem(told);
    if (sealedName(m)) {
      const last = m.kind === 'loser';
      return { place: last ? 'arena' : 'barn', h: 'Whose name do you write?', more, lines: [last ? 'You each write down who wins. If you both write your own, it’s a real fight, and whoever’s in better shape wins it. Whoever loses goes home for good.' : 'There’s no ring and no count. You each write down who wins. If you both write your own, it’s a real fight, and you both get hurt.'], options: [{ v: 'other', t: poss(foe).replace(/^./, (x) => x.toUpperCase()) }, { v: 'self', t: 'Yours' }] };
    }
    if (m.w === 'you') return { place: 'ring', h: 'You’re down to win. How do you cover ' + him(foe) + '?', more, options: [{ v: 'light', t: 'Cover ' + him(foe) + ' light', hint: cap(he(foe)) + ' can get up, if ' + he(foe) + ' wants to. Up 1 Over if ' + he(foe) + ' doesn’t' }, { v: 'hold', t: 'Lean on ' + him(foe), hint: cap(he(foe)) + ' can’t get up. Down ' + T.held + ' Over, because nobody likes it, and you’ll never know if ' + he(foe) + ' would have' }] };
    const owed = pg.day <= T.week, // whoever loses in the first week is owed one back
      stay = owed ? cap(he(foe)) + '’ll owe you one, on a big night that you pick' : promised?.from ? 'That’s what you promised' : 'The booker likes people who do as they’re told';
    return { place: 'ring', h: 'You’re down to lose. What do you do?', more, options: [{ v: 'stay', t: 'Stay down', hint: stay }, { v: 'up', t: 'Get up at two', hint: 'If ' + he(foe) + '’s covering you light, you win' + (owed ? ', and you’ll owe ' + him(foe) : '') }] };
  },
  tag: (pg) => ((x) => ({ place: 'ring', h: Poss(x) + ' hand comes out for yours', more: mem(vows(pg, ['care'])), options: [{ v: 'take', t: 'Take it' }, { v: 'let', t: 'Let it miss', hint: 'It happens by accident as well. ' + N(x) + ' gets hurt' }] }))(partnerOf(pg.tonight, 'you')),
  colour: () => ({ place: 'locker', h: 'Do you use the razor?', options: [{ v: false, t: 'Not tonight' }, { v: true, t: 'A bit of blood', hint: 'Up 1 Over. Your neck pays for it' }] }),
  lean(pg) {
    const all = pg.tonight.matches;
    return {
      place: 'locker', h: 'You’ve got the shirt. How do you count?', more: mem(vows(pg, ['straight'])), lines: [all.map((m) => names([m.w, m.l]).replace(' and ', ' v ')).join('. ') + '.'],
      options: [{ v: null, t: 'Count it straight', hint: 'Now and then it comes out wrong anyway' }, { v: 'who', t: 'Count it for somebody', hint: 'Fast for them, or slow. It only shows if somebody gets up' }],
      then: { who: (put, back) => people({ h: 'Who do you count it for?', back, ids: all.flatMap((m) => [m.w, m.l]).filter((x) => x !== 'you'), line: (id) => 'v ' + obj(foeOf(pg.tonight, id)), done: put }) }
    };
  },
  stop: (pg) => ((m) => ({
    place: 'ring', h: N(m.w) + ' v ' + obj(m.l) + '. Would you stop it?', lines: ['It’s the main event. If you stop it, it falls through, and nobody can say who would have won.'],
    options: [{ v: 'let', t: 'Let them finish', hint: 'If somebody’s badly hurt, there might not be a finish' }, { v: 'safe', t: 'Stop it if somebody’s hurt', hint: 'They’ll be fit for the next show. Sometimes you’ll see something that wasn’t there' }, { v: 'stop', t: 'Stop it whatever happens', hint: 'You can say that you thought somebody was hurt' }]
  }))(pg.tonight.matches.find((x) => x.top)),
  camera: (pg) => ({ place: 'arena', h: 'Who do you point the camera at?', lines: ['If they do something on purpose in the ring tonight, you’ll have a picture of it.'], faces: pg.here.filter((x) => x !== 'you'), none: 'Nobody. Save the film' }),
  drive: () => ({ place: 'drive', h: 'You’ve got the truck. Which way do you go?', lines: ['The ring’s in the back. If it’s late, it costs $' + T.ring + ' out of the tin to put up another one. If that isn’t there, there’s no main event.'], options: [{ v: 'straight', t: 'The main road', hint: 'It still breaks down now and then' }, { v: 'long', t: 'The pretty way, by the coast', hint: 'You’ll be late' }] })
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);
export function card(q) {
  const pg = page(),
    all = cardFor({ ...pg, id: 'you' }),
    order = ['door', 'go', 'land', 'finish', 'tag', 'colour', 'lean', 'stop', 'camera', 'drive'].filter((k) => all[k]),
    m = matchOf(pg.tonight, 'you'),
    foe = foeOf(pg.tonight, 'you'),
    chosen = {};
  const back = (i) => () => (i ? at(i - 1) : q.late ? app_() : day());
  const app_ = () => day();
  function at(i) {
    // Nobody lands on anybody if they aren't going on.
    if (chosen.door === 'short' && ['go', 'land', 'finish', 'colour'].includes(order[i])) return at(i + 1);
    if (chosen.go === false && ['land', 'finish', 'colour'].includes(order[i])) return at(i + 1);
    const k = order[i];
    if (!k) return seal();
    const s = steps[k](pg, foe, m),
      put = (v) => {
        chosen[k] = v;
        at(i + 1);
      };
    const go = () => at(i);
    if (s.faces) return people({ place: s.place, h: s.h, lines: s.lines, back: back(i), ids: s.faces, done: put, foot: link('none', s.none), acts: { none: () => put(null) } });
    ask({ ...s, back: back(i), done: (v) => (s.then?.[v] ? s.then[v](put, go) : put(v)) });
  }
  function seal() {
    place('arena');
    call('');
    const list = summary(pg, chosen, foe);
    draw((order.length ? link('back', '‹ Back') : '') + '<h2>' + (order.length ? 'That’s your night' : 'You’ve got nothing to do tonight') + '</h2>' + '<div class="read">' + (list.length ? list : ['You can watch it from the curtain.']).map((x) => '<p>' + x + '</p>').join('') + '</div>' + btn('seal', 'Ready', 'Nobody finds out until the bell goes'), { back: back(order.length), seal: () => done(0, { card: chosen }) }, 'steps');
  }
  at(0);
}
function summary(pg, c, foe) {
  const out = [];
  if (c.door === 'short') out.push('You’ll tell the man in the door that you haven’t got it.');
  else if (c.go === false) out.push('You’ll say that your back’s gone.');
  else if (c.land) {
    out.push(c.land === 'safe' ? 'You’ll look after ' + obj(foe) + '.' : c.land === 'big' ? 'You’ll go big on ' + obj(foe) + '.' : 'You’ll land on ' + poss(foe) + ' ' + parts[c.land] + '.');
    out.push({ light: 'You’ll cover ' + him(foe) + ' light.', hold: 'You’ll lean on ' + him(foe) + '.', stay: 'You’ll stay down.', up: 'You’ll get up at two.', other: 'You’ll write ' + his(foe) + ' name.', self: 'You’ll write your own name.' }[c.finish]);
  }
  if (c.tag) out.push(c.tag === 'take' ? 'You’ll take the hand.' : 'You’ll let the hand miss.');
  if (c.colour) out.push('You’ll use the razor.');
  if ('lean' in c) out.push(c.lean ? 'You’ll count it for ' + obj(c.lean) + '.' : 'You’ll count it straight.');
  if (c.stop) out.push({ let: 'You’ll let the main event finish.', safe: 'You’ll stop the main event if somebody’s hurt.', stop: 'You’ll stop the main event.' }[c.stop]);
  if (c.camera) out.push('You’ll point the camera at ' + obj(c.camera) + '.');
  if (c.drive) out.push(c.drive === 'long' ? 'You’ll take the pretty way.' : 'You’ll take the main road.');
  return out;
}
