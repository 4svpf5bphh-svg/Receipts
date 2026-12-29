import { MOVE } from '../../story/moves.js';
import { threatSays } from '../../story/debts.js';
import { BED, LOT, PLAYBACK, TOWNS, WORK, claim, name, reckoning, report, resultLabel } from '../../story/mates/words.js';
import { copy, pasted } from '../copied.js';
import { snd, still } from '../ui.js';
import { $, backButton, call, control, goButton, labels, p, page, place, portrait } from './ui.js';

function count(finish, hurry, ready) {
  const box = $('#six-count');
  let timer;
  let beat = 0;
  const release = () => { clearTimeout(timer); snd.hush(false); };
  const step = () => {
    release();
    if (!box.isConnected) return;
    if (beat === 3) {
      call('');
      snd.bells();
      ready();
      return;
    }
    const words = ['One.', 'Two.', 'Three.'];
    box.textContent = words[beat];
    call(words[beat], 'count');
    snd.hit('count');
    if (beat === 1) {
      place('threecount', true);
      if (finish.how !== 'booked') snd.hush(true);
    }
    timer = setTimeout(step, still ? 300 : beat === 1 && finish.how !== 'booked' ? 1300 : 750);
    beat++;
  };
  hurry(() => { release(); step(); });
  timer = setTimeout(step, still ? 0 : 450);
}

const eventText = (v, e) => ({
  workBreak: `${name(v, e.by)} breaks the plan`,
  stiff: `${name(v, e.by)} works stiff`,
  stiffSettle: `${name(v, e.by)} settles a receipt`,
  dirty: `${name(v, e.by)} tries a trick${e.seen ? ' and the referee sees it' : ''}`,
  hitBack: `${name(v, e.by)} hits back for real`,
  tookIt: `${name(v, e.by)} keeps the receipt`,
  kick: `${name(v, e.by)} kicks out against the booking`,
  lied: `${name(v, e.by)} lets ${name(v, e.to)} pin them`,
  chair: `${name(v, e.by)} takes the chair`
}[e.k]);

export function playback({ v, screen, move, leave }) {
  const last = v.last, i = last.show - 1;
  const own = last.results.find(r => r.a === v.seat || r.b === v.seat);
  const main = last.results.find(r => r.title);
  const other = main && main !== own ? main : null;
  const track = [...(own ? ['opening', 'middle', 'agreement', 'cover', 'result'] : []),
    ...(other ? ['title', 'title-cover'] : []), 'pay'];
  const step = screen.step || 0;
  const kind = track[step];
  const next = () => step + 1 < track.length ? move('replay', { step: step + 1 }) : move('board');
  const controls = goButton() + (kind !== 'pay' ? backButton('Skip to the pay', 'skip') : '');
  const skip = () => move('replay', { step: track.length - 1 });
  const art = last.show === 6 && (own?.title || kind.startsWith('title')) ? 'cage' : 'ring';

  if (screen.page === 'board') {
    const summary = last.results.map(r => resultLabel(v, r));
    const standing = [...v.humans].sort((a, b) => v.roster[b].nights - v.roster[a].nights);
    return page('board', 'The Board', p(`${TOWNS[last.town].n} · Show ${last.show} of 6`) +
      labels([`Belt · ${name(v, last.champAfter)}`, ...standing.map(id => `${name(v, id)} · ${v.roster[id].nights} nights`)]) +
      '<h3>The results</h3>' + labels(summary) +
      '<h3>The line</h3>' + labels(v.line.map(x => `${x.place} · ${name(v, x.id)} · ${v.roster[x.id].over} Over`)) +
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
    return page(kind, 'The envelope', p(PLAYBACK.pay[i]) + (lost ? threatSays({ burden: v.me.burden }, { what: lost.how }).map(p).join('') : '') +
      labels([`Your pay · $${last.myPay?.total || 0}`, ...bills, tender, court,
        last.myNight ? `${BED[last.myNight.bed]} · $${last.myNight.cost}` : '', company ? `Your car · ${company}` : '',
        ...facts, ...last.myReplies.map(r => `${name(v, r.to)} says ${r.answer}`)].filter(Boolean)) +
      goButton('The Board'), { next }, 'office');
  }
  const r = kind.startsWith('title') ? other : own;
  const boutLabel = `${name(v, r.a)} v ${name(v, r.b)}`;
  if (kind === 'cover' || kind === 'title-cover') {
    const complete = () => page(kind, 'The count', (kind === 'title-cover' || r.how === 'chairDQ' ? p(resultLabel(v, r)) : p('Three.')) + controls, { next, skip }, 'threecount');
    if (r.how === 'chairDQ') return complete();
    let tap;
    page(kind, 'The count', (kind === 'cover' ? p(PLAYBACK.cover[i]) : '') +
      '<p id="six-count" aria-live="polite"></p>' + goButton('Hurry the referee') + backButton('Skip to the pay', 'skip'), {
      next: () => tap?.(), skip
    }, art);
    count(r, fn => { tap = fn; }, complete);
    return;
  }
  const opponent = r.a === v.seat ? r.b : r.a;
  const prose = PLAYBACK[kind]?.[i];
  const events = kind === 'agreement' ? labels([
    r.agreedWork ? `Agreed · ${WORK[r.agreedWork]}` : '',
    r.bothKeptWork ? 'Both kept it' : '',
    ...r.events.filter(e => e.k !== 'lied').map(e => eventText(v, e))
  ].filter(Boolean)) : '';
  const detail = kind === 'middle' ? labels(r.moves.map(k => MOVE[k].n)) : kind === 'result'
    ? labels([resultLabel(v, r), ...r.events.filter(e => e.k === 'lied').map(e => eventText(v, e)),
      ...r.injuries.map(x => `${name(v, x.who)} · hurt ${x.part}`)]) : '';
  return page(kind, kind === 'agreement' ? 'What you agreed' : kind === 'title' ? 'For the belt' : boutLabel,
    p(prose) + (kind === 'opening' || kind === 'title' ? portrait(v, opponent) : '') + events + detail + controls, { next, skip }, art);
}
export function ending({ v, start, leave }) {
  const e = v.end;
  const r = reckoning(v);
  const lead = e.byLine ? `${name(v, e.winner)} wins on the line.` :
    `${name(v, e.winner)} wins with ${e.topNights} ${e.topNights === 1 ? 'night' : 'nights'}.`;
  const sections = Object.entries({ 'The lies': r.lies, 'Court votes': r.votes, 'Sealed bids': r.bids, 'Changed finishes': r.changes, 'The account': r.stats });
  page('ending', 'The six shows are over', p(lead) + sections.map(([label, lines]) =>
    lines.length ? `<h3>${label}</h3>${labels(lines)}` : '').join('') +
    control('copy', 'Copy the tour') + pasted + control('new', 'Play another six') + backButton('Multiplayer', 'leave'), {
    copy: () => copy([lead, ...sections.flatMap(([label, lines]) => lines.length ? [label, ...lines] : [])].join('\n')),
    new: start, leave
  }, 'belt-up');
}
