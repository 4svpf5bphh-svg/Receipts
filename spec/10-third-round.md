# 10. The third round

`8-more-ways.md` and `9-el-presidente.md` are built and reviewed, and they are good: 46 tests pass, and every screen was tapped through. **This is the round to do now,** with `11-ring-and-profiles.md`. Where these two pages differ from files 1 to 9, they win, and those should be changed to match.

It comes from the owner's second season, on the build before El Presidente, and from the review of round two. Do it in this order.

## 1. Faults

**1. The count.** Somebody who is being pinned can't win on that count. See `11-ring-and-profiles.md`, section 1.

**2. "I came to take the belt" gives a lie away.** In `seats/words.js`, `say()` answers `AIMS[0]` whenever somebody lies about why they came. In 600 seasons there were 3,148 of those lies, and **all 3,148 said the belt.** So any other answer is certain to be true, and somebody who says the belt is lying 71% of the time. Pick the lie from all the reasons that aren't theirs, with a name where it needs one. Choose one that is useful to them where you can: nobody tells Ox that they came to leave Ox behind. It is thrown once a season, so that they stick to their story with everybody. Test that no answer is true, or false, more than 80% of the time.

**3. Talk to people as if they were there.** The owner: *"When telling someone you trust them, it shouldnt be tell Vic you trust Vic, it should be trust him/her. Likewise in asking them something."* Whenever the person being spoken to is also the person being spoken about:

| | Now | Should be |
|---|---|---|
| The button, telling | I trust Vic | Tell Vic that you trust him |
| The button, asking | Vic's plan. Birdie's case | Ask Vic what he is going to do. Ask Birdie if she has packed |
| What you say | "I trust Vic." "Vic's case is packed." | "I trust you." "Your case is packed." |
| What they say about you | | "You have packed." |
| The last page | You asked Vic about Vic's case. Vic told you about Vic | You asked Vic if he had packed. Vic told you that he came to take the belt |

Use him, her, he and she from `story/people.js`. `fact()` and `quote()` in `story/said.js` are never told who is listening. Give them the listener, and every place gets it at once. Test every kind of claim and question with the listener as the subject: their own name must never be in the line.

**4. The people are below the fold.** With seven, the room on a 390 × 664 phone shows the board, the money, four sentences and the cars before it shows a face, and the last three faces are off the screen. **All six faces have to be on the first screen, with what they are doing tonight.** Put the local news and the jokes underneath them, shorten the board to one line a match, and join *$0 banked* to the money bar.

## 2. The balance

**1. Everybody packs at once.** Of the six, 3.2 have packed on night 2 and 4.1 by the end of night 3. So a packed case means nothing, and nobody "starts out straight". It also makes the office too easy: **name anybody at all on night 3, and they are packed.** Silk 78% of the time, Colt 62%, Ox 56%, El Presidente 85%.

- Packing on a night when there is something worth taking was right. Packing for no reason was not. Bring `itchPack` down from 0.7 to about 0.2 or 0.3.
- El Presidente is certain to pack unless he is the Company Man. Bring `early` down to about 0.2 or 0.3.
- With 0.2 and 0.2, 1.6 have packed on night 2 and 2.6 by night 3, and he has by night 3 in 73% of seasons.

**2. Going early is too easy.** The owner took the belt and went on night 4 of ten. Played again 300 times with *not tonight*, the next good chance won 78%, and waiting until night 6 won 28%. An early win counts the same as a late one, so waiting is only a risk. In round two's build, 28% of all getaways are still by night 4.

- **The National wants $400 on nights 3 and 4, and $300 from night 5.** Everybody knows it. Say it on the page about the call, in the car and at the garage. The reason: he doesn't believe that the company is finished yet.
- That brings getaways by night 4 from 28% to about 10%.

**3. No more than two of the six can want the same thing.** In the owner's season, three were the Company Man. It happens with some reason in about a quarter of seasons with seven seats.

**4. Fewer seasons end with somebody going, when all of that goes in.** It was 46% of seasons in a quick try, and it has to be at least half. Get it back from people being more willing to ring once they have what they came for, and not by making them pack sooner.

**Targets,** besides the ones in files 8 and 9:

| | Now | Has to be |
|---|---|---|
| Of the six, packed by the end of night 3 | 4.1 | 2 to 3 |
| A name picked at random for the office on night 3 is packed | 68% | 35% to 50% |
| El Presidente has packed by the end of night 3, unless he is the Company Man | 100% | 70% to 85% |
| Getaways that are by night 4 | 28% | 5% to 15% |
| Somebody gets away | 59% | 50% to 75% |
| Nobody could have rung, all season | 5% | Under 10%. The target of 1% was too hard with these rules |
| Reads people right, against wrong | +9 points | At least +5 |

## 3. The last page

The owner said that the ending is clear now. Keep its order. What is left:

1. **Notice the story.** The owner paid Birdie the $20 that was promised, and then drove off without her. Colt had come to leave the player behind, and never packed. Neither was pointed out. Pick the two or three things that say the most, and put them in *What mattered*: a promise kept to somebody who was then left, somebody who came for you, somebody blamed for what somebody else did, the lie that you believed.
2. **Say what was taken.** *You drove off with $135 from the tin, and the belt.* It says "The company had $0 including $0 banked", which is what was left. Never write "including $0".
3. **"Every night, one by one" is still too long.** A season of ten nights is about 270 lines. **No more than 80 words a night,** and the whole list one tap further on:
   - The date once, at the top of the night. It is on every line now.
   - One line for the votes: *Ox got the tin with four votes. You wrote Vic.*
   - One line for the player's visits: *You saw Vic, Birdie and Silk, and asked all three about Ox's case.*
   - *Vic had the tin and Silk rode with him. $20 went, and it was Silk.* Not two sentences and "did it on purpose".
   - "Colt took the catch" is hard to follow. *Colt was meant to catch her.*

## 4. The words

The rest is in `11-ring-and-profiles.md`: real moves, finishers, and a page for everybody.

## Before you say that it is finished

Play one season at 390 × 664, and answer these from the screen alone:

1. Who can you ask for a ride, without scrolling?
2. Somebody got up on you. Who hit what, and who was pinned when the count got to three?
3. How many times has Vic kept his word to you?
4. How much does the National want tonight?

Update pull request 3, put the new table in it, and stop. Don't start step 2.
