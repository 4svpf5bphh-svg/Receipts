import { N } from './start.js';
import { askAbout, handshake, quote } from './said.js';
import { foeOf, matchOf } from '../rules/state.js';

function line({ ask, a, page: pg, to, offer, who, short }) {
  switch (ask) {
    case 'room':
      return a?.to ? 'Went to see ' + N(a.to) + '.' : null;
    case 'talk':
      if (a?.ask?.who === to) return askAbout(a.ask.k, to, true);
      if (a?.ask)
        return (
          'You asked ' +
          N(to) +
          ' about ' +
          N(a.ask.who) +
          '’s ' +
          { plan: 'plan', blame: 'account of the incident', case: 'case', aim: 'reason for coming', trust: 'reputation', bought: 'second case', buried: 'word to the office', slate: 'slate', officeUp: 'match' }[
            a.ask.k
          ] +
          '.'
        );
      if (a?.offer)
        return 'You offered a deal. ' + handshake({ a: 'you', b: to, ...a.offer }).replaceAll('promised', 'would agree');
      if (a?.tell) return 'Told ' + N(to) + ' ' + quote({ by: 'you', to, c: a.tell });
      if (a?.yes) return 'Shook hands with ' + N(to) + '.';
      return null;
    case 'card': {
      const foe = foeOf(pg.tonight, 'you');
      const m = matchOf(pg.tonight, 'you');
      if (['barn', 'loser'].includes(m?.kind)) return (m.kind === 'barn' ? 'In the barn' : 'On the last night') + ' you wrote ' + (a.finish === 'self' ? 'your name' : N(foe)) + '.';
      if (m?.kind === 'collar') return 'In the collar with ' + N(foe) + ', you chose to ' + (a.treat === 'hurt' ? 'hurt them.' : 'pull.');
      if (foe)
        return (
          'Against ' +
          N(foe) +
          ' you chose a ' +
          a.neck +
          ' fall, to ' +
          { care: 'look after them', hurt: 'hurt them', liberty: 'take a liberty' }[a.treat] +
          ' and to ' +
          { light: 'cover light', hold: 'hold on', stay: 'stay down', up: 'get up' }[a.finish] +
          '.'
        );
      if (pg.tonight.tin === 'you') return 'Counted the tin. Took $' + a.take + '.';
      if (pg.tonight.ref === 'you')
        return (
          'You chose to count each match this way. ' +
          Object.values(a)
            .map((x) => (x ? N(x) : 'straight'))
            .join(', ') +
          '.'
        );
      return 'Off the card.';
    }
    case 'dip':
      return a ? 'You took $20 on the road.' : 'You left the money alone.';
    case 'route':
      return a ? 'You took the long way.' : 'You went straight there.';
    case 'ring':
      if (a === 'bank' || a === 'sit') return a === 'bank' ? 'You rang the bank.' : 'You sat with the car.';
      return a === true || a?.ring ? 'Rang him.' : 'Not tonight.';
    case 'night':
      return (
        [
          a.bed === 'half' ? 'Asked to share' : ({ bed: 'Room alone', out: 'Went out' }[a.bed] || 'Car'),
          a.pack ? 'case packed' : 'case open',
          a.vote ? 'named ' + N(a.vote) : 'left the name to Word'
        ].join(', ') + '.'
      );
    case 'help':
      return (a ? 'Helped ' : 'Turned down ') + N(who) + '.';
    case 'owed':
      return (a ? 'Paid ' : 'Didn’t pay ') + N(to) + '.';
    case 'debt':
      return '$' + short + ' short. You chose ' + N(a) + '.';
  }
}
export const record = (trail) => trail.map(line).filter(Boolean).join(' ');
