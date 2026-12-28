# Favours when you're in front

The owner's decision, 28 December. When you lead the year and somebody owes you a favour, it shouldn't be a blanket no. It's 50/50, so you can still try it when you're desperate.

Work on a new branch, `codex/favours`, from `claude/project-thread-zoc9u0`. Push it before you start. Do the sections in order. After each one: tests pass, commit, push, and bring the list at the top of `HANDOVER.md` up to date. Don't merge anything.

The words given here are the ones to use, unless they turn out not to be true. If one isn't, say so in the handover.

## What happens now
From March, whoever leads the year on their own gets none of the big favours from anybody who can still catch them (`chasing()` in `rules/chase.js`, `blocked` and `ask()` in `rules/talk.js`). The big ones are `BIG`: lie down for you, teach you a move, a word with the booker, a shot at the belt. In spring and summer that's everybody, on every night, even somebody who owes you one. “Call in the favour” still lights up, and opens a page where nothing can be pressed.

## 1. The rule
It goes by seat, like everything else in `rules/`. “In front” means `chasing(S, x, id)`.

| They're chasing you, and | A big favour |
|---|---|
| there's a photograph (`shown`) | Yes, as now |
| they owe you a favour | Half the time |
| neither | No, as now |

- **Half the time, and never better than if you weren't in front.** Take the chance that they'd have said yes anyway, which is what `agrees()` works out, and use that or a half, whichever's lower. One roll. Put the half in `CHASE` in `rules/table.js`. Work the chance out in one function that both the button and the roll use.
- **One try each, each show.** That's one of the four, not one of each. You can try somebody else. Keep it in `S.did`, which is emptied for every card, and cope with a save that hasn't got it.
- **A no** costs one of your three things, the same as any other question. They still owe you, and they think no less of you.
- **A yes** uses up the favour, as now. If they've promised to lie down, they can still go back on it, as now.
- **No second go.** The answer comes from the number in the save, and the game saves as soon as you've asked. Going back, or closing the game and opening it, can't change it.
- Looking after each other, promising to lose, borrowing, hanging out and helping against Apollo aren't touched.

`rules/talk.js` is at 297 lines. Move the prices, `BIG` and the asking into a file of their own before you add to it.

## 2. What it tells you
On the four buttons, under what you're asking for:
- They owe you: “50/50. {He} owes you one, but you're in front”. If the chance is lower than a half, the number: “30% chance. {He} owes you one, but you're in front”.
- You've tried them tonight: “{He}'s said no tonight. {He} still owes you one”. The button's off.
- They don't owe you: “You're in front, and {he} can still catch you”. The button's off.

“Call in the favour”, when you're in front: “{He} owes you one. You're in front, so it's 50/50 at best”. Once you've tried them tonight, it isn't lit and it's off.

After a no: whatever they say, and then “You're in front, and {he} can still catch you. {He} still owes you one.” Read every `no` in `story/voices.js` with that after it, and leave out any that doesn't fit.

On the Talk Business page, when you're in front of them and at least one of the four is there, one box in the style of `.goal`:
> **You're in front**
> Anybody who can still catch you says no to the big favours, unless they owe you one. Then it's 50/50 at best.
> A compromising photograph from Mrs Lamb gets you one certain yes.
> If you're only level with somebody, or they can't catch you any more, they'll help as usual.

If you've already shown them a photograph, there's no box.

On the board and the poster (`raceCard` in `story/chase.js`): “{X} in front. The booker wants somebody to catch up. No big favours from anyone still in it, unless they owe one.”

## 3. “Would teach you”
Found while measuring this. When you're in front, the faces backstage still say “Would teach you”, and then the button refuses. In 300 test years that was 1,113 of the 1,229 times it was shown to a leader. `flag()` doesn't look at who's in front.
- Only say it when they'd really do it. The same goes for a lit button, and for the reason shown on the four buttons (`lead` in `screens/back.js`).
- Somebody who owes you still says “Owes you one”.

## Checks
- New tests: all three rows of the table, for all four favours; never better than when you're not in front; one try each a show and a new one at the next; a no leaves the favour, a yes uses it; the same save gives the same answer twice; the number on the button is the chance that's rolled; no face says “Would teach you” when the button's off.
- Add a player to `tools/bots.js` who tries every favour they're owed when they're in front.
- **How much easier it makes the year.** Tried already, in 2,400 years on starts 32000–34399, for somebody going for the belt: 55.8% won before, 56.6% after, and 56.8% if they try it at every chance. For a casual player, no difference beyond luck. Measure your own, on at least 1,200 years. If it's gone up by more than 3 points, stop and say so.
- The 200 years in the replay check end the same as `e3a79b4`, choice for choice. Nobody could press these buttons before, so nothing else should move.
- Saves from `e3a79b4` open and finish (`tools/saves.js`), part-way nights included.
- `npm test`, `node tools/ui.js 1` and `node tools/pages.js`.
- Look at the Talk Business page yourself at 390 by 844 and 375 by 667, with the box and three buttons on it. Nothing spills.
- Bring `spec/1-rules.md` and `HANDOVER.md` into line with the new rule.
