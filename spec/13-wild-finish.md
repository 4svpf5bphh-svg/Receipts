# Finishing the wild side

Sections 0 to 8 of `spec/11-wild.md` are built on `codex/wild`, up to `cc44633`. Claude read it on 28 December, joined it to the pictures, and ran the check against `8c3be05`: 269 tests, both phone sizes, old years, the replay, repeats and balance all pass. So don’t rebuild anything. This is what’s left, in order. Push after each one.

## 1. Join the pictures
Merge the latest `claude/project-thread-zoc9u0` into `codex/wild`. It joins without a clash. Then:
- The four new places already have their names in the code, and turn up by themselves. `cells` isn’t a picture, so that page shows a locker. Use `phonebox`, and `police` for what happens if you drive over.
- Connie has no face on her pages, because `hasFace` only knows the people with three looks. She has one: `art/faces/connie.jpg`. Show it on the ice machine, the film and the diner.
- Put the usual shading behind the words on `party` and `connies`. They’re bright halfway down.

## 2. Two things that aren’t right yet
- **Where you sleep** shows what your Burnout will be in the morning. It leaves out what’s coming back from the room (`S.wild.owe`), so it’s wrong for two mornings. Add it to `wakeUp()`, and test it.
- **The gun on the bonnet** turns up in 1 or 2 years out of 100. It should be 5 for somebody. Loosen who can do it a little (`WILD.gun`), and keep the two guns together at about a third of years.

## 3. Balance
300 years each, starts 97001 to 97300, with a loyal partner:

| | Wins | Pages a year | Should be |
|---|---|---|---|
| Clean | 64% | 4.9 | 3 to 5 |
| Climber | 61% | 5.0 | |
| Casual | 21% | 4.9 | 5 to 8 |
| Wild | **46%** | 7.3 | 8 to 10 |

Wild has to be within 5 points of clean, and it’s 18 behind. About 7 of that was there already: with `WILD.on` off, the same two win 53% and 60%, because the bar’s a bad night’s sleep. About 10 is from saying yes: the same player who turns everything down wins 56%. So saying yes costs too much.
- First, look at which answers `wild` picks. If some are only bad ideas, and not wild ones, fix the player and not the game.
- Then make yes worth more, in this order: what comes back from the first two rooms, the Body it costs, and what you get for winning a fight. The third and fourth rooms should still be a mistake.
- Don’t touch the odds in the ring, what the bar does to your Body, or anybody else’s numbers. The climber, the loyal climber and casual stay within 4 points of where they are at `8c3be05`.
- If it can’t be done without spoiling something, stop at the best you’ve got, and say so in the report with the numbers.

## 4. Look at it
`tools/pages.js` has no `wild` pages yet. Add them: every page and every ending, at 390 by 844 and 375 by 667, with the longest names, champion and not. Look at every one.

## 5. The rest of the list
- `spec/1-rules.md` doesn’t mention any of this. Bring it up to date.
- Work through all ten checks at the end of `spec/11-wild.md`, against `8c3be05`. Fix what fails.
- The report goes at the top of `HANDOVER.md`, under forty lines, with the two tables.
