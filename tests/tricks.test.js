import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, act } from '../rules/flow.js';
import { book, boutOf } from '../rules/booker.js';
import { endings } from '../rules/endings.js';
import { scheme } from '../rules/tricks.js';
import { TRICK } from '../rules/table.js';
import { beat } from '../story/match.js';
import { hint } from '../story/tricks.js';
import { outcome } from '../story/talk.js';

function midnight(seed,champ='vic') {
  const S=newGame({seed});
  S.show=24;
  S.champ=champ;
  S.people[champ==='you'?'vic':'you'].marks.said=champ;
  book(S);
  S.stage='back';
  S.time=3;
  const b=boutOf(S,'you');
  b.win=champ;
  b.lose=champ==='you'?'vic':'you';
  return S;
}
function ring(S) {
  act(S,{do:'bell'});
  S.match.phase=S.champ==='you'?'cover':'under';
}
test('the challenger can take the belt either way, and nine sounds the same before a miss',()=>{
  for(const k of ['frame','ankle']) {
    const results=new Set(), throughNine=new Set();
    for(let seed=1;seed<=30;seed++){
      const S=midnight(seed);
      ring(S);
      assert.equal(endings(S).find(o=>o.k===k).p,TRICK[k]);
      act(S,{do:'last',k});
      const r=S.match.res;
      results.add(r.how);
      assert.equal(S.champ,r.winner);
      if(k==='ankle') throughNine.add(beat(S,S.match.log.find(e=>e.k==='nine')));
    }
    assert.deepEqual(results,new Set(['pin',k==='frame'?'dq':'count']));
    if(k==='ankle') assert.deepEqual([...throughNine],['One. Two. Three. Four. Five. Six. Seven. Eight. Nine.']);
  }
});
test('the challenger makes a plan before the bell. A tip and a warning, or less noise, can save a champion',()=>{
  const seen=new Set();
  for(let seed=1;seed<=80;seed++) {
    const S=midnight(seed,'you');
    scheme(S);
    if(!S.trick) continue;
    seen.add(S.trick.k);
    assert.equal(outcome(S,{kind:'hang',who:'colt'})[0],hint(S));
    const base=structuredClone(S);
    ring(base);
    for(const k of ['safe','frame','ankle']){
      const q=structuredClone(S);
      act(q,{do:'watch',k});
      assert.throws(()=>act(q,{do:'watch',k}));
      ring(q);
      assert.equal(Math.round(base.match.meter-q.match.meter),k==='safe'?TRICK.quiet:0);
      act(q,{do:'last',k:'cover'});
      assert.equal(!!q.match.res.trick,k!=='safe' && S.trick.k!==k);
    }
  }
  assert.equal(seen.size,2);
});
