import { N } from './start.js';
import { fact, handshake, quote } from './said.js';

export function changedWords(relays, listeners) {
  const changed = relays.filter((m) => m.state === 'changed' || m.state === 'kept' || !m.state)
    .map((m) => ({
      rank: m.found ? 0 : m.state === 'changed' ? 1 : 3,
      text: N(m.from) + ' asked ' + N(m.runner) + ' to tell ' + N(m.to) + '. “' + fact(m.c, m.from, m.to) + '” ' +
        N(m.runner) + (m.delivered ? ' said, “' + fact(m.delivered, m.from, m.to) + '”' : ' kept it.')
    }));
  const overheard = listeners.filter((e) => [e.a, e.b].includes('you')).map((e) => ({
    rank: e.caught ? 1 : 2,
    text: N(e.listener) + ' listened to you. ' + (e.said.c ? quote(e.said) : handshake(e.said))
  }));
  return changed.concat(overheard).sort((a, b) => a.rank - b.rank).slice(0, 2).map((e) => e.text);
}
