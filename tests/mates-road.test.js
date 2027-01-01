import assert from 'node:assert/strict';
import test from 'node:test';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { roadOptions } from '../mates/road.js';
import { ROADS } from '../mates/road-table.js';
import { hexRoll } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { ROAD_WORDS, roadWords } from '../story/mates/road.js';

test('both word shelves cover every road outcome and give the actual chance', () => {
  const bounds = { over: 6, word: 5, office: 5, body: 12, burn: 12, cash: 15 };
  for (const [shelf, entries] of ROAD_WORDS.entries()) {
    assert.equal(entries.length, ROADS[shelf].length);
    for (const [scene, [category, cast, options]] of ROADS[shelf].entries()) {
      const road = { scene, shelf, show: 2, group: category === 'shared' ? ['p1', 'p2'] : null, who: cast === 'x' ? 'ox' : cast || null };
      const v = { shelf, seat: 'p1', me: { cash: 40 }, road, roster: {} };
      if (!options) {
        assert.deepEqual(roadOptions(road), ['stand', 'leave']);
        continue;
      }
      assert.equal(entries[scene][3].length, options.length);
      assert.equal(entries[scene][4].length, options.length);
      assert.ok(options.length >= 2 && options.length <= 3);
      assert.ok(!options.at(-1).chance && !(options.at(-1).ok.cash < 0), 'the last answer is always free and certain');
      assert.ok(roadOptions(road, 0).length, 'somebody with nothing can still answer');
      for (const [i, answer] of options.entries()) {
        for (const passed of answer.chance ? [true, false] : [true]) {
          const prose = roadWords(v, i, { passed });
          assert.ok(prose.result && prose.choices[i][2]);
          assert.doesNotMatch(prose.story + prose.result + prose.choices[i][1], /[{}—–]/);
          if (answer.chance) assert.ok(prose.choices[i][2].includes(Math.round(answer.chance * 100) + '%'));
        }
        for (const changes of [answer.ok, answer.fail || {}]) for (const [stat, n] of Object.entries(changes)) {
          assert.ok(Math.abs(n) <= bounds[stat]);
          if (stat === 'cash' && n < 0) assert.ok(!roadOptions(road, -n - 1).includes(i), 'nobody’s offered what they can’t pay for');
        }
      }
    }
  }
});

test('five road scenes per seat, one shared event at most and two separate shelves', () => {
  let shared = 0;
  for (let trial = 0; trial < 40; trial++) {
    const seed = hexRoll('road tour', trial);
    const players = [{}, {}, {}];
    let S = begin({ seed, rules: 2, shelf: trial % 2, players });
    const scenes = Object.fromEntries(S.humans.map(id => [id, new Set()]));
    while (!S.done) {
      const fill = S.visit === 1 ? fillVisit1 : fillVisit2;
      const sheets = Object.fromEntries(S.humans.map(id => {
        const visible = view(S, id);
        const sheet = fill(visible, 'honest');
        if (visible.road) {
          assert.ok(!scenes[id].has(visible.road.scene));
          scenes[id].add(visible.road.scene);
        }
        return [id, sheet];
      }));
      S = close(S, sheets, hexRoll(seed, S.turn));
    }
    for (const id of S.humans) assert.equal(scenes[id].size, 5);
    if (S.sharedRoad) shared++;
  }
  assert.ok(shared > 0);
  assert.equal(new Set(ROAD_WORDS.flatMap(rows => rows.map(row => row[0]))).size, 46);
});
