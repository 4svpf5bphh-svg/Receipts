import { threatSays } from '../../story/debts.js';
import { replyLine } from '../../story/mates/info.js';
import { ownPage } from '../../story/mates/match.js';
import { countStepInfo, coverBeats, replayPages } from '../../story/mates/replay.js';
import { hallPlace, payProse, titlePage } from '../../story/mates/title.js';
import { BED, LOT, TOWNS, claim, name, reckoning, report, resultLabel, vb, who } from '../../story/mates/words.js';
import { copy, pasted } from '../copied.js';
import { snd, still } from '../ui.js';
import { $, backButton, call, control, goButton, labels, p, page, place, portrait } from './ui.js';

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
        call('Kick out!', 'big');
      } else {
        call('');
        snd.bells();
      }
      ready();
      return;
    }
    const info = countStepInfo(beat, still);
    box.textContent = info.word;
    call(info.word, 'count');
    snd.hit('count');
    if (beat === 1) place('threecount', true);
    if (info.hush) snd.hush(true);
    timer = setTimeout(step, info.delay);
    beat++;
  };
  hurry(() => { release(); step(); });
  timer = setTimeout(step, still ? 0 : 450);
}

export function playback({ v, screen, move, leave }) {
  const last = v.last;
  const own = last.results.find(r => r.a === v.seat || r.b === v.seat);
  const main = last.results.find(r => r.title);
  const other = main && main !== own ? main : null;
  const pages = replayPages(v);
  const idx = Math.min(screen.step || 0, pages.length - 1);
  const step = pages[idx];
  const kind = step.kind;
  const next = () => idx + 1 < pages.length ? move('replay', { step: idx + 1 }) : move('board');
  const controls = goButton() + (kind !== 'pay' ? backButton('Skip to the pay', 'skip') : '');
  const skip = () => move('replay', { step: pages.length - 1 });
  const ringArt = last.show === 6 && (own?.title || kind.startsWith('title')) ? 'cage' : 'ring';

  if (screen.page === 'board') {
    const summary = last.results.map(r => resultLabel(v, r));
    const standing = [...v.humans].sort((a, b) => v.roster[b].nights - v.roster[a].nights);
    return page('board', 'The Board', p(`${TOWNS[last.town].n} · Show ${last.show} of 6`) +
      labels([`Belt · ${name(v, last.champAfter)}`, ...standing.map(id => {
        const { nights } = v.roster[id];
        return `${name(v, id)} · ${nights} ${nights === 1 ? 'night' : 'nights'}`;
      })]) +
      '<h3>The results</h3>' + labels(summary) +
      '<h3>The line</h3>' + '<p class="dim small">Over, Office, recent wins, a call out and a word with the booker decide the line. Refusing to lose drops you back for two shows.</p>' +
      labels(v.line.map(x => `${x.place} · ${name(v, x.id)}`)) +
      control('copy', 'Copy the show') + pasted + goButton(v.done ? 'The last page' : 'Tonight’s card') + backButton('Multiplayer', 'leave'), {
      copy: () => copy(report(v)), next: () => move(v.done ? 'ending' : 'card'), leave
    }, 'board');
  }

  if (kind === 'pay') {
    const lost = last.myBills.find(b => b.how === 'lost' || b.how === 'warn');
    const bills = last.myBills.map(b => `$${b.n} · ${{ lost: 'the warning came due', warn: 'warning', part: 'part paid', paid: 'paid', booker: 'booker paid', missed: 'missed' }[b.how]}`);
    const read = last.myNight?.learned;
    const facts = read?.fact ? [claim(v, read.fact)] : read?.detail ? [claim(v, { ...read.detail, about: read.about })] : [];
    const company = last.myNight?.company?.map(id => name(v, id)).join(', ');
    const tender = last.tin?.sold ? `${LOT[last.tin.item]} · $${last.tin.price}${last.tin.wonByMe ? ' · you bought it' : ''}` : '';
    const court = last.court ? `Court · ${name(v, last.court.who)} · ${last.court.guilty ? 'guilty' : 'dismissed'} · ${last.court.forGuilty} to ${last.court.forNot}` : '';
    return page(kind, 'The envelope', p(payProse(v)) + (lost ? threatSays({ burden: v.me.burden }, { what: lost.how }).map(line => p(line)).join('') : '') +
      labels([`Your pay · $${last.myPay?.total || 0}`, ...bills, tender, court,
        last.myNight ? `${BED[last.myNight.bed]} · $${last.myNight.cost}` : '', company ? `Your car · ${company}` : '',
        ...facts, ...last.myReplies.map(r => replyLine(v, r))].filter(Boolean)) +
      goButton('The Board'), { next }, 'office');
  }

  const r = kind.startsWith('title') ? other : own;
  const info = kind.startsWith('title') ? titlePage(v, r, kind) : ownPage(v, r, step);

  if (kind === 'cover' || kind === 'cover-final' || kind === 'title-cover') {
    const spec = coverBeats(kind, r);
    const complete = () => page(kind, info.title, p(info.lead) + p(info.after) + controls, { next, skip }, r.how === 'chairDQ' ? 'chair' : 'threecount');
    if (r.how === 'chairDQ') return complete();
    let tap;
    page(kind, info.title, p(info.lead) + '<p id="six-count" aria-live="polite"></p>' +
      goButton('Hurry the referee') + backButton('Skip to the pay', 'skip'), {
      next: () => tap?.(), skip
    }, ringArt);
    count(spec, fn => { tap = fn; }, complete);
    return;
  }

  const opponent = r.a === v.seat ? r.b : r.a;
  const art = kind === 'chair' ? 'chair'
    : kind === 'opening' || kind === 'title' ? (last.show === 6 && r.title ? 'cage' : hallPlace(v))
    : kind === 'result' ? (r.beltChanged ? 'belt-up' : 'lights')
    : ringArt;
  const showPortrait = kind === 'opening' ? portrait(v, opponent)
    : kind === 'title' ? portrait(v, r.a) + portrait(v, r.b)
    : '';
  return page(kind, info.title, showPortrait + info.lines.map(line => p(line)).join('') + controls, { next, skip }, art);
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
  page('ending', 'The six shows are over', p(lead) + sections.map(([label, lines]) =>
    lines.length ? `<h3>${label}</h3>${labels(lines)}` : '').join('') +
    control('copy', 'Copy the tour') + pasted + control('new', 'Play another six') + backButton('Multiplayer', 'leave'), {
    copy: () => copy([pubLead, ...pubSections.flatMap(([label, lines]) => lines.length ? [label, ...lines] : [])].join('\n')),
    new: start, leave
  }, 'belt-up');
}
