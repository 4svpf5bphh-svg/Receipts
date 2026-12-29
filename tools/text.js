// Plays the real game in a terminal, for anybody who can't open a browser. It runs the same screens with the pictures left out.
//   node tools/text.js                 shows the page that you're on
//   node tools/text.js 2               presses button 2, and shows the next page. You can press several: 2 1 3
//   node tools/text.js name=Ace fin="The Big Goodbye"      fills in the two boxes, on the page that asks
//   node tools/text.js --new           starts again. Add --as somebody to keep a second game going
// It keeps a list of what you've pressed, outside the repository, and plays it back each time. So the same presses always give the same year.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2), take = (k) => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
const file = join(tmpdir(), `receipts-text-${(take('--as') || 'me').replace(/\W/g, '')}.json`);
const again = args[0] === '--new' && args.shift();
const game = !again && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { seed: Date.now() % 2147483647, keys: [] };

// Just enough of a browser for the screens to think that they're in one.
let click;
const store = {}, els = {}, boxes = {};
const el = () => ({ dataset: {}, style: {}, hidden: false, innerHTML: '', textContent: '', className: '', classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {}, append() {}, appendChild(child) { return child; }, remove() {}, setAttribute() {}, scrollHeight: 0, clientHeight: 0, scrollTop: 0 });
const nothing = () => {};
Object.assign(globalThis, {
  document: { hidden: false, body: el(), querySelector: (q) => (['#nm', '#fn'].includes(q) ? { value: boxes[q] || '' } : (els[q] ??= el())), querySelectorAll: () => [], createElement: el, addEventListener: (k, f) => { if (k === 'click') click = f; } },
  localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
  history: { state: null, replaceState(s) { this.state = s; }, pushState(s) { this.state = s; } },
  matchMedia: () => ({ matches: true }), requestAnimationFrame: nothing, addEventListener: nothing, window: {}, webkitAudioContext: undefined,
  Audio: class { play() { return Promise.resolve(); } pause() {} addEventListener() {} },
  Image: class { set src(v) { this.onload?.(); } }, setTimeout: (f, ms) => { queueMicrotask(f); return 0; }
});
let n = game.seed;
Math.random = () => ((n = (n * 48271) % 2147483647) / 2147483647);
store['receipts-sound'] = 'off';
await import('../screens/main.js');

const settle = () => new Promise((r) => { setImmediate(() => setImmediate(r)); });
const html = () => els['#pane'].innerHTML;
const attr = (t, k) => t.match(new RegExp(`${k}="([^"]*)"`))?.[1];
const plain = (t) => t.replace(/&shy;/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
const buttons = () => [...(html() + (els['#top']?.innerHTML || '')).matchAll(/<button([^>]*)>/g)].map(([, t]) => ({ dataset: { a: attr(t, 'data-a'), v: plain(attr(t, 'data-v') ?? '') }, disabled: /\sdisabled/.test(t) }));
function page() {
  let i = 0;
  const words = (t) => plain(t
    .replace(/<span class="(?:ticks|pips)" aria-label="([^"]*)">.*?<\/span>/g, ' $1 ')
    
    .replace(/<div class="meter[^>]*><i style="width:([\d.]+)%"><\/i><\/div>/g, (_, n) => ` [${Math.round(n)} out of 100]`)
    .replace(/<div class="face[^"]*" role="img" aria-label="([^"]*)"><i style="background-image:url\(([^)]*)\)"><\/i><\/div>/g, '\n($1: $2)\n')
    .replace(/<i class="item" style="background-image:url\(([^)]*)\)"><\/i>/g, '')
    .replace(/<i class="mug[^>]*>.*?<\/i>/g, '')
    .replace(/<button([^>]*aria-label="([^"]*)"[^>]*)><\/button>/g, '<button$1>$2</button>')
    .replace(/<button([^>]*)>(.*?)<\/button>/gs, (_, a, b) => `\n  ${/\sdisabled/.test(a) ? `${++i && ' - '}` : `[${++i}]`}${/class="[^"]*\bhot\b/.test(a) ? ' (lit up)' : ''} ${b.replace(/<\/b>\s*(?=<(span|small|em)\b[^>]*>[^<])/g, ': ').replace(/<small>/g, ': ').replace(/<\/span>\s*<em>/g, ' (').replace(/<\/em>/g, (_, at, t) => (t.lastIndexOf('(', at) > t.lastIndexOf(')', at) ? ')' : '')).replace(/<\/?(b|span|small|em|i|u)\b[^>]*>/g, ' ').trim()}${/\sdisabled/.test(a) ? '  (you can’t)' : ''}\n`)
    .replace(/<input[^>]*id="(\w+)"[^>]*>/g, (_, id) => `  ${id === 'nm' ? 'name' : 'fin'}=…\n`)
    .replace(/<\/(p|h1|h2|h3|div|label)>|<br>/g, '\n').replace(/<\/(span|b|em)>/g, ' ').replace(/<[^>]+>/g, ''))
    .split('\n').map((l) => l.replace(/\s+/g, ' ').replace(/\( (.*?) \)/g, '($1)').replace(/^ (?=\[|-)/, '  ').trimEnd()).filter((l) => l.trim()).join('\n');
  const body = words(html()), top = [...(els['#top']?.innerHTML || '').matchAll(/<i class="[^"]*"><span>(.*?)<\/span><b>(.*?)<\/b>(?:<u[^>]*>(.*?)<\/u>)?/g)].map(([, k, v, d]) => `${k} ${v}${d ? ` (${d})` : ''}`).join('   ');
  const pic = els['#back']?.style.backgroundImage?.slice(4, -1);
  return `${'-'.repeat(72)}\n${top ? `${top}   [0] About you\n` : ''}${pic ? `(Where you are: ${pic})\n` : ''}${body}`;
}
async function press(k) {
  const box = k.match(/^(name|fin)=(.*)$/s);
  if (box) return void (boxes[box[1] === 'name' ? '#nm' : '#fn'] = box[2]);
  const all = buttons(), b = k === '0' ? all.find((o) => o.dataset.a === 'you') : all[k - 1];
  if (!b || b.disabled) throw new Error(`There’s no button ${k} to press here.`);
  await click({ target: { closest: () => b } });
  await settle();
}
await settle();
for (const k of game.keys) await press(k);
if (!args.length) console.log(page());
for (const k of args) {
  try {
    await press(k);
  } catch (e) {
    console.log(page() + '\n\n' + e.message);
    process.exitCode = 1;
    break;
  }
  game.keys.push(k);
  if (!k.includes('=')) console.log(page());
}
writeFileSync(file, JSON.stringify(game));
