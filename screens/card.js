// The sealed card. Four taps if you are wrestling, two if you have the shirt, and one if you have the tin.
import { draw, patch, btn, place, face, small, mem, held } from './ui.js';
import { WHO, cap } from '../story/people.js';
import { remember, standingDeal } from '../story/remember.js';
import { theyWill } from '../story/said.js';
import { matchOf, foeOf } from '../rules/state.js';
import { wordsOf } from '../rules/deals.js';
import { aimHtml } from './board.js';

const N = id => WHO[id].n, left = n => n === 0 ? 'Nothing left there' : n === 1 ? 'One box left' : 'Two boxes left';
let before = {};                                     // the last card that you sealed, so that most of it is already done
const row = (k, q, opts, now) => `<div class="pick"><p>${q}</p><div class="opt">${opts.map(([v, t, s, off]) => `<button data-a="set" data-v="${k}:${v}" aria-pressed="${now === v}" ${off ? 'disabled' : ''}>${t}<span>${s}</span></button>`).join('')}</div></div>`;

export async function card(g, answer) {
  const { page: pg } = g, t = pg.tonight, m = matchOf(t, 'you');
  if (t.ref === 'you') return shirt(pg, answer); if (t.tin === 'you') return tin(pg, answer);
  await place('ring'); const foe = foeOf(t, 'you'), lose = m.l === 'you', b = pg.me.body, bag = pg.me.bag, X = WHO[foe];
  const c = { give: before.give === 'colour' && !bag.razor ? 'safe' : before.give, treat: before.treat === 'care' && !b.shoulder ? null : before.treat, back: before.back };
  const words = wordsOf(pg.deals, pg.day, 'you').filter(s => s.to === foe).map(s => s.term.k), gave = k => words.includes(k) ? `You gave ${X.him} your word` : '';
  const refDeal = standingDeal(pg, t.ref);
  const html = () => {
    const done = c.give && c.treat && c.back !== undefined && c.finish;
    return face(foe, `<h2>You wrestle ${N(foe)}</h2><p>${lose ? `You are printed to lose. ${N(t.ref)} has the shirt.` : `You are printed to win. ${N(t.ref)} has the shirt.`}</p>`) + mem([...remember(pg, foe, 4), ...refDeal])
      + row('give', 'What will you give them?', [['safe', 'Play it safe', 'No people, no harm'], ['fall', 'A big fall', bag.boots ? `10 people. Your boots take it` : `10 people. Ticks your back. ${left(b.back)}`], ...(bag.razor ? [['colour', 'Colour', `20 people. Ticks your head. ${left(b.neck)}`]] : [])], c.give)
      + row('treat', `How will you treat ${X.him}?`, [['care', `Look after ${X.him}`, b.shoulder ? `10 people. Ticks your shoulder. ${left(b.shoulder)}` : 'Your shoulder has gone', !b.shoulder], ['sandbag', 'Dead weight', `Whatever ${X.he} does looks like nothing`], ['potato', `Hit ${X.him} for real`, `10 people. ${cap(X.he)} will have a receipt on you`]], c.treat)
      + row('back', `If ${X.he} hits you for real?`, [['yes', 'Give it straight back', 'Then you are square'], ['no', 'Keep the receipt', 'And use it another day']], c.back === undefined ? null : c.back ? 'yes' : 'no')
      + (lose ? row('finish', `When ${X.he} covers you?`, [['stay', 'Stay down', gave('stay') || 'As it was printed'], ['up', 'Get up', b.knee ? `Works if ${X.he} covers you light. Ticks your knee. ${gave('stay')}` : 'Your knee has gone', !b.knee]], c.finish)
        : row('finish', `When you cover ${X.him}?`, [['light', `Cover ${X.him} light`, gave('light') || `If ${X.he} gets up, you drop two`], ['hold', `Hold ${X.him} down`, b.hands ? `Safe, and nobody claps. Ticks your hands. ${gave('light')}` : 'Your hands have gone', !b.hands]], c.finish))
      + aimHtml(pg) + `<button class="tk" data-a="seal" ${done ? '' : 'disabled'}>Seal it</button>`;
  };
  draw(html(), { set: v => { const [k, x] = v.split(':'); c[k] = k === 'back' ? x === 'yes' : x; patch(html()); }, seal: () => { before = { ...c }; return answer({ ...c }); } });
}

async function shirt(pg, answer) {
  await place('ring'); const t = pg.tonight, lean = [undefined, undefined];
  const words = wordsOf(pg.deals, pg.day, 'you');
  const html = () => `${held('refshirt', '<h2>You have the shirt</h2><p>It is much too small for you, and there is a button missing.</p>')}<p>Count it straight, or bend it. If you bend it, everybody sees, and it costs 10 people.</p>${words.length ? mem(words.map(s => `You gave ${N(s.to)} your word that you would ${theyWill(s.term).replace(/\byour\b/, WHO[s.to].his).replace(/\byou\b/, WHO[s.to].him)}.`)) : ''}`
    + t.matches.map((m, i) => row(i, `${N(m.w)} to beat ${N(m.l)}`, [['none', 'Straight', 'It is up to them'], [m.w, `${N(m.w)}'s way`, 'Getting up won\'t work'], [m.l, `${N(m.l)}'s way`, 'Getting up works, even if they are held']], lean[i] === undefined ? null : lean[i] || 'none')).join('')
    + aimHtml(pg) + `<button class="tk" data-a="seal" ${lean.includes(undefined) ? 'disabled' : ''}>Do the button up</button>`;
  draw(html(), { set: v => { const [i, x] = v.split(':'); lean[i] = x === 'none' ? null : x; patch(html()); }, seal: () => answer({ lean }) });
}
async function tin(pg, answer) {
  await place('tin'); let take; const t = pg.tonight;
  const html = () => `${held('tin-open', '<h2>You have the tin</h2><p>You are in a cupboard with it, and there is a chair, and nobody else.</p>')}<p>The nut is ${t.nut}. You have <b>$${pg.me.cash}</b>, and you owe $60 on Thursday night.</p><p>If anything goes missing, Rev gives the ticket stubs to one other person in the morning. You won't know who.</p>`
    + `<p class="q">Tonight: ${t.matches.map(m => `${N(m.w)} and ${N(m.l)}`).join(', then ')}</p>`
    + row('take', 'What do you do?', [['0', 'Count it right', 'All of it goes on the table'], ['20', 'Take $20', '20 people off the house'], ['40', 'Take $40', '40 people off the house']], take === undefined ? null : String(take)) + aimHtml(pg)
    + `<button class="tk" data-a="seal" ${take === undefined ? 'disabled' : ''}>Put the lid on</button>`;
  draw(html(), { set: v => { take = +v.split(':')[1]; patch(html()); }, seal: () => answer({ take }) });
}
export { small, btn };
