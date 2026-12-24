import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { play } from '../solo/drive.js';
import { Game, newSave, toCode, fromCode } from '../solo/game.js';
import { newTour, page, look, seatOf, secret, note } from '../rules/state.js';
import { SEATS, T, AIMS } from '../rules/table.js';
import { morning } from '../rules/jobs.js';
import { fight } from '../rules/match.js';
import { shake } from '../rules/deals.js';
import { beats } from '../story/match.js';
import { asText } from '../story/lastpage.js';
import { anything } from './helpers.js';

const setup = (i) => ({ you: { aim: AIMS[i % AIMS.length], burden: 'family' } });
const copy = (x) => JSON.parse(JSON.stringify(x));
test('swap each of the six for a person repeating their answers', () => {
  for (let i = 0; i < 8; i++)
    for (const id of SEATS.slice(1)) {
      const said = [];
      const a = play(i, setup(i), { you: anything(i) }, (q, x) => {
        if (q.seat === id) said.push([q.ask, copy(x ?? null)]);
      });
      const b = play(i, setup(i), {
        you: anything(i),
        [id]: (q) => {
          const [k, x] = said.shift();
          assert.equal(q.ask, k);
          return x;
        }
      });
      assert.deepEqual(copy(a), copy(b));
      assert.equal(said.length, 0);
    }
});
const hidden = {
  'whose case is packed': (S) => (seatOf(S, 'vic').packed = 1),
  'what somebody came for': (S) => (seatOf(S, 'vic').aim = 'private'),
  'who wrote which name': (S) => secret(S, 'votes', { votes: { vic: 'ox' } }),
  'who took from the tin': (S) => secret(S, 'took', { who: 'vic', n: 20 }),
  Office: (S) => seatOf(S, 'vic').office++,
  cash: (S) => seatOf(S, 'vic').cash++,
  'who could have rung': (S) => secret(S, 'phone', { who: 'vic', mate: 'colt', yes: false }),
  'private receipt and log length': (S) => {
    note(S, ['vic'], 'case', { who: 'silk', packed: true });
    S.receipts.push({ by: 'vic', on: 'you', told: false });
  }
};
for (const [label, change] of Object.entries(hidden))
  test('secrets · ' + label, () => {
    const S = newTour(42);
    morning(S);
    const a = page(S, 'you');
    change(S);
    assert.deepEqual(page(S, 'you'), a);
  });
function bout(seed, treat, finish, hold = false) {
  const S = newTour(seed);
  morning(S);
  const m = S.tonight.matches[0];
  shake(S, m.w, m.l, ['care', 'light'], ['care', 'stay']);
  const r = fight(S, m, {
    [m.w]: { neck: 'small', treat, finish: hold ? 'hold' : 'light' },
    [m.l]: { neck: 'big', treat: 'care', finish }
  });
  S.nights.push({ results: [r] });
  look(S);
  return { S, m, r };
}
test('a liberty is an accident, including slips, trust, every page and every beat', () => {
  let hits = 0;
  for (let i = 0; i < 300; i++) {
    const { S, m, r } = bout(i, 'care', 'stay');
    if (r.necks[m.l] !== 'wrong') continue;
    hits++;
    const other = bout(i, 'liberty', 'stay').S;
    for (const id of SEATS) if (id !== m.w) assert.deepEqual(page(S, id), page(other, id));
    assert.deepEqual(beats(page(S, m.l)), beats(page(other, m.l)));
    assert.equal(S.deals[0].fate[m.w + 'care'], 'unknown');
    assert.equal(S.receipts.length, 0);
    assert.ok(!r.bonus);
  }
  assert.ok(hits > 25);
});
test('held down · identical winner page and observations including the next morning', () => {
  for (let i = 0; i < 150; i++) {
    const { S, m } = bout(i, 'care', 'up', true),
      other = bout(i, 'care', 'stay', true).S;
    for (const s of [S, other]) {
      s.day++;
      morning(s);
      look(s);
    }
    assert.deepEqual(page(S, m.w), page(other, m.w));
    const sights = (s) => s.log.filter((x) => x.event.k === 'sight');
    assert.deepEqual(sights(S), sights(other));
    assert.ok(!sights(S).some((x) => x.event.who === m.l && x.event.part === 'knee'));
  }
});
test('reopen the seed and answers at every question, including within a conversation', async () => {
  for (let i = 0; i < 6; i++) {
    const g = new Game({ ...newSave(i, 'You'), setup: setup(i).you }),
      bot = anything(i);
    while (g.q) {
      const h = new Game(copy(g.save));
      assert.deepEqual(copy(h.q), copy(g.q));
      g.answer(bot(g.q));
    }
    const code = await toCode(g.save),
      replay = new Game(await fromCode(code));
    assert.deepEqual(copy(g.S), copy(replay.S));
    const text = asText(g.S, 'You', g.trail, code);
    assert.equal(text, asText(replay.S, 'Replay', replay.trail, code));
    assert.doesNotMatch(text.slice(0, -code.length), /undefined|NaN|\[object|null|\{/);
  }
});
test('house rules · plain files, no hidden services or tuning outside the tables', () => {
  for (const folder of ['rules', 'seats', 'solo', 'screens', 'story', 'tools', 'tests']) {
    for (const f of readdirSync(folder, { recursive: true }).filter((f) => /\.(js|css)$/.test(f))) {
      const path = folder + '/' + f,
        s = readFileSync(path, 'utf8');
      assert.ok(s.trimEnd().split('\n').length <= 300, path);
      if (['rules', 'seats'].includes(folder)) {
        assert.doesNotMatch(s, /from '\.\.\/(story|screens|solo)|document\.|localStorage|Math\.random/);
        if (!['dice.js', 'temper.js', 'table.js'].includes(f))
          assert.doesNotMatch(s, /(?:^|[^\w])(?:\d*\.\d+|[2-9]|[1-9]\d+)\b/m, path);
      }
      if (folder === 'story' && f !== 'lastpage.js') assert.doesNotMatch(s, /\.secret|truthOf/);
      if (!['tools', 'tests'].includes(folder)) {
        const clipFetch = "fetch('art/clips/'";
        if (path === 'screens/film.js') assert.equal(s.split(clipFetch).length, 2);
        assert.doesNotMatch(path === 'screens/film.js' ? s.replace(clipFetch, '') : s, /https?:\/\/|fetch\s*\(|WebSocket/);
      }
    }
  }
  assert.doesNotMatch(readFileSync('index.html', 'utf8'), /https?:\/\//);
  assert.ok(!JSON.parse(readFileSync('package.json')).dependencies);
});
