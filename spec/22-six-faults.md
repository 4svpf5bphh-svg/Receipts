# Six shows: what’s wrong with the rules so far

From a review of `codex/six` at `23b4aba`, on 29 December. The door’s right: two visits, sealed sheets, one `close()`, the same tour whatever order they come in, and the same on three copies. The four lines of `spec/19-words.md` are done. 334 tests pass, and the numbers in checks 4 to 8 are what the report says. Keep all of that.

But the rules can’t have screens put on them yet. These are things that the tests didn’t look at. Each was found by playing the code, not by reading it. **Put them right first, a test for each, before you draw a page.** Then run the balance again, because several of them move it.

## 1. Secrets that get out
1. **A true story says that it’s true.** Tell a mate something true and the notice that they get has `story: 'truth'`. A made-up one has `kick`, `booker` or `paid`. The page mustn’t be able to tell, and nor must the view. Send what was said and who said it. Keep whether it’s true for the last page.
2. **A vote that was sold and not delivered comes out the next morning.** In 1,325 of 1,556 the buyer had a receipt for the voter straight away, and in 198 it was read out in court. Who voted which way is for the last page and nowhere before it: no receipt, no case, and no change to how anybody feels.
3. **A dive that nobody spotted is announced.** Everybody’s view of the result says `how: 'lie'` and `gave`, spotted or not. If the booker didn’t work it out, it was a pin that wasn’t in the plan, and that’s all that the other people know. The two who were in it know the rest. The same goes for the report for the group chat.
4. **Other people’s matches tell you too much.** `events` goes to everybody, with dirty tricks that the referee missed. Outside your own match you get what the hall saw.
5. **`likeMe` is there for mates.** It moves when they find something out. Only show it for the computer wrestlers.
6. **The test for check 4 changes money and body, and none of the things that matter.** It has to change the replies, the plan, the vote, the bid and the story as well, close the turn, and compare what everybody else sees afterwards. Check 11 only looks at which fields the report has. Compare it with the hidden facts.

## 2. Things that don’t do anything
1. **The microphone and a word with the booker never reach the next card.** `resolveNights` clears `marks` before `bookCard` reads them, so in 7,500 shows not one of them counted.
2. **Agreeing how to work a match can’t be broken by the one who said yes.** Say yes without meaning it, work it another way, and the match doesn’t know that there was an agreement: 238 out of 238. Both of them were told that it was on. It has to count, with the 10 up, the receipt, the case and the page in the middle of the match.
3. **A ride that’s agreed doesn’t happen.** It only works if the one who offered also picked it on their own sheet, before knowing the answer: 1,194 of 3,952. If they say yes, you ride together. If that joins three or four of you up, it’s one car, and everybody in it finds out one thing about one of the others.
4. **Sitting out doesn’t.** The one who’s too hurt still wrestles, with the plan filled in for them, and a champion who’s handed the belt back could win it again an hour later. And anybody under 22 Body is left off the card before they’re asked, so taking something for it buys nothing: 619 visits, and not one had a match to go to. Put them on the card. If they sit out, change it at the start of the second visit, and say so. Whoever they’d have met gets somebody else if there’s somebody free.
5. **The hammer.** `out` is set, and cleared again a moment later, so nobody misses a show. And when a father dies, nothing happens at all. Both are in the table in `spec/1-rules.md`: use the solo ones, in the solo words.
6. **Strapping** costs $12 and 12 Body, and does nothing. That night, what’s hurt doesn’t count against you in a fight.
7. **The coachload** goes home before the next show starts. It’s for the next night.
8. **The solicitor’s card**, for somebody with an ex, can’t be used in court. It’s a plea, once.
9. **Hanging out with a computer wrestler** gives you a fact with nothing in it. It should be one true thing that you can use: who’s been to the booker, who’s short of money, who’s hurt worse than they look, who’s got a receipt for whom. If there’s nothing, say so. And a truth that you pass on has to say what it is.
10. **Nobody ever gets the photograph, the coachload or the page out of the diary.** In 500 tours the computer wrestlers bought every one. People should get at least half of what’s sold.

## 3. Things that are wrong
1. **You can say no, and lie down anyway.** 700 out of 700. The finish is offered if you’ve *had* the envelope. It’s only for somebody who said yes, meant or not, or whose favour was called in.
2. **From show 4, whoever’s in front can still ask a computer champion to lie down.** They can get a yes, and then nothing happens. The rule’s the same, so the row isn’t there.
3. **A made-up story that turns out to be true is down as a lie.** “They’ve been to the booker about you” might be so. The last page has to look.
4. **With four people, two of the mates are Moth Delaney**, unless your own face isn’t on the list. Deal the names from the ones that are left.
5. **`ribs` and `shoulder`** aren’t parts that the game has words for. Knees, back and neck.
6. **You can’t agree how to work it with a computer wrestler**, and you could in the solo game. Yes or no, there and then.
7. **Two loans at once.** Say yes to two, with the money for one, and the second gets whatever’s left. Take each answer off what you’ve got before offering the next.
8. **The reason on the card isn’t always the reason.** When it’s because somebody’s in front, or because the booker saw a dive, the card says it’s the line. Give the biggest one.

## 4. Numbers to look at again
- **Every match is the same.** 80% of them are two stars or two and a half, and none’s four, so nothing that you do in the plan shows. Solo January averages 2.8. Aim for 2.6 to 3.2, with 10% at four or more, and nearly all of those with both of you going all out or keeping to what you agreed.
- **Nobody’s ever short of money.** Out of 900 for each reason, almost nobody had a warning and nobody paid the price. Money’s what you buy your mates with, so it has to be missed. Of people going for the belt, 15% to 30% should get the warning and 3% to 8% the thing itself. Put the bills up, and leave the solo ones alone.
- **The referee.** $15 for 2 points is no use to anybody. Make it 8, and the odds on the button say so. If the referee tonight doesn’t take money, he doesn’t get asked.
- **A computer champion** loses to a person on paper in 49% of matches at show 2. The rule says about 65%.
- **Kingmaker: that was a fault in the check, and not in the game.** If the third person does nothing at all, the other two win 48% and 44%. Take one out and there’s 13 points going spare, so “10 over their share” can’t be done. The check is now: **somebody who’s only there to help one person makes them win no more than 5 points more often than somebody who does nothing.** And the test player isn’t trying. Have them give the money away, vote with their friend, spread stories about the other one, fight the other one every time, and lie down whenever it’s allowed.
- **Being spotted.** If the booker works out that somebody lay down, whoever got the belt from it is down to lose it next time. That was the builder’s idea and it’s a good one. Keep it, and put it in `spec/1-rules.md`.

## 5. Then what’s left
Sections 4.4 and 4.5 of `spec/21-six-shows-build.md`: the save, the two buttons, the screens, the words, `mates/` in `tools/check.js`, all fifteen checks, and the report. None of it’s started.
