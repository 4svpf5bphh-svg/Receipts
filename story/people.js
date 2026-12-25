// Who everybody is, and how a line gets its names in. {X} and {T} are people, and {n} is dollars.
import { hash } from '../rules/dice.js';

export const WHO = {
  vic: { n: 'Vic', full: 'Victor Marlowe', he: 'he', him: 'him', his: 'his' },
  silk: { n: 'Silk', full: 'Silk Delacroix', he: 'he', him: 'him', his: 'his' },
  colt: { n: 'Colt', full: 'Colt', he: 'he', him: 'him', his: 'his' },
  birdie: { n: 'Birdie', full: 'Birdie Vance', he: 'she', him: 'her', his: 'her' },
  ox: { n: 'Ox', full: 'Ox', he: 'he', him: 'him', his: 'his' },
  presidente: { n: 'El Presidente', full: 'El Presidente', he: 'he', him: 'him', his: 'his' },
  rev: { n: 'Rev', full: 'Rev', he: 'he', him: 'him', his: 'his' },
  dutch: { n: 'Dutch', full: 'Dutch', he: 'he', him: 'him', his: 'his' },
  you: { n: 'you', full: 'you', he: 'you', him: 'you', his: 'your' }
};
export const cap = (s) => s.replace(/^(["“]?)([a-zé])/, (_, a, b) => a + b.toUpperCase());
export const obj = (id) => (id ? WHO[id].n : 'nobody');
export const N = (id) => cap(obj(id));
export const poss = (id) => (id === 'you' ? 'your' : obj(id) + '’s');
export const Poss = (id) => cap(poss(id));
export const he = (id) => WHO[id].he;
export const him = (id) => WHO[id].him;
export const his = (id) => WHO[id].his;
// The right verb for them: v('you', 'has', 'have').
export const v = (id, his, yours) => (id === 'you' ? yours : his);
export const has = (id) => v(id, 'has', 'have');
export const is = (id) => v(id, 'is', 'are');
export const was = (id) => v(id, 'was', 'were');
const list = new Intl.ListFormat('en-GB');
export const and = (parts) => list.format(parts);
export const names = (ids) => and(ids.slice().sort((a, b) => Number(b === 'you') - Number(a === 'you')).map((id, i) => (i ? obj(id) : N(id))));
export const many = (ids) => ids.length > 1 || ids[0] === 'you';
const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const num = (n) => words[n] || String(n);

export function fill(text, { X, T, n } = {}) {
  const x = WHO[X] || {};
  const said = text.replace(/\{(\w+)\}/g, (all, k) => ({ n, X: x.n, T: WHO[T]?.n, He: x.he && cap(x.he), His: x.his && cap(x.his) })[k] ?? x[k] ?? all);
  return cap(said).replace(/([.?!]["”]? )(you)\b/g, (_, a, b) => a + cap(b));
}
// The same line always comes up in the same place, and nothing about it depends on whether it's so.
export const one = (lines, key) => (Array.isArray(lines) ? lines[Math.floor(hash(String(key)) * lines.length)] : lines);
// The next one in a list, going by how many times it has been needed before. Nothing comes round again until all of them have.
export const turn = (lines, times) => lines[((times % lines.length) + lines.length) % lines.length];
