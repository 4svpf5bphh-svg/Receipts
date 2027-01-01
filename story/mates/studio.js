import { name } from './words.js';
import { STUDIO } from '../../mates/plus.js';
import { shelfLine } from './friends.js';

const LEAD = [
  "It’s a studio about the size of a garage. There’s a desk, a curtain and a man with headphones. You’ve got a minute each. It goes out in every house between here and Halloway.",
  "They’ve powdered you. There’s a camera with a red light on it, and a card with your name on, spelt nearly right. “Whenever you like,” says somebody that you can’t see. “But now.”",
];
const SELL = [
  "{X} told them the date, and the place, and the price, and then the date.",
  "{X} said that nobody would ever see another night like it. There’s one in March.",
  "{X} looked into the wrong camera and sold every seat in the building.",
  "{X} said that children get in for half. The booker’s very pleased. He hadn’t known.",
];
const ATTACK = [
  "{X} spent a whole minute on {T}, and none of it was about wrestling.",
  "{X} said that {T} knew what {T} had done. Everybody’s asking what it was.",
  "{X} held up a picture of {T}, and didn’t say anything at all.",
  "{X} did {T}’s walk. It’s a very good likeness.",
];
const MUTUAL = [
  "{X} went for {T}, and {T} went for {X}. They ran it twice. They’ve had to put more chairs out.",
  "{X} and {T} both used the same word, and it had to be covered with a noise. The telephone hasn’t stopped.",
  "{X} said it about {T}. Four minutes later, {T} said it about {X}. The man with the headphones has asked if they can come every week.",
  "{X} and {T} had to be sat at different ends. They kept leaning. You could hear people turning it up in the flats across the road.",
];
const BED = [
  "{X}’s chair was empty. They pointed the camera at it for a minute.",
  "They showed a photograph of {X}. It was the wrong way round.",
  "{X} didn’t turn up. They filled in with the weather.",
  "{X} was asleep. It didn’t say so on television. It said “unavoidably”.",
];

export const studioLead = v => v.studio?.forced ? '' : LEAD[v.shelf || 0];

export const STUDIO_BUTTONS = {
  sell: ['Sell the last night', `Over +${STUDIO.sell.over}, Office +${STUDIO.sell.office}`],
  attack: ['Say something about somebody', `Over +${STUDIO.attack.over}, Word −${-STUDIO.attack.word}. It costs them, unless they’ve done the same to you`],
  bed: ['Stay in bed', `Burnout −${-STUDIO.bed.burn}, Office −${-STUDIO.bed.office}`]
};

export function studioNews(v) {
  const times = {};
  const done = new Set();
  const lines = { sell: SELL, attack: ATTACK, mutual: MUTUAL, bed: BED };
  return (v.studioNews || []).flatMap(({ who, k, on }) => {
    if (k === 'mutual' && done.has(who)) return [];
    if (k === 'mutual') done.add(on);
    const x = name(v, who), t = on && name(v, on);
    const picked = who === v.seat && k !== 'mutual' ? '' : shelfLine(v, lines[k], times[k] || 0);
    times[k] = (times[k] || 0) + 1;
    const mine = k === 'sell' ? 'You sold the last night.' : k === 'bed' ? 'You stayed in bed.' : `You talked about ${t}.`;
    const plain = who === v.seat && k !== 'mutual' ? mine : k === 'sell' ? `Sold it · ${x}` : k === 'bed' ? `In bed · ${x}`
      : k === 'mutual' ? `${x} and ${t} said something about each other.` : `On air · ${x} about ${t}`;
    return [picked ? picked.replaceAll('{X}', x).replaceAll('{T}', t || '') : plain];
  });
}
