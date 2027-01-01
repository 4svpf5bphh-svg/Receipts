// node tools/check.js BASE [checks to rerun, by name]
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
import { passes } from './check-years.js';

const [revision, ...only] = process.argv.slice(2);
if (!revision) throw new Error('Usage: node tools/check.js BASE [tests ui small pages saves replay balance favour repeats publish files]');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
const base = git('rev-parse', '--verify', `${revision}^{commit}`).trim();
const source = mkdtempSync(join(process.cwd(), '.check-'));
const importOld = file => import(pathToFileURL(join(source, file)));
const steps = {};
const review = process.env.MATES_REVIEW_DIR;
function command(tool, ...args) {
  return new Promise((resolve, reject) => {
    const child = spawn(tool, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', chunk => { output += chunk; });
    child.stderr.on('data', chunk => { output += chunk; });
    child.on('error', reject);
    child.on('close', code => {
      if (code) return reject(new Error(output.trim().split('\n').slice(-45).join('\n') || `${tool} exited ${code}`));
      if (['tools/mates.js', 'tools/mates-closer.js', 'tools/mates-words.js', 'tools/mates-browser.js', 'tools/mates-page-cases.js'].includes(args[0]) || args[0]?.startsWith('tools/mates-look-')) return resolve(output.trim());
      const summary = output.trim().split('\n').find(line => /^(?:No faults|\d+ pages|\d+ saves|ℹ tests|All checks|300 tours|\d+×\d+:)/.test(line));
      resolve(summary?.replace(/^(\d+ pages).*/, '$1') || 'passed');
    });
  });
}
const node = (file, ...args) => command(process.execPath, `tools/${file}.js`, ...args);
Object.assign(steps, {
  tests: () => command('npm', 'test'),
  ui: () => node('ui', '1'),
  small: () => node('ui', '2', '', '375', '667'),
  pages: () => node('pages'),
  saves: () => node('saves', source),
  replay: () => passes.replay(importOld),
  balance,
  favour: () => passes.favour(importOld),
  repeats: () => passes.repeats(),
  mates: () => node('mates', '2000', '--legacy-only'),
  closerRace: () => node('mates-closer'),
  matesWords: () => node('mates-words'),
  matesBrowser: () => node('mates-browser', base, review ? join(review, 'played') : join(source, 'shots'),
    '3', ...(review ? [review] : [])),
  matesCases: () => node('mates-page-cases', review ? join(review, 'cases') : join(source, 'cases')),
  lookReplies: () => node('mates-look-replies'),
  lookSolo: () => node('mates-look-solo', base),
  lookSaves: () => node('mates-look-saves', base),
  legacy: () => node('mates-legacy', base),
  lookRules() {
    assert.equal(git('diff', base, '--', 'rules', 'seats', 'solo'), '');
    return 'rules, seats and solo match BASE';
  },
  publish,
  files() {
    console.log('Page files to update:');
    for (const file of changes()) if (/^(?:index\.html$|art\/|mates\/|rules\/|screens\/|seats\/|solo\/|story\/)/.test(file)) console.log(file);
  }
});
async function balance() {
  const workers = [0, 1].map(group => new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./check-years.js', import.meta.url), { workerData: { source, group } });
    let answered = false;
    worker.once('message', ({ summary, error }) => {
      answered = true;
      if (error) reject(new Error(error));
      else resolve(summary);
    });
    worker.once('error', reject);
    worker.once('exit', code => { if (code || !answered) reject(new Error(`Balance worker exited ${code}`)); });
  }));
  const results = await Promise.allSettled(workers);
  const errors = results.filter(r => r.status === 'rejected').map(r => r.reason.message);
  if (errors.length) throw new Error(errors.join('\n'));
  return results[0].value;
}
function changes() {
  const diff = git('diff', '--name-only', '-z', base, '--');
  const fresh = git('ls-files', '--others', '--exclude-standard', '-z');
  return [...new Set((diff + fresh).split('\0').filter(Boolean))].sort();
}
function publish() {
  assert.deepEqual(JSON.parse(readFileSync('art/sounds/list.json', 'utf8')), []);
  const before = new Set(git('ls-tree', '-r', '--name-only', base).trim().split('\n'));
  const tracked = new Set(git('ls-files', '-z').split('\0'));
  for (const file of changes()) {
    if (!before.has(file)) assert.doesNotMatch(file, /(?:^art\/|\.(?:wav|mp3|ogg|mp4|jpe?g|png|webp|svg)$)/i, 'Added art file');
    if (!/\.(?:js|css|html|md|json)$/.test(file)) continue;
    let contents;
    try { contents = readFileSync(file, 'utf8'); }
    catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    if (/\.js$/.test(file) && contents.trimEnd().split('\n').length > 300) {
      assert.ok(before.has(file) && git('show', `${base}:${file}`).trimEnd().split('\n').length > 300,
        `${file} exceeds 300 lines`);
    }
    const added = tracked.has(file) ? git('diff', '--unified=0', base, '--', file).split('\n')
      .filter(line => line.startsWith('+') && !line.startsWith('+++')).join('\n') : contents;
    assert.doesNotMatch(added, /[\w.+-]+@[\w.-]+\.[a-z]{2,}|-----BEGIN (?:\w+ )*PRIVATE KEY-----|\b(?:gh[pousr]_|sk-(?:proj-)?|AKIA)[A-Za-z0-9_-]{16,}/i, file);
  }
  return 'empty sound list, no added assets, file lengths and credential patterns checked';
}

const failed = [];
try {
  const archive = execFileSync('git', ['archive', base, 'package.json', 'rules', 'seats', 'story', 'tools', 'solo'], { maxBuffer: 16 * 1024 * 1024 });
  const unpack = spawnSync('tar', ['-x', '-C', source], { input: archive, stdio: ['pipe', 'inherit', 'inherit'] });
  assert.equal(unpack.status, 0, 'Unpacking old rules');
  for (const name of only) assert.ok(Object.hasOwn(steps, name), `Unknown check: ${name}`);
  const selected = only.length ? only : Object.keys(steps).filter(name => name !== 'favour');
  const parallel = new Set(['balance', 'replay', 'mates', 'closerRace', 'matesWords', 'lookSolo', 'lookSaves']);
  const slow = selected.filter(name => parallel.has(name)).map(inspect);
  for (const name of selected) if (!parallel.has(name)) await inspect(name);
  await Promise.all(slow);
} finally {
  rmSync(source, { recursive: true, force: true });
}
console.log(failed.length ? `Failed: ${failed.join(', ')}` : 'Everything passed');
process.exitCode = Number(failed.length > 0);

async function inspect(name) {
  try {
    const summary = await steps[name]();
    if (summary) console.log(`${name}: ${summary}`);
  } catch (error) {
    failed.push(name);
    console.error(`${name}: ${error.message}`);
  }
}
