// Every page of a match, whichever sort it is. The screen draws it and the word check reads it.
import { friendAfter, friendEntrance } from './friends.js';
import { ownPage } from './match.js';
import { matchMoveLines } from './moves.js';
import { jackLines } from './ringside.js';
import { ropePage } from './rope.js';
import { threePage } from './three.js';
import { titlePage } from './title.js';

export function matchPage(v, r, step) {
  const { kind } = step;
  const entrance = ['opening', 'title'].includes(kind) ? friendEntrance(v, r) : [];
  const after = kind === 'result' ? friendAfter(v, r) : [];
  const special = r.kind === 'rope' ? ropePage : r.c ? threePage : null;
  if (special) {
    const page = special(v, r, kind);
    return page.lines ? { ...page, lines: [...entrance, ...page.lines, ...matchMoveLines(v, r, kind), ...after] } : page;
  }
  const page = kind.startsWith('title') ? titlePage(v, r, kind) : ownPage(v, r, step);
  const ringside = r.kind === 'jacks' && ['middle', 'title'].includes(kind) ? jackLines(v, r) : [];
  return page.lines && (entrance.length || ringside.length || after.length)
    ? { ...page, lines: [...entrance, ...page.lines, ...ringside, ...after] } : page;
}
