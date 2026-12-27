import { N } from './people.js';
import { TRICK } from '../rules/table.js';
export const trickLabels = {
  frame: ['Hand over the chair', 'Go down before Norris turns round. If he believes it, you win the belt. Otherwise you get pinned'],
  ankle: ['Hold a foot under the ring', 'Keep the champion out for ten. Miss and you get pinned']
};
export const guardLabels = {
  frame: ['Warn Norris about the chair', 'He’ll see who brought it in'],
  ankle: ['Tell him to look under the ring', 'He’ll watch for a hand round your ankle'],
  safe: ['Stay off the floor', 'Stops either trick. Noise down ' + TRICK.quiet]
};
export function hint(S) {
  if (!S.trick || S.champ!=='you') return '';
  return N(S.trick.by)+(S.trick.k==='frame'?' means to put a chair in your hands and go down.':' plans to hold your foot under the ring till ten.');
}
export function finishLine(e) {
  const mine = e.by==='you';
  if(e.k==='frame') return mine?'You pass the chair up and fall flat. Norris turns.':'A chair in your hands. A body at your feet. Norris turns.';
  if(e.k==='ankle') return mine?'You reach under the apron. Norris starts counting.':'A hand closes on your boot. Norris starts counting.';
  if(e.k==='nine') return 'One. Two. Three. Four. Five. Six. Seven. Eight. Nine.';
  if(e.k==='outTen') return 'Ten.';
  if(e.k==='outChair') return 'Norris points at the chair. He calls for the bell.';
  if(e.k==='missTrick') return mine?'The champion gets you by the collar and rolls you up.':'You drag the challenger in and roll through on top.';
}
