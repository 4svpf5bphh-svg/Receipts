// The game in a terminal shows the same pages as the one on a phone, and carries on from where it stopped.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const run = (...a) => execFileSync('node', ['tools/text.js', '--as', 'test' + process.pid, ...a], { encoding: 'utf8' });
test('Somebody without a browser can start a year, and come back to it', () => {
  assert.match(run('--new'), /\[1\] Tap to start/);
  const looks = run('1', '1', '1', '3', '2', '2');
  // Twelve faces under the big one, each of them in words.
  assert.match(looks, /what do you look like/i);
  assert.match(looks, /eyepatch/);
  run('2');
  assert.match(run('name=Ace', 'fin=The Long Way Home', '2'), /ACE|Ace|Friday 6 January/);
  const now = run();
  assert.match(now, /Over 20 .*Money \$45/);
  assert.equal(run(), now);
  assert.ok(!/undefined|<|data-/.test(now), now);
});
