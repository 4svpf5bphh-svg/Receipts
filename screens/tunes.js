// Which list of music goes with what's on the page. The tracks in each list are in music.js.
// It only goes by what everybody already knows, so it can't give a result away.
import { SHOWS } from '../rules/table.js';
import { boutOf } from '../rules/booker.js';

// Everything that isn't here is the locker room's.
const LIST = { match: 'ring', royal: 'ring', shirt: 'ring', receipt: 'ring', night: 'road', wild: 'road', car: 'road', parting: 'road', town: 'road', doctor: 'road', missed: 'road', home: 'road', eve: 'road', homecoming: 'road', memories: 'road', accounts: 'road' };
// New Year's Eve has its own, from the bell until you've had your answer from the big company. Only the winner hears it after that.
const LAST = ['match', 'shirt', 'royal', 'receipt', 'after', 'midnight', 'year', 'offer', 'answer'], WON = ['memories', 'accounts', 'end'];
// The big nights. grudge: I Quit, the triple threat, and anybody sent by the office. belt: you're in it for the belt, on the last night of a tour.
// brood: the road to that match, and court when you're the one who's up, unless it's over a sandwich.
function special(S) {
  const m = S.match, big = SHOWS[S.show - 1].big;
  if (S.stage === 'match') return m.enforcer || ['quit', 'triple'].includes(m.kind) ? 'grudge' : m.title && big ? 'belt' : null;
  if (S.stage === 'court') return S.court.who === 'you' && !S.court.silly ? 'brood' : null;
  return S.stage === 'eve' && big && boutOf(S, 'you')?.title ? 'brood' : null;
}
export const list = (S) => (S.show === SHOWS.length && (LAST.includes(S.stage) || (S.year?.winner === 'you' && WON.includes(S.stage))) ? 'finale' : special(S) || LIST[S.stage] || 'locker');
