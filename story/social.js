import { N } from './start.js';
import { fact, handshake, quote } from './said.js';

export function changedWords(relays, listeners, influence) {
  const changed = relays.filter((m) => m.state === 'changed' || m.state === 'kept' || !m.state)
    .map((m) => ({
      rank: influence.has(m.said) ? 0 : m.found ? 1 : m.state === 'changed' ? 2 : 4,
      text: N(m.from) + ' asked ' + N(m.runner) + ' to tell ' + N(m.to) + '. “' + fact(m.c, m.from, m.to) + '” ' +
        N(m.runner) + (m.delivered ? ' said, “' + fact(m.delivered, m.from, m.to) + '”' : ' kept it.')
    }));
  const overheard = listeners.filter((e) => [e.a, e.b].includes('you')).map((e) => ({
    rank: [...influence].some((x) => x.k === 'heard' && x.day === e.day && x.listener === e.listener) ? 0 : e.caught ? 2 : 3,
    text: N(e.listener) + ' listened to you. ' + (e.said.c ? quote(e.said) : handshake(e.said))
  }));
  return changed.concat(overheard).sort((a, b) => a.rank - b.rank).slice(0, 2).map((e) => e.text);
}

export function heardWarning(data, who, trueClaim) {
  const reports = new Set(data.filter((e) => e.k === 'listen' && e.listener === 'you').map((e) => e.said));
  return data.filter((e) => e.k === 'said' && reports.has(e.said) &&
    e.said.c.k === 'case' && e.said.c.who === who && e.said.c.v && trueClaim(e));
}
