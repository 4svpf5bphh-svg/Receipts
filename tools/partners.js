import { play } from './bots.js';
const [n=400,one]=process.argv.slice(2);
for (const partner of one?[one]:['never','loyal','turn','neglect']) {
  let won=0, cars=0, betrayed=0, sold=0, friday=0, last=0, asked=0, visits=0;
  for(let seed=1; seed<=n; seed++) {
    const S=play(seed,'climber',{shows:24,partner});
    won+=S.year.winner==='you';
    const t=S.trips?.[0];
    if(!t) continue;
    cars++;
    if(t.by==='you') sold++;
    else if(t.by) betrayed++;
    if(t.asked) visits++;
    if(t.offer===t.x) asked++;
    if(t.finish) friday++;
    if(!t.end) last++;
  }
  console.log({partner,n,won,cars,betrayed,sold,friday,last,asked,visits});
}
