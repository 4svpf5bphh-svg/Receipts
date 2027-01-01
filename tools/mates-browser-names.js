import assert from 'node:assert/strict';
import { offline, ORIGIN } from './offline-browser.js';

export const nameCheck = ['<img src=x onerror=alert(1)>', '{X}', '&amp;', '🦉🚗', 'W'.repeat(18)];

export async function checkExampleNames(page, examples, tourKey) {
  let revision = 0;
  for (const [kind, sample] of examples) {
    for (const nickname of nameCheck) {
      await page.evaluate(async ({ sample, nickname, tourKey, revision }) => {
        const data = JSON.parse(sample.saved);
        data.setup.players[0].name = nickname;
        data.tour.people.p1.name = nickname;
        localStorage.setItem(tourKey, JSON.stringify(data));
        history.replaceState(sample.history, '');
        // Reinitialise the tour reader while keeping the shared screen modules loaded.
        const { resumeMultiplayer } = await import('/screens/mates/main.js?name-check=' + revision);
        resumeMultiplayer(() => {});
      }, { sample, nickname, tourKey, revision: revision++ });
      const pane = page.locator(`[data-six=${kind}]`);
      await pane.waitFor();
      if (sample.printed) assert.ok((await pane.textContent()).includes(nickname), `Name changed on ${kind}`);
      assert.equal(await pane.locator('img[src="x"]').count(), 0);
    }
  }
}

export async function namesInBrowser(browser, examples, { watch, act, tourKey }) {
  const context = await browser.newContext({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' });
  const errors = [], external = [];
  await offline(context, external);
  const page = await context.newPage();
  watch(page, errors);
  try {
    await page.goto(ORIGIN);
    for (const nickname of nameCheck) {
      await page.evaluate(async name => {
        const { localTour, freshRoll } = await import('/mates/save.js');
        localTour().start({ seed: freshRoll(), players: [{ name, face: 'you1' }, { bot: true }, { bot: true }] });
        history.replaceState({ receipts: 'mates' }, '');
      }, nickname);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-six=company]');
      for (const kind of ['company', 'card']) {
        const pane = page.locator(`[data-six=${kind}]`);
        // The poster calls you “You”, so your name is only read on the first of the two.
        if (kind === 'company') assert.ok((await pane.textContent()).includes(nickname), `Name changed on ${kind}`);
        assert.equal(await pane.locator('img[src="x"]').count(), 0);
        if (kind === 'company') await page.locator(act('next')).click();
      }
    }
    await checkExampleNames(page, examples, tourKey);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log(`Names checked on ${examples.size} page kinds in Chromium`);
  } finally { await context.close(); }
}
