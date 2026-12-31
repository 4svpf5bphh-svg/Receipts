import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, offline, ORIGIN } from './offline-browser.js';

const [base] = process.argv.slice(2);
assert.ok(base, 'Run with BASE');
const source = mkdtempSync(resolve('.check-'));
let browser;
try {
  const archive = execFileSync('git', ['archive', base, 'index.html', 'package.json', 'mates', 'rules', 'screens', 'seats', 'solo', 'story', 'tools'], { maxBuffer: 20 * 1024 * 1024 });
  assert.equal(spawnSync('tar', ['-x', '-C', source], { input: archive }).status, 0);
  symlinkSync(resolve('art'), join(source, 'art'), 'dir');
  const { play } = await import(pathToFileURL(join(source, 'tools/bots.js')));
  const states = new Map();
  for (const seed of [1, 3, 7, 17]) {
    play(seed, 'climber', { shows: 24, partner: 'loyal', each(q) {
      if (q.said || ['pinned', 'count', 'under', 'pin', 'cover'].includes(q.match?.phase)) return;
      const key = q.stage === 'match' ? `match-${q.match.phase}-${q.match.kind || 'singles'}`
        : q.stage === 'night' ? `night-${q.night?.step}` : q.stage;
      if (!states.has(key)) states.set(key, JSON.stringify(q));
    } });
  }
  assert.ok(states.size >= 30, `Only ${states.size} different solo pages`);
  // Finish the compositor's paint before sampling the rotated portrait edges.
  browser = await launch(['--run-all-compositor-stages-before-draw', '--disable-new-content-rendering-timeout']);
  for (const [width, height] of [[390, 844], [375, 667]]) {
    const contexts = await Promise.all([source, process.cwd()].map(async root => {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', deviceScaleFactor: 1, serviceWorkers: 'block' });
      await offline(context, [], root);
      const page = await context.newPage();
      await page.goto(ORIGIN);
      return { context, page };
    }));
    for (const [key, save] of [...states].slice(0, 30)) {
      let shots = await Promise.all(contexts.map(async ({ page }) => {
        await page.evaluate(async saved => {
          const { G } = await import('/solo/game.js');
          const { go, home, view } = await import('/screens/play.js');
          G.S = JSON.parse(saved);
          home();
          view.seen = 0;
          await go();
          await document.fonts.ready;
        }, save);
        await page.waitForLoadState('networkidle');
        return page.screenshot({ animations: 'disabled' });
      }));
      // A busy machine can catch one page before its picture is painted. They still have to end up the same.
      for (let again = 0; again < 4 && !shots[0].equals(shots[1]); again++) {
        await new Promise(resolve => setTimeout(resolve, 400));
        shots = await Promise.all(contexts.map(({ page }) => page.screenshot({ animations: 'disabled' })));
      }
      if (!shots[0].equals(shots[1]) && process.env.MATES_REVIEW_DIR) {
        const folder = process.env.MATES_REVIEW_DIR;
        mkdirSync(folder, { recursive: true });
        writeFileSync(join(folder, `solo-${width}-${key}-base.png`), shots[0]);
        writeFileSync(join(folder, `solo-${width}-${key}-now.png`), shots[1]);
      }
      assert.ok(shots[0].equals(shots[1]), `Pixels differ on ${key} at ${width}×${height}`);
    }
    await Promise.all(contexts.map(({ context }) => context.close()));
    console.log(`30 solo pages match BASE pixel for pixel at ${width}×${height}`);
  }
} finally {
  await browser?.close();
  rmSync(source, { recursive: true, force: true });
}
