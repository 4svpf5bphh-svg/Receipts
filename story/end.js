// The last page of a tour.
import { BIG } from './company.js';
export const LEVELS = {
  major: ['Major victory', 'You got the belt, and you got what you came for.'], victory: ['Victory', 'You got the belt.'],
  minor: ['Minor victory', 'No belt, but you got what you came for.'], none: ['Not yet', 'No belt, and you didn’t get what you came for. It’s a long year.']
};
export const HOME = {
  family: { paid: 'You get in at four in the morning. The hall light’s on. “I heard the car,” says Frankie. The bank letters have gone back in the drawer.', late: 'There’s a man at the house with a new lock and a bag of screws. Frankie’s holding the torch for him.' },
  parents: { paid: 'They’ve given your dad the bed by the window. “Did you win?” he says. He looks round the ward, to see who else heard.', late: 'They’ve moved him. It’s eleven beds and one window, and the window isn’t his. “Did you win?” says your dad.' },
  ex: { paid: 'The solicitor’s letter is one page long. It says that nobody needs anything else from you until April. You read it twice.', late: 'The tall deputy carries your case out to the car for you. He’d rather not, he says.' },
  pills: { paid: 'He shuts the book. Then he holds out a small bag anyway. You walk to the car. You don’t turn round. It hurts all the way there.', late: 'He turns the book round, so that you can read it. You’ve already got your hand out. You both see that.' },
  drink: { paid: 'There’s a party. Somebody puts a glass down in front of you. You look at it for a while. Then you go out to the phone.', late: '“You can work it off,” he says. The bar’s through the next door. You stand in the corridor between the two for a long time.' },
  business: { paid: 'Your photograph’s back on the wall at the school. There’s a girl under it, lacing her boots. “Is it any good?” she says. You tell her that it is.', late: 'The school has taken your photograph down, and sent you the frame, with the bill in it.' }
};
export const scout = (best) => best >= 4 ? `The man from ${BIG.short} wrote for a long time, and underlined something.` : best >= 3 ? `The man from ${BIG.short} wrote your name down. He didn’t underline it.` : best > 0 ? `The man from ${BIG.short} had left his pencil in his coat.` : '';
export const NEXT = 'That’s the winter. There are three more tours in the year, and they aren’t built yet. Your year’s saved here for when they are.';
