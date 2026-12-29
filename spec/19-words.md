# Four lines to put right

From the review of `codex/last` on 29 December. It passed, and it’s in the game that people play. These are words and nothing else, and they go first in the next job, as a commit of their own.

1. **It says that you’ve still got the belt when you’ve lost it.** Take the booker’s money, fight for it and lose the fight, and the page says “Vic is the new champion”, and under it “You’ve still got it”. That was 37 of 165 times over 600 years of `holdout`. It’s in `RECOVERY` in `story/bag.js`: “You’ve still got it”, “You kept the belt” and “You walked out still champion”. Have a set for each, and test both against `S.champ`. The lines that don’t say who’s got it can stay in both.
2. **“The boots is the trick.”** Five of the twelve tells are more than one thing: the boots, the sleeves, the questions, the knuckles and the two cuts. In `LISTEN_CHEAT` in `story/cards.js`, “{tell} is the trick” and “{tell} stands out a mile” are wrong for those. Read every line with every tell. And there are three dashes in that file: use a full stop or a colon.
3. **“Tonight’s script”** in `LOSE_INTRO` in `story/studio.js`. The studio’s in the morning.
4. **“Your bluff runs straight into {X}”** in `OUTCOMES.debt` in `story/cards.js`. You might have had a good hand. Say something that’s true of any of them.
