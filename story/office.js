import { N, date } from './start.js';
import { obj } from './plain.js';
import { saidOnly } from './said.js';

export const sideName = { good: 'babyface', bad: 'heel' };
export function officeRecord(events) {
  const lines = events.flatMap((e) => {
    let text;
    if (e.k === 'recommend') text = N(e.by) + ' asked him to ' + e.kind + ' ' + obj(e.who) + '.';
    if (e.k === 'booking') text = N(e.who) + (e.kind === 'push' ? ' got a push.' : ' got buried.');
    if (e.k === 'loan') text = N(e.who) + ' borrowed $' + e.n + ' on the slate.';
    if (e.k === 'officeRequest') {
      const { who, kind, claim } = e.request;
      const request = { up: 'get up against ' + obj(who), tell: 'repeat what ' + obj(who) + ' said',
        look: 'look in ' + (who === 'you' ? 'your' : N(who) + '’s') + ' case' }[kind];
      text = 'He asked ' + obj(e.who) + ' to ' + request + '. ' + (e.yes ? N(e.who) + ' agreed.' : N(e.who) + ' said no.');
      if (claim && e.yes) text += ' ' + saidOnly(claim);
    }
    if (e.k === 'hat') text = '$' + e.total + ' in the hat. ' +
      Object.entries(e.gifts).map(([id, n]) => N(id) + ' put in ' + (n ? '$' + n : 'nothing')).join('. ') + '.';
    if (e.k === 'turn') text = N(e.who) + ' turned ' + sideName[e.alignment] + '.';
    return text ? [date(e.day) + ' · ' + text] : [];
  });
  return lines.length ? [{ title: 'The man from the office', lines }] : [];
}
