// What the game remembers for you. It repeats what was said and what everybody saw, and it never says who was lying.
import { BIG } from '../rules/table.js';
import { reasons, soreAt, stories } from '../rules/record.js';
import { date, weekday } from './calendar.js';
import { parts, told } from './claims.js';
import { forWhat } from './court.js';
import { kept } from './deals.js';
import { missed } from './match.js';
import { N, Poss, and, cap, he, him, his, names, obj, poss, v } from './people.js';

const same = (c, k, who) => c?.k === k && c.who === who;
// Everything that anybody has said to you about one thing, oldest first.
export function about(pg, k, who, not) {
  const list = pg.log.filter((e) => e !== not && ['claim', 'heard'].includes(e.k) && same(e.c, k, who) && e.by !== 'you').map((e) => (e.k === 'heard' ? 'You heard that ' : '') + told(e) + ' ' + weekday(e.day) + '.');
  return [...new Set(list)].slice(-4);
}
// What you've told people about it yourself. It's as well to keep it straight.
export const mine = (pg, k, who = 'you') => [...new Set(pg.log.filter((e) => e.k === 'claim' && e.by === 'you' && same(e.c, k, who)).map(told))].slice(-4);
// One line for anything that went wrong where everybody could see it.
export function trouble(e) {
  const x = e.near[0];
  switch (e.job) {
    case 'ring':
      return N(x) + ' ' + v(x, 'was', 'were') + ' in the ring when ' + poss(e.victim) + ' ' + parts[e.part] + (e.part === 'hands' ? ' went.' : ' went.');
    case 'tag':
      return missed(e);
    case 'shirt':
      return N(x) + ' stopped the main event.';
    case 'count':
      return N(x) + ' ' + v(x, 'has', 'have') + ' a funny way of counting to three. It suited ' + obj(e.forWhom) + '.';
    case 'truck':
      return e.stolen ? 'The truck was gone, with the ring in it.' : N(x) + ' had the keys, and the truck was late.';
    case 'car':
      return names(e.near) + (e.near.length > 1 ? ' were in the car' : ' ' + v(x, 'was', 'were') + ' in a car') + ' that stopped on the hill.';
    case 'left':
      return N(x) + ' drove off without ' + obj(e.victim) + '.';
  }
  return '';
}
export const asking = (e) => ({ ring: 'Did ' + obj(e.near[0]) + ' mean to hurt ' + obj(e.victim) + '?', tag: 'Did ' + obj(e.near[0]) + ' mean to miss that hand?', shirt: 'Why did ' + obj(e.near[0]) + ' stop it?', count: 'Was that count straight?', truck: 'Was that truck late on purpose?', car: 'Did somebody do that to the car?', left: 'Did ' + obj(e.near[0]) + ' mean to leave ' + obj(e.victim) + '?' })[e.job];
const saw = {
  sight: (e) => Poss(e.who) + ' case is packed. You had to move it.',
  room: (e) => 'You shared a room. ' + (e.packed == null ? 'There was a padlock on ' + his(e.who) + ' case.' : e.packed ? cap(his(e.who)) + ' case was packed.' : cap(his(e.who)) + ' case wasn’t packed.'),
  opened: (e) => 'The owner had ' + poss(e.who) + ' case opened. It ' + (e.letter ? 'was packed, and ' + he(e.who) + ' had the solicitor’s letter.' : e.packed ? 'was packed.' : 'wasn’t packed.'),
  atOffice: (e) => 'You saw ' + him(e.who) + ' coming out of the booker’s office.',
  lidOff: (e) => 'You saw ' + him(e.who) + ' with the lid off the tin.',
  ownedUp: (e) => cap(he(e.who)) + ' owned up to signing.',
  picture: (e) => (e.key != null ? 'You’ve got a picture of ' + him(e.who) + ' doing something on purpose.' : 'You’ve got a picture of ' + him(e.who) + ', doing nothing wrong.'),
  off: (e) => cap(he(e.who)) + ' couldn’t go on.',
  door: (e) => cap(he(e.who)) + ' couldn’t pay the man in the door.',
  flush: (e) => cap(he(e.who)) + ' had a fold of notes on ' + him(e.who) + ', after telling the man that there wasn’t any.',
  atPhone: (e) => cap(he(e.who)) + ' was in the telephone box when you came out.'
};
// Everything that you know about one person, newest first. [when, what].
export function dossier(pg, id) {
  const out = [];
  // “Nobody meant it” isn't worth much unless you remember what it was about.
  const quote = (e) => {
    const about = e.c?.k === 'blame' && pg.log.find((x) => x.k === 'trouble' && x.key === e.c.key);
    return (about ? trouble(about) + ' ' : '') + (e.k === 'heard' ? 'You heard this. ' : '') + told(e);
  };
  for (const e of pg.log) {
    const add = (t) => t && out.push([date(e.day), t]);
    if (saw[e.k] && e.who === id) add(saw[e.k](e));
    if (['claim', 'heard'].includes(e.k) && e.by === id) add(quote(e));
    else if (e.k === 'claim' && e.c.who === id && e.by !== 'you') add(quote(e));
    if (e.k === 'trouble' && e.near.includes(id)) add(trouble(e));
    if (e.k === 'word' && [e.from, e.to].includes(id) && ['kept', 'broken'].includes(e.fate)) add(kept(e));
    if (e.k === 'return' && e.b === id && ['kept', 'broken'].includes(e.state)) add(cap(he(id)) + (e.state === 'kept' ? ' kept' : ' broke') + ' ' + his(id) + ' promise to ' + obj(e.a) + '.');
    if (e.k === 'light' && e.by === id) add(cap(he(id)) + ' said that the tin was light by $' + e.n + '.');
    if (e.k === 'counted' && e.short && e.held.some((h) => h.id === id)) add('The tin was $' + e.short + ' short, and ' + he(id) + '’d had it.');
    if (e.k === 'verdict' && e.who === id) add('Court found ' + him(id) + (e.guilty ? ' guilty of ' : ' not guilty of ') + forWhat(e.charge, id) + '.');
    if (e.k === 'witness' && e.by === id) add('In court, ' + he(id) + ' spoke ' + (e.against ? 'against ' : 'up for ') + obj(e.who) + '.');
  }
  for (const r of reasons(pg, id)) out.push([date(r.day), votes(r, id)]);
  const sore = Object.keys(soreAt(pg, id));
  if (sore.length) out.push(['As far as you know', cap(his(id)) + ' ' + and(sore.map((k) => parts[k])) + (sore.length > 1 || sore[0] === 'hands' ? ' are' : ' is') + ' bad.']);
  return out.reverse();
}
const because = { need: 'because somebody might need to borrow from it', trouble: 'in case of trouble on the road', who: 'because of who was carrying it', quiet: 'and wouldn’t say why', safe: 'because it’s safe there', share: 'because it’s shared out at the end', light: 'to see it counted' };
export const votes = (r, id, who = cap(he(id))) => who + ' wanted the tin ' + (r.up ? 'banked, ' : 'left alone, ') + because[r.why] + '.' + (r.so === true ? { need: ' ' + cap(he(id)) + ' did borrow from it.', trouble: ' They did need another ring.', light: ' It was light.' }[r.why] : r.so === false && r.why === 'trouble' ? ' The truck got there. They didn’t need another ring.' : '');

// Every big night, and who has said that they were asked about it.
export function nights(pg) {
  return BIG.map((d) => {
    const said = [];
    for (const id of pg.cast) {
      if (id === 'you') continue;
      const list = stories(pg, id).filter((s) => s.v === d);
      if (list.length) said.push({ id, to: [...new Set(list.map((s) => s.to))] });
    }
    return { day: d, said };
  });
}
