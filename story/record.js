import { N } from './start.js';
import { slip, quote } from './said.js';
import { foeOf } from '../rules/state.js';

function line({ ask, a, page: pg, to, offer, who, short }) {
  switch (ask) {
    case 'room':
      return a?.to ? 'Went to see ' + N(a.to) + '.' : null;
    case 'talk':
      if (a?.ask) return 'Asked ' + N(to) + ' about ' + N(a.ask.who) + ' · ' + a.ask.k + '.';
      if (a?.offer) return 'Offered ' + slip(a.offer.give, to) + ' for ' + slip(a.offer.want) + '.';
      if (a?.tell) return 'Told ' + N(to) + ' ' + quote({ by: 'you', c: a.tell });
      if (a?.yes) return 'Shook hands with ' + N(to) + '.';
      return null;
    case 'card': {
      const foe = foeOf(pg.tonight, 'you');
      if (foe) return 'With ' + N(foe) + ' · ' + [a.neck, a.treat, a.finish].join(', ') + '.';
      if (pg.tonight.tin === 'you') return 'Counted the tin. Took $' + a.take + '.';
      if (pg.tonight.ref === 'you')
        return (
          'Shirt · ' +
          Object.values(a)
            .map((x) => (x ? N(x) : 'straight'))
            .join(', ') +
          '.'
        );
      return 'Off the card.';
    }
    case 'ring':
      return a === true || a?.ring ? 'Rang him.' : 'Not tonight.';
    case 'night':
      return (
        [
          a.bed === 'half' ? 'Asked to share' : a.bed === 'bed' ? 'Room alone' : 'Car',
          a.pack ? 'case packed' : 'case open',
          a.vote ? 'named ' + N(a.vote) : 'left the name to Word'
        ].join(' · ') + '.'
      );
    case 'help':
      return (a ? 'Helped ' : 'Turned down ') + N(who) + '.';
    case 'owed':
      return (a ? 'Paid ' : 'Didn’t pay ') + N(to) + '.';
    case 'debt':
      return '$' + short + ' short · ' + N(a) + '.';
  }
}
export const record = (trail, S) =>
  S.nights.map((_, i) =>
    trail
      .filter((x) => x.page.day === i + 1)
      .map(line)
      .filter(Boolean)
  );
