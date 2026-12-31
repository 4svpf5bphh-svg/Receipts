import { aimCard } from './aims.js';
import { boutSeats, opponents } from '../../mates/table.js';
import { withFriend } from '../../story/mates/friends.js';
import { name } from '../../story/mates/words.js';
import { faces, goButton, head, page, text as escapeText } from './ui.js';

export function roomFaces(v, describe, off = false, enabled = () => true) {
  const mates = v.humans.filter(id => id !== v.seat);
  const draw = ids => faces(v, ids, 'who', id => {
    const status = describe(id);
    return { ...status, sub: status.sub || withFriend(v, id), champion: true, off: off || !enabled(id) };
  });
  return `<div class="mates${mates.length === 3 ? ' three' : ''}" style="--mates:${mates.length}">${draw(mates)}</div>
    <div class="crew room-crew" style="--crew:${v.npcs.length}">${draw(v.npcs)}</div>`;
}

export function personStatus(v, id) {
  return opponents(v.myBout, v.seat).includes(id) ? 'Your match tonight'
    : id === v.court?.who ? 'Up in court' : '';
}

export function roomBoard({ v, back }) {
  const card = `<div class="table">${v.card.bouts.map(b => `<p${boutSeats(b).includes(v.seat) ? ' class="me"' : ''}><b>${b.pos}</b><span>${boutSeats(b).map(id => escapeText(name(v, id))).join(' v ')}<br><span class="dim">${escapeText(name(v,b.win))} to win${b.c ? ` over ${escapeText(name(v, b.lose))}` : ''}${b.title ? ' · For the belt' : ''}</span></span></p>`).join('')}</div>`;
  return page('room-board', 'The Board', head('Tonight’s card') + card + aimCard(v) + head('The line') +
    `<div class="table">${v.line.map(q => `<p><b>${q.place}</b><span>${escapeText(name(v,q.id))}</span></p>`).join('')}</div>` + goButton('Back in', 'back'), { back }, 'board');
}
