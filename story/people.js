// Who everybody is, and how a line gets its names in. {X} and {T} are people, {n} is dollars.
export const WHO = {
  vic: { n: 'Vic', full: 'Vic Marlowe', he: 'he', him: 'him', his: 'his' },
  silk: { n: 'Silk', full: 'Silk Delacroix', he: 'he', him: 'him', his: 'his' },
  colt: { n: 'Colt', full: 'Colt', he: 'he', him: 'him', his: 'his' },
  birdie: { n: 'Birdie', full: 'Birdie Vance', he: 'she', him: 'her', his: 'her' },
  ox: { n: 'Ox', full: 'Ox', he: 'he', him: 'him', his: 'his' },
  presidente: { n: 'El Presidente', full: 'El Presidente', he: 'he', him: 'him', his: 'his' },
  rev: { n: 'Rev', full: 'Rev', he: 'he', him: 'him', his: 'his' },
  dutch: { n: 'Dutch', full: 'Dutch', he: 'he', him: 'him', his: 'his' },
  chip: { n: 'Chip', full: 'Chip Mercer', he: 'he', him: 'him', his: 'his' },
  apollo: { n: 'Apollo', full: 'Apollo Grant', he: 'he', him: 'him', his: 'his' },
  matron: { n: 'the Matron', full: 'The Matron', he: 'she', him: 'her', his: 'her' },
  you: { n: 'you', full: 'You', he: 'you', him: 'you', his: 'your' },
  office: { n: 'the booker', full: 'The booker', he: 'he', him: 'him', his: 'his' },
  norris: { n: 'Norris', full: 'Norris Webb', he: 'he', him: 'him', his: 'his' },
  teddy: { n: 'Teddy', full: 'Teddy Pike', he: 'he', him: 'him', his: 'his' },
  dot: { n: 'Dot', full: 'Dot Finch', he: 'she', him: 'her', his: 'her' }
};
export const cap = (s) => s.replace(/^(["“]?)([a-zé])/, (_, a, b) => a + b.toUpperCase());
export const obj = (id) => (id ? WHO[id].n : 'nobody');
export const N = (id) => cap(obj(id));
export const poss = (id) => (id === 'you' ? 'your' : obj(id) + '’s');
export const he = (id) => WHO[id].he;
export const him = (id) => WHO[id].him;
export const his = (id) => WHO[id].his;
export const v = (id, theirs, yours) => (id === 'you' ? yours : theirs);
const list = new Intl.ListFormat('en-GB');
export const and = (parts) => list.format(parts);
export const names = (ids) => and(ids.map((id, i) => (i ? obj(id) : N(id))));
const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const num = (n) => words[n] || String(n);
export const nth = (n) => ['', '1st', '2nd', '3rd'][n] || n + 'th';
export function fill(text, { X, T, n } = {}) {
  const x = WHO[X] || {};
  return text.replace(/\{(\w+)\}/g, (all, k) => ({ n, X: x.n, T: WHO[T]?.n, He: x.he && cap(x.he), His: x.his && cap(x.his), himself: x.he === 'she' ? 'herself' : 'himself' })[k] ?? x[k] ?? all).replace(/(^["“]?|[.?!]["”]? ["“]?)(el |the booker|the Matron)/g, (_, a, b) => a + cap(b));
}
export const turn = (lines, n) => lines[((n % lines.length) + lines.length) % lines.length];
// How they come across, for their page.
export const ABOUT = {
  vic: { gimmick: '“Gentleman” Vic Marlowe', line: 'Champion, most years. He shakes hands with the front row and means it.', style: 'Does very little, beautifully. He feels every night of it' },
  silk: { gimmick: 'The most beautiful man in wrestling', line: 'He’ll tell you what he’s heard. It’s right about half the time.', style: 'Shows off, and cheats when he remembers to' },
  colt: { gimmick: 'The young cowboy. The hat is new', line: 'Twenty-three. Believes everybody, and tells them so.', style: 'Fast, and half a step early' },
  birdie: { gimmick: 'The former champion', line: 'She has never broken her word. She’ll have written yours down.', style: 'The best of them all, and she knows it' },
  ox: { gimmick: 'The Slaughterman', line: 'Carries a chain, and is very careful where he puts it.', style: 'Hardly moves, and then you do' },
  presidente: { gimmick: 'El Presidente', line: 'Elected by a landslide. Nobody knows who’s under the mask.', style: 'Everything starts with a wave to the crowd' },
  rev: { gimmick: 'He wears the collar', line: 'Never says which church. Runs wrestlers’ court, because nobody argues with him.', style: 'Gentle, and very hard to move' },
  dutch: { gimmick: 'He laughs all the way to the ring', line: 'Nobody has told him why. If your boots are nailed down, it was him.', style: 'Heavy, cheerful and a second late' },
  apollo: { gimmick: 'The man in the gold jacket', line: 'Fifty or thereabouts. He knows your mother’s name. He hasn’t lain down for anybody in nine years.', style: 'He’ll give you every inch of the ring except the last one' },
  matron: { gimmick: 'She was a ward sister, and still is', line: 'Twenty-two years of nights. She’ll have you in bed by ten, one way or the other.', style: 'Firm, clean, and always just about to hurt' },
  chip: { gimmick: '“The Future” Chip Mercer', line: 'The promoter’s nephew. He’s been wrestling for eleven weeks, and it shows.', style: 'Can’t, and doesn’t know. People get hurt' }
};
export const REFS = {
  norris: { line: 'Norris Webb counts tonight. He can’t be bought.', eye: 'He sees most tricks, and throws you out for them.' },
  teddy: { line: 'Teddy Pike counts tonight. He likes a drink.', eye: 'He misses nearly everything. Somebody could buy him.' },
  dot: { line: 'Dot Finch counts tonight. She’ll stop it if you’re hurt.', eye: 'She lets most things go, but not an injury.' }
};
export const look = (S, x) => (S.like[x]?.you >= 1 ? 'friendly' : S.like[x]?.you <= -1 ? 'guarded' : '');
