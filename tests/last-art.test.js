import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { placeArt, season } from '../screens/art.js';

const newPlaces = [
  'cards', 'studio', 'beltbag', 'afternoon', 'eve', 'dressing', 'stable', 'fair', 'funeral',
  'jacks', 'tagmatch', 'bullrope', 'iquit', 'royal', 'market', 'threecount', 'chair', 'lights'
];
const summer = [
  'hall-armoury', 'hall-ballroom', 'hall-barn', 'hall-big', 'hall-gym', 'hall-harbour',
  'driveday', 'drive', 'carnight', 'town', 'truck'
];

test('the eighteen places and eleven July paintings resolve to the supplied files', () => {
  season(1);
  for (const name of newPlaces) {
    const art = placeArt(name);
    assert.equal(art.src, `art/places/${name}.jpg`);
    assert.ok(existsSync(art.src), art.src);
  }
  season(3);
  for (const name of summer) {
    const art = placeArt(name);
    assert.equal(art.src, `art/places/${name}-summer.jpg`);
    assert.ok(existsSync(art.src), art.src);
    assert.equal(art.cut, name === 'drive');
  }
  assert.equal(placeArt('diner').src, 'art/places/diner-spring.jpg');
  season(2);
  assert.equal(placeArt('drive').src, 'art/places/drive-spring.jpg');
  assert.equal(placeArt('drive').cut, false);
});
