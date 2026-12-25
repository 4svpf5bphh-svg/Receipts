// Plays a lot of tours and says how they went.   node tools/tours.js 400
import { KINDS, play } from './bots.js';
import { got } from '../rules/agendas.js';
import { NPCS, SEATS } from '../rules/table.js';
const n = Number(process.argv[2]) || 300, pc = (a, b) => Math.round((100 * a) / b) + '%';
for (const kind of Object.keys(KINDS)) {
  const t = { shot: 0, belt: 0, end: 0, nights: 0, aim: 0, over: 0, office: 0, word: 0, body: 0, cash: 0, shows: 0, changes: 0, court: 0, late: 0, stars: 0, matches: 0, mine: 0, pinned: 0, shootsOnMe: 0, wins: 0, scenes: {}, champs: {}, npcaim: 0, first: {}, bodymin: 0 };
  for (let s = 1; s <= n; s++) {
    let low = 100;
    const S = play(s, kind, { each: (S) => (low = Math.min(low, S.people.you.body)) }), p = S.people.you;
    t.bodymin += low;
    const m = S.results.filter((r) => r.a === 'you' || r.b === 'you');
    t.matches += m.length;
    t.stars += m.reduce((a, r) => a + r.stars, 0);
    t.wins += m.filter((r) => r.winner === 'you').length;
    t.shootsOnMe += m.filter((r) => r.shooter && r.shooter !== 'you').length;
    t.shot += m.some((r) => r.title);
    const f = m.find((r) => r.title);
    if (f) t.first[f.show] = (t.first[f.show] || 0) + 1;
    t.belt += p.nights > 0;
    t.nights += p.nights;
    t.end += S.champ === 'you';
    t.aim += got(S, 'you');
    for (const k of ['over', 'office', 'word', 'body', 'cash']) t[k] += p[k];
    t.changes += S.log.filter((e) => e.k === 'crown').length;
    t.court += S.log.filter((e) => e.k === 'court').length;
    t.late += S.bills.some((b) => b.late);
    for (const x of SEATS) t.champs[x] = (t.champs[x] || 0) + S.people[x].nights;
    t.npcaim += NPCS.filter((x) => got(S, x)).length;
  }
  console.log(kind.padEnd(9), 'shot', pc(t.shot, n), '| belt', pc(t.belt, n), '| champ at end', pc(t.end, n), '| nights', (t.nights / n).toFixed(1), '| aim', pc(t.aim, n), '| stars', (t.stars / t.matches).toFixed(1), '| wins', pc(t.wins, t.matches), '| crossed', pc(t.shootsOnMe, t.matches),
    '\n          over', Math.round(t.over / n), 'office', Math.round(t.office / n), 'word', Math.round(t.word / n), 'body', Math.round(t.body / n), 'lowest', Math.round(t.bodymin / n), 'cash', Math.round(t.cash / n), '| matches', (t.matches / n).toFixed(1), '| belt changes', (t.changes / n).toFixed(1), '| court', (t.court / n).toFixed(1), '| late bills', pc(t.late, n), '| their aims', pc(t.npcaim, n * 9),
    '\n          first shot by show', JSON.stringify(t.first), 'nights', Object.entries(t.champs).map(([k, v]) => k + ' ' + (v / n).toFixed(1)).join(', '));
}
