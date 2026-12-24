// Who everybody is, and how a line gets its names in. Placeholders: {X} somebody, {T} somebody else, {P} the name on somebody's piece of paper, {n} dollars.
import { hash } from '../rules/dice.js';
export const WHO = {
  presidente: { n: 'El Presidente', full: 'El Presidente', he: 'he', him: 'him', his: 'his' },
  vic: { n: 'Vic', full: 'Victor Marlowe', he: 'he', him: 'him', his: 'his' },
  silk: { n: 'Silk', full: 'Silk Delacroix', he: 'he', him: 'him', his: 'his' },
  colt: { n: 'Colt', full: 'Colt', he: 'he', him: 'him', his: 'his' },
  birdie: { n: 'Birdie', full: 'Birdie Vance', he: 'she', him: 'her', his: 'her' },
  ox: { n: 'Ox', full: 'Ox', he: 'he', him: 'him', his: 'his' },
  you: { n: 'you', full: 'you', he: 'you', him: 'you', his: 'your' }
};
export const cap = (s) => s.replace(/^(["“]?)([a-z])/, (_, a, b) => a + b.toUpperCase());
export function fill(text, { X, T, P, n } = {}) {
  const x = WHO[X] || {},
    t = text.replace(/\{(\w+)\}/g, (_, k) =>
      k === 'n'
        ? n
        : k === 'X'
          ? x.n
          : k === 'T'
            ? WHO[T]?.n
            : k === 'P'
              ? WHO[P]?.n
              : k === 'He'
                ? cap(x.he)
                : k === 'His'
                  ? cap(x.his)
                  : x[k]
    );
  return cap(t).replace(/([.?!]["”]? )(you)\b/g, (_, a, b) => a + cap(b));
}
/* the same line always comes up in the same place, and nothing about it depends on whether it is so */
export const one = (list, key) => (Array.isArray(list) ? list[Math.floor(hash(key) * list.length)] : list);
