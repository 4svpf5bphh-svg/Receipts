// Every page of a match, whichever sort it is. The screen draws it and the word check reads it.
import { ownPage } from './match.js';
import { matchMoveLines } from './moves.js';
import { jackLines } from './ringside.js';
import { ropePage } from './rope.js';
import { threePage } from './three.js';
import { titlePage } from './title.js';

export function matchPage(v, r, step) {
  const { kind } = step;
  const special = r.kind === 'rope' ? ropePage : r.c ? threePage : null;
  if (special) {
    const page = special(v, r, kind);
    return page.lines ? { ...page, lines: [...page.lines, ...matchMoveLines(v, r, kind)] } : page;
  }
  const page = kind.startsWith('title') ? titlePage(v, r, kind) : ownPage(v, r, step);
  return page.lines && r.kind === 'jacks' && ['middle', 'title'].includes(kind) ? { ...page, lines: [...page.lines, ...jackLines(v, r)] } : page;
}
