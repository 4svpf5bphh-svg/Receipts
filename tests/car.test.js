import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, act } from '../rules/flow.js';
import { openNight, morning } from '../rules/night.js';
import { partner, fuel, room, T } from '../rules/table.js';
import { trip, sell } from '../rules/car.js';
import { vote } from '../seats/mind.js';
import { willing } from '../rules/apollo.js';
import { rumour } from '../rules/talk.js';
import { inside } from '../rules/receipts.js';
import { grudge, receipt } from '../rules/state.js';
import { letters, words } from '../story/car.js';
import { play } from '../tools/bots.js';

const drive = (S,k) => act(S,{do:'drive', k});
function ride(S, who = 'silk') {
  openNight(S);
  S.stage = 'night';
  act(S,{do:'sleep',k:'car'});
  S.night.rides = [who];
  act(S,{do:'ride',who});
}
function start() {
  const S = newGame({seed:7});
  ride(S);
  S.show++;
  ride(S);
  assert.equal(S.car,'offer');
  drive(S,'yes');
  return S;
}
test('a seat takes two rides in one tour and consent, and carries over', () => {
  const S = start();
  assert.equal(partner(S),'silk');
  assert.equal(S.pairs.length,3);
  assert.equal(new Set(S.pairs.flat()).size,6);
  assert.equal(room(S,'motel'), T.cost.motel/2);
  assert.equal(fuel(S,'silk'), T.petrol/2);
  assert.equal(vote(S,'silk','you','rev',1), false);
  assert.equal(willing(S,'silk','you'),1);
  for (let i=0;i<60;i++) assert.ok(!rumour(S,'silk').fib);
  S.show = 7;
  openNight(S);
  S.stage='night';
  act(S,{do:'sleep',k:'car'});
  assert.equal(S.night.rides[0],'silk');
  act(S,{do:'ride',who:'alone'});
  assert.equal(trip(S).left,1);
  const q = newGame({seed:7});
  for(const show of [5,7]) { q.show=show; ride(q); assert.ok(!q.car); }
  q.show++;
  ride(q);
  drive(q,'no');
  assert.equal(partner(q),undefined);
});
test('a shared receipt settles only the original claim', () => {
  const S=start();
  grudge(S,'vic','silk','turn');
  S.match={x:'vic',log:[]};
  S.stage='match';
  inside(S,'you');
  assert.equal(S.returning.source,'silk');
  act(S,{do:'answer',k:'take'});
  assert.ok(!receipt(S,'vic','silk'));
});
test('each glove box entry has a source on the night it was learned', () => {
  const kinds = new Set();
  for(let seed=1;seed<=20;seed++) play(seed,'climber',{shows:24,partner:'loyal',reload:seed===1,each(S){
    if(S.stage!=='car') return;
    assert.doesNotMatch(JSON.stringify(words(S)), /undefined|NaN/);
    for(const q of trip(S)?.box || []) {
      if(q.date!==S.show) continue;
      kinds.add(q.k);
      const p=S.people[q.who];
      if(q.k==='report') assert.ok(p.hurt[q.part] || p.lasting?.[q.part]);
      else if(q.k==='pills') assert.ok(p.packet || S.stopped?.owner===q.who);
      else if(q.k==='aim') assert.deepEqual(p.agenda,q.agenda);
      else assert.ok(S.log.some(e=>e.show===q.when && e.by===q.who && e.who===q.on &&
        (q.k==='lie' ? e.lie && !e.out && !e.back && e.on===q.about : ['buried','pressure'].includes(e.k))));
    }
  }});
  assert.ok(kinds.has('aim'));
  assert.equal(new Set(Object.values(letters).flat()).size,30);
});
test('telling it once ends it, from either seat', () => {
  for(const by of ['silk','you']) {
    const S=start();
    S.show++;
    ride(S);
    const t=trip(S), i=t.box.push({who:partner(S,by),k:'pills'})-1;
    sell(S,by,i);
    assert.equal(t.by,by);
    assert.ok(!partner(S));
    assert.throws(()=>sell(S,by,i));
  }
});
test('the stop belongs to the person with the packet and costs the next show only', () => {
  for(const owner of ['you','silk']) {
    const S=start();
    S.show++;
    S.people[owner].packet=S.show;
    ride(S);
    assert.equal(S.car,'police');
    assert.equal(S.stopped.owner,owner);
    drive(S,owner==='you'?'watch':'theirs');
    assert.equal(S.car,'result');
    morning(S);
    if(owner==='silk') assert.equal(S.people.silk.out,1);
    assert.ok(!S.people[owner].packet);
  }
});

test('the third personal page waits for a ride after a real confidence', () => {
  const S = start();
  const t = trip(S);
  assert.equal(words(S)[1][0],letters.silk[0]);
  // Nothing left to learn about the player on the next ride.
  t.box.push({who:'you', k:'aim', agenda:{...S.people.you.agenda}, date:1});
  S.show++;
  ride(S);
  assert.equal(words(S)[1][0],letters.silk[1]);
  S.show++;
  ride(S);
  assert.ok(!words(S)[1].includes(letters.silk[2]));
  S.people.you.agenda = {k:'money', n:117};
  S.show++;
  ride(S);
  assert.equal(t.learnt,S.show);
  assert.ok(!words(S)[1].includes(letters.silk[2]));
  S.show++;
  ride(S);
  assert.equal(words(S)[1][0],letters.silk[2]);
  assert.deepEqual(words(JSON.parse(JSON.stringify(S))), words(S));
});

test('the twelve shared stories do not repeat or spend a roll', () => {
  const S = start(), t = trip(S), rng = S.rng;
  t.pages = [];
  const read = first => Array.from({length:12}, (_,i) => {
    t.line = i + 1;
    return words({...S, first})[1][0];
  });
  const a = read(11), b = read(12);
  assert.equal(new Set(a).size,12);
  assert.ok(a.every(Boolean));
  assert.notDeepEqual(a,b);
  assert.deepEqual(a,read(11));
  assert.equal(rng,S.rng);
});
