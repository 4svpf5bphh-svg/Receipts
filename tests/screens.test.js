// Every screen, pressed by somebody who isn't reading it. Whole seasons, from the title to the last page, and on into the spring.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Phone } from './phone.js';
import { thumbs } from './thumbs.js';

test('ten seasons can be played on the screens, and nothing on them is broken', async () => {
  const phone = await new Phone('screens-0').start(),
    places = new Set();
  let springs = 0;
  for (let i = 0; i < 10; i++) {
    await thumbs(phone, {
      salt: 'screens' + i,
      see(p) {
        places.add(p.place);
        assert.doesNotMatch(p.screen, /undefined|NaN|\[object|\bnull\b/, 'season ' + i);
        assert.ok(p.buttons.length <= (p.buttons.some((b) => b.a === 'card') ? 14 : 9), 'Too much on one screen:\n' + p.screen);
      }
    });
    phone.season('screens-' + (i + 1));
    await phone.press(phone.buttons.find((b) => b.a === 'again'));
    // The spring comes after a December, and a new December comes after the spring.
    const spring = phone.buttons.find((b) => /in the spring/.test(b.words[0]));
    springs += spring ? 1 : 0;
    await phone.press(spring || phone.buttons.find((b) => /new season/.test(b.words[0])));
  }
  assert.equal(springs, 5);
  for (const k of ['locker', 'office', 'ring', 'barn', 'court', 'votes', 'garage', 'motel', 'room', 'collector']) assert.ok(places.has(k), 'nobody ever got to: ' + k);
});
