import { SHOWS } from '../rules/table.js';
import { didIt, door, goTo, notice } from './homes.js';
import { obj } from './people.js';
import { threatSays } from './debts.js';

const offers = {
  rewrite:['Get the booker to change it','The booker won’t thank you. One less thing backstage. You still owe the new finish'],
  change:['Agree to change the finish','You have to see it through in the ring. The booker expects the opposite'],
  school:['','Miss the show. A champion loses the belt'],
  late:['Get there late','One thing backstage before the bell'],
  card:['Send the solicitor’s card','You won’t have it if you end up in court'],
  shift:['Work the shift','You’ll be worn out by the end of it'],
  drive:['Drive through the night','No bed. You’ll wrestle on it, and you’ll be worn out for days'],
  visit:['Give them the day','You’re off the card. You’ll be worn out by the end of it'],
  putOver:['Let her pin you','The room sees it. You lose a bit of standing'],
  show:['Give her a long match','You’ll feel it when you go on again'],
  no:['Say no','It’ll weigh on you']
};
const PHOTO_CALL = {
  family: 'Somebody’s sent a photograph to the house. Nell got to the post first. “She thinks that it’s from work,” says Frankie. Then Frankie waits for you to say something.',
  ex: '“I’ve had a photograph through the door,” says your ex. “I’m not even angry. I thought that I’d be angry.” The solicitor’s had one as well.'
};
export function requestText(S) {
  const q=S.request;
  if(S.stage==='notice') return [SHOWS[q.due-1].date, notice(S,q.k), ...(q.photo && PHOTO_CALL[q.k] ? [PHOTO_CALL[q.k]] : [])];
  if(q.to==='missed') return ['Off the card','They know you aren’t wrestling. They want you there in person instead.'];
  const text = q.k !== 'pills' ? door(S,q.k) : q.beat==='you'?'You’re booked to win. He wants you to lose.':'You’re booked to lose. He wants you to beat '+obj(q.beat)+'.';
  return ['The answer',text];
}
export function answerText(S,k) {
  if(k==='school') return [goTo(S),offers.school[1]];
  if(k!=='no') return offers[k];
  return [offers.no[0],offers.no[1]+(S.people.you.terms.warned?'. You’ve had the warning. They’ll carry it out.':S.people.you.terms.missed ? '. You’ll get a warning.' : '. Miss twice and you’ll get a warning.')];
}
export function news(S) {
  const q=S.request;
  if(q?.due!==S.show) return [];
  if(q.result==='miss') return ['That’s the first time. Miss another and you’ll get the warning.'];
  if(q.result==='warn') return [{
    pills:'He knows how the match ended. “Next time it’s your knees.”',
    family:'Nell says that it doesn’t matter. Frankie comes on, and says that it does.',
    parents:'The sister rang again. Your dad had waited up.',
    drink:'He worked the bar on his own. He says he’ll come and get you next time.',
    business:'He takes your photograph off the wall and puts it in the drawer.',
    ex:'The hearing went ahead without you. The solicitor asked for the name of your employer.'
  }[q.k], 'That was the warning.'];
  if(q.result) {
    const lines=threatSays(S,{what:q.result});
    if (q.k==='pills') lines[1]='You’ll miss the next show.';
    return lines;
  }
  if(['rewrite','change'].includes(q.answer)) return [didIt(S,'finish')];
  if(['putOver','show'].includes(q.answer)) return [didIt(S,q.answer)];
  return [];
}
