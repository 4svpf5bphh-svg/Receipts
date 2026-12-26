import { SHOWS } from '../rules/table.js';
import { turn } from './people.js';

export function remember(S, x) {
  if (S.show < 19) return '';
  const lines = [];
  for (const e of S.log.filter(e => e.show < 19)) {
    if (e.k === 'turn' && e.on === x && e.who === 'you') lines.push('“I still turn round when I hear your music.”');
    if (e.k === 'stiff' && e.by === x && e.on === 'you') lines.push('“That one I gave you. I knew how hard it was.”');
  }
  for (const r of S.results.filter(r => r.show < 19 && !r.tagged && !r.mate && [r.a, r.b].includes(x) && [r.a, r.b].includes('you'))) {
    const month = SHOWS[r.show - 1].date.split(' ').at(-1);
    lines.push(r.winner === x ? `“I beat you in ${month}. I’ve still got the cutting. You want it?”`
      : `“You beat me in ${month}. My mother still wants to know what I got for it.”`);
  }
  return lines.length ? turn(lines, S.show + (S.met[x] || 0)) : '';
}

export const AUTUMN_WORDS = {
  clocksBack: { place: 'office', t: 'The booker’s bought a clock for Halloway. It gains a minute an hour. He wants somebody to sit up with it.',
    a: [['Take the first watch', 'Keep him happy'], ['Set the alarm', 'Get some sleep']],
    o: ['By morning you’ve both seen four o’clock twice.', 'It goes off early. You were expecting that.'] },
  frostGlass: { place: 'motel', t: 'There’s ice inside the windscreen. The woman on the desk has a kettle and a room spare.',
    a: [['Hire the room for an hour', '$5'], ['Clear the cars in the row', 'Cold hands']],
    o: ['You put both feet on the radiator. The pipes knock back.', 'They come out to find little windows in the ice, just big enough to wave through.'] },
  bootsale: { place: 'town', t: 'The cobbler’s putting on a display of big boots. He’s an empty plinth in the middle.',
    a: [['Lend him your boots', '$9'], ['Stand on it yourself', 'They’ll see you from the bus']],
    o: ['He puts a little card in front. “Occupied most evenings.”', 'The first bus stops. So does the one behind it.'] },
  risingWater: { place: 'truck', t: 'Water’s coming up through the floor of the lorry. The bottom row of seats will be wet.',
    a: [['Shift the seats', 'Hard on the back'], ['Find higher ground', 'Some peace']],
    o: ['Everyone takes a row. Yours is tied to the next one.', 'From the bridge you can hear the water going over the weir. Nothing else.'] },
  church: { place: 'town', t: 'The church hall wants a Father Christmas. They’ve got the coat. They’ve also got a piano to move.',
    a: [['Put the coat on', 'Meet the children'], ['Take the heavy end', '$8']],
    o: ['A boy tugs your sleeve. “I know who you are,” he says. “You’re on the poster outside.”', 'The piano plays all the way down the steps.'] },
  heater: { place: 'locker', t: 'One socket. The booker wants it for his adding machine. You’ve got a little electric fire.',
    a: [['Let him have it', 'He’s doing the wages'], ['Plug the fire in', 'Get warm']],
    o: ['He does the sums again in pencil. He trusts the pencil.', 'By the time it’s red there are six pairs of feet in front of it.'] },
  rail: { place: 'truck', t: 'A panel of the cage from January is holding up a fence. You recognise it from inside. The farmer wants it signed.',
    a: [['Sign it for him', 'He’ll tell the boys'], ['Buy it off him for the booker', '$12 for the delivery']],
    o: ['He brings out the gate as well.', 'The booker counts the links. He’s got the invoice from January.'] },
  links: { place: 'town', t: 'A man has bought the chain from your match in March. He wants you to put it on again, for the local paper.',
    a: [['Stand for the paper', 'Front page'], ['Ask him where the other collar is', 'Keep the pair together']],
    o: ['The photographer has to stand in the road to get it all in.', 'He finds it in the boot. You send the pair back to the office.'] },
  tallySheet: { place: 'diner', t: 'The waitress has kept score on a paper napkin from your best of three at Halloway. The booker wants it for the office.',
    a: [['Take it back for him', 'He collects things'], ['Stay and talk it over', 'No hurry']],
    o: ['He pins it up beside the gate money.', 'She shows you a pin with two salt pots. The pepper counts.'] },
  marketDay: { place: 'hall-harbour', t: 'The market has a walking tour now. It takes in the spot where your match finished in July.',
    a: [['Lead the party', '$10'], ['Show them how to fall', 'It’s still a hard floor']],
    o: ['At the end they ask where Teddy stood. You show them how low he had to get.', 'They clap. One of the porters comes over to see if you’re all right.'] },
  shirt: { place: 'stagedoor', t: 'A woman has made a shirt for each side you’ve been on. She asks which she ought to wear.',
    a: [['“Which is warmer?”', 'A minute in the quiet'], ['“Both.”', 'Give them a show']],
    o: ['She offers you the other one for the drive.', 'She changes sides in the queue. The queue has a great deal to say about it.'] },
  gold: { place: 'phonebox', t: 'A reporter wants to know how you beat Apollo. He’s paying for the call.',
    a: [['Give Apollo his due', 'Word gets round'], ['Sell him the story', '$12']],
    o: ['He reads it back. It takes longer than the match.', 'He asks you to spell your name. He knows how to spell Apollo.'] },
  margins: { place: 'diner', t: 'The Courier’s brought the page with your four stars or better on it. There’s a coffee ring round the lot.',
    a: [['Keep the page', 'Read it again'], ['Hang it by the till', 'Everybody comes in here']],
    o: ['You fold it down to the bit about you.', 'By breakfast there’s another star in pencil.']
  }
};
