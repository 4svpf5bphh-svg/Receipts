import { play } from './bots.js';
const [n=400,one]=process.argv.slice(2);
for(const burden of one?[one]:['pills','parents','drink','family','ex','business']){
  let won=0,changed=0,warning=0,loss=0,requests=0;
  for(let seed=1;seed<=n;seed++){
    const S=play(seed,'climber',{burden,shows:24});
    won+=S.year.winner==='you';
    const q=S.log.filter(e=>e.k==='request');
    requests+=q.length;
    changed+=q.some(e=>e.answer!=='no');
    warning+=S.log.some(e=>e.k==='warned');
    loss+=S.log.some(e=>e.k==='threat');
  }
  console.log({burden,n,won,changed,warning,loss,requests});
}
