// Collect real, reachable saves at the less common court questions.
import { Game, newSave } from '../solo/game.js';
import { choices } from '../rules/state.js';
import { answer } from '../seats/npc.js';
import assert from 'node:assert/strict';

export function snapshots() {
  const wanted = new Set(['plea', 'defend', 'testify', 'bench', 'sentence', 'hands', 'hearing', 'folded']);
  const found = {};
  for (let i = 1; i <= 500 && wanted.size; i++) {
    const seed = String(i);
    const save = { ...newSave(seed, 'You'), setup: { ...choices(seed, 'you')[0], burden: 'family' } };
    const game = new Game(save);
    while (game.q) {
      const q = game.q;
      if (
        wanted.has(q.ask) &&
        (q.ask !== 'hands' || q.page.log.findLast((e) => e.k === 'hands')?.opened) &&
        (q.ask !== 'defend' || q.points.length) &&
        (q.ask !== 'hearing' || q.page.log.some((e) => e.k === 'bench' && e.day === q.page.day))
      ) {
        found[q.ask] = structuredClone(save);
        wanted.delete(q.ask);
      }
      const a =
        q.ask === 'approach'
          ? { wait: true }
          : q.ask === 'room'
            ? null
            : q.ask === 'ring'
              ? false
              : q.ask === 'night'
                ? { bed: 'car', vote: q.names[0], pack: false }
                : q.ask === 'accuse'
                  ? { who: 'silk' }
                : q.ask === 'bench'
                  ? 0
                  : q.ask === 'card'
                    ? { jury: true }
                    : answer(q);
      save.answers.push([q.ask, a ?? null]);
      game.go(a);
    }
  }
  assert.equal(wanted.size, 0, [...wanted].join(','));
  return found;
}
export async function hearings(browser, url, viewport, inspect, dir, saves) {
  for (const [ask, save] of Object.entries(saves)) {
    const p = await browser.newPage({ viewport, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await p.addInitScript((s) => localStorage.setItem('receipts-call-11', JSON.stringify(s)), save);
    await p.goto(url);
    const check = async (key) => {
      await p.waitForSelector('#pane button');
      await p.evaluate(() => document.fonts.ready);
      const s = await p.evaluate(inspect);
      assert.deepEqual(s.problems, [], s.text + JSON.stringify(s.problems));
      assert.ok(s.words <= (s.screen === 'hearing' ? 60 : 40), s.text);
      if (dir && viewport.width === 390) await p.screenshot({ path: dir + '/court-' + key + '.jpg', quality: 92 });
      return s;
    };
    const initial = await check(ask);
    assert.equal(initial.screen, ask);
    const tap = (a) =>
      p
        .locator('[data-a=' + a + ']')
        .first()
        .tap();
    const probe = async (a, k) => {
      await tap(a);
      await check(k);
      await tap('back');
      assert.equal((await p.evaluate(inspect)).text, initial.text);
    };
    if (ask === 'defend') await probe('point', 'redirect');
    if (ask === 'hearing') await probe('proof', 'proof');
    if (ask === 'hands')
      for (let i = 1; i <= 4; i++) {
        await tap('next');
        await check('item-' + i);
      }
    await p.close();
  }
}
