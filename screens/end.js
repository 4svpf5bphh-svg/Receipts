// The last page: how you did, and then everything that was hidden.
import { $, draw, btn, ps, place } from './ui.js';
import { lastPage, asText } from '../story/lastpage.js';
import { toCode } from '../solo/game.js';
import { AIMS } from '../story/start.js';

export async function end(g, home) {
  await place('arena'); const S = g.S, o = S.over, y = o.seats.you, others = S.seats.filter(p => p.id !== 'you' && o.seats[p.id].wins).length;
  const h = y.clean ? 'You won, and you got out clean' : y.wins ? 'You won' : 'You didn\'t win';
  const t = [`You kept ${['none', 'one', 'two', 'all three'][o.towns]} of the towns. ${o.saved ? 'The company is still going.' : 'The company is finished. A man from the National is measuring the ring.'}`,
    `${AIMS[S.seats[0].aim].n}: ${y.got ? 'you got what you came for.' : 'you didn\'t get what you came for.'}`,
    y.paid ? 'You paid what you owed.' : 'You didn\'t pay what you owed.', y.receipts ? `${y.receipts === 1 ? 'There is one receipt' : `There are ${y.receipts} receipts`} out there with your name on.` : 'Nobody has a receipt on you.'];
  if (o.saved) t.push(others ? `${['', 'One', 'Two', 'Three', 'Four', 'All five'][others]} of the others got what they came for as well.` : 'None of the others got what they came for.');
  const text = asText(S, g.save.name, g.trail, await toCode(g.save));                  // ready before the press, or an iPhone won't copy it
  const sum = () => draw(`<h2>${h}</h2>${ps(t)}${btn('truth', 'What was true', 'Every lie, and who told it')}`, { truth });
  const truth = () => draw(`<h2>What was true</h2><div class="paper">${lastPage(S).map(([a, l]) => `<div class="sec"><h3>${a}</h3>${ps(l)}</div>`).join('')}</div>
    <h3>One question for you</h3><p>Did you ever change your mind about somebody? Who, and what did it?</p>${btn('copy', 'Copy all of this as text', 'What you did, what was true, and a code to play it back')}<div id="txt"></div>${btn('again', 'Go round again', 'They will want different things next time', 'alt')}`, {
    async copy() {
      const s = text; try { await navigator.clipboard.writeText(s); $('#txt').innerHTML = '<p role="status">Copied. You can paste it into the chat.</p>'; }
      catch { $('#txt').innerHTML = '<p role="status">Your phone wouldn\'t let me copy it. Press and hold the text to select it.</p>'; const a = document.createElement('textarea'); a.readOnly = true; a.value = s; a.setAttribute('aria-label', 'Your three nights as text'); $('#txt').append(a); a.select(); }
    }, again: home });
  sum();
}
