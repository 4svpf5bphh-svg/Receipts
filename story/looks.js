// How they look at you. It only goes by things that you both know about.
const both = (e, id, by) => [e.from, e.to].includes(id) && e.from === by;
export function lookOf(pg, id) {
  let look = '';
  for (const e of pg.log) {
    if (e.k === 'word' && both(e, id, 'you')) look = { broken: 'guarded', kept: 'friendly' }[e.fate] ?? look;
    if (e.k === 'return' && e.b === 'you' && e.a === id) look = { broken: 'guarded', kept: 'friendly' }[e.state] ?? look;
    if (e.k === 'tinLoan' && e.by === 'you' && e.to === id) look = 'friendly';
    if (e.k === 'gift' && e.by === 'you' && e.who === id) look = 'friendly';
    if (e.k === 'summons' && e.by === 'you' && e.who === id) look = 'guarded';
    if (e.k === 'opened' && e.by.includes('you') && e.who === id) look = 'guarded';
    if (e.k === 'trouble' && e.near.includes('you') && e.victim === id && ['left', 'ring', 'tag'].includes(e.job)) look = 'guarded';
  }
  return ['vic', 'silk', 'colt', 'birdie', 'ox', 'presidente'].includes(id) ? look : ''; // the only ones with three pictures
}
