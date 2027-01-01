// The end of a match, one thing at a time. The referee counts, and you wait. Nothing else on the page knows how it came out until he's finished.
import { beat } from '../story/match.js';
import { G } from '../solo/game.js';
import { heel, landing } from './bumps.js';
import { $, call, draw, place, snd, warm } from './ui.js';

const TEN = /\b(One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)\.(?=\s|$)/;
const COUNT = /\b(One|Two|Three)\.(?=\s|$)/;
// A tap goes straight to the next thing.
let next = null;
addEventListener('pointerdown', () => next?.());
addEventListener('keydown', () => next?.());
const pause = (ms) => new Promise((r) => { const t = setTimeout(() => next?.(), ms); next = () => { clearTimeout(t); next = null; r(); }; });

// sure: you've already said that you'll stay down, or they have, so there's nothing to wait for.
export async function count(S, top, from, sure, log = S.match.log) {
  call('');
  warm(['threecount']);
  draw(top + '<div class="beats still"></div>');
  const box = $('#pane .beats');
  await pause(450);
  // Only used at three, when they all know.
  const booed = log === S.match?.log && S.match.phase === 'over' && heel(S, S.match.res.winner);
  for (const e of log.slice(from)) {
    const outside = ['nine','outTen'].includes(e.k);
    const p = box.appendChild(document.createElement('p')), bits = beat(S, e).split(outside ? TEN : COUNT);
    let last = '';
    const kind = landing(S, e);
    if (kind) snd.land([{ kind, at: 0 }]);
    for (let i = 0; i < bits.length; i++) {
      const word = i % 2 === 1, t = word ? bits[i] + '.' : bits[i];
      if (!t.trim()) { p.append(t); continue; }
      const out = !outside && !word && last === 'Two' && !bits.slice(i).includes('Three');
      if (word && outside) call(bits[i], 'count');
      else if (word) call(bits[i] + (bits[i] === 'Three' ? '!' : ''), bits[i] === 'Three' ? (booed ? 'bad' : 'big') : 'count');
      else if (out && e.k !== 'shoulder') call(['savepin', 'leg', 'laySaved'].includes(e.k) ? 'Saved!' : 'Kick out!', 'big');
      p.append(t);
      $('#pane').scrollTop = 9999;
      if (word) last = bits[i];
      if (word && !outside && last === 'Two') void place('threecount', true);
      // Not a sound while you wait, and it mustn't depend on what's coming.
      const wait = word && !outside && last === 'Two' && !sure;
      if (wait) snd.hush(true);
      else snd.amb('ring', bits[i] === 'One' ? 0.35 : bits[i] === 'Two' ? 0.5 : 0.25);
      // The wait after two is the same length whatever's coming.
      await pause(t.endsWith('Do you quit?”') ? 900 + Math.random() * 600 : !word ? 400 + Math.min(1200, t.length * 18) : (outside ? last === 'Nine' : last === 'Two' && !sure) ? 900 + Math.random() * 600 : !outside && last === 'Three' ? 900 : 750);
      if (wait) snd.hush(false);
      if (G.S !== S) return;
      if (!word && !out) call('');
    }
    if (last === 'Two') call('');
  }
}
