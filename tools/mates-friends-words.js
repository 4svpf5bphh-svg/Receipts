import { aimResults, AIM_LEAD, aimWords } from '../story/mates/aims.js';
import { bagAttempt, bagClawLine, bagNews, bagReport, holdLead, missingBagLine, takeLead } from '../story/mates/bag.js';
import { cardHandLines, cardNews, cardTableLines } from '../story/mates/cards.js';
import { askedFavour, birdiePay, friendAudit, friendNews } from '../story/mates/friends.js';
import { studioLead, studioNews } from '../story/mates/studio.js';

// Labels and plain facts are checked for readable copy with the other state lines.
export function readFriends(v, sheet, read, stateLine) {
  const shelf = v.shelf || 0;
  if (v.visit === 1) {
    if (v.aimOptions.length) {
      read(AIM_LEAD[shelf], 'aim');
      for (const aim of v.aimOptions) aimWords(v, aim).forEach(line => stateLine(line, 'aim option'));
    }
    if (v.bagClue) read(missingBagLine(v), 'bag clue');
    if (v.studio) read(studioLead(v), 'studio');
    if (sheet.things?.some(a => a.k === 'bag')) read(holdLead[shelf], 'hold the belt');
    if (sheet.things?.some(a => a.do === 'cards')) {
      cardTableLines(v).forEach((line, n) => (n === 0 ? read : stateLine)(line, 'card table'));
      cardHandLines(v).forEach(line => read(line, 'card hand'));
    }
  } else {
    if (sheet.pal) read(askedFavour(v, sheet.pal.who), 'request a favour');
    if (sheet.bagTake) stateLine(takeLead[shelf], 'take the belt');
    for (const [who, line] of friendNews(v)) {
      const prose = v.silkNews.length && who === 'silk' || v.myFriendNews.some(news => news.who === who);
      (prose ? read : stateLine)(line, 'friend news');
    }
    for (const line of cardNews(v)) read(line, 'cards news');
    for (const line of studioNews(v)) read(line, 'studio news');
    for (const line of bagNews(v)) read(line, 'belt news');
  }
}

export function readFriendsPay(v, read, stateLine) {
  read(birdiePay(v), 'Birdie after the match');
  stateLine(bagAttempt(v), 'belt after the match');
  read(bagClawLine(v), 'belt money reclaimed');
  if (v.done) {
    for (const { reason, needed, line } of aimResults(v)) {
      stateLine(reason, 'aim result');
      stateLine(needed, 'aim requirement');
      read(line, 'aim result');
    }
    for (const line of [...friendAudit(v), ...bagReport(v)]) stateLine(line, 'last page report');
  }
}
