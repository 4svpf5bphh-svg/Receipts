// A phone with no glass in it. It loads the real screens, and gives back what's on them as words,
// so that a test, or somebody at a terminal, can play the real game without a browser.
const made = {};
const element = () => ({
  innerHTML: '', textContent: '', className: '', value: '', hidden: false, style: {}, dataset: {}, scrollTop: 0, scrollHeight: 0, clientHeight: 0, offsetWidth: 0,
  classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {}, setAttribute() {}, focus() {}, append() {}, remove() {}, select() {}
});
const get = (q) => (made[q] ??= element());
const kept = {};
let click = null;
const pane = get('#pane');
const text = (html) =>
  html.replace(/<span class="tag">(.*?)<\/span>/g, '').replace(/<i class="mug me">YOU/g, '').replace(/<u>Packed<\/u>/g, '').replace(/<(b|small|p|h1|h2|label|div|em)\b[^>]*>/g, '\n').replace(/<[^>]*>/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').split('\n').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean);

export class Phone {
  constructor(season) {
    this.beats = [];
    this.season(season);
    Object.assign(globalThis, {
      document: { body: element(), querySelector: get, createElement: element, addEventListener: (k, f) => k === 'click' && (click = f) },
      addEventListener() {}, matchMedia: () => ({ matches: true }), requestAnimationFrame() {}, window: {},
      Image: class { set src(_) { queueMicrotask(() => this.onload?.()); } },
      localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = String(v)), removeItem: (k) => delete kept[k] }
    });
  }
  season(n) {
    globalThis.location = { href: 'http://phone/?season=' + n };
  }
  async start() {
    await import('../screens/main.js');
    return this;
  }
  get place() {
    return document.body.dataset.place;
  }
  get call() {
    return get('#call').textContent;
  }
  // Everything that can be pressed, in the order that it's on the screen.
  get buttons() {
    return [...pane.innerHTML.matchAll(/<button([^>]*)>(.*?)<\/button>/gs)].map(([, tag, inner]) => ({
      a: /data-a="([^"]*)"/.exec(tag)?.[1], v: /data-v="([^"]*)"/.exec(tag)?.[1], off: /\sdisabled/.test(tag), on: /aria-pressed="true"/.test(tag),
      words: [...text(inner), ...[...inner.matchAll(/<span class="tag">(.*?)<\/span>|<u>(Packed)<\/u>/g)].map((m) => m[1] || m[2])].filter((x) => x !== '›')
    }));
  }
  // What it says, with a number in front of everything that can be pressed.
  get screen() {
    let n = 0;
    const words = this.beats.length ? pane.innerHTML.replace(/<div class="beats">.*?<\/div>/s, '<div>' + this.beats.map((b) => '<p>' + b + '</p>').join('') + '</div>') : pane.innerHTML;
    const buttons = this.buttons,
      out = words.replace(/<button[^>]*>.*?<\/button>/gs, () => {
        const b = buttons[n++];
        return '<p>[' + (b.off ? '-' : n) + '] ' + b.words.join(' · ') + (b.on ? ' (chosen)' : '') + '</p>';
      });
    return (this.call ? ['*** ' + this.call + ' ***'] : []).concat(text(out)).join('\n');
  }
  async press(b) {
    this.beats = [];
    await click({ target: { closest: () => ({ dataset: { a: b.a, v: b.v }, disabled: b.off }) } });
    // A match plays by itself. This hurries it along, and keeps every line.
    while (pane.className.startsWith('match')) {
      const lines = [...pane.innerHTML.matchAll(/<div class="beats">(.*?)<\/div>/gs)][0]?.[1].match(/<p>.*?<\/p>/gs) || [];
      this.beats.push(text(lines.at(-1) || '')[0] || '');
      if (this.buttons.length) break;
      await click({ target: { closest: () => null } });
    }
  }
}
