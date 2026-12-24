import test from 'node:test';
import assert from 'node:assert/strict';
import { SEATS } from '../rules/table.js';
import { page, newTour } from '../rules/state.js';
import { owes, pin } from '../rules/receipts.js';
import { writing } from '../story/notes.js';
import { Game, newSave, fromCode } from '../solo/game.js';

test('notes are only about the evidence, including private cases and delayed pay', () => {
  const s = newTour(1);
  const before = page(s, 'silk');
  owes(s, 'vic', 'you', 'case', false);
  assert.deepEqual(page(s, 'silk'), before);
  pin(s, 'vic', 0);
  assert.match(writing(page(s, 'silk').log.find((e) => e.k === 'wall')), /your case.*You had packed/);
  for (const by of SEATS)
    for (const on of SEATS) {
      for (const [term, proof] of Object.entries({
        stay: 'got up',
        light: 'held me down',
        quiet: 'put it up',
        care: 'dropped me',
        straight: 'bent it',
        bend: 'didn’t',
        after20: 'pay me $20'
      })) {
        const r = { by, on, why: 'word', proof: { term, day: 3 } };
        const line = writing(r);
        assert.ok(line.includes(proof), line);
        assert.equal(line, writing({ ...r, open: true, told: false, day: 6 }));
        if (on === 'you') assert.match(line, /You said you’d/);
      }
    }
});
test('the earlier replay decodes to the same questions and outcomes', async () => {
  const setup = { aim: 'climber', burden: 'family' };
  const g = new Game({ ...newSave('9', 'Replay'), setup });
  while (g.q) g.answer(g.q.ask === 'approach' ? { wait: true } : null);
  const code = 'R2.' + Buffer.from(JSON.stringify([g.save.seed, setup, g.save.answers])).toString('base64url');
  assert.deepEqual(new Game(await fromCode(code)).S, g.S);
});
