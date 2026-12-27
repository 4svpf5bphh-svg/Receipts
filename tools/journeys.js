// The complete road thread, including the first lift and the last account.
import assert from 'node:assert/strict';
import { play } from './bots.js';
import { words, roadYear } from '../story/car.js';
import { parting } from '../story/parting.js';
const need={held:3,left:4,sold:3};
for(const partner of ['loyal','turn']) for(let seed=1;seed<=200;seed++) {
  if(partner==='loyal' ? !need.held && !need.left : !need.sold) break;
  const pages=[];
  const S=play(seed,'climber',{shows:24,partner,each(q){
    if(q.stage==='car') pages.push([q.show,q.car,...words(q)[1]]);
    if(q.stage==='parting') pages.push([q.show,'parting',...parting(q).lines,parting(q).lift].filter(Boolean));
  }});
  const t=S.trips?.[0];
  if(!t) continue;
  const k=t.by==='you'?'sold':t.by?'left':'held';
  if(!need[k]) continue;
  need[k]--;
  console.log(k,seed,t.x,'rides',S.log.filter(e=>e.k==='ride' && e.who===t.x).map(e=>e.show).join(','));
  const read=new Set();
  for(const [show,key,...text] of pages) {
    if(show>(t.end || 24)) break;
    // The same evidence stays on file. Print it once.
    const fresh=text.filter(s=>!read.has(s));
    console.log(show,key,fresh.join(' '));
    for(const s of fresh) read.add(s);
  }
  console.log(roadYear(t));
}
assert.deepEqual(need,{held:0,left:0,sold:0});
