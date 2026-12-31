import { tourLength, boutSeats } from '../../mates/table.js';
import { matchMoveLines } from '../../story/mates/moves.js';
import { ropePage } from '../../story/mates/rope.js';
import { jackLines } from '../../story/mates/ringside.js';
import { threePage } from '../../story/mates/three.js';
import { ownPage } from '../../story/mates/match.js';
import { countStepInfo, coverBeats, replayPages } from '../../story/mates/replay.js';
import { hallPlace, titlePage } from '../../story/mates/title.js';
import { name, reckoning, vb, who } from '../../story/mates/words.js';
import { copy, pasted } from '../copied.js';
import { snd, still } from '../ui.js';
import { boardPage, payPage, standings, stars } from './paper.js';
import { $, backButton, call, control, goButton, labels, mug, p, page, place, portrait } from './ui.js';

function count(spec, hurry, ready) {
  const box = $('#six-count');
  let timer;
  let beat = 0;
  const release = () => { clearTimeout(timer); snd.hush(false); };
  const step = () => {
    release();
    if (!box.isConnected) return;
    if (beat >= spec.beats) {
      if (spec.stopsAtTwo) {
        call(spec.brokenUp ? 'Broken up!' : 'Kick out!', 'big');
      } else {
        call('');
        snd.bells();
      }
      ready();
      return;
    }
    const info = countStepInfo(spec.corners && beat === 2 ? 1 : beat, still);
    const word = spec.corners?.[beat] || info.word;
    box.textContent = word;
    call(word, 'count');
    snd.hit('count');
    if (beat === 1 && !spec.corners) place('threecount', true);
    if (spec.corners ? beat === 2 : info.hush) snd.hush(true);
    timer = setTimeout(step, info.delay);
    beat++;
  };
  hurry(() => { release(); step(); });
  timer = setTimeout(step, still ? 0 : 450);
}

export function playback({ v, screen, move, leave }) {
  const last = v.last;
  const own = last.results.find(r => boutSeats(r).includes(v.seat));
  const main = last.results.find(r => r.title);
  const other = main && main !== own ? main : null;
  const pages = replayPages(v);
  const idx = Math.min(screen.step || 0, pages.length - 1);
  const step = pages[idx];
  const kind = step.kind;
  const next = () => idx + 1 < pages.length ? move('replay', { step: idx + 1 }) : move(v.road ? 'road' : 'board');
  const skipLink = backButton('Skip to the pay', 'skip');
  const controls = skipLink + goButton(kind === 'result' ? 'Back through the curtain' : 'On');
  const skip = () => move('replay', { step: pages.length - 1 });
  const boutKind = (kind.startsWith('title') ? main : own)?.kind;
  const ringArt = boutKind === 'rope' ? 'bullrope' : boutKind === 'jacks' ? 'jacks' : last.show === tourLength(v) && (own?.title || kind.startsWith('title')) ? 'cage' : 'ring';

  if (screen.page === 'board') return boardPage(v, move, leave);
  if (kind === 'pay') return payPage(v, next);

  const r = kind.startsWith('title') ? other : own;
  const info = r.kind === 'rope' ? ropePage(v, r, kind) : r.c ? threePage(v, r, kind) : kind.startsWith('title') ? titlePage(v, r, kind) : ownPage(v, r, step);

  const firstCover = pages.findIndex((entry, index) => index <= idx &&
    (kind.startsWith('title') ? entry.kind === 'title-cover' : entry.kind === 'cover'));
  const crowd = result => {
    const level = result ? r.stars : kind === 'opening' || kind === 'title' ? 1 :
      firstCover < 0 ? r.stars / 2 : Math.max(0, r.stars - 0.5);
    const meter = `<div><p class="small">The crowd ${stars(Math.round(level * 2) / 2)}</p>
      <div class="meter"><i style="width:${level * 20}%"></i></div></div>`;
    if (r.c) return `<div class="three-bars"><div>${boutSeats(r).map(id => mug(v, id)).join('')}</div>${meter}</div>`;
    return `<div class="bars">${mug(v, r.a)}${meter}${mug(v,r.b)}</div>`;
  };
  const beats = (...lines) => `<div class="beats">${lines.map(line => p(line)).join('')}</div>`;

  if (kind === 'cover' || kind === 'cover-final' || kind === 'title-cover') {
    const spec = coverBeats(kind, r);
    const complete = () => page(kind, '', crowd(kind === 'title-cover') + p(info.title, 'lab') +
      beats(info.lead, info.after) + controls, { next, skip }, r.kind === 'rope' ? 'bullrope' : r.how === 'chairDQ' ? 'chair' : 'threecount');
    if (r.how === 'chairDQ') return complete();
    let tap;
    page(kind, '', crowd(false) + p(info.title, 'lab') + beats(info.lead) + '<p id="six-count" aria-live="polite"></p>' +
      skipLink + goButton('Hurry the referee'), {
      next: () => tap?.(), skip
    }, ringArt);
    count(r.c && kind === 'cover' ? { ...spec, brokenUp: true } : spec, fn => { tap = fn; }, complete);
    return;
  }

  const moveLines = matchMoveLines(v, r, kind);
  const art = r.kind === 'rope' ? 'bullrope' : kind === 'chair' ? 'chair'
    : kind === 'opening' || kind === 'title' ? (last.show === tourLength(v) && r.title ? 'cage' : hallPlace(v))
    : kind === 'result' ? (r.beltChanged ? 'belt-up' : 'lights')
    : ringArt;
  return page(kind, '', crowd(kind === 'result') + p(info.title, kind === 'result' ? 'wide' : 'lab') +
    beats(...(moveLines.length && !r.c && !r.kind ? [] : info.lines), ...moveLines, ...((kind === 'middle' || kind === 'title') && r.kind === 'jacks' ? jackLines(v, r) : [])) + controls, { next, skip }, art);
}

export function ending({ v, start, leave }) {
  const e = v.end;
  const r = reckoning(v);
  const pubR = reckoning(v, true);
  const winnerScreen = who(v, e.winner, true);
  const winnerPub = name(v, e.winner);
  const lead = e.byLine ? `${winnerScreen} ${vb(winnerScreen, 'wins', 'win')} on the line.`
    : `${winnerScreen} ${vb(winnerScreen, 'wins', 'win')} with ${e.topNights} ${e.topNights === 1 ? 'night' : 'nights'}.`;
  const pubLead = e.byLine ? `${winnerPub} ${vb(winnerPub, 'wins', 'win')} on the line.`
    : `${winnerPub} ${vb(winnerPub, 'wins', 'win')} with ${e.topNights} ${e.topNights === 1 ? 'night' : 'nights'}.`;
  const sections = Object.entries({ 'The lies': r.lies, 'Court votes': r.votes, 'Sealed bids': r.bids, 'Changed finishes': r.changes, 'The account': r.stats });
  const pubSections = Object.entries({ 'The lies': pubR.lies, 'Court votes': pubR.votes, 'Sealed bids': pubR.bids, 'Changed finishes': pubR.changes, 'The account': pubR.stats });
  page('ending', 'The six shows are over', backButton('Multiplayer', 'leave') + portrait(v, e.winner, lead) + p('Nights as champion', 'lab') + standings(v, true) + sections.map(([label, lines]) =>
    lines.length ? `<h3>${label}</h3>${labels(lines)}` : '').join('') +
    control('copy', 'Copy the tour') + pasted + goButton('Play another six', 'new'), {
    copy: () => copy([pubLead, ...pubSections.flatMap(([label, lines]) => lines.length ? [label, ...lines] : [])].join('\n')),
    new: start, leave
  }, 'belt-up');
}
