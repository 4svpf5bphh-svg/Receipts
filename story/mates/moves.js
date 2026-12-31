import { MOVES } from '../../rules/moves.js';
import { showInfo, boutSeats, opponents } from '../../mates/table.js';
import { MOVE } from '../moves.js';
import { name, TOWNS, who } from './words.js';

const motion = {
  headlock: ['draws the head in against the ribs', 'fits a forearm round the head', 'takes a step sideways with the head held close', 'brings a shoulder up to meet the chin'],
  strength: ['locks fingers and braces both feet', 'presses into the joined hands', 'puts both palms up and drives in', 'turns the joined hands till one pair of boots slides'],
  wristlock: ['catches a wrist before the hand can close', 'folds the wrist against the forearm', 'pulls the hand out ahead of the shoulder', 'turns the wrist back towards the elbow'],
  armdrag: ['lets the arm slide under the shoulder and pulls across', 'steps under an arm and sends the weight away', 'turns with an elbow tucked underneath', 'uses the arm to send a pair of boots past the ropes'],
  grind: ['sinks to the boards with an elbow held tight', 'keeps the arm flat and turns the shoulder over', 'holds the shoulder still and works down it', 'drags an elbow inch by inch across the canvas'],
  slam: ['sets both feet and lifts the weight across the chest', 'takes the other pair of boots clear off the floor', 'turns with a wrestler across both arms', 'drops the weight halfway across the ring'],
  dropkick: ['leaves the floor feet first and lands on a shoulder', 'puts both heels out before the other one can turn', 'jumps from two feet and sends the chest backwards', 'lands a pair of boots square in the ribs'],
  backdrop: ['crouches until the weight comes over the shoulders', 'sends the other wrestler over a bent back', 'straightens under the ribs and lets the weight go', 'drops a shoulder and sends two boots towards the lights'],
  hiptoss: ['puts a hip just beyond the other wrestler’s stride', 'uses a low step to turn the whole weight over', 'pulls the arm across a hip and sends the feet up', 'takes the weight sideways and lets it go at the waist'],
  german: ['locks both hands and throws backwards without letting go', 'catches the waist and takes it over in a bridge', 'lifts from behind and lets the back come down first', 'sets both feet behind the other pair and rolls the weight over'],
  moonsault: ['climbs to the top strand facing out and turns backwards', 'pushes off from the corner with the hall behind', 'leaves the top rope backwards and lands chest first', 'brings both feet up past the lights and turns over in the air'],
  elbow: ['comes down elbow first with the weight behind it', 'folds an elbow across the ribs on the way down', 'takes one short step before bringing the elbow down', 'brings the point of an elbow across the chest'],
  backslide: ['takes both arms and ducks under the shoulder', 'hooks the far arm and pulls the weight back over', 'fits a shoulder underneath and rolls backwards', 'catches the elbows and takes the feet out from under them'],
  powerslam: ['runs three strides with the weight across one shoulder', 'takes the lift on the run and turns it downwards', 'catches the weight in a stride and keeps moving', 'runs towards the far post before sending the weight down'],
  sleeper: ['settles a forearm in tight and keeps both feet planted', 'draws one arm round the neck and holds the wrist', 'stands behind the shoulder without giving an inch', 'fits an arm below the chin and steps out of reach'],
  splash: ['jumps from both feet and comes down across the middle', 'throws the weight forward from the corner', 'leaves the mat with both arms out and comes down flat', 'takes one bounce and drops across the ribs']
};

const timing = [
  ['with somebody still unfolding a chair', 'as somebody claps from the back', 'with the curtain still moving'],
  ['as the boards flex', 'over a shout from the aisle', 'in front of the empty stool'],
  ['with the near rope shaking', 'within reach of the men outside', 'before a boot clears the apron'],
  ['under the light by the corner', 'across the middle of the boards', 'with a third pair of boots closing in'],
  ['while the front row leans over the rail', 'with the bell at knee height', 'as the rope drags across the boards'],
  ['a step short of the far post', 'in the shadow of the mesh', 'with a shoulder grazing the cage']
];
const middle = [
  ['as the chairs scrape', 'to a shout from the back', 'in the light from the high windows'],
  ['with dust rising out of the mat', 'near the ring steps', 'as somebody slaps the apron'],
  ['with the men outside tight to the ring', 'in front of the far pair of lumberjacks', 'within a stride of the men on the floor'],
  ['by the middle rope', 'as the boards groan', 'with two shadows cutting across the canvas'],
  ['with loose rope round the boots', 'as the bell runs over the mat', 'with the far corner still open'],
  ['as the mesh rattles', 'across from the cage door', 'under the lamp over the far turnbuckle']
];
const late = [
  ['with the seats on their feet', 'to a whistle from the back', 'across the scuffed boards'],
  ['with the front row standing', 'by the corner with the loose pad', 'as a hand comes down on the apron'],
  ['with the men on the floor watching the referee', 'as the line of lumberjacks closes up', 'with a hand out to each side of the ropes'],
  ['in the gap by the ropes', 'past the middle of the ring', 'with somebody getting to their feet behind'],
  ['with the rope pulled to its length', 'past the bell lying on its side', 'between two of the corners'],
  ['with the cage door still shut', 'with the wire moving behind', 'under the corner where the mesh bows']
];
const lessons = {
  grind: 'Vic leaves his coat on and shows you where to put the weight.',
  german: 'Birdie makes you do it without a run at it first.',
  moonsault: 'El Presidente makes you practise the landing. He says there’ll be time for the bow later.',
  sleeper: 'Silk shows you where the wrist goes. You ask who taught him. He adjusts his cuffs.',
  powerslam: 'Ox walks you through it with the pace left out. That’s the bit you’re to add.',
  splash: 'Dutch draws two marks in the dust. One to jump from and one to come down on.'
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

export function matchMoveLines(v, bout, kind) {
  const slot = { opening: 'work', middle: 'spot', turn: 'fin', title: 'spot' }[kind];
  if (!slot || !bout.movePicks) return [];
  const ids = boutSeats(bout);
  return ids.map((id, i) => {
    const other = opponents(bout, id)[{ work: 0, spot: 1, fin: 2 }[slot] % (ids.length - 1)];
    const key = bout.movePicks[id][slot];
    const action = motion[key][2 * (v.shelf || 0) + ((v.last.show + i) % 2)];
    const at = (kind === 'opening' ? timing : kind === 'middle' ? middle : late)[v.last.show - 1][i];
    const move = moveTitle(key).replace(/^The /, '');
    if (id === v.seat) {
      const phrases = { work: ['You open with the', 'You start with the'], spot: ['You go to the', 'You bring out the'], fin: ['You find room for the', 'You reach for the'] };
      const phrase = phrases[slot][v.shelf || 0];
      return `${phrase} ${move} on ${name(v, other)} ${at}.`;
    }
    if (kind === 'title') {
      const set = ['work', 'spot', 'fin'].map(slot => moveTitle(bout.movePicks[id][slot]));
      return `${name(v, id)} used ${set[0]}, then ${set[1]}, and went to ${set[2]} ${at}.`;
    }
    if (other === v.seat) return `In the ${move}, ${name(v, id)} ${action} ${at}.`;
    return `${who(v, id, true)} ${action} on ${name(v, other)} ${at}.`;
  });
}
