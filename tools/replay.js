// Plays back a tour that somebody has copied out of the game.   node tools/replay.js CODE
import { Game, fromCode, toCode } from '../solo/game.js';
import { asText } from '../story/lastpage.js';
let save;
try {
  save = await fromCode(process.argv[2] || '');
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
const n = save.answers.length,
  g = new Game(save);
if (g.q || save.answers.length < n) {
  console.error('This tour was played under different rules, or it was never finished. It got as far as day ' + (g.page.day + 1));
  process.exitCode = 1;
} else console.log(asText(g.S, 'Replay', g.trail, await toCode(save)));
