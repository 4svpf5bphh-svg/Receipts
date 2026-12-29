// How everything in a match lands, so that it can be heard. Holds and talking don't land at all, and the crowd's enough for those.
// bump: flat on your back. heavy: a big slam. dive: two people, from a height. corner: into the post, or the rail. count: a slap or a punch. shot: a real one.
import { MOMENTS } from '../rules/moments.js';
import { MOVES } from '../rules/moves.js';

export const LANDS = {
  headlock: null, grind: null, hammerlock: null, hook: null, biceps: null, strength: null, wristlock: null, armdrag: 'bump',
  slam: 'bump', dropkick: 'bump', backdrop: 'bump', hiptoss: 'bump', german: 'heavy', crossbody: 'dive', moonsault: 'dive',
  rake: null, ropes: null, fingers: 'count', buckle: 'corner', tights: 'bump',
  elbow: 'bump', backslide: 'bump', powerslam: 'heavy', bridgepin: null, sleeper: null, splash: 'dive', lastbus: 'heavy', cradle: null, weathercock: 'dive', quietword: null,
  dive: 'dive', punches: 'count', rail: 'corner', spin: 'bump', wishbone: null, ropesArms: 'count', ear: null, sidestep: 'corner', boots: 'dive',
  outside: null, comeback: 'count', beg: 'count', package: null, trade: 'count'
};
// What they finish with, unless they've learnt something else.
export const THEIRS = { apollo: null, vic: null, silk: null, colt: 'bump', birdie: null, ox: 'heavy', presidente: 'dive', rev: 'bump', dutch: 'dive', chip: 'bump', matron: 'bump' };
const answered = (o) => (o.style === 'air' ? 'dive' : o.style === 'power' ? 'bump' : o.hit || o.odds ? 'count' : null);
// It only goes by what's on the page already, never by how the match comes out.
export function landing(S, e) {
  if (e.k === 'move' || e.k === 'myfin') return LANDS[e.id] || null;
  if (e.k === 'wrong') return e.id in LANDS ? LANDS[e.id] || 'bump' : 'bump';
  if (e.k === 'theirfin' || e.k === 'crossfin') return S.people[S.match.x]?.fin ? LANDS[S.people[S.match.x].fin] || null : THEIRS[S.match.x] || null;
  if (e.k === 'answer') return answered(MOMENTS[e.id].a[e.i]);
  if (['workYouBroke', 'workTheyBroke', 'workBothBroke'].includes(e.k)) return e.squash ? null : 'shot';
  return { clumsy: 'bump', stiff: 'shot', paidBack: 'shot', fight: 'shot', thrown: 'shot', unseen: 'shot' }[e.k] || null;
}
// They boo anything dirty, whoever does it. They only cheer what their town likes.
export const crowd = (e) => (e.k === 'move' && MOVES[e.id].style === 'dirty' ? 'boo' : e.v === 'liked' ? 'roar' : null);
// And when a heel wins. Only ask once everybody's been told.
export const heel = (S, id) => S.people[id]?.side === 'heel';
