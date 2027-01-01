import { lockerArt } from './art.js';
// What just happened: whoever you were talking to, and what they said. Then back to where you were.
import { outcome } from '../story/talk.js';
import { approachText, bookerSays, micSays, pillSays, refSays } from '../story/office.js';
import { billSaid } from '../story/after.js';
import { WHO } from '../story/people.js';
import { AWAY, billPlace, funeralSays, missedSays } from '../story/debts.js';
import { tinSays } from '../story/shop.js';
import { MOVE } from '../story/moves.js';
import { MOVES } from '../rules/moves.js';
import { btn, call, draw, face, place, ps, snd } from './ui.js';
import { did, home, stages } from './play.js';
import { look } from './town.js';

const where = { mic: 'microphone', booker: 'office', pill: 'alley', funeral: 'funeral' };
stages.said = (S) => {
  const s = S.said;
  home();
  place((s.kind === 'bill' && billPlace(S, s.who, s.what)) || where[s.kind] || (s.kind === 'missed' && (AWAY[s.away]?.[2] || 'hospital')) || (s.who === 'office' ? 'office' : lockerArt(S)));
  const lines = s.kind === 'approach' ? [approachText(S, S.asks, 'o', s.k.split('.')[1], s.good)]
    : s.kind === 'booker' ? bookerSays(S, s) : s.kind === 'mic' ? micSays(S, s) : s.kind === 'ref' ? refSays(s)
    : s.kind === 'tin' ? tinSays(S, s) : s.kind === 'missed' ? missedSays(S, s) : s.kind === 'funeral' ? funeralSays(s.k) : s.kind === 'pill' ? pillSays(s.n) : s.kind === 'bill' ? billSaid(S, s) : outcome(S, s);
  if (s.kind === 'learnt' || (s.kind === 'mic' && s.good)) snd.hit('big');
  const [first, ...rest] = lines;
  const extra = s.kind === 'learnt' ? `<p class="lab">${MOVE[s.move].n}. ${MOVES[s.move].slot === 'fin' ? 'It’s your finisher from now on' : 'You’ll see it on nights when it suits the crowd'}</p>` : '';
  const body = `<p class="say">${first}</p>`;
  const faced = WHO[s.who] && !['you'].includes(s.who) && s.kind !== 'pill';
  draw((faced ? face(s.who, `<h3>${WHO[s.who].full}</h3>${body}`, look(S, s.who)) : body) + ps(rest) + extra + btn('ok', 'Go on'), {
    ok: () => { call(''); return did({ do: 'ok' }); }
  });
};
