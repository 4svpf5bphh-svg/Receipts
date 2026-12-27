import { SHOWS } from '../rules/table.js';
import { obj } from './people.js';
import { threatSays } from './debts.js';

const notice = {
  pills:'He’s seen the finish for Saturday. He wants it the other way round.',
  ex:'The hearing is on Saturday afternoon. The solicitor wants you there. His card will do if you can spare it.',
  family:'Nell has a part in the school play on Saturday. One performance. She’s kept you a seat.',
  drink:'They’re short behind the bar on Saturday. He wants you there before the doors open.',
  parents:'The ward has rung. They want you there on Saturday morning. You could just make it if you drove through the night.',
  business:'The best student at the school has a match on Saturday. It’s with you, before the doors open. He wants you to make her look good.'
};
const offers = {
  rewrite:['Get the booker to change it','The booker won’t thank you. One less thing backstage. You still owe the new finish'],
  change:['Agree to change the finish','You have to see it through in the ring. The booker expects the opposite'],
  school:['Go to the play','Miss the show. A champion loses the belt'],
  late:['Get there late','One thing backstage before the bell'],
  card:['Send the solicitor’s card','You won’t have it if you end up in court'],
  shift:['Work the shift','You’ll be worn out by the end of it'],
  drive:['Drive through the night','No bed. You’ll wrestle on it, and you’ll be worn out for days'],
  visit:['Give them the day','You’re off the card. You’ll be worn out by the end of it'],
  putOver:['Let her pin you','The room sees it. You lose a bit of standing'],
  show:['Give her a long match','You’ll feel it when you go on again'],
  no:['Say no','It’ll weigh on you']
};
export function requestText(S) {
  const q=S.request;
  if(S.stage==='notice') return [SHOWS[q.due-1].date, notice[q.k]];
  if(q.to==='missed') return ['Off the card','They know you aren’t wrestling. They want you there in person instead.'];
  const text={
    family:'The curtain goes up before the first bell. You could see the first half and still make the show.',
    ex:'Your name’s next on the list. The booker has already started.',
    pills:q.beat==='you'?'You’re booked to win. He wants you to lose.':'You’re booked to lose. He wants you to beat '+obj(q.beat)+'.',
    drink:'He’s on his own behind the bar. He asks if you can stay till the other shift comes in.',
    parents:'The ward light is still on. The last coach has gone. You’ve got the keys.',
    business:'First on the card, before the public come in. You and the girl from the school. The whole dressing room is watching.'
  };
  return ['The answer',text[q.k]];
}
export function answerText(S,k) {
  if(k!=='no') return offers[k];
  return [offers.no[0],offers.no[1]+(S.people.you.terms.warned?'. You’ve had the warning. They’ll carry it out.':S.people.you.terms.missed ? '. You’ll get a warning.' : '. Miss twice and you’ll get a warning.')];
}
export function news(S) {
  const q=S.request;
  if(q?.due!==S.show) return [];
  if(q.result==='miss') return ['That’s the first time. Miss another and you’ll get the warning.'];
  if(q.result==='warn') return [{
    pills:'He knows how the match ended. “Next time it’s your knees.”',
    family:'Nell saved the programme. Your seat stayed empty.',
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
  if(['rewrite','change'].includes(q.answer)) return ['He got the finish he wanted.'];
  if(q.answer==='putOver') return ['The girl from the school pinned you. Her class stayed to put the chairs out.'];
  if(q.answer==='show') return ['You gave her time. The booker asked how to spell her name.'];
  return [];
}
