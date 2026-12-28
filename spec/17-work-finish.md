# Finishing working the match

The job is `spec/14-work.md`. Another builder ran out of usage part of the way through it. This is what was there at `175c67d` on `codex/work` when it was read on 28 December, and what’s left. Read `spec/14-work.md` first: this doesn’t replace it, except where it says so.

## What’s done
Sections 0 to 4. The plan behind the curtain, keeping it or taking a liberty, lying down in both kinds of match, and the words. It’s in `rules/work.js`, `rules/lay.js`, `story/work.js`, `story/work-lines.js`, `story/work-breaks.js`, `story/lay.js` and `screens/work.js`. The pages look right on a phone. The replay with `WORK.on` off matches `a09b47f`, old years open, and no line repeats. **Don’t start any of it again.**

## 1. Three tests fail
The list at the top of `HANDOVER.md` doesn’t say so. 283 pass and 3 don’t:
- `tests/kinds.test.js:28`, everybody round the ring: “that was the receipt”.
- `tests/shop.test.js:81`, the envelope: “Not that much”.
- `tests/tours.test.js:238`: `rules/work.js` says `you` twice in quotes, and it’s allowed none. Take a seat’s id.

All of them pass at `a09b47f`. Find out why each one changed. If the game’s wrong, mend the game. If a test only leant on what one seed used to do, set the night up properly in the test, and say so in the report. Never loosen one. Look again at the three that were already changed in `tests/falls.test.js` and `tests/kinds.test.js`: each has to still catch what it was written to catch.

## 2. It’s too good for you
400 years each, from seed 310001, with a loyal partner. `WORK.on` off, and on:

| | Wins | Stars | Hurt in a year |
|---|---|---|---|
| Climber | 57.8 to 64.0% | 3.91 to 4.01 | 3.45 to 2.77 |
| Casual | 23.8 to 27.3% | 3.71 to 3.80 | 3.41 to 2.96 |

- The climber’s up 6 points, and it’s meant to be 4 at most. Injuries are down 20% and 13%, and it’s meant to be 10%. “Look after each other” is the first place to look. It comes up about four times a year.
- The bad knee turns up in 23% of a climber’s years and 29% of a casual’s. The other four turn up in all of them. The target of half was more than the injuries allow, so for the knee it’s now **a third**.
- Who keeps to it is right: Silk and Vic about 65%, Colt and the Matron over 95%, most of them near 90%.
- Tune the numbers in `WORK`, and not the odds of a real fight.

## 3. Three things that the page says
- **The sum’s wrong, and that was `spec/14-work.md`‘s fault.** If two finish level, the one with the belt at midnight wins. So if the Matron needs the last night to draw level, she’d win the year on it. “She’d only draw level” isn’t true. Use: “If Chip has it, the Matron needs the last night.” And if she wins tonight instead, say what that does, when it’s true: “If the Matron has it, she’s level tonight.” Check every version of the line against `order()` in `rules/year.js`, by playing it out.
- **“Keep to it” promises what it can’t.** It says “Noise up 14”, and that only happens if the other one keeps to it too. Start it with “If he does too:”, or she. What happens if they don’t is a surprise, so don’t say it.
- **“Lie down for Chip” reads like a till receipt.** “41%. Office down 7. Favour, receipt, 50% court, noise down 12”. Make it two short sentences that a person would say, with the same facts: “41%. Office down 7, and it might be court. Chip owes you one, and the Matron has a receipt.”

## 4. What hasn’t been started
1. The three players in section 5 of `spec/14-work.md`: `keeper`, `breaker` and `layer`. `tools/bots.js` already looks for `keeps` and `breaks`, but nothing has them. Nobody lies down on purpose yet, in any test year, so nothing’s known about whether it’s worth it.
2. The tuning, over 1,200 years each.
3. Checks 1 to 9 at the end of `spec/14-work.md`, and all of `node tools/check.js a09b47f`. That includes the owner’s own night, 2,000 times each way, and a picture of every new page at both sizes.
4. `spec/1-rules.md`, and the report.
