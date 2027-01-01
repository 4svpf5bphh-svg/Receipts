// The Kettle Point booking used for the odds and finish checks.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { act, newGame } from '../rules/flow.js';
import { options } from '../rules/scrap.js';
import { favour, log, receipt } from '../rules/state.js';
import { WORK } from '../rules/table.js';
import { ensureWork } from '../rules/work.js';

export function setupTriple(seed = 7, { you = 6, matron = 5, chip = 3, champ = 'you', title = true, show = 23 } = {}) {
  const S = newGame({ seed });
  if (!S.people.matron) S.people.matron = { ...S.people.vic, nights: 0, hurt: {}, lasting: {}, used: {}, worked: {}, marks: {}, agenda: { k: 'belt' } };
  if (!S.like.matron) {
    S.like.matron = {};
    for (const k of Object.keys(S.people)) { S.like.matron[k] = 0; S.like[k].matron = 0; }
  }
  S.show = show;
  S.stage = 'back';
  S.time = 3;
  S.did = {};
  S.champ = champ;
  for (const p of Object.values(S.people)) p.nights = 0;
  S.people.you.nights = you;
  S.people.matron.nights = matron;
  S.people.chip.nights = chip;
  S.card = {
    ref: 'norris', mine: 'triple',
    bouts: [{ a: 'you', b: 'matron', third: 'chip', win: 'matron', lose: 'you', title, pos: 4 }]
  };
  S.plans = { you: 'job', matron: 'job', chip: 'job' };
  S.like.chip.you = 1;
  S.like.chip.matron = 0;
  S.like.matron.you = -1;
  return S;
}

export function toThree(S) {
  act(S, { do: 'bell' });
  while (S.stage === 'match' && S.match.phase !== 'three' && S.match.phase !== 'over') {
    if (S.match.phase === 'one') act(S, { do: 'round', k: 'work' });
    else if (S.match.phase === 'rush') act(S, { do: 'round', k: 'save' });
    else break;
  }
  if (S.match.phase === 'over') return false;
  return S.match.phase === 'three';
}


// node tools/work-night.js [attempts per column]
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const attempts = Number(process.argv[2] || 2000);
  for (const mode of ['asked', 'cold', 'rat']) {
    const start = setupTriple(2);
    if (mode === 'rat') log(start, { k: 'work', a: 'you', b: 'chip', choices: { you: 'break', chip: 'keep' } });
    if (mode !== 'cold') act(start, { do: 'talk', who: 'chip', k: 'pinme' });
    assert.ok(toThree(start), mode);
    const { pVisible } = options(start).find(o => o.k === 'lay');
    const counts = { won: 0, refused: 0, saved: 0, court: 0 };
    for (let i = 1; i <= attempts; i++) {
      const S = structuredClone(start);
      ensureWork(S).rng = (i ^ WORK.salt) | 0;
      act(S, { do: 'round', k: 'lay' });
      assert.equal(S.match.layTried, true);
      assert.ok(receipt(S, 'matron', 'you'));
      if (S.match.res?.laid) {
        counts.won++;
        assert.equal(S.champ, 'chip');
        assert.ok(favour(S, 'chip', 'you'));
        assert.equal(S.people.you.office, start.people.you.office + WORK.lay.office + (S.match.res.stars >= 3.5 ? 2 : 0));
        assert.equal(S.match.meter, start.match.meter + WORK.lay.noise);
        if (S.charges.some(q => q.k === 'lay')) counts.court++;
      } else {
        const refused = S.match.log.some(e => e.k === 'layRefuse');
        counts[refused ? 'refused' : 'saved']++;
        assert.equal(S.champ, 'you');
        assert.equal(S.people.you.office, start.people.you.office);
      }
    }
    const rate = counts.won / attempts;
    assert.ok(Math.abs(rate - pVisible) < 0.04, mode + ' disagrees with its button');
    if (mode === 'asked') assert.ok(rate >= 0.45 && rate <= 0.70, mode);
    if (mode === 'rat') assert.ok(rate < 0.35, mode);
    console.log(JSON.stringify({ mode, attempts, displayed: Math.round(pVisible * 100), rate: +(100 * rate).toFixed(2), ...counts }));
  }
}
