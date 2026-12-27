import test from 'node:test';
import assert from 'node:assert/strict';
import { act, newGame } from '../rules/flow.js';
import { answers, callHome, checkCall } from '../rules/requests.js';
import { play } from '../tools/bots.js';
import { CALL } from '../rules/table.js';
import { requestText, answerText } from '../story/requests.js';

function request(k) {
  const S=newGame({seed:9,burden:k});
  S.show=7;
  callHome(S);
  assert.equal(S.stage,'notice');
  act(S,{do:'ok'});
  S.show++;
  callHome(S);
  assert.equal(S.stage,'request');
  assert.equal(S.log.find(e=>e.k==='notice').show,S.show-1);
  assert.ok(requestText(S).every(Boolean));
  assert.ok(answers(S).every(k=>answerText(S,k).every(Boolean)));
  return S;
}
const choose=(S,k)=>act(S,{do:'answer',k});
test('each debt calls ahead once on every tour from spring unless already lost',()=>{
  for(const burden of ['ex','pills','drink','family','parents','business']) {
    const S=play(11,'climber',{burden,shows:24});
    const notices=S.log.filter(e=>e.k==='notice');
    assert.ok(notices.length);
    for(const [i,e] of notices.entries()) {
      assert.equal(e.show,7+i*6);
      assert.equal(S.log.filter(l=>l.k==='request' && l.show===e.due).length,1);
    }
  }
});
test('a hearing costs the card or the afternoon. A seat at school costs a booking',()=>{
  const S=request('ex');
  choose(S,'card');
  assert.ok(!S.people.you.items.card);
  for(const k of ['ex','family']) {
    const q=request(k);
    choose(q,'late');
    assert.equal(q.time,1);
  }
  const q=request('family');
  choose(q,'school');
  assert.equal(q.stage,'missed');
  assert.ok(q.people.you.out);
});
test('a shift and a night on the road both cost rest. The student gets a real result',()=>{
  for(const [k,a,n] of [['drink','shift',CALL.shift],['parents','drive',CALL.night]]) {
    const S=request(k), p=S.people.you, burn=p.burn;
    choose(S,a);
    assert.equal(p.burn-burn,n);
  }
  for(const k of ['putOver','show']) {
    const S=request('business');
    choose(S,k);
    assert.equal(S.card.exhibition.studentWon,k==='putOver');
    assert.ok(S.log.some(e=>e.k==='schoolBout'));
  }
});
test('the finish counts, not the promise. One warning and then the threat',()=>{
  const S=request('pills');
  choose(S,'change');
  S.results.push({show:8,a:'you',b:'silk',winner:S.request.beat});
  const q=structuredClone(S);
  q.results[0].winner=q.request.beat==='you'?'silk':'you';
  checkCall(q);
  assert.equal(q.people.you.terms.warned,0);
  checkCall(S);
  assert.equal(S.request.result,'miss');
  S.show=13;
  callHome(S);
  act(S,{do:'ok'});
  S.show++;
  callHome(S);
  choose(S,'no');
  checkCall(S);
  assert.equal(S.request.result,'warn');
  S.show=19;
  callHome(S);
  act(S,{do:'ok'});
  S.show++;
  callHome(S);
  choose(S,'no');
  checkCall(S);
  assert.equal(S.request.result,'lost');
  assert.ok(S.people.you.out);
});
test('revising an ordinary booking costs Office and still requires the new result',()=>{
  const S=request('pills'), p=S.people.you, before=p.office, time=S.time;
  const b=S.card.bouts.find(b=>[b.a,b.b].includes('you'));
  const old=b.win;
  choose(S,'rewrite');
  assert.notEqual(b.win,old);
  assert.equal(p.office,before-CALL.rewrite);
  assert.equal(S.time,time-1);
  checkCall(S);
  assert.equal(S.request.result,'miss');
});
