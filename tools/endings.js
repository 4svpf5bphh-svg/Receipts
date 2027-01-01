// Read complete sample endings, and check the booking for a settled year.
import assert from 'node:assert/strict';
import { play } from './bots.js';
import { clinched, order } from '../rules/year.js';
import { fit } from '../rules/state.js';
import { barred } from '../rules/dirt.js';
import { scores, TOURS } from '../rules/table.js';
import { goals } from '../rules/history.js';
import { memories, debts } from '../story/memories.js';
import { aim, aimSeen } from '../story/start.js';
import { got } from '../rules/agendas.js';
import { homeLine } from '../story/home.js';
import { account, holder, offerLine, verdict, last, YEAR_LEVEL, lines } from '../story/year.js';
import { level } from '../story/copy.js';

const seen = new Set();
let refused = 0, safe = 0, main = 0, unavailable = 0, promised = 0;
for (const kind of ['idle', 'climber']) for (let seed = 1; seed <= Number(process.argv[2] || 400); seed++) {
  let won, absent;
  const S = play(seed,kind,{shows:24,each(q) {
    if (q.stage === 'after' && q.show === 23) won = clinched(q,1);
    if (!won || q.show !== 24 || !q.people[won]) return;
    // A missed night clears the absence as soon as the results come in.
    if (['eve','missed','town','doctor','back'].includes(q.stage)) absent = !fit(q,won) || barred(q,won);
    if (q.stage !== 'after') return;
    safe++;
    const b = q.card.bouts.at(-1);
    if ([b.a,b.b].includes(won)) main++;
    else if (q.card.bouts.at(-2)?.refusedTicket === won) refused++;
    else if (absent || q.lost?.show === 24 && q.lost.who === won) unavailable++;
    else {
      assert.ok([b.a,b.b].includes(q.finalist) ||
        q.log.some(e => e.show === 24 && e.k === 'keptWord' && [b.a,b.b].includes(e.to)), 'Missing winner ' + kind + seed);
      promised++;
    }
  }});
  const table = scores(S), [a,b] = order(S);
  const margin = table[a].nights - table.you.nights;
  const label = kind === 'idle' && !table.you.nights ? 'Quiet' : kind === 'idle' && margin >= 6 ? 'Lost by miles' :
    margin === 1 && a !== 'you' ? 'Lost by one' : a === 'you' && !won ? 'Last night' :
    a === 'you' && table[a].nights - table[b].nights >= 4 ? 'Comfortable' : null;
  if (!label || seen.has(label)) continue;
  seen.add(label);
  console.log(label, kind, seed, holder(S), verdict(S));
  console.log(order(S).map(x => x + ' ' + table[x].nights).join(', '), lines(S), offerLine(S), S.year.choice || '');
  console.log(homeLine(S), Object.entries(goals(S)).map(([i,g]) => TOURS[i]+' '+aim(g.aim)[0]+' '+g.got));
  console.log(memories(S).map(m=>m.text).join('\n'));
  for (const x of Object.keys(S.people).filter(x => x !== 'you')) console.log(aimSeen(x,S.people[x].agenda),got(S,x));
  console.log(debts(S).map(account).join('\n'), YEAR_LEVEL[level(S)], last);
}
console.log({refused,safe,main,promised,unavailable});
assert.equal(seen.size,5);
