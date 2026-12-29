// Pure playback track builder and uniform count timing for six-show matches.
// Nothing here depends on the DOM so tests can verify spoiler-free pacing and uniform counts.

const MID_EVENT = new Set(['workBreak', 'stiff', 'stiffSettle', 'dirty']);

export function midCrossings(r) {
  if (!r?.events) return [];
  const crossedMid = new Set();
  for (const e of r.events) {
    if (MID_EVENT.has(e.k) && e.on) crossedMid.add(e.on);
  }
  return r.events.filter(e => MID_EVENT.has(e.k) || ((e.k === 'hitBack' || e.k === 'tookIt') && crossedMid.has(e.by)));
}

export function kickCrossings(r) {
  if (!r?.events) return [];
  const mid = new Set(midCrossings(r));
  return r.events.filter(e => e.k === 'kick' || ((e.k === 'hitBack' || e.k === 'tookIt') && !mid.has(e)));
}

export function ownTrack(r) {
  if (!r) return [];
  const track = ['opening', 'middle'];
  if (r.agreedWork && r.bothKeptWork) track.push('agreement');
  if (midCrossings(r).length) track.push('crossing');
  if (r.how === 'chairDQ') track.push('chair', 'result');
  else if (r.how === 'chairMiss') track.push('chair', 'cover', 'result');
  else if (r.how === 'lie') track.push('lie', 'cover', 'result');
  else if (r.how === 'shoot') track.push('cover', 'kick', 'cover-final', 'result');
  else track.push('cover', 'result');
  return track;
}

export function replayTrack(v) {
  const last = v.last;
  const own = last.results.find(r => r.a === v.seat || r.b === v.seat);
  const main = last.results.find(r => r.title);
  const other = main && main !== own ? main : null;
  return [...ownTrack(own), ...(other ? ['title', 'title-cover'] : []), 'pay'];
}

// Uniform count timing and silence: never inspects result.how so the wait after Two cannot give the finish away.
export function countStepInfo(beat, isStill, rand = Math.random) {
  const words = ['One.', 'Two.', 'Three.'];
  const word = words[beat];
  const hush = beat === 1;
  const delay = isStill ? 300 : beat === 1 ? 900 + Math.round(rand() * 600) : beat === 2 ? 900 : 750;
  return { word, hush, delay };
}

export function coverBeats(kind, r) {
  if (kind === 'cover' && r.how === 'shoot') return { stopsAtTwo: true, beats: 2 };
  if ((kind === 'cover' || kind === 'title-cover') && r.nearFall && r.how === 'booked') return { stopsAtTwo: false, nearFall: true, beats: 3 };
  return { stopsAtTwo: false, nearFall: false, beats: 3 };
}
