// Read the matches, including the main event after your own match.
import { play } from './bots.js';
import { beat } from '../story/match.js';
import assert from 'node:assert/strict';

const needed = { quit: 20, guest: 20, shirt: 10 };
const read = new Set();
for (let seed = 1; Object.values(needed).some(Boolean) && seed <= 500; seed++) {
  play(seed, ['random', 'climber', 'casual', 'idle'][seed % 4], { shows: 24, each(S) {
    const g = S.card?.guest;
    const key = S.stage === 'match' && S.match.phase === 'over' ?
      S.match.kind === 'quit' ? 'quit' : g && S.match.title ? 'guest' : null :
      S.stage === 'after' && g?.ref === 'you' ? 'shirt' : null;
    if (!needed[key]) return;
    const events = key === 'shirt' ? g.log : S.match.log;
    const words = events.map(e => beat(S, e));
    assert.ok(words.length && words.every(t => t && !/undefined|NaN|[{}]/.test(t)));
    assert.equal(new Set(words).size, words.length, 'Repeated line in year ' + seed);
    const text = words.join(' ');
    assert.ok(!read.has(text), 'Repeated match in year ' + seed);
    read.add(text);
    console.log(key, seed, text);
    needed[key]--;
  } });
}
assert.equal(read.size, 50);
