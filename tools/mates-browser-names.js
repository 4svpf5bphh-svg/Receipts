import assert from 'node:assert/strict';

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
