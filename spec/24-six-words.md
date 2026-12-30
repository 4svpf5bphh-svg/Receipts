# Six shows: the last few faults

From a review of `codex/six` at `36423ae`, on 30 December. It was played again on other seeds: 600 tours of odd choices, 300 read for grammar, and every kind of page looked at on a phone. The rules are right, the solo year comes out identical, and nothing in `spec/23-six-finish.md` came back apart from what’s here. It’s a much better game than it was.

It isn’t ready because of the words. Sentences are broken on nearly every tour, and one of them is the moment that you win the belt. **Don’t rewrite `mates/`, and don’t start on anything that isn’t listed.**

## 1. Broken
1. **The title match** (`titlePage` in `story/mates/title.js`), on 264 tours of 300. The names of moves already have “the” or an owner in front, and they’re dropped into “a crisp {M1}” and “a sharp {M1}”. So: “a crisp the wristlock”, “the the wishbone”, “the both boots up”, “the ask the crowd”, “the into the rail”, “the trade punches”. Give each move a phrase that fits the sentence, for every move that can come up.
2. **Whose move it is.** “They trade the wishbone and Birdie’s German Suplex”, when it’s Vic against Silk. A name goes on a move only if its owner’s in that match and does it.
3. **“You” in the middle of a sentence.** Win or keep the belt and it’s “A new name goes to the top of the Board tonight as You claim the strap”, “carried back through the curtain by You”. On 142 tours of 300. Court does it as well: “Vic was promised one thing, and You did another.”
4. **The numbers give the match away.** While your match is played back, the bar at the top already shows what you’ve got after it: Over, Office, money. So does “About you”, with your nights as champion. Until the pay envelope, both show what you walked in with. After “Skip to the pay”, the new ones.
5. **An envelope that asks you to lend money stops the game.** `envelopeLine` in `story/mates/info.js` calls `toLowerCase` on a number. The computer’s mates never ask, so nobody’s seen it. A friend will.
6. **Stir It Up** doesn’t say which of the stories you know to be true. Put a line under that one: “True. You found this out.” Nothing under the others. The one who hears it still can’t tell.
7. **“You promised Dora Flint for a shot at the belt”**, on the last page. Read every kind of promise there, each way round.
8. **Being asked to vote guilty on the person who’s asking.** Don’t offer it.

## 2. The narrator never lies
1. Show 6 is the last night, and on 130 tours of 300 there’s “another night on the tour”, “for the next town” or “save your knees for the drive”. On the last night, there’s no next town, no next show and no strapping it tomorrow.
2. “It’s a Tuesday-night tempo.” The first show’s on a Friday. No days of the week, unless it’s the right one.
3. “The bout of the night” and “the loudest reaction of the tour” only when they are. Otherwise, leave them out.

## 3. The second tour
Play again with the same name, and 57% of the lines have been read already, mostly in the same show as last time. Lines are chosen from your name and the number of the show, and most lists hold six.
- Keep a count of tours on this phone, beside the save. Each tour starts six lines further on.
- So every list needs twelve that fit, on every night they can come up. That was section 3 of `spec/23-six-finish.md`: “Write for twelve matches, not six.” Most of this job is writing those.
- No line twice in a tour, as now. In the second tour, no more than one line in ten that was in the first.

## 4. Small
- Long dashes, about forty in `story/mates/` and `screens/mates/`. A full stop, a comma or a colon.
- “Ox’s up for” and “Dutch’s up for”: “Ox is up for”. “Promise them the next shot”: him or her, when it’s known.

## 5. Checks
Add these to `tools/mates-words.js`, on 300 tours and every kind of page, so that they can’t come back:
- “a the”, “the the”, “the a”, or a word such as “crisp” with “the” after it. “You” with a capital anywhere but the start of a sentence, a label or a poster. A long dash.
- The words in section 2, on the last night.
- Two tours running with the same name, counted as above.

In `tests/`: every kind of envelope, both ways round; and that the bar and “About you” don’t change from the first page of the match to the last count.

Then all fifteen in `spec/21-six-shows-build.md`. Before you say that it’s finished, print two whole tours and read them, every line, the title matches as well. The checks passed last time with “the the wishbone” in front of them.
