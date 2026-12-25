// What it's worth to be right about people. The same seasons three times over, with somebody in your seat who knows exactly
// who has signed, somebody who is just as sure and has the wrong people, and somebody who works it out. node tools/right.js 200 [seed]
import { Table } from '../table/table.js';
import { brain } from '../seats/brain.js';
import { standin } from '../seats/standin.js';
import { read } from '../seats/read.js';
import { hash } from '../rules/dice.js';

const N = +process.argv[2] || 100,
  salt = process.argv[3] || 'r',
  which = process.argv[4]?.split(',') || ['right', 'wrong', 'guess'];
const minds = {
  right: (S, pg, mind) => {
    for (const id in mind) mind[id].signed = S.seats.find((p) => p.id === id).signed ? 0.93 : 0.06;
    return mind;
  },
  wrong: (S, pg, mind) => {
    // As many as there really are, and none of the right ones.
    const has = (id) => !!S.seats.find((p) => p.id === id).signed,
      ids = Object.keys(mind),
      n = ids.filter(has).length;
    const not = ids.filter((id) => !has(id)).sort((a, b) => hash(pg.seedLuck + a) - hash(pg.seedLuck + b)).slice(0, n);
    for (const id of ids) mind[id].signed = not.includes(id) ? 0.93 : 0.06;
    return mind;
  },
  guess: (S, pg, mind) => mind
};
const out = {};
for (const name of which) {
  const see = minds[name];
  const n = { played: 0, lived: 0, major: 0, victory: 0, minor: 0, defeat: 0, signed: 0, signedWell: 0 };
  for (let i = 0; i < N; i++) {
    let table = null;
    // The table thinks while it's being built, so whoever is in your seat looks it up through the season when there is one.
    const me = (pg, q) => brain(pg, q, table || me.S ? see(table?.S || me.S, pg, read(pg)) : read(pg));
    const run = new Table({ seed: salt + i, brain: (pg, q) => (pg.id === 'you' ? me(pg, q) : brain(pg, q)), standin, watch: (S) => (me.S = S) });
    table = run;
    const p = run.S.seats.find((x) => x.id === 'you');
    if (p.signed) {
      n.signed++;
      if (['victory', 'major'].includes(p.marks.level)) n.signedWell++;
      continue;
    }
    n.played++;
    n[p.marks.level]++;
    if (run.S.end !== 'folded') n.lived++;
  }
  out[name] = n;
}
const pc = (a, b) => ((100 * a) / (b || 1)).toFixed(0) + '%';
for (const [name, n] of Object.entries(out)) console.log(name.padEnd(6), `won ${pc(n.major + n.victory, n.played)} of ${n.played} (major ${pc(n.major, n.played)}), company lived ${pc(n.lived, n.played)}, defeat ${pc(n.defeat, n.played)}. When they'd signed: won ${pc(n.signedWell, n.signed)} of ${n.signed}`);
