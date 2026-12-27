import { shuffle } from './dice.js';
import { FALLS, MARKET, seats } from './table.js';
import { change, even, fond, promised, receipt } from './state.js';
import { add, finish, known } from './match.js';

// A pin anywhere in the building. Teddy goes with you.
export function market(S, id) {
  const m = S.match;
  m.phase = 'market';
  m.nearby = shuffle(S, seats(S).filter(x => x !== id && x !== m.x && !S.people[x].out)).slice(0, 3);
  add(S, 'market');
}
export function routes(S, id) {
  return S.match.nearby.map((who, i) => {
    const k = ['scales', 'ice', 'hatch'][i], place = MARKET[k];
    const enemy = receipt(S, who, id) || fond(S, who, id) < 0;
    const friend = !enemy && fond(S, who, id) > 0;
    return { k, who, pop: place.pop, body: place.body - (enemy ? MARKET.hand : 0), hit: place.hit + (friend ? MARKET.hand : 0), enemy: !!enemy, friend };
  });
}
export function outside(S, k, id) {
  const m = S.match, o = routes(S, id).find(q => q.k === k);
  if (!o) throw new Error('Not in this hall');
  m.where = k;
  change(S, id, 'body', o.body);
  change(S, m.x, 'body', -o.hit);
  m.meter += o.pop * known(S);
  add(S, k);
  if (o.enemy || o.friend) {
    add(S, o.friend ? 'trip' : 'tripme', { about: o.who, and: m.x });
    if (!S.did.receipt && receipt(S, o.who, id)) { even(S, o.who, id); S.did.receipt = true; }
  }
  finish(S);
}

// The booking is for the match. Either of you can take the first fall.
export function choices(S, id) {
  const m = S.match;
  if (!m.pins.length) return ['press', 'save'];
  const booked = m.booked === 'win' ? id : m.x;
  if (m.pins[0] === booked && !promised(S, id, m.x, 'lie') && !promised(S, m.x, id, 'lie'))
    return ['straight', 'split'];
  return ['short', 'long'];
}
export function fall(S, k, id) {
  const m = S.match;
  if (!choices(S, id).includes(k)) throw new Error('Not this fall');
  if (k === 'straight') {
    m.phase = 'one';
    add(S, 'twostraight');
    return;
  }
  const first = !m.pins.length, mine = first ? k === 'press' : m.pins[0] !== id;
  const hard = k === 'long' || k === 'press';
  change(S, id, 'body', hard ? (first ? FALLS.press : FALLS.long) : mine ? 0 : FALLS.wait);
  if (hard) change(S, m.x, 'body', FALLS.wear);
  m.meter += (hard ? FALLS.loud : FALLS.quiet) * known(S);
  if (k === 'long') add(S, 'longfall');
  m.pins.push(mine ? id : m.x);
  add(S, mine ? 'fallmine' : 'falltheirs');
  if (!first) add(S, 'level');
  m.phase = first ? 'secondFall' : 'one';
}
// If the one a fall down fights back and wins, it takes two pins to do it.
export function score(S, r) {
  const m = S.match;
  if (m.pins.length === 1 && m.pins[0] !== r.winner) {
    const last = m.log.splice(-2);
    add(S, r.winner === m.x ? 'falltheirs' : 'fallmine');
    add(S, 'level');
    m.log.push(...last);
    m.pins.push(r.winner);
  }
  m.pins.push(r.winner);
  r.pins = m.pins;
}
