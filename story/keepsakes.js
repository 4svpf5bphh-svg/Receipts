import { WHO } from './people.js';
import { N } from './start.js';
import { keepsakeWords, rescueWords, lettersLeft, lettersGone, walkedWord } from './road-words.js';

export const keepsakeNames = {
  gloves: 'Gloves', postcard: 'Postcard', keyring: 'Key ring', buckle: 'Buckle', coat: 'Coat', medal: 'Medal'
};

export function afterDeparture(pg, gone) {
  const leaving = gone.id === pg.me.id;
  const mate = leaving ? gone.mate : gone.id;
  const gift = pg.me.keepsakes[mate];
  const rescue = pg.log.findLast((e) => e.k === 'rescued' && e.who === gone.mate);
  return {
    gift, keepsake: gift && keepsakeWords[mate]?.[Number(!leaving)],
    rescue: rescue && (rescue.by ? rescueWords[rescue.by] : walkedWord).replace('{X}', gone.mate === 'you' && rescue.by ? 'you' : N(gone.mate))
  };
}

export function letter(S) {
  if (!S.gone || !S.left) return null;
  const toYou = S.left === 'you', from = toYou ? S.gone : S.left, to = toYou ? S.left : S.gone;
  const trusted = S.seats.find((p) => p.id === from).trust[to] > 0;
  let prose = toYou ? lettersGone[from] : lettersLeft[from][Number(!trusted)];
  let hand = from, signed = N(from);
  if (from === 'ox') {
    if (toYou) {
      prose = prose.replace(/ The front desk$/, '');
      hand = 'you';
      signed = 'The front desk';
    } else {
      prose = prose.replace(/ Colt$/, '');
      hand = to === 'colt' ? 'vic' : 'colt';
      signed = N(hand);
    }
  }
  return { from, to, prose, signed, hand: WHO[hand] ? hand : 'you' };
}
