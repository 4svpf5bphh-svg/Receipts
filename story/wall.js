// What you've got written down about everybody. Only what they've said and what you've seen, and never what it means.
import { BIG } from '../rules/table.js';
import { excuse, packedSeen, stories, troubles, twoStories } from '../rules/record.js';
import { the } from './calendar.js';
import { N, him, names, num, obj } from './people.js';

const guilty = (pg, id) => pg.log.findLast((e) => e.k === 'verdict' && e.charge === 'signed' && e.who === id);
// Whoever has told you that somebody signed, unless they've changed their mind since.
function accusers(pg, id) {
  const last = {};
  for (const e of pg.log) if (['claim', 'heard'].includes(e.k) && e.c?.k === 'signed' && e.c.who === id && ![id, 'you'].includes(e.by)) last[e.by] = e.c.v;
  return Object.keys(last).filter((x) => last[x]);
}
// The three things about somebody that matter most, in as few words as will do.
function notes(pg, id) {
  const p = pg.seats.find((x) => x.id === id),
    out = [];
  if (id === 'you') return pg.me.asked ? [(pg.me.signed ? 'You signed for ' : 'He asked you about ') + the(pg.me.first || pg.me.night)] : [];
  if (pg.gone === id) return ['Gone to the National'];
  if (p.owned) out.push('Owned up');
  const court = guilty(pg, id),
    seen = packedSeen(pg, id),
    { said, letter } = excuse(pg, id);
  if (p.known) out.push('Caught packed, ' + the(seen.day));
  if (court) out.push((court.guilty ? 'Found guilty, ' : 'Not guilty, ') + the(court.day));
  if (letter === id) out.push('Has got a solicitor’s letter');
  else if (!p.known) {
    if (seen) out.push(seen.packed ? 'Packed, ' + the(seen.day) : 'Not packed, ' + the(seen.day));
    if (said === 'locks') out.push('Says it’s the locks');
  }
  if (pg.log.some((e) => e.k === 'flush' && e.who === id)) out.push('Had the money all along');
  const by = accusers(pg, id);
  if (by.length) out.push(names(by) + (by.length > 1 || by[0] === 'you' ? ' say' : ' says') + ' it’s ' + him(id));
  const near = troubles(pg).filter((e) => e.near.includes(id)).length;
  if (near > 1) out.push('There for ' + num(near) + ' bits of trouble');
  return out.slice(0, 3);
}
// One line for everybody, with a mark against every night that they've said he asked them about.
export function wall(pg) {
  return [...pg.cast.filter((id) => id !== 'you'), 'you'].map((id) => {
    const said = {};
    for (const s of stories(pg, id)) said[s.v] = said[s.v] === 'you' || s.to === 'you' ? 'you' : 'other';
    return { id, said, two: !!twoStories(pg, id), notes: notes(pg, id) };
  });
}
// Fallen through, came off, or still to come.
export const columns = (pg) => BIG.map((day) => ({ day, label: the(day).replace(/^the /, ''), state: pg.fell.some((f) => f.day === day) ? 'fell' : pg.nights.some((n) => n.day === day) ? 'off' : '' }));
// Who told two stories, and to whom.
export function contradictions(pg) {
  return pg.cast.filter((id) => id !== 'you' && id !== pg.gone).flatMap((id) => {
    const two = twoStories(pg, id);
    if (!two) return [];
    const bit = (s) => obj(s.to) + ' ' + (s.v ? 'it was ' + the(s.v) : 'he never asked');
    return [N(id) + ' told ' + bit(two[0]) + ', and told ' + bit(two[1]) + '.'];
  });
}
