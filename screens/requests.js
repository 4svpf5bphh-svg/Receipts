import { answers } from '../rules/requests.js';
import { answerText, requestText } from '../story/requests.js';
import { btn, head, draw, place, ps, row } from './ui.js';
import { stages, did } from './play.js';
stages.notice = stages.request = S => {
  const [title,line]=requestText(S);
  place('locker');
  const keys=S.stage==='notice'?btn('ok','Put the phone down'):
    '<div class="list">'+answers(S).map(k=>row('answer',...answerText(S,k),k)).join('')+'</div>';
  draw(head('The telephone','')+'<h2>'+title+'</h2>'+ps([line],'say')+keys,{
    ok:()=>did({do:'ok'}), answer:k=>did({do:'answer',k})
  });
};
