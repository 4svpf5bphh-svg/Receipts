import { rival } from '../../mates/table.js';
import { name } from '../../story/mates/words.js';
import { faces, goButton, head, page, text as escapeText } from './ui.js';

export function roomFaces(v, describe, off = false, enabled = () => true) {
  const mates = v.humans.filter(id => id !== v.seat);
  const draw = ids => faces(v, ids, 'who', id => ({
    ...describe(id), champion: true, off: off || !enabled(id)
  }));
  return `<div class="mates${mates.length === 3 ? ' three' : ''}" style="--mates:${mates.length}">${draw(mates)}</div>
    <div class="crew room-crew" style="--crew:${v.npcs.length}">${draw(v.npcs)}</div>`;
}

export function personStatus(v, id) {
  return id === rival(v.myBout, v.seat) ? 'You’ve got them tonight'
    : id === v.court?.who ? 'Up in court' : '';
}

export function roomBoard({ v, back }) {
  const card = `<div class="table">${v.card.bouts.map(b => `<p${[b.a,b.b].includes(v.seat) ? ' class="me"' : ''}><b>${b.pos}</b><span>${escapeText(name(v,b.a))} v ${escapeText(name(v,b.b))}<br><span class="dim">${escapeText(name(v,b.win))} to win${b.title ? ' · For the belt' : ''}</span></span></p>`).join('')}</div>`;
  return page('room-board', 'The Board', head('Tonight’s card') + card + head('The line') +
    `<div class="table">${v.line.map(q => `<p><b>${q.place}</b><span>${escapeText(name(v,q.id))}</span></p>`).join('')}</div>` + goButton('Back in', 'back'), { back }, 'board');
}
