import { officeKinds, officePlayer, officeMeasures, officeWatch, countOffice } from './office-balance.js';
import { moneyKinds, spending, moneyMeasures, countMoney } from './money.js';
import { kinds, courtPlayer, observe, measures, countCourt } from './court.js';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { play } from '../solo/drive.js';
import { styles, strategy } from './strategies.js';
import { habits, socialKinds, socialPlayer } from './bots.js';
import { socialMeasures, socialWatch, countSocial } from './social-balance.js';
import { AIMS } from '../rules/table.js';
import { truthOf } from '../rules/talk.js';

export function tally(kind, n) {
  const office = process.env.RECEIPTS_ROUND === 'office';
  const social = process.env.RECEIPTS_ROUND === 'social';
  const measureInfluence = !office && !social && process.env.RECEIPTS_ROUND !== 'money';
  const counts = { major: 0, victory: 0, minor: 0, defeat: 0, left: 0, gone: 0, engaged: 0, late: 0, lie: 0 };
  const aims = Object.fromEntries(AIMS.map((k) => [k, [0, 0]]));
  let days = 0;
  const sample = [],
    extra = {
      court: measures(),
      social: socialMeasures(),
      office: officeMeasures(),
      money: moneyMeasures(),
      none: 0,
      packed3: 0,
      gone4: 0,
      full: 0,
      sign: 0,
      wrong: 0,
      meant: 0,
      unpack: 0,
      blackmail: 0,
      claims: 0,
      trueClaims: 0,
      eligible: 0,
      early: 0,
      near: 0,
      innocent: 0,
      departures: {}
    };
  for (let i = 0; i < n; i++) {
    const aim = kind.startsWith('aim: ') ? kind.slice(5) : AIMS[i % AIMS.length],
      observed = new Map(),
      packed = {},
      changes = new Set(),
      bot = socialPlayer(kind, officePlayer(kind, spending(kind, courtPlayer(kind,
        strategy(kinds.includes(kind) || moneyKinds.includes(kind) || officeKinds.includes(kind) || socialKinds.includes(kind) ? habits[2] : kind,
          packed, measureInfluence ? changes : undefined)))));
    let first;
    const S = play(i + 1, { you: { aim } }, { you: bot }, (q, a, s) => {
      // A controlled perception experiment only. Never pass the world into a seat.
      if (social) socialWatch(extra.social, q, s);
      if (office) officeWatch(observed, q, a, s);
      if (measureInfluence) observe(changes, q, a, bot);
      if (q.ask === 'approach' && q.seat === 'you') for (const p of s.seats) packed[p.id] = !!p.packed;
      if (q.ask === 'ring' && q.can && q.seat === 'you' && !first) first = [i + 1, s.day, q.mate, q.value, q.clear, q.good];
    });
    if (first && sample.length < 20) sample.push(first);
    if (social) countSocial(extra.social, S);
    if (office) countOffice(extra.office, S, observed);
    else if (!social) countMoney(extra.money, S);
    const me = S.seats[0],
      events = S.log.map((x) => x.event),
      causes = S.secret.filter((x) => x.k === 'cause');
    const cases = S.secret.find((x) => x.k === 'cases' && x.day === 3);
    extra.packed3 += Object.entries(cases?.packed || {}).filter(([id, v]) => id !== 'you' && v).length;
    extra.gone4 += !!S.gone && S.day <= 4;
    extra.none += !S.secret.some((x) => x.k === 'phone');
    extra.full += S.end === 'stayed';
    extra.sign += S.log.some((x) => (x.see === 'all' || x.see.includes('you')) && x.event.who !== 'you' && x.event.packed);
    extra.wrong += causes.length;
    extra.meant += causes.filter((x) => x.culprit).length;
    for (const d of S.deals) {
      const terms = d.give.concat(d.want);
      extra.unpack += terms.includes('unpack');
      extra.blackmail += terms.includes('quiet');
    }
    const claims = S.secret.filter((x) => x.k === 'said' && x.said.c.k === 'case' && x.said.c.v && x.said.c.who !== x.said.by);
    extra.claims += claims.length;
    extra.trueClaims += claims.filter((x) => x.actual.v).length;
    if (S.seats.find((x) => x.id === 'presidente').aim !== 'company') {
      extra.eligible++;
      extra.early += S.secret.some((x) => x.k === 'cases' && x.day <= 3 && x.packed.presidente);
    }
    if (S.gone) extra.departures[S.gone] = (extra.departures[S.gone] || 0) + 1;
    if (S.day >= 6) {
      const near = {};
      for (const e of events) if (e.k === 'trouble' && e.day <= 6) for (const id of e.near) near[id] = (near[id] || 0) + 1;
      const top = Object.keys(near).sort((a, b) => near[b] - near[a])[0];
      if (top) {
        extra.near++;
        extra.innocent += !causes.some((x) => x.day <= 6 && x.culprit === top);
      }
    }
    counts[me.marks.level]++;
    counts.left += S.left === 'you';
    days += S.day;
    aims[aim][0]++;
    aims[aim][1] += me.marks.level === 'major';
    counts.gone += !!S.gone;
    counts.late += me.late;
    counts.engaged += S.log.some((e) => e.event.k === 'engaged');
    const swung = !social && countCourt(extra.court, S, changes);
    counts.lie += measureInfluence && (swung || S.secret.some((x) => x.k === 'said' && changes.has(x.said) && !truthOf(S, x).true));
  }
  const pct = (x) => ((100 * x) / n).toFixed(2) + '%';
  return {
    kind,
    row: [kind, ...Object.entries(counts).map(([k, v]) => k === 'lie' && !measureInfluence ? '—' : pct(v)), (days / n).toFixed(2)].join(' | '),
    aims: AIMS.map((x) => aims[x][0] ? ((100 * aims[x][1]) / aims[x][0]).toFixed(1) + '%' : '—'),
    sample,
    extra
  };
}
if (!isMainThread) parentPort.postMessage(tally(...workerData));
else if (process.argv[1]?.endsWith('seasons.js')) {
  const n = Number(process.argv[2]) || 4000;
  console.log(n, 'per player. Win | away | standing | left | lost | gone | engaged | late | consequential lie | mean night');
  const jobs = process.argv.slice(3).length
    ? process.argv.slice(3)
    : process.env.RECEIPTS_ROUND === 'social' ? [...socialKinds, ...AIMS.map((aim) => 'aim: ' + aim)]
    : process.env.RECEIPTS_ROUND === 'office' ? officeKinds.slice() : [...new Set([habits[2], habits[7], habits[9], ...habits, ...kinds, ...moneyKinds, ...Object.keys(styles)])];
  async function run() {
    while (jobs.length) {
      const worker = new Worker(new URL(import.meta.url), { workerData: [jobs.shift(), n] });
      const result = await new Promise((resolve, reject) => worker.on('message', resolve).on('error', reject));
      console.log(result.row);
      console.log(JSON.stringify([result.kind, result.aims, result.extra]));
      if (result.kind === habits[2])
        console.log(AIMS.join(' | '), '\n', result.aims.join(' | '), '\nFirst decisions', JSON.stringify(result.sample));
    }
  }
  await Promise.all(Array.from({ length: 4 }, run));
}
