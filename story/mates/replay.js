// Pure playback track builder and uniform count timing for six-show matches.
// Nothing here depends on the DOM so tests can verify spoiler-free pacing and uniform counts.

import { boutSeats } from '../../mates/table.js';
import { STAGE } from './ring-news.js';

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

// Summary track of page kinds for a bout (used by §1.4 spoiler checks).
export function ownTrack(r) {
  if (!r) return [];
  if (r.kind === 'rope' || r.c) {
    const had = stage => (r.events || []).some(e => STAGE[stage].includes(e.k === 'stiffSettle' ? 'stiff' : e.k));
    return ['opening', 'middle', ...['news', 'answer'].filter(had), 'turn', ...(r.c ? ['cover'] : []), 'cover-final', 'result'];
  }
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

// Detailed per-page playback plan: 5-6+ pages, with each crossing on its own page when it happens.
export function ownPages(r) {
  if (!r) return [];
  if (r.c || r.kind === 'rope') return ownTrack(r).map(kind => ({ kind }));
  const pages = [{ kind: 'opening' }, { kind: 'middle' }];
  if (r.agreedWork && r.bothKeptWork) pages.push({ kind: 'agreement' });
  for (const event of midCrossings(r)) pages.push({ kind: 'crossing', event });
  pages.push({ kind: 'turn' });
  if (r.how === 'chairDQ') {
    pages.push({ kind: 'chair', event: r.events.find(e => e.k === 'chair') }, { kind: 'result' });
  } else if (r.how === 'chairMiss') {
    pages.push({ kind: 'chair', event: r.events.find(e => e.k === 'chair') }, { kind: 'cover' }, { kind: 'result' });
  } else if (r.how === 'lie') {
    pages.push({ kind: 'lie', event: r.events.find(e => e.k === 'lied') }, { kind: 'cover' }, { kind: 'result' });
  } else if (r.how === 'shoot') {
    const kicks = kickCrossings(r);
    const kickEv = kicks.find(e => e.k === 'kick');
    pages.push({ kind: 'cover' }, { kind: 'kick', event: kickEv });
    for (const resp of kicks.filter(e => e.k !== 'kick')) pages.push({ kind: 'response', event: resp });
    pages.push({ kind: 'cover-final' }, { kind: 'result' });
  } else if (r.nearFall) {
    pages.push({ kind: 'cover' }, { kind: 'cover-final' }, { kind: 'result' });
  } else {
    pages.push({ kind: 'cover' }, { kind: 'result' });
  }
  return pages;
}

export function replayTrack(v) {
  const last = v.last;
  const own = last.results.find(r => boutSeats(r).includes(v.seat));
  const main = last.results.find(r => r.title);
  const other = main && main !== own ? main : null;
  return [...ownTrack(own), ...(other ? ['title', 'title-cover'] : []), 'pay'];
}

export function replayPages(v) {
  const last = v.last;
  const own = last.results.find(r => boutSeats(r).includes(v.seat));
  const main = last.results.find(r => r.title);
  const other = main && main !== own ? main : null;
  return [...ownPages(own), ...(other ? [{ kind: 'title' }, { kind: 'title-cover' }] : []), { kind: 'pay' }];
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
  if (r.kind === 'rope') return { stopsAtTwo: false, beats: 4, corners: ['One corner.', 'Two corners.', 'Three corners.', 'Four corners.'] };
  if (r.c) return kind === 'cover' ? { stopsAtTwo: true, beats: 2 } : { stopsAtTwo: false, beats: 3 };
  if (kind === 'cover' && r.how === 'shoot') return { stopsAtTwo: true, beats: 2 };
  if (kind === 'cover' && r.nearFall && r.how === 'booked') return { stopsAtTwo: true, nearFall: true, beats: 2 };
  if (kind === 'title-cover' && r.nearFall && r.how === 'booked') return { stopsAtTwo: false, nearFall: true, beats: 3 };
  return { stopsAtTwo: false, nearFall: false, beats: 3 };
}

export function statsView(v, screen) {
  const current = screen.page === 'you' ? screen.prev : screen;
  if (current?.page !== 'replay' || !v.beforeMatch) return v;
  const pages = replayPages(v);
  const step = Math.min(current.step || 0, pages.length - 1);
  return pages[step].kind === 'pay' ? v : { ...v, ...v.beforeMatch };
}
