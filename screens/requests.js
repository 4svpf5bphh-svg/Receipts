import { answers } from '../rules/requests.js';
import { answerText, requestText } from '../story/requests.js';
import { btn, head, draw, place, ps, row, snd } from './ui.js';
import { stages, did } from './play.js';
// It rings once for each call, and not again when you come back to the same page.
let rang = '';
stages.notice = stages.request = S => {
  const [title,...lines]=requestText(S);
  place('locker');
  const id=S.show+S.stage;
  if(rang!==id) snd.signal('ring');
  rang=id;
  const keys=S.stage==='notice'?btn('ok','Put the phone down'):
    '<div class="list">'+answers(S).map(k=>row('answer',...answerText(S,k),k)).join('')+'</div>';
  draw(head('The telephone','')+'<h2>'+title+'</h2>'+ps(lines,'say')+keys,{
    ok:()=>did({do:'ok'}), answer:k=>did({do:'answer',k})
  });
};
