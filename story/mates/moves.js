import { MOVES } from '../../rules/moves.js';
import { moveTarget } from '../../mates/moves.js';
import { boutSeats, showInfo } from '../../mates/table.js';
import { MOVE } from '../moves.js';
import { fillX } from './crossings.js';
import { AGAIN, BESIDE, MOVE_LINES, WATCHED } from './move-lines.js';
import { name, pronoun, TOWNS } from './words.js';

const lessons = {
  grind: '“Get comfortable,” says Vic. He lies on you for a quarter of an hour, and tells you about his mother.',
  german: 'Birdie throws you four times without a word. “Now you know where it goes wrong,” she says.',
  moonsault: '“The jump is nothing,” says El Presidente. “We begin with the bow.” You get to the jump on the way out.',
  sleeper: 'Silk shows you where the wrist goes. You ask who showed him. “A lady,” he says. He rubs his neck.',
  powerslam: 'Ox does it at a walk, with a sack of sand. He says sorry to the sack.',
  splash: '“You go up,” says Dutch, “and you change your mind.” He waits for you to try it. “No. Later than that.”'
};

export const moveTitle = key => MOVE[key].n;
export const lessonLine = key => `${lessons[key]} You’ve learnt ${moveTitle(key)}.`;

export function moveHint(v, key) {
  const move = MOVES[key];
  const repeat = v.me.movesAt > 0 && v.me.movesAt === v.show - 1 && Object.values(v.me.setMoves).includes(key);
  const style = move.style === showInfo(v.show).style ? 'The town likes this one.' : 'Its usual noise in this town.';
  const risk = move.part ? ` It can hurt your ${move.part}.` : '';
  return style + risk + (repeat ? ` They saw it at ${TOWNS[showInfo(v.show - 1).town].n}.` : '');
}

const SLOT = { opening: 'work', middle: 'spot', turn: 'fin', title: 'fin' };

export function matchMoveLines(v, bout, kind) {
  const slot = SLOT[kind];
  if (!slot || !bout.movePicks) return [];
  const shelf = v.shelf || 0;
  const ids = boutSeats(bout);
  const say = (line, id, on, from = slot) => {
    if (!line) return '';
    const move = moveTitle(bout.movePicks[id][from]).replace(/^The /, '');
    return fillX(line, v, id === v.seat ? on : id, { M: move, Y: name(v, on), ...(on === v.seat || id === v.seat ? {} : { him: pronoun(v, on).him }) });
  };
  if (kind === 'title') {
    const [x, y] = ids.map(id => bout.movePicks[id].fin);
    return ids.slice(0, 2).map((id, i) => {
      const which = i && x === y ? 'spot' : slot;
      return say(WATCHED[shelf][(v.last.show - 1) * 2 + i], id, moveTarget(bout, id, which), which);
    }).filter(Boolean);
  }
  return ids.map(id => {
    const { side: whose, on, n, again } = bout.moveTimes[`${id}:${slot}`];
    const side = { mine: 'you', theirs: 'them' }[whose] || whose;
    if (side === 'beside' && kind === 'opening') return '';
    const line = side === 'beside' ? BESIDE[shelf][n]
      : n < 2 ? MOVE_LINES[bout.movePicks[id][slot]][side][shelf * 2 + n] : AGAIN[side][shelf][again];
    return say(line, id, on);
  }).filter(Boolean);
}
