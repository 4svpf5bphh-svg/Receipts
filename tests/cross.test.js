import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, act } from '../rules/flow.js';
import { book, boutOf } from '../rules/booker.js';
import { partner } from '../rules/table.js';
import { meeting, settleCar, value } from '../rules/cross.js';
import { split, trip } from '../rules/car.js';
import { receipt, promised } from '../rules/state.js';
import { words, option } from '../story/car.js';
import { play } from '../tools/bots.js';
import { look } from '../story/people.js';

function paired(x='vic') {
  const S=newGame({seed:4});
  S.trips=[{x,box:[],start:2,rides:5,miles:500,left:0,risk:0}];
  S.pairs=[['you',x]];
  S.show=22;
  book(S);
  return S;
}
test('the face and the words on the road cannot give away a turn',()=>{
  const S=paired();
  S.car='clue';
  const page=()=>[words(S),option(S,'ask'),look(S,'vic')];
  const a=page();
  trip(S).intent=S.show;
  trip(S).refuse=true;
  assert.deepEqual(a,page());
});
test('a promised challenger keeps the main event, with the partners on first',()=>{
  for(const c of ['you','vic','chip']){
    const S=paired();
    S.champ=c;
    S.people.silk.marks.said=c;
    book(S);
    assert.equal(S.card.bouts.at(-1).b,'silk');
    assert.equal(boutOf(S,'you').road,true);
    assert.ok(!boutOf(S,'you').title);
  }
});
test('either partner can be champion on Friday and either can promise to stay down',()=>{
  for(const c of ['you','vic']) for(const k of ['mine','theirs']){
    const S=paired();
    S.champ=c;
    book(S);
    const b=boutOf(S,'you');
    assert.ok(b.road && b.title);
    S.car='agree';
    S.stage='car';
    act(S,{do:'drive',k});
    assert.equal(b.win,k==='mine'?'you':'vic');
    assert.ok(promised(S,b.lose,b.win,'stay'));
    S.results.push({show:22,a:b.a,b:b.b,shooter:b.lose});
    settleCar(S);
    assert.equal(partner(S),undefined);
    assert.equal(receipt(S,b.win,b.lose).weight,100);
  }
});
test('a place near the top can turn a confidence into a shot',()=>{
  const S=paired();
  S.line=[{id:'you'}];
  S.like.vic.you=3;
  assert.equal(value(S,'you',{who:'vic',k:'report'}).k,'shot');
  split(S,'vic');
  assert.ok(S.trips[0].lift);
});
test('some people will keep their word even at the worst possible moment',()=>{
  for(const x of ['birdie','ox']) {
    const S=paired(x);
    S.like[x].you=-3;
    trip(S).left=6;
    meeting(S);
    assert.ok(!trip(S).refuse);
  }
});
test('a year from a saved car page reaches the same ending',()=>{
  for(let seed=1;seed<=5;seed++) {
    let resume, step=0, from;
    const more={shows:24,partner:'loyal'};
    const S=play(seed,'climber',{...more,each(q){
      if(q.car==='agree') { resume=JSON.parse(JSON.stringify(q)); from=step; }
      step++;
    }});
    if(resume) {
      for(const a of S.trail.slice(from)) act(resume,a);
      assert.deepEqual(resume.trips,S.trips);
      assert.equal(resume.year.winner,S.year.winner);
    }
  }
});

test('an old autumn scene counts as the first ride when there is still time', () => {
  const S = newGame({ seed: 3 });
  delete S.pairs;
  S.show = 20;
  S.stage = 'night';
  S.night = { id:'you', where:'motel', step:'ride', rides:['colt'] };
  S.log.push({show:19,k:'scene',mate:'colt',scene:'quiet',i:0});
  act(S,{do:'ride',who:'colt'});
  assert.equal(S.car,'offer');
  act(S,{do:'drive',k:'yes'});
  assert.equal(partner(S),'colt');
});

import { sell } from '../rules/car.js';
import { parting } from '../story/parting.js';

test('the key comes after the results and names the listener, payment and lift once', () => {
  const S = paired('silk');
  const t = trip(S);
  t.box.push({ who:'you', k:'page', on:'colt', date:4 });
  sell(S, 'silk', 0);
  S.stage = 'after';
  act(S,{do:'ok'});
  assert.equal(S.stage,'parting');
  const page = parting(JSON.parse(JSON.stringify(S)));
  assert.match(page.lines.join(' '), /Silk told Colt.*run Colt down.*thinks more of Silk.*spare key/);
  assert.doesNotMatch(page.lines.join(' '), /Show \d|·/);
  assert.ok(t.lift && page.lift.includes('Need a lift'));
  act(S,{do:'ok'});
  assert.notEqual(S.stage,'parting');
});

test('either broken promise gets its own account without an invented sale', () => {
  for (const by of ['you','vic']) {
    const S = paired();
    trip(S).finish = by === 'you' ? 'vic' : 'you';
    S.results.push({show:22, a:'vic', b:'you', shooter:by});
    settleCar(S);
    S.stage = 'after';
    act(S,{do:'ok'});
    assert.equal(S.stage,'parting');
    const page = parting(S);
    assert.match(page.lines.join(' '), /Fallow Cross.*spare key/);
    assert.equal(!!page.lift,by !== 'you');
  }
});

test('a new tour permits a fresh offer, with a visit the player saw before it', () => {
  const tours = new Set(), sides = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const seen = new Map();
    const S = play(seed, 'climber', { partner:'loyal', shows:24, each(q) {
      if (q.stage === 'car' && q.car === 'clue') seen.set(trip(q).x, q.show);
      const t = q.trips?.at(-1);
      if (t?.end === q.show && t.by === t.x) assert.ok(seen.get(t.x) < t.end);
    } });
    const asked = new Set();
    for (const e of S.log.filter(e => e.k === 'carOffer')) {
      const tour = Math.ceil(e.show / 6);
      assert.ok(!asked.has(tour));
      asked.add(tour);
      tours.add(tour);
      sides.add(e.who === 'you');
      assert.ok(S.log.some(v => v.k === 'visited' && v.show < e.show && Math.ceil(v.show / 6) === tour));
    }
  }
  assert.equal(tours.size,4);
  assert.equal(sides.size,2);
});

test('visits, rooms and answers each have their own order for the year', () => {
  const S = paired(), t = trip(S), rng = S.rng;
  t.room = S.show;
  function read(first) {
    return Array.from({length:6}, (_,i) => {
      t.clues = i+1;
      const page = car => words({...S, first, car})[1];
      return [...page('clue'), ...page('reply')];
    });
  }
  const a = read(1), b = read(2);
  const orders = [0,1,2].map(j => {
    const lines = a.map(row => row[j]);
    assert.equal(new Set(lines).size,6);
    assert.ok(lines.every(Boolean));
    return b.map(row => lines.indexOf(row[j])).join();
  });
  assert.equal(new Set(orders).size,3);
  assert.ok(!orders.includes('0,1,2,3,4,5'));
  t.intent = S.show;
  assert.deepEqual(read(1),a);
  assert.equal(S.rng,rng);
});

test('telling the booker what you said against your own partner', () => {
  const S = paired('silk');
  trip(S).box.push({who:'you', k:'page', on:'silk', date:4});
  sell(S, 'silk', 0);
  assert.equal(parting(S).lines[0], 'Silk told the booker that you’d run him down in the office.');
});

test('a confidence about an aim goes only to its target, including older entries', () => {
  for (const k of ['belt','stop','receipt']) {
    const S = paired('silk'), t = trip(S);
    t.box.push({who:'you', k:'aim', agenda:{k,who:'chip'}});
    t.intent = S.show;
    const before = S.people.silk.office;
    settleCar(S);
    assert.equal(S.people.silk.office,before);
    if (k === 'belt') assert.equal(S.people.silk.turning,'you');
    else assert.equal(t.box[0].to,'chip');
  }
});

test('the lift never comes from whoever was told, and a plan is named', () => {
  let turned = 0;
  const said = new Set();
  for (let seed = 1; seed <= 60; seed++) play(seed, 'climber', { partner:'loyal', shows:24, each(q) {
    if (q.stage !== 'parting' || q.said) return;
    const t = q.trips.at(-1), told = t.box.find(f => f.used)?.to;
    turned++;
    if (t.lift) assert.notEqual(t.lift, told);
    if (t.reason === 'ambition') said.add(parting(q).lines.find(l => l.startsWith(parting(q).lines[0].split(' ')[0]) && /want|plans|mind/.test(l)));
  } });
  assert.ok(turned > 5);
  assert.ok(said.size > 1 && !said.has(undefined));
});
