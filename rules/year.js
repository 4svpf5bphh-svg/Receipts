import { EVE, PLAYER, SCOUT, scores, seats, SHOWS, YEAR } from './table.js';

export function order(S) {
  const table = scores(S), last = {};
  // Old years have the result even when there's no entry for a change of hands.
  for (const r of S.results) if (r.title) {
    const id = r.held ? r.loser : r.how === 'dq' && r.show < YEAR ? r.a : r.winner;
    last[id] = r.show;
  }
  if (S.champ) last[S.champ] = YEAR + 1;
  return Object.keys(table).sort((a, b) => table[b].nights - table[a].nights || (last[b] || 0) - (last[a] || 0));
}
export function clinched(S, left) {
  const table = scores(S), [first, ...rest] = order(S);
  return rest.every(id => table[first].nights > table[id].nights + (S.departed?.[id] ? 0 : left)) ? first : null;
}
export const bestMatch = (S, id, watched = false) => S.results.filter(r =>
  [r.a, r.b, r.third].includes(id) && (!watched || (r.scout ?? SHOWS[r.show - 1].scout))
).sort((a, b) => b.stars - a.stars)[0];

export function notes(S, id) {
  const p = S.people[id], stars = bestMatch(S, id, true)?.stars || 0;
  const hurt = Object.keys(p.lasting || {}).length > 0;
  const pills = !!(p.pills || p.pilled || id === PLAYER && S.burden === 'pills');
  const kept = S.results.length > 0 && !S.results.some(r => r.show >= SCOUT.from &&
    (r.shooter === id || r.changedBy === id));
  const tests = [p.over >= SCOUT.over, stars >= SCOUT.stars, kept, !hurt && !pills];
  return { tests, stars, pills, hurt, count: tests.filter(Boolean).length };
}
export function offer(S) {
  const ranked = seats(S).map(id => ({ id, n: notes(S, id).count })).sort((a, b) => b.n - a.n || Number(b.id === PLAYER) - Number(a.id === PLAYER));
  return ranked[0].n >= SCOUT.need ? ranked[0].id : null;
}

// Keep only what the paper, the promises and the log can prove.
export function accounts(S, id) {
  const list = [];
  for (const e of S.log) {
    if (e.k === 'deal' && e.a === id && e.what === 'clean' && S.results.some(r => r.show === e.show && [r.a, r.b].includes(e.b) && [r.a, r.b].includes(id)) &&
      !S.log.some(q => q.show === e.show && q.k === 'stiff' && q.by === e.b)) list.push({ k: 'clean', by: e.b, show: e.show });
    if (e.k === 'work' && e.choices?.[id] === 'keep') {
      const other = e.a === id ? e.b : e.a;
      if (e.choices[other] === 'break') list.push({ k: 'brokePlan', by: other, show: e.show });
    }
    if (e.by !== id && (e.k === 'fib' || (['stoodBy', 'doubleCross', 'lied', 'keptWord'].includes(e.k) && e.to === id)
      || (e.k === 'caller' && e.on === id && e.help) || (e.k === 'buried' && e.who === id))) list.push(e);
  }
  for (const r of S.results.filter(r => [r.a, r.b, r.third].includes(id))) {
    const add = (k, by) => list.push({ k, by, show: r.show });
    if (r.title && !list.some(e => e.k === 'keptWord' && e.show === r.show)) {
      const word = S.log.find(e => e.k === 'deal' && e.what === 'shot' && e.a === id && e.b === r.a && e.show === r.show - 1);
      if (word) add('keptWord', word.b);
    }
    if (r.kept && r.winner === id) add('stay', r.loser);
    if (r.lied && r.shooter !== id) add('broke', r.shooter);
    if (r.gave && r.shooter !== id && r.winner === id && S.log.some(e => e.k === 'lay' && e.show === r.show && e.by === r.shooter)) add('lie', r.shooter);
    for (const by of r.absent || []) add('absent', by);
  }
  return list.sort((a, b) => a.show - b.show);
}
export function pages(S, id) {
  const list = accounts(S, id), rest = seats(S).filter(x => x !== id);
  const pages = [];
  for (const rows of [list, rest]) {
    for (let i = 0; i < rows.length; i += EVE.page) pages.push({ aims: rows === rest, rows: rows.slice(i, i + EVE.page) });
  }
  return pages;
}
export function close(S) {
  S.year = { winner: order(S)[0], offer: offer(S), page: 0 };
  S.stage = 'midnight';
}
export function turnPage(S, a, id) {
  const y = S.year;
  if (S.stage === 'offer' && y.offer === id) {
    if (!['sign', 'stay'].includes(a.do)) throw new Error('Choose first');
    y.choice = a.do;
    S.stage = 'answer';
    return;
  }
  const next = { midnight: 'year', year: 'offer', offer: 'homecoming', answer: 'homecoming', homecoming: 'memories', memories: 'accounts', accounts: 'end' };
  if (a.do !== 'ok' || !next[S.stage]) throw new Error('Not now');
  S.stage = next[S.stage];
}
