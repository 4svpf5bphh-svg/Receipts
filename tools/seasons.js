// Whole seasons with nobody in the seats, to see if it's fair and if it's tense. node tools/seasons.js 1000 [seed]
import { BIG, SEATS } from '../rules/table.js';
import { bare } from '../rules/endings.js';
import { Table } from '../table/table.js';
import { brain } from '../seats/brain.js';
import { standin } from '../seats/standin.js';

const N = +process.argv[2] || 300,
  salt = process.argv[3] || 's';
const pc = (n, of = N) => ((100 * n) / (of || 1)).toFixed(0) + '%';
const C = {},
  add = (k, n = 1) => (C[k] = (C[k] || 0) + n);
const why = {},
  jobs = {},
  meant = {},
  level = {},
  bySeat = Object.fromEntries(SEATS.map((id) => [id, { signed: 0, gone: 0, major: 0, victory: 0, minor: 0, defeat: 0 }])),
  byAim = {},
  signedN = Array(8).fill(0),
  goneDay = {},
  fellN = [0, 0, 0, 0, 0, 0],
  reason = { yes: {}, no: {}, crook: [0, 0], honest: [0, 0] };
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const t = new Table({ seed: salt + i, brain, standin }),
    S = t.S,
    ev = S.log.map((x) => x.event);
  const signers = S.seats.filter((p) => p.signed);
  signedN[signers.length]++;
  fellN[S.fell.length]++;
  if (S.end === 'folded') add('folded');
  if (S.gone) {
    add('gone');
    goneDay[S.secret.find((e) => e.k === 'phone' && e.who === S.gone).day] = (goneDay[S.secret.find((e) => e.k === 'phone' && e.who === S.gone).day] || 0) + 1;
  }
  const causes = S.secret.filter((e) => e.k === 'cause');
  for (const c of causes) {
    const j = (jobs[c.job] ||= [0, 0]);
    j[0]++;
    if (c.culprit) j[1]++;
  }
  for (const f of S.fell) {
    why[f.why] = (why[f.why] || 0) + 1;
    const near = ev.findLast((e) => e.k === 'trouble' && e.day <= f.day && ((f.why === 'hurt' && e.job !== 'shirt' && e.out && f.who.includes(e.victim)) || (f.why === 'late' && (e.late?.some((x) => f.who.includes(x)) || f.who.includes(e.victim))) || (f.why === 'stopped' && e.job === 'shirt') || (f.why === 'ring' && e.job === 'truck')));
    const on = f.why === 'door' ? S.secret.some((e) => e.k === 'pretended' && e.day === f.day && f.who.includes(e.who)) : f.why === 'off' ? S.secret.some((e) => e.k === 'off' && e.day === f.day && f.who.includes(e.who) && e.meant) : f.why === 'home' ? !!S.seats.find((p) => p.id === f.who[0]).signed : near && !!causes.find((c) => c.key === near.key).culprit;
    if (on) meant[f.why] = (meant[f.why] || 0) + 1;
  }
  add('fell', S.fell.length);
  add('bigs', Math.min(BIG.filter((d) => d <= S.nights.at(-1).day).length, 5));
  for (const p of S.seats) {
    level[p.marks.level] = (level[p.marks.level] || 0) + 1;
    bySeat[p.id][p.marks.level]++;
    if (p.signed) bySeat[p.id].signed++;
    if (S.gone === p.id) bySeat[p.id].gone++;
    const a = (byAim[p.aim] ||= { n: 0, aim: 0, signed: 0 });
    a.n++;
    if (p.marks.aim) a.aim++;
    if (p.signed) a.signed++;
    if (p.signed) {
      add('sMajor' + p.marks.level);
      add('signers');
      if (S.fell.some((f) => f.day === p.first)) add('firstFell');
    } else add('hMajor' + p.marks.level);
  }
  for (const r of S.board.filter((x) => x.from)) add('ret_' + r.state);
  add('door', ev.filter((e) => e.k === 'door').length);
  add('courts', S.courts.length);
  if (S.end === 'over') for (const p of S.seats.filter((x) => x.sheet && !x.out_)) add(bare(S, p) ? 'dud' : 'fine');
  add('convicted', ev.filter((e) => e.k === 'verdict' && e.guilty).length);
  add('rightly', S.secret.filter((e) => e.k === 'trial' && e.guilty && e.charge === 'signed' && e.signed).length);
  add('signedGuilty', S.secret.filter((e) => e.k === 'trial' && e.guilty && e.charge === 'signed').length);
  add('calls', S.secret.filter((e) => e.k === 'caseOpened' && e.place === 'owner').length);
  add('callsRight', S.secret.filter((e) => e.k === 'caseOpened' && e.place === 'owner' && e.packed && S.seats.find((p) => p.id === e.who).signed).length);
  add('left', ev.filter((e) => e.k === 'trouble' && e.job === 'left').length);
  add('robbed', S.nights.flatMap((n) => n.results).filter((r) => r.robbed).length);
  add('matches', S.nights.flatMap((n) => n.results).filter((r) => !r.off).length);
  for (const e of ev.filter((e) => e.k === 'bankVote')) {
    add('votes');
    if (e.passed) add('banked');
    for (const id of Object.keys(e.up)) {
      const s = S.seats.find((p) => p.id === id),
        crook = s.signed && s.signed <= e.day;
      reason[crook ? 'crook' : 'honest'][e.up[id] ? 0 : 1]++;
      const box = e.up[id] ? reason.yes : reason.no;
      (box[e.why[id]] ||= [0, 0])[crook ? 1 : 0]++;
    }
  }
  const tells = S.secret.filter((e) => e.k === 'said');
  add('said', tells.length);
  add('lies', tells.filter((e) => e.true === false).length);
  const mine = tells.filter((e) => e.said.c.k === 'night' && e.said.c.who === e.said.by);
  add('nights', mine.length);
  add('nightLies', mine.filter((e) => !e.true).length);
  add('toYou', tells.filter((e) => e.said.to === 'you').length);
  add('toYouLies', tells.filter((e) => e.said.to === 'you' && e.true === false).length);
  add('visitsYou', ev.filter((e) => e.k === 'met' && e.b === 'you').length);
  add('deals', S.deals.length);
}
const ms = (Date.now() - t0) / N;
const list = (o, of = N) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + pc(v, of)).join(', ');
console.log(N + ' seasons, ' + ms.toFixed(0) + ' ms each');
console.log('Signed: ' + signedN.map((n, i) => i + ':' + pc(n)).join(' ') + '  average ' + (C.signers / N).toFixed(2) + ', and the first night they were given fell for ' + pc(C.firstFell || 0, C.signers));
console.log('Big nights that fell: ' + pc(C.fell, C.bigs) + '   by how many: ' + fellN.map((n, i) => i + ':' + pc(n)).join(' '));
console.log('  why: ' + list(why, C.fell) + '   on purpose: ' + Object.keys(why).map((k) => k + ' ' + pc(meant[k] || 0, why[k])).join(', '));
console.log('Trouble a season (meant): ' + Object.keys(jobs).map((k) => k + ' ' + (jobs[k][0] / N).toFixed(2) + ' (' + pc(jobs[k][1], jobs[k][0]) + ')').join(', '));
console.log('Company folded ' + pc(C.folded || 0) + ', somebody left ' + pc(C.gone || 0) + ' on ' + JSON.stringify(goneDay));
console.log('Levels: ' + list(level, N * 7));
console.log('  signed: ' + ['major', 'victory', 'minor', 'defeat'].map((k) => k + ' ' + pc(C['sMajor' + k] || 0, C.signers)).join(', ') + '   never signed: ' + ['major', 'victory', 'minor', 'defeat'].map((k) => k + ' ' + pc(C['hMajor' + k] || 0, N * 7 - C.signers)).join(', '));
console.log('Seats: ' + SEATS.map((id) => id + ' signed ' + pc(bySeat[id].signed) + ' left ' + pc(bySeat[id].gone) + ' won ' + pc(bySeat[id].major + bySeat[id].victory)).join('; '));
console.log('Aims: ' + Object.entries(byAim).map(([k, a]) => k + ' ' + pc(a.aim, a.n) + ' (signed ' + pc(a.signed, a.n) + ')').join(', '));
const rets = ['kept', 'held', 'broken', 'stopped', 'fell', 'up'].map((k) => k + ' ' + pc(C['ret_' + k] || 0, N * 7));
console.log('Promises on the board: ' + rets.join(', ') + '   robbed ' + (C.robbed / N).toFixed(1) + ' of ' + (C.matches / N).toFixed(1) + ' matches');
console.log('Kept outside by the man in the door: ' + (C.door / N).toFixed(2) + ' a season');
console.log('Court ' + (C.courts / N).toFixed(2) + ', guilty ' + pc(C.convicted || 0, C.courts) + ', of those charged with signing ' + pc(C.rightly || 0, C.signedGuilty) + ' had. Calls to the owner ' + (C.calls / N).toFixed(2) + ', right ' + pc(C.callsRight || 0, C.calls) + '. Left at the garage out of spite ' + (C.left / N).toFixed(2));
console.log('In the spring, somebody on their sheet had signed: ' + pc(C.dud || 0, (C.dud || 0) + C.fine));
console.log('Banking: passed ' + pc(C.banked || 0, C.votes) + '. Crooks object ' + pc(reason.crook[1], reason.crook[0] + reason.crook[1]) + ', others ' + pc(reason.honest[1], reason.honest[0] + reason.honest[1]) + '. Reasons (others/crooks): ' + JSON.stringify(reason.no) + ' ' + JSON.stringify(reason.yes));
console.log('Said ' + (C.said / N).toFixed(0) + ' things, ' + pc(C.lies, C.said) + ' lies. About their own night ' + (C.nights / N).toFixed(0) + ', ' + pc(C.nightLies, C.nights) + ' lies. To one seat ' + (C.toYou / N).toFixed(1) + ', ' + pc(C.toYouLies, C.toYou) + ' lies. Came to see it ' + (C.visitsYou / N).toFixed(1) + '. Deals ' + (C.deals / N).toFixed(1));
