import { play } from '../solo/drive.js';
import { strategy } from './strategies.js';
import { AIMS } from '../rules/table.js';
import { TEMPER } from '../seats/temper.js';
import { witnessed } from '../seats/worth.js';

// Keep everything up to the chosen garage identical. An office call must wait until bedtime.
function fork(seed, aim, day, action) {
  const seat = strategy('either: takes what the night offers', {}, null);
  let options;
  const S = play(
    seed,
    { you: { aim } },
    {
      you(q) {
        const pg = q.page;
        if (q.ask === 'ring' && pg.day <= day) {
          if (pg.day < day || !q.hot) return false;
          options = { coffee: true, sit: q.sit, office: !pg.me.called, bank: q.bank, national: q.can };
          return action;
        }
        const a = seat(q);
        if (q.ask === 'night' && pg.day <= day) {
          a.office = null;
          if (pg.day < day) a.pack = q.pack;
          else if (options && action === 'office' && q.office) {
            const rank = (x) => Number(witnessed(pg, x.id)) + TEMPER[x.id].itch;
            a.office = pg.seats.filter((x) => x.id !== 'you' && !x.caught).sort((x, y) => rank(y) - rank(x))[0]?.id;
          }
        }
        return a;
      }
    }
  );
  return { options, win: Number(S.seats[0].marks.level === 'major') };
}
const n = Number(process.argv[2]) || 200;
for (const [index, aim] of AIMS.entries()) {
  for (let i = 0; i < n; i++)
    for (const day of [4, 6, 8]) {
      const seed = i * AIMS.length + index + 1;
      const { options, win } = fork(seed, aim, day, 'coffee');
      if (!options) continue;
      const results = { coffee: win };
      for (const k of Object.keys(options)) if (k !== 'coffee' && options[k]) results[k] = fork(seed, aim, day, k).win;
      console.log(JSON.stringify({ aim, day, seed, results }));
    }
}
