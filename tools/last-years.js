// node tools/last-years.js BASE [years per player] [first start]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { beltOffice } from '../rules/bag.js';
import { cardOffer } from '../rules/cards.js';
import { boutOf } from '../rules/booker.js';
import { play } from './bots.js';

const kinds = ['clean', 'climber', 'casual', 'wild', 'holdout', 'sharp', 'gambler', 'telly', 'afternoons'];
const add = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

function tally(playYear, kind, first, n, old) {
  const totals = { wins: 0, stars: 0, matches: 0, injuries: 0, pages: 0, events: {}, cash: {}, holdEligible: 0,
    holdOffered: 0, heldThree: 0, missing: 0, cardChance: 0, newPages: 0, maxNewPages: 0 };
  for (let seed = first; seed < first + n; seed++) {
    const losses = new Set(), offers = new Set(), cards = new Set();
    let newPages = 0;
    const S = playYear(seed, kind, { shows: 24, each(s) {
      totals.pages++;
      if (old) return;
      if (s.stage === 'back') {
        const b = boutOf(s, 'you');
        if (s.champ === 'you' && b.title && b.lose === 'you') losses.add(s.show);
        if (s.time && beltOffice(s, 'you').some(o => o.k === 'beltHold')) offers.add(s.show);
        if (cardOffer(s, 'you')) cards.add(s.show);
      }
      if (s.stage === 'plus') newPages++;
    } });
    totals.newPages += newPages;
    totals.maxNewPages = Math.max(totals.maxNewPages, newPages);
    totals.wins += Number(S.year.winner === 'you');
    for (const r of S.results.filter(r => [r.a, r.b, r.third].includes('you'))) {
      totals.stars += r.stars;
      totals.matches++;
    }
    totals.injuries += S.log.filter(e => e.k === 'hurt' && e.who === 'you').length;
    if (losses.size >= 2) {
      totals.holdEligible++;
      totals.holdOffered += Number(offers.size > 0);
    }
    if (S.people.you.nights >= 3) {
      totals.heldThree++;
      totals.missing += Number(!!S.plus?.belts?.you?.missing);
    }
    totals.cardChance += cards.size;
    for (const e of S.log.filter(e => ['cards', 'studio', 'afternoon', 'beltHold'].includes(e.k) && e.by === 'you')) {
      const answer = e.answer || e.match || (e.good ? 'paid' : 'seized');
      add(totals.events, e.k + '.' + answer);
      if (e.mic) add(totals.events, 'mic.' + e.mic + '.' + (e.good ? 'good' : 'bad'));
      if (e.outcome) add(totals.events, 'hand.' + e.outcome);
      add(totals.cash, e.k, e.k === 'beltHold' ? e.good ? e.n : 0 : (e.cash || 0) - (e.owed || 0));
    }
  }
  return totals;
}
if (!isMainThread) {
  const { directory, kinds, first, count } = workerData;
  const { play: oldPlay } = await import(pathToFileURL(join(directory, 'tools/bots.js')));
  for (const kind of kinds) {
    const before = Object.hasOwn(kind, 'old')
      ? tally(oldPlay, kind.old, first, count, true) : null;
    const after = tally(play, kind.name, first, count, false);
    parentPort.postMessage({ kind: kind.name, before, after });
  }
} else {
  const [base, runs = '1200', start = '310001'] = process.argv.slice(2);
  assert.ok(base, 'Pass the starting revision');
  const first = Number(start), count = Number(runs), dir = mkdtempSync(join(process.cwd(), '.check-last-'));
  try {
    const archive = execFileSync('git', ['archive', base, 'package.json', 'rules', 'seats', 'story', 'tools', 'solo'], { maxBuffer: 16 * 1024 * 1024 });
    execFileSync('tar', ['-x', '-C', dir], { input: archive });
    const jobs = kinds.map((name, i) => ({ name, ...(i < 4 ? { old: name } : {}) }));
    const results = {};
    const workers = Math.min(4, jobs.length);
    await Promise.all(Array.from({ length: workers }, (_, index) => new Promise((resolve, reject) => {
      const worker = new Worker(new URL(import.meta.url), {
        workerData: { directory: dir, kinds: jobs.filter((_, i) => i % workers === index), first, count }
      });
      worker.on('message', r => { results[r.kind] = r; console.log(JSON.stringify(r)); });
      worker.on('error', reject);
      worker.on('exit', code => code ? reject(Error('Year worker exited with ' + code)) : resolve());
    })));
    const pct = x => 100 * x.wins / count;
    const mean = (x, k) => x[k] / count;
    const climber = results.climber, casual = results.casual;
    const faults = [];
    for (const kind of kinds) {
      const { before = null, after } = results[kind], base = before || climber.before;
      const stars = x => x.stars / x.matches;
      console.log(kind, [pct(base), pct(after), stars(base), stars(after), mean(base, 'injuries'),
        mean(after, 'injuries'), mean(base, 'pages'), mean(after, 'pages')].map(n => n.toFixed(3)).join(' '));
      if (before && Math.abs(pct(base) - pct(after)) > 4) faults.push(kind + ' wins moved more than 4 points');
      if (!before && pct(after) - pct(climber.after) > 4) faults.push(kind + ' won more than 4 points above the climber');
      if (Math.abs(stars(after) / stars(base) - 1) > 0.05) faults.push(kind + ' stars moved more than 5%');
      if (Math.abs(after.injuries / base.injuries - 1) > 0.05) faults.push(kind + ' injuries moved more than 5%');
    }
    const sharp = (results.sharp.after.cash.cards || 0) / count;
    const gambler = (results.gambler.after.cash.cards || 0) / count;
    if (sharp < -20 || sharp > 40) faults.push('Sharp cash ' + sharp);
    if (gambler > -30 || pct(results.gambler.after) >= pct(climber.after)) faults.push('Gambler cash or wins');
    const a = x => Object.entries(x.events).filter(([k]) => k.startsWith('afternoon.')).reduce((n, [, d]) => n + d, 0) / count;
    const hold = results.holdout.after;
    if (hold.holdOffered / hold.holdEligible < 0.60) faults.push('Holdout opportunities ' + hold.holdOffered + '/' + hold.holdEligible);
    if (climber.after.maxNewPages > 12) faults.push('Climber gained more than 12 pages in a year');
    if (a(casual.after) < 1.5 || a(casual.after) > 2.5) faults.push('Casual afternoons ' + a(casual.after));
    if (a(climber.after) < 1 || a(climber.after) > 2) faults.push('Climber afternoons ' + a(climber.after));
    assert.deepEqual(faults, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
