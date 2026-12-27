# The next job

**Started on `codex/lamb`, and being finished on `claude/project-thread-zoc9u0`.** It began from `codex/road` at `ef7d724`, which has been checked and is in the owner's game with `spec/road-fix.patch` on top. The patch, fixes 8 to 15 and the pictures are on `codex/lamb` at `8f544f7`, and have been checked. Do 16, then sections 1 and 2. The whole order was:
1. Apply `spec/road-fix.patch`.
2. Fixes 8 to 16 in `spec/6-road-fixes.md`. 1 to 7 are done.
3. The four pictures, then sections 1 and 2 here.

Leave sections 3 to 5 alone until the owner says yes. A separate small branch is changing `screens/sound.js`, `screens/count.js` and `screens/requests.js` for recorded sounds, so stay out of those three.

The first two were decided by the owner on 27 December. The rest come from an outside review, checked against the game, and wait for his yes. Every figure is from 300 or 400 years on `codex/road` between `ae718dc` and `f438dee`, and wants measuring again on the finished branch.

## Four new pictures
**Made by the owner on 27 December.** They're on this branch and not on `codex/road`:
`git checkout FETCH_HEAD -- art/places/glovebox.jpg art/places/record.jpg art/places/lambs-table.jpg art/items/key.jpg`
Add the three places to `PLACES` in `screens/art.js`. They look the same all year.
- **glovebox**: the page “In the glove box”, in `screens/car.js`. The police stop and the drive keep theirs.
- **record**: when the booker brings up the old record, and at the end of a year that beats it. The frame comes down to 40% of the page, so the words start below it.
- **lambs-table**: the page in section 1. What's for sale goes in its own dark panel, not on the cloth, where it would be a black square.
- **key**: the spare key page, `stages.parting`. Not on the same page as the glove box, because it isn't quite the same key.

## 1. One shop, and it's Mrs Lamb's
**Decided.** The cupboard and the tin become one page and one button. Things turn up now and then, beside the dirt.

- The Shop button and its two pages go. “Mrs Lamb” takes their place backstage. What's on offer is on the button, both halves: “A letter about Silk. And a roll of coins”.
- **Top of the page: the tin.** Tonight's lot, sealed bids, exactly as now. The champion can still only bid on what's about them.
- **Under it: one ordinary thing a night, at a fixed price.** Today there are four and the strapping. If you don't buy it, it's gone tomorrow.
- One deck for the whole year, shuffled by the seed, so each of the ten comes up two or three times. Never the same thing within four shows. Skip anything they can't use: boots they've already got, a second dog.
- **Strapping isn't on the deck.** She has it, on its own line, on any night you're hurt, and not otherwise. Nobody should have to wrestle on a bad knee because of a shuffle.
- Prices, uses and effects don't change. Neither does what's in the tin: the watch, the coach and the lesson are still bid for.
- Don't put the coins in the ordinary run twice in a tour. The owner's favourite match turned on them, and that's because he didn't expect to have them.
- For friends, later: the fixed price thing is there for everybody, so nobody loses out by being asleep.

**Measured.** People going for the belt buy the robe, the boots and the tape, and nearly nothing else, for about $84 a year. With no cupboard at all they win 59% of years against 56%, with the same nights. So this is safe, but it doesn't make money tight on its own: they finish July with $68 in place of $49. If debts get easier, don't put prices up. Look at the wages.

**Saves.** Anything that's been bought stays bought, and works. A night already under way keeps the lot and the bid that's in it. What was on the shelf that night is recalculated, and nothing needs to be mended. A save that's open on the old shop page opens backstage.

## 2. An aim lasts for half the year
**Decided.** One for January to June, one for July to New Year's Eve. For everybody.

- `nextTour()` deals new ones only at the start of show 13. The player picks from two in January and two at the end of June. At the ends of winter and summer nobody picks anything.
- Put `from` on every aim: the show it started. `tour()` and `nightsNow()` in `rules/agendas.js` count from there, and not from the start of the tour. This is the change that everything else hangs on.
- Everybody joins with whatever's left of the half. The Matron's runs from show 7, and Apollo's from 13 to 18, both on today's numbers for one tour.
- What somebody's told you about an aim stays true until it's changed: `fresh()` in `rules/stir.js`, `S.inside` for the guest referee, and the glove box. That's the point of doing this.
- **The end of winter and the end of summer** say how it's going, in a line: “Two of the seven so far.” The others' aims stay secret until the half ends, so “What they were all really up to” moves to June and to New Year's Eve.
- **Major, minor and victory** go from those two pages too, and are given out twice a year. Those two pages say who's in front, what home was like, and what went on behind your back.
- “None of this happens again” and “Two reasons to come back” need reading again, wherever they say tour.

**The targets.** Today a player going for it gets 52% of their aims, and somebody casual gets 51%. Aim for about half again.

| Aim | Now, for one tour | For half a year | Going for it / casual |
|---|---|---|---|
| Four-star matches | 2, then 3 | 8 | 56% / 26% |
| Go on last | 3 | 5 | 53% / 16% |
| Win one you were told to lose | 1 | 1 | 59% / 55% |
| Beat somebody by name | 1 | 1 | 48% / 53% |
| Do as you're told | no shooting, Office 60 | shoot once at most, Office 60 | 55% / 55% |
| Impress the scout | 4 stars | 4.5 stars, twice | 51% / 29% |
| Keep the belt off Chip | all tour | all half | 71% / 73% |
| Get Colt the belt | 1 night | 1 night | 24% / 27% |
| Money | $60 more than you started with | the same | 31% / 18% |
| Hold the belt (Vic) | 4 nights | 3 | 26% / 30% |
| A night with the belt (the others) | 1 | 1 | 43 to 54% |

Those are what players did without trying for that aim, so somebody who's picked it does better. Measure it with bots that have. If Colt's or the money is still under 35%, make it easier.

**A year that's already part way through.** Nobody's saved year should get harder.
- An aim with no `from` was dealt under the old rules. It gets the first show of the tour it's in, and keeps its old number.
- Saved in **winter or summer**: the aim they've got carries on into the next tour, on the old, lower number. If they've already done it, it stays done, unless it's one that can be undone (Office, money, keeping the belt off somebody).
- Saved in **spring or autumn**: nothing changes. It ends when the tour does.
- Saved on the page **between winter and spring**, or summer and autumn, with two aims on offer: they choose, and it runs to the end of the half.
- Winter's result that's already in `goals` stays there, and is still shown at the end of the year with its own tour's name. New ones are saved in the slot of the tour they end in, with `from`.
- **Finished years** in `receipts-belt-years` have four, and always will. The page prints what's there.
- Test with real saves from all four tours, and from every page between them.

## 3. A partner who does something you didn't ask for
The best new idea in the review. Not yet agreed.
- Once or twice a year, for a partner who's fond of you and has never been let down. It costs them something you can see, and nobody asks for anything back.
- Money when somebody's come for it. Standing in the way when a receipt's coming behind the hall. A word with the booker on the day after you've driven all night.
- **They know what's at home.** After three rides, one line each about your burden, in their own voice. Pills and drink are written straight.
- What they do later never gives away what they're going to do. Somebody who's paid for you can still sell you in November.

## 4. The two flat stretches
Not yet agreed.
- **July, shows 16 to 18, is where it sags.** Your chance of being in the title match falls from 46% at show 14 to 22%, 16% and 15%. Apollo has the belt in about half of all years by show 16. Pin his contract up at show 14 and not 16, so there are four shows to fight over the last one. Give Fallow Cross, on show 17, something of its own: the scout's a good fit.
- **January, show 4.** It has the scout already. Pin up the cage: “Whoever has the belt after Friday goes in the cage with whoever’s first in line.” Only if that's what `book()` will do.

## 5. Burnout in two steps
Not yet agreed. Nothing at all happens until 65, and then everything does. Make it frayed at 50 and careless at 70, with about the same harm over a year. People going for it spend 15% of shows between 50 and 65, and 6% above.

## After that: agree how to work the match
The next big feature. It needs its own brief. “Look after each other tonight”, under Talk Business, is already half of it. Before anything's dropped from the match to make room, measure what the first choice is worth: it's the one that suits the town, and the one where learnt moves get used.
