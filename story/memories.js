import { roadYear } from './car.js';
import { strip } from '../rules/history.js';
import { bestMatch, accounts } from '../rules/year.js';
import { SHOWS } from '../rules/table.js';
import { TOWNS } from './start.js';
import { N, obj } from './people.js';
import { starText, result } from './after.js';
import { wildMemory } from './wild.js';
import { layMemory } from './lay.js';
const losses = {
  family: 'They left. There was no going home between tours.',
  parents: 'Your dad died.',
  pills: 'He came for the money. You had to give your knees time.',
  drink: 'You started drinking again.',
  business: 'The school closed its door to you.',
  ex: 'Half of every wage went to the solicitor.'
};

const town = show => TOWNS[SHOWS[show - 1].town].n;
export function nightText(S, { show, who, r }) {
  const how = r ? result(S,r) : who ? N(who) + ' kept the belt. No defence.' : 'The belt was vacant.';
  return SHOWS[show - 1].date + ', ' + town(show) + '. ' + how;
}
const fault = { doubleCross: 6, broke: 5, lied: 4, brokePlan: 4, buried: 3, absent: 2, fib: 1 };
export const debts = S => accounts(S, 'you').sort((a,b) => (fault[b.k] || 0) - (fault[a.k] || 0));
export function memories(S) {
  const moments = [], add = (who, text) => moments.push({ who, text });
  const held = strip(S).filter(n => n.who === 'you');
  const matches = S.results.filter(r => [r.a,r.b,r.third].includes('you'));
  const best = bestMatch(S,'you'), foe = r => r.a === 'you' ? r.b : r.a;
  if (held.length) {
    let last, run = 0, most = 0;
    for (const n of held) {
      run = n.show === last + 1 ? run + 1 : 1;
      most = Math.max(most,run);
      last = n.show;
    }
    add('you', town(held[0].show) + ', ' + SHOWS[held[0].show - 1].date + '. Your first night with the belt.' +
      (most > 1 ? ' Your longest run was ' + most + ' nights.' : held.length > 1 ? ' Never twice running.' : ''));
  }
  for(const t of S.trips || []) add(t.x, roadYear(t));
  if (best) add(foe(best), 'Your best match was with ' + obj(foe(best)) + (best.third ? ' and ' + obj(best.third) : '') +
    ' at ' + town(best.show) + '. ' + starText(best.stars) + '.');
  const stole = matches.filter(r => r.shooter === r.winner && !r.gave && r.winner !== r.booked &&
    [r.winner,r.loser].includes('you')).sort((a,b) => Number(b.title) - Number(a.title) || (a.odds ?? 1) - (b.odds ?? 1))[0];
  if (stole) {
    const mine = stole.winner === 'you', x = mine ? stole.loser : stole.winner;
    const odds = stole.odds && mine ? ' You had a ' + Math.round(stole.odds * 100) + '% chance.' : '';
    add(x, town(stole.show) + '. ' + N(stole.winner) + ' took the finish off ' + obj(stole.loser) + '.' + odds);
  }
  const worst = debts(S).find(e => fault[e.k]);
  if (worst) {
    const pain = {
      doubleCross:'went back on the deal', broke:'got a shoulder up after giving you their word',
      lied:'wouldn’t go down for you as agreed', brokePlan:'broke what you’d agreed halfway through',
      buried:'had a word against you in the office',
      absent:'left you on your own after promising help', fib:'gave you a story that wasn’t true'
    };
    add(worst.by, town(worst.show) + '. ' + N(worst.by) + ' ' + pain[worst.k] + '.');
  }
  const lie = S.log.filter(e => e.k === 'set' && e.by === 'you' && e.said === 'tale')
    .sort((a,b) => Number(!!b.out) - Number(!!a.out) || Number(!!b.met) - Number(!!a.met))[0];
  if (lie) add(lie.who, 'At ' + town(lie.show) + ' you told ' + obj(lie.who) + ' a lie about ' + obj(lie.on) +
    (lie.out ? '. They compared notes.' : lie.back ? '. It got back to ' + obj(lie.on) + '.' : '.'));
  const threat = S.log.find(e => e.k === 'threat' && e.who === 'you');
  if (threat) add('you', SHOWS[threat.show - 1].date + '. ' + losses[threat.what]);
  else if (S.bills.some(b => b.who === 'burden')) add('you', 'The last envelope came. There’s still money owing.');
  const first = matches[0], last = matches.at(-1);
  const lastWin = matches.findLast(r => r.winner === 'you' && r !== best && r !== stole);
  if (moments.length < 4 && lastWin) add(foe(lastWin), 'The last time they raised your hand was at ' + town(lastWin.show) +
    ', ' + SHOWS[lastWin.show - 1].date + '. ' + result(S,lastWin));
  if (moments.length < 4 && first && first !== lastWin && first !== best) add(foe(first), 'Your first night, at ' + town(first.show) + '. ' + result(S,first));
  if (moments.length < 4 && last && last !== best && last !== first && last !== lastWin) add(foe(last), 'Your last match. ' + result(S,last));
  if (moments.length < 4 && matches.length) add('you', matches.length + ' bookings. You won ' + matches.filter(r => r.winner === 'you').length + '.');
  const wild = wildMemory(S), lay = layMemory(S);
  const extra = [wild, lay].filter(Boolean);
  return [...moments.slice(0, Math.max(0, 6 - extra.length)), ...extra];
}
