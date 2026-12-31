import { boutSeats, tourLength } from '../../mates/table.js';
import { name, who, vb } from './words.js';

export const billed = (v, bout) => boutSeats(bout).map((id, i) => who(v, id, i === 0)).join(' v ');

const prose = [
  [
    'The announcer holds three slips in one hand. The first two names get him as far as the ropes.',
    'One pair lock up while the third keeps the middle clear. There’s an eye over every shoulder.',
    'A foot slips through the ropes. The other two have already gone the other way.',
    'The first count brings the third wrestler across the mat. The referee has to start again.',
    'The referee goes down on one knee. All three have had a turn in that corner.',
    'A shoulder touches the canvas beside the bottom rope.'
  ],
  [
    'The door shuts behind the last one. The boards beyond it are bare.',
    'One leans into the wire. The other two have a yard between them and nowhere to go.',
    'The mesh jumps loose against a bolt and knocks it back into place.',
    'A hand comes in at two. The man outside takes his fingers off the key.',
    'The referee gets their eyes level with the canvas. The bolt is still across.',
    'A pair of boots slide beneath the lowest strand.'
  ],
  [
    'Three towels come off the apron. The timekeeper puts one on a chair that’s already taken.',
    'One goes to the ropes and comes straight back. The space that was there has gone.',
    'Two of them make for the same corner. The third gets there from the other side.',
    'There’s a count going when a boot gets between them. It takes a moment to get clear of it.',
    'The referee puts out a hand to keep the third one back. The other hand is above the mat.',
    'The corner pad turns a quarter way round before the referee drops.'
  ],
  [
    'The last one in waits for the wire to stop shaking. It takes longer than the bell.',
    'Two stand where the door used to open. The third works a way between them.',
    'Somebody’s back hits the mesh. A chair scrapes on the other side of it.',
    'There’s a shoulder down until the third gets hold of an ankle. The count goes quiet.',
    'The mesh is still moving when the referee goes to the floor to see the shoulders.',
    'They go down together just inside the line of the ropes.'
  ]
];

export function threePage(v, bout, kind) {
  const last = v.last.show === tourLength(v);
  const [opening, middle, turn, covered, end, firstCover] = prose[(v.shelf || 0) * 2 + Number(last)];
  const title = last ? 'Inside the cage' : 'Three in the ring';
  const missed = boutSeats(bout).find(id => id !== bout.winner && id !== bout.loser);
  const result = () => {
    const winner = who(v, bout.winner, true);
    return `${winner} ${vb(winner, 'pins', 'pin')} ${who(v, bout.loser)}.`;
  };
  const names = boutSeats(bout).map(id => name(v, id));
  const through = last ? `${names[0]} goes in first. ${names[1]} and ${names[2]} follow.` :
    `${names[0]} uses the near corner, ${names[1]} the far one. ${names[2]} stands between them.`;
  if (kind === 'opening' || kind === 'title') return { title, lines: [opening, through] };
  if (kind === 'middle') return { title: 'In the middle', lines: [middle] };
  if (kind === 'turn') return { title: 'Round they go', lines: [turn] };
  if (kind === 'cover') return { title: 'The first cover', lead: firstCover, after: covered };
  if (kind === 'cover-final' || kind === 'title-cover') return { title: 'Shoulders down', lead: end, after: kind === 'title-cover' ? result() : '' };
  const final = last ? (v.shelf ? 'uses the wire to get back up' : 'sits up against the base of the cage') :
    (v.shelf ? 'takes the near rope on the way back to their feet' : 'is still on the mat when the bell goes');
  return { title: result(), lines: [`${name(v, missed)} ${final}.`] };
}
