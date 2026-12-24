import { roll, rumour, witnessed, suspicion, emptyWeight } from './worth.js';
import { W } from './temper.js';
import { promises } from '../rules/deals.js';

export function writeName(pg) {
  const p = pg.me;
  const frame = p.packed && roll(pg, 'deflect') < W.frameCourt;
  const risk = (id) =>
    (witnessed(pg, id) ? 1 : witnessed(pg, id) === false ? -emptyWeight(pg) : 0) +
    (rumour(pg, id) ? W.reportCourt : 0) +
    suspicion(pg, id) -
    W.riskCourt * p.trust[id];
  const options = pg.seats
    .filter((x) => x.id !== p.id && !x.caught && !pg.home.includes(x.id))
    .map(({ id }) => ({ id, score: (frame ? -1 : 1) * risk(id) + roll(pg, 'jury|' + id) * W.noiseCourt }));
  return options.sort((a, b) => b.score - a.score)[0]?.id || null;
}
export function testify(q, t) {
  const truth = q.facts.findIndex((x) => x.against === q.against);
  const falsehood = q.facts.findIndex((x) => x.against !== q.against);
  if (falsehood >= 0 && roll(q.page, 'testify') > t.honest) return falsehood;
  return truth;
}
export function vote(pg, t) {
  const p = pg.me,
    who = pg.tonight.trial;
  const promised = promises(pg, p.id).find((x) => ['open', 'shut'].includes(x.k));
  if (promised && roll(pg, 'handshake') < t.honest) return promised.k === 'open';
  const seen = witnessed(pg, who);
  let chance = W.chanceCourt - W.doubtCourt * p.trust[who];
  if (seen) chance += W.factCourt;
  if (seen === false) chance -= W.factCourt * emptyWeight(pg);
  if (rumour(pg, who)) chance += W.leanCourt;
  for (const e of pg.log)
    if (e.day === pg.day) {
      if (e.k === 'bench') chance += e.why === 'photo' ? W.caseCourt : W.proofCourt;
      if (e.k === 'witness' && e.by !== p.id)
        chance += (e.against ? 1 : -emptyWeight(pg)) * (['case', 'sight', 'heard'].includes(e.kind) ? W.factCourt : W.riskCourt);
      if (e.k === 'defence') {
        if (e.answer === 'open' && !seen) chance -= W.leanCourt;
        const x = e.redirect?.who;
        if (x === p.id) chance += W.pointCourt;
        else if (x && p.trust[x] < p.trust[who]) chance -= W.leanCourt;
      }
    }
  return roll(pg, 'hand') < chance;
}
