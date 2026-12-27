// A finished year gets one line. Nothing on this page goes back into a game.
import { memories } from '../story/memories.js';
import { goals } from '../rules/history.js';
import { got } from '../rules/agendas.js';
import { bestMatch } from '../rules/year.js';
import { scores } from '../rules/table.js';

const KEY = 'receipts-belt-years';
const valid = r => r && Number.isInteger(r.seed) && Number.isInteger(r.nights) && Number.isInteger(r.mine)
  && typeof r.winner === 'string' && typeof r.burden === 'string' && typeof r.aim?.k === 'string'
  && typeof r.got === 'boolean' && (!r.best || (Number.isInteger(r.best.show) && r.best.stars >= 0 && r.best.stars <= 5));
function read() {
  const rows = JSON.parse(localStorage.getItem(KEY) ?? '[]');
  if (!Array.isArray(rows) || !rows.every(valid)) throw new Error('Unreadable years');
  return rows.slice(0, 30);
}
export function years() {
  try { return read(); } catch { return []; }
}
export function record(S) {
  if (S.stage !== 'end' || !S.year) return;
  try {
    const rows = read();
    if (rows.some(r => r.seed === S.first)) return;
    const { winner, offer, choice } = S.year, p = S.people.you, match = bestMatch(S, 'you');
    const best = match && { stars: match.stars, show: match.show, against: match.a === 'you' ? match.b : match.a, third: match.third };
    rows.unshift({ seed: S.first, winner, nights: scores(S)[winner].nights, mine: p.nights, face: p.face,
      memories: memories(S), goals: goals(S), burden: S.burden, aim: p.agenda, got: got(S, 'you'), offer, choice, best });
    localStorage.setItem(KEY, JSON.stringify(rows.slice(0, 30)));
  } catch {
    // The book isn't needed to play.
  }
}
