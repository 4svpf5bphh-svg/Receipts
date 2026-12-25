// A season as whoever is playing it would read it, with one of the computers making the choices. node tools/read.js seed [show]
import { Game, fresh } from '../solo/game.js';
import { brain } from '../seats/brain.js';
import { page } from '../rules/state.js';
import { fact, question } from '../story/claims.js';
import { note } from '../story/deals.js';

const [seed = 'one', only] = process.argv.slice(2);
const g = new Game(fresh(seed, { lead: 'you' }));
const say = (...x) => (!only || +only === g.page.day) && console.log(...x);
const tell = (s) => {
  const bits = [s.sub && '(' + s.sub + ')', s.call && '!! ' + s.call + ' !!', s.who && '<' + s.who + '>', s.mugs && '<' + s.mugs + '>', s.item && '{' + s.item + '}', s.film && '~' + s.film + '~', s.h].filter(Boolean).join(' ');
  say('\n[' + s.place + '] ' + bits);
  for (const x of s.lines) say('    ' + x);
  if (s.beats) say('    ' + s.beats.map((b) => (b.count ? '* ' : '') + b.text).join(' / '));
  for (const x of s.rows || []) say('    ' + x.join(' ... '));
  for (const x of s.things || []) say('    ' + x.join(' | '));
  if (s.votes) say('    ', JSON.stringify(s.votes.up), JSON.stringify(s.votes.why));
  if (s.pairs) say('    ', JSON.stringify(s.pairs.pairs), JSON.stringify(s.pairs.alone));
};
let steps = 0;
while (!g.over && steps++ < 900) {
  const list = g.questions;
  if (g.save.day !== g.page.day || list[0]?.ask !== 'day') g.news().forEach(tell);
  g.saw();
  g.save.day = g.page.day;
  const q = list.find((x) => x.id) || list[0],
    pg = g.page,
    a = brain(page(g.S, 'you'), q) || {};
  if (q.ask === 'question') say('  ? ' + q.from + ' asks: ' + question(q.k, 'you', q.who, 'about trouble ' + q.key) + ' -> ' + (a.say ? fact(a.say, 'you', q.from) : 'nothing'));
  else if (q.ask === 'offer') say('  ? ' + q.from + ' offers: ' + note(pg, q.from, 'you', q.want, q.give).join(' ') + ' -> ' + JSON.stringify(a));
  else if (a.ask) say('  > ask ' + a.to + ': ' + question(a.ask.k, a.to, a.ask.who || a.to, 'about trouble'));
  else if (a.tell) say('  > tell ' + a.to + ': ' + fact(a.tell, 'you', a.to));
  else if (a.offer) say('  > offer ' + a.to + ': ' + note(pg, 'you', a.to, a.offer.give, a.offer.want).join(' '));
  else say('  > ' + q.ask + (q.id ? '#' : '') + ' ' + JSON.stringify(a));
  g.answer(q.id, a);
}
g.news().forEach(tell);
console.log('\nover', g.S.end, g.S.seats[0].marks, 'steps', steps);
const last = await import('../story/lastpage.js');
console.log('\n=== ' + last.headline(g.S));
last.finale(g.S).forEach(tell);
console.log(last.verdict(g.S));
for (const x of last.signings(g.S)) console.log(x.h + '. ' + x.lines.join(' '));
for (const x of last.nights(g.S)) console.log(x.h + '. ' + x.lines.join(' '));
for (const p of g.S.seats) console.log('\n' + p.id + '\n' + last.person(g.S, p.id).map(([a, b]) => '  ' + a + ': ' + [b].flat().join('\n      ')).join('\n'));
