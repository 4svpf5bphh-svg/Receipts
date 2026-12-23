// What an NPC says: which claims it makes, and whether they are so. The words themselves are in story/, and are the same either way.
import { AIMS, NAMED } from '../rules/table.js';
import { dice, temper, plan, promises, matchOf, foeOf } from './mind.js';

/* "What are you going to do tonight?" A liar says what you would like to hear */
export function sayPlan(pg, to) {
  const v = plan(pg); if (!v) return { k: 'nothing', who: pg.me.id };
  const nice = { up: 'stay', hold: 'light', bend: 'straight' }[v] || v;
  return { k: 'plan', who: pg.me.id, v: dice(pg, 'tell' + to) < temper(pg).plan ? v : nice, src: 'self' };
}
const wrongAim = (pg, who, real) => {
  const l = AIMS.filter(a => a !== real), v = l[Math.floor(dice(pg, 'wrong' + who) * l.length)], names = pg.seats.map(s => s.id).filter(x => x !== who);
  return { k: 'aim', who, v, pick: NAMED.includes(v) ? names[Math.floor(dice(pg, 'who' + who) * names.length)] : null, src: 'saw' };
};
/* "What do you make of Vic?" The most useful thing that they know, or something that they have made up */
export function sayAbout(pg, about, to) {
  const straight = dice(pg, `about|${about}`) < temper(pg).about, me = pg.me.id;
  const seen = pg.log.findLast(e => e.k === 'aim' && e.who === about), word = promises(pg, about, me)[0];
  if (!straight) return dice(pg, 'dodge' + about) < .35 ? { k: 'nothing', who: about } : wrongAim(pg, about, seen?.aim);
  if (seen) return { k: 'aim', who: about, v: seen.aim, pick: seen.pick, src: 'saw' };
  if (word) return { k: 'word', who: about, to: me, term: { k: word }, src: 'saw' };
  const heard = pg.log.findLast(e => e.k === 'heard' && e.day === pg.day && e.from === about && e.to !== to); if (heard && heard.term.k !== 'now') return { k: 'word', who: about, to: heard.to, term: heard.term, src: 'saw' };
  const stub = pg.log.findLast(e => e.k === 'stubs' && e.who === about); if (stub) return { k: 'did', who: about, v: 'took', src: 'saw' };
  const told = pg.log.findLast(e => e.k === 'claim' && e.c.who === about && e.c.k === 'aim' && e.by !== about && e.to === me && e.by !== to); if (told) return { ...told.c, asked: undefined, src: told.by };
  return { k: 'nothing', who: about };
}
/* something that they came to tell you, without being asked */
export function gossip(pg, to) {
  const t = temper(pg), me = pg.me.id, foe = foeOf(pg.tonight, to);
  if (t.about > .9 && t.belief > .9) {                                   // tells everybody what he was promised
    const d = pg.deals.filter(d => d.day === pg.day && d.a !== to && d.b !== to).at(-1);
    if (d) { const who = d.a === me ? d.b : d.a, term = d.a === me ? d.want : d.give; if (term.k !== 'now') return { k: 'word', who, to: me, term, src: 'saw' }; }
  }
  if (foe && foe !== me && matchOf(pg.tonight, foe).l === foe && t.about < .6 && dice(pg, 'stir') < .55) return { k: 'plan', who: foe, v: 'up', src: 'saw' };
  if (foe && foe !== me) { const c = sayAbout(pg, foe, to); if (c.k !== 'nothing' && dice(pg, 'chat') < .6) return c; }
  return null;
}
