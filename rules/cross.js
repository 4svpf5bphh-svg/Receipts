import { PLAYER, CROSS as C, npcs, tourOf } from './table.js';
import { TEMPER } from '../seats/temper.js';
import { chance } from './dice.js';
import { change, debt, log, promise, receipt, settle } from './state.js';
import { canTell, page, sell, split, trip } from './car.js';

export function value(S, by, q) {
  if (q.k === 'aim') return { k:'thanks' };
  const close = x => x === S.champ || S.line.slice(0,C.near).some(l=>l.id===x);
  const attached = S.like[q.who][by] >= C.love;
  const loan = S.money.find(m => m.from === by);
  if (attached && close(q.who) && close(by) && S.champ && by !== S.champ) return { k:'shot', champ:S.champ };
  if (loan && ['lie','pills'].includes(q.k)) return { k:'loan', to:loan.to, n:loan.n };
  if (by !== S.champ && q.k === 'report') return { k:'line', n:C.jump + (attached ? C.office : 0) };
  return { k:'office', n:C.office * (attached ? 2 : 1) };
}
export function collectPrice(S,by,q) {
  const v = q.price = value(S,by,q), p = S.people[by];
  if (v.k==='shot') p.marks.said = v.champ;
  if (v.k==='loan') settle(S,by,v.to);
  if (v.k==='office') v.paid = change(S,by,'office',v.n);
  if (v.k==='line') p.marks.trade = { n:v.n, show:S.show+1 };
}
function suspect(S,t) {
  const x=t.x, p=S.people[x], a=p.agenda, mood=TEMPER[x];
  if (C.loyal.includes(x)) return false;
  const ambition = ['steal','draw','belt','company'].includes(a.k) || a.who===PLAYER && a.k==='stop';
  const causes = [
    ['hurt', receipt(S,x,PLAYER) ? C.hurt : 0],
    ['cold', t.left >= 2 ? C.cold : 0],
    ['ahead', S.people[PLAYER].nights > p.nights ? C.ahead : 0],
    ['ambition', ambition ? C.ambition : 0]
  ];
  const n = causes.reduce((sum, [,weight]) => sum + weight, C.base + C.scheme*(mood.scheme-mood.loyal));
  if (!chance(S,n)) return false;
  const [reason,weight] = causes.sort((a,b) => b[1]-a[1])[0];
  t.reason = weight ? reason : 'offer';
  if (t.reason === 'ambition') t.plan = a.k;
  return true;
}
// The meeting, the payment and the room all happen independently of what is said afterwards.
export function meeting(S) {
  const t=trip(S);
  if (!t) return;
  const x=t.x, p=S.people[x];
  const free = !p.out && S.card.bouts.some(b => [b.a,b.b].includes(PLAYER));
  const open = S.show < C.friday && (!t.asked || tourOf(t.asked) < tourOf(S.show));
  const warned = t.warned < S.show && tourOf(t.warned) === tourOf(S.show);
  const due = open && free && warned && S.show - t.start >= C.wait;
  // A visit is real, even when the booker is going to ask the other one.
  // Record the warning only when the page is actually shown.
  if (open && !warned && !p.out && (S.show - t.start >= C.wait - 1 || chance(S,C.clue))) {
    t.visit = S.show;
    log(S,{k:'visited',who:x});
    const n=debt(S,x,PLAYER);
    if(n && p.cash>=n) {
      change(S,x,'cash',-n);
      change(S,PLAYER,'cash',n);
      settle(S,x,PLAYER);
      t.paid=S.show;
    } else if(chance(S,C.booker)) t.room=S.show;
  }
  if (due) {
    t.asked=S.show;
    t.offer=chance(S,C.booker) ? x : PLAYER;
    log(S,{k:'carOffer',who:t.offer});
    if (t.offer===x && suspect(S,t)) t.intent=S.show;
  }
  if (S.show===C.friday && S.card.bouts.some(b=>b.road)) {
    t.refuse = t.warned < S.show && suspect(S,t);
  }
}
export function agree(S,win) {
  const t=trip(S), b=S.card.bouts.find(b=>b.road);
  const lose=win===PLAYER?t.x:PLAYER;
  if(S.tip?.who===t.x) S.tip=null;
  t.finish=win;
  b.win=win;
  b.lose=lose;
  promise(S,lose,win,'stay');
  if (lose===t.x) S.plans[lose]=t.refuse?'shoot':'job';
  log(S,{k:'carWord',by:lose,who:win});
}
export function settleCar(S) {
  const t=trip(S);
  if(!t) return;
  if (S.show===C.friday && t.finish) {
    const r=S.results.find(r=>r.show===S.show && [r.a,r.b].includes(t.x) && [r.a,r.b].includes(PLAYER));
    if (r?.shooter && !r.gave && r.shooter !== t.finish) {
      t.broken = true;
      return split(S,r.shooter);
    }
  }
  if(t.intent!==S.show) return;
  const i=t.box.findIndex(q=>canTell(S,t.x,q));
  if(i>=0) sell(S,t.x,i);
  else S.people[t.x].turning=PLAYER;
}
export function giveLift(S,t) {
  // Not whoever's just been told what you did.
  const told=t.box.find(q=>q.used)?.to;
  const list=npcs(S).filter(x=>x!==t.x && x!==told && x!=='apollo' && !S.people[x].out);
  t.lift=list.sort((a,b)=>S.like[a][PLAYER]-S.like[b][PLAYER])[0];
  if(t.lift) log(S,{k:'lift',who:t.lift});
}
export function beforeEve(S) {
  const t=trip(S);
  if(!t) return;
  if(S.card.bouts.some(b=>b.road)) page(S,'agree');
  else if (t.visit === S.show && (!t.clues || t.clues < C.clues)) {
    t.clues = (t.clues || 0) + 1;
    t.warned = S.show;
    page(S,'clue');
  }
}
