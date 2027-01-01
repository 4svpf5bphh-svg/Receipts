// Check the sheets at every seat and reconcile every group of favours with the source history.
import assert from 'node:assert/strict';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { validateSheet } from '../mates/choices.js';
import { FRIENDS_RULES } from '../mates/plus.js';
import { hexRoll } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { friendAudit } from '../story/mates/friends.js';
import { name } from '../story/mates/words.js';

const count = Number(process.argv[2] || 1000);
const cast = { vic: 'Vic', ox: 'Ox', presidente: 'El Presidente', birdie: 'Birdie', dutch: 'Dutch', silk: 'Silk' };

function checkFavours(S, covered) {
  assert.deepEqual(S.end.friendAudit, S.friendHistory);
  const v = view(S, 'p1');
  const observed = friendAudit(v).map(line => {
    const [, dates, request] = line.match(/^Shows? ([^.]+)\. (.*)$/);
    const shows = dates.match(/\d+/g).map(Number);
    const by = S.humans.find(id => request.startsWith(`${name(v, id)} asked `));
    const who = Object.keys(cast).find(key => request.startsWith(`${name(v, by)} asked ${cast[key]} `));
    const on = who === 'dutch' || who === 'silk'
      ? S.humans.find(id => request.includes(who === 'dutch' ? ` do ${name(v, id)} a rib.` : ` through ${name(v, id)}’s case.`))
      : null;
    covered.add(who);
    return { by, who, on, shows };
  });
  const firstThenSeat = (a, b) => a.shows[0] - b.shows[0] || S.humans.indexOf(a.by) - S.humans.indexOf(b.by);
  assert.deepEqual(observed, [...observed].sort(firstThenSeat));
  assert.equal(new Set(observed.map(({ by, who, on }) => `${by}:${who}:${on}`)).size, observed.length);
  const records = observed.flatMap(({ by, who, on, shows }) => shows.map(show => ({ by, who, on, show })));
  const compare = (a, b) => a.show - b.show || S.humans.indexOf(a.by) - S.humans.indexOf(b.by);
  assert.deepEqual(records.sort(compare), S.friendHistory.map(({ by, who, on, show }) => ({ by, who, on, show })).sort(compare));
}

let audited = 0;
const seen = new Set();
for (const size of [2, 3, 4]) {
  let sheetsChecked = 0;
  for (let i = 0; i < count; i++) {
    const seed = hexRoll('aim sheets', size, i);
    const players = Array.from({ length: size }, (_, seat) => ({
      bot: true, side: (seat + i) % 2 ? 'heel' : 'face', sort: ['straight', 'dealer', 'snake'][(seat + i) % 3]
    }));
    let S = begin({ seed, rules: FRIENDS_RULES, players });
    while (!S.done) {
      const fill = S.visit === 1 ? fillVisit1 : fillVisit2;
      const sheets = Object.fromEntries(S.humans.map(id => {
        const v = view(S, id);
        const sheet = fill(v, 'mate', { sort: S.people[id].sort });
        assert.doesNotThrow(() => validateSheet(S, id, sheet), `${size} players, tour ${i}, turn ${S.turn}, ${id}`);
        sheetsChecked++;
        return [id, sheet];
      }));
      S = close(S, sheets, hexRoll(seed, S.turn));
    }
    if (i < 100) {
      checkFavours(S, seen);
      audited++;
    }
  }
  console.log(`${count} tours at ${size} players, ${sheetsChecked} accepted mate sheets`);
}
if (count >= 100) assert.deepEqual(seen, new Set(Object.keys(cast)));
console.log(`${audited} favour histories reconciled with their last-page lines.`);
