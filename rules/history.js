import { PLAYER, SHOWS, tourOf } from './table.js';
import { got } from './agendas.js';

// An aim's over in June and at New Year. Halfway through, there's nothing to write down.
export function saveAim(S, id) {
  const i = tourOf(S.show) - 1;
  if (i % 2 === 0) return;
  (S.goals ??= {})[i] = { aim: S.people[id].agenda, got: got(S, id) };
}
export function goals(S) {
  const list = { ...S.goals };
  if (S.year && !list[3]) list[3] = { aim: S.people[PLAYER].agenda, got: got(S, PLAYER) };
  return list;
}
// When the belt wasn't defended it stayed where it was. Apollo handed it back after the night counted.
export function strip(S) {
  let who = 'vic';
  return SHOWS.map((s, i) => {
    const r = S.results.find(r => r.show === i + 1 && r.title);
    if (r) who = r.held ? r.loser : r.winner;
    else if (S.log.some(e => e.k === 'stripped' && e.show === i + 1)) who = null;
    const night = { show: i + 1, who, r };
    if (S.returned === i + 1) who = null;
    return night;
  });
}
