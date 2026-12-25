// Wrestlers' court. Everybody gets to say one thing, and then everybody votes.
import { charges, fact, forWhat, helps, punish } from '../story/court.js';
import { the } from '../story/calendar.js';
import { N, Poss, he, him, names, obj } from '../story/people.js';
import { done, page } from './app.js';
import { ask, people } from './steps.js';
import { mem } from './ui.js';

const against = (q) => (q.by === 'you' ? 'You' : N(q.by)) + ' against ' + obj(q.who);
export const plead = (q) =>
  ask({
    place: 'court', sub: 'Wrestlers’ court', who: q.by, h: 'It’s you', lines: [N(q.by) + ' says that you’re guilty of ' + forWhat(q.charge, 'you') + '.' + (q.proof ? ' The poster’s on the table.' : '')],
    options: [{ v: 'deny', t: 'Say that you didn’t' }, { v: 'point', t: 'Say that it was somebody else', hint: 'It works better if they believe it' }, { v: 'own', t: 'Say that you did', hint: q.charge === 'signed' ? (page().pair || page().seats.filter((p) => p.owned).length >= 2 ? 'The places in Loser Leaves Town are already taken' : 'If you signed, that’s owning up. You’ll be in Loser Leaves Town') : 'The judge goes easier on people who say so' }],
    done: (plea) => (plea === 'point' ? people({ place: 'court', h: 'Who was it?', back: () => plead(q), ids: q.points, done: (point) => done(0, { plea, point }) }) : done(0, { plea }))
  });
export const witness = (q) =>
  ask({
    place: 'court', sub: against(q) + ' · ' + charges[q.charge], h: 'Do you say anything?', lines: ['You can stand up and say one thing.'],
    options: [...q.facts.map((f, i) => ({ v: i, t: '“' + fact(f, q.who) + '”', hint: helps(f, q.who) })), { v: null, t: 'Stay sitting down' }], done: (i) => done(0, { fact: i }), cls: 'court'
  });
export function jury(q) {
  const said = new Map();
  for (const e of page().log.filter((x) => x.k === 'witness' && x.day === page().day && x.who === q.who)) said.set(fact(e, e.who), [...(said.get(fact(e, e.who)) || []), e.by]);
  ask({
    place: 'court', sub: against(q) + ' · ' + charges[q.charge], who: q.who, h: 'Did ' + he(q.who) + ' do it?', lines: q.point ? [N(q.who) + ' says that it was ' + obj(q.point) + '.'] : [], more: mem([...said].map(([text, by]) => names(by) + ' said: “' + text + '”').slice(-4), 'What was said'),
    options: [{ v: true, t: 'Guilty', hint: 'Put your hand up' }, { v: false, t: 'Not guilty', hint: 'Keep it down' }], done: (guilty) => done(0, { guilty })
  });
}
export const sentence = (q) =>
  ask({
    place: 'court', sub: 'You’re the judge', who: q.who, h: 'What happens to ' + him(q.who) + '?', lines: ['The towel’s on your head. Everybody’s waiting.'],
    options: q.choices.map((k) => ({ v: k, t: punish[k][0], hint: k === 'poster' ? Poss(q.who) + ' name comes off ' + the(q.bill.night) + ', and ' + (q.bill.now === 'you' ? 'yours' : obj(q.bill.now) + '’s') + ' goes on. Nobody owes anybody for that one' : k === 'strip' ? 'Take ' + new Intl.ListFormat('en-GB').format(q.holds.map((x) => ({ belt: 'the belt', tin: 'the tin', keys: 'the truck keys' })[x])) + ' off ' + him(q.who) : punish[k][1] })),
    done: (what) => done(0, { what })
  });
