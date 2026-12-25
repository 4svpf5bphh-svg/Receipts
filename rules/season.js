// A season, from the first town to New Year's Night. It stops whenever somebody has something to decide, and says who.
import { T } from './table.js';
import { newSeason, page } from './state.js';
import { giveJobs, nextCard } from './week.js';
import { morningCard, runShow, theRing } from './show.js';
import { settleRing } from './deals.js';
import { settleFavours } from './office.js';
import { day, drive } from './day.js';
import { after } from './after.js';
import { cars, garage } from './road.js';
import { morning, motel } from './motel.js';
import { carried, newYear } from './endings.js';

export function* season(S) {
  carried(S, S.carry);
  nextCard(S, 1);
  giveJobs(S, {}, {});
  for (; ; S.day++) {
    morningCard(S);
    morning(S);
    const cards = yield* day(S);
    drive(S, cards);
    theRing(S);
    runShow(S, cards);
    settleRing(S);
    settleFavours(S, cards);
    if (S.end) break;
    yield* after(S);
    if (S.day === T.last) break;
    yield* cars(S);
    yield* garage(S);
    if (S.end) break;
    yield* motel(S);
  }
  newYear(S);
  return S;
}
export { newSeason, page };
