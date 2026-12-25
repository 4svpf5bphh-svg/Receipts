// Play the real game at a terminal, a screen at a time. Nothing's shown here that a player wouldn't see.
//   node tools/play.js start one     a new season. "one" can be any word, and it always gives the same season
//   node tools/play.js 2             press the thing with [2] in front of it
//   node tools/play.js 1 1 3         press several, one after another
//   node tools/play.js               look at the same screen again
//   node tools/play.js where         what to type to get back to exactly here, for a report
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Phone } from '../tests/phone.js';

const FILE = new URL('../.play.json', import.meta.url),
  [first, ...rest] = process.argv.slice(2);
const save = first === 'start' ? { season: rest[0] || 'one', pressed: [] } : existsSync(FILE) ? JSON.parse(readFileSync(FILE)) : null;
if (!save) {
  console.log('Start a season first: node tools/play.js start one');
  process.exit(1);
}
if (first === 'where') {
  console.log('node tools/play.js start ' + save.season + '\nnode tools/play.js ' + save.pressed.join(' '));
  process.exit(0);
}
const phone = await new Phone(save.season).start();
for (const n of save.pressed) await phone.press(phone.buttons[n - 1]);
const show = () => console.log('\n==== ' + (phone.place || '') + ' ====\n' + phone.screen);
const presses = first === 'start' ? [] : process.argv.slice(2);
for (const [i, x] of presses.entries()) {
  const b = phone.buttons[+x - 1];
  if (!b || b.off) {
    console.log('There’s nothing to press at [' + x + '].');
    break;
  }
  await phone.press(b);
  save.pressed.push(+x);
  if (i < presses.length - 1) show(); // the last one is shown below
}
show();
writeFileSync(FILE, JSON.stringify(save));
process.exit(0);
