# Five things in one go

The owner said yes to all five on 28 December, and asked for one bigger job. Do them in this order. You also do all the checking this time: see the last section before you start.

**Branch.** `codex/favours`. If it's already there, carry on with it and keep what's done. If it isn't, make it from the latest `claude/project-thread-zoc9u0`. Either way, merge the latest `claude/project-thread-zoc9u0` into it first, because this file came later than the last one. Push before you build anything. After each section: tests pass, commit, push, and bring the list at the top of `HANDOVER.md` up to date. Don't merge it into anything.

The words given here are the ones to use, unless they turn out not to be true. If one isn't, say so in the handover. Every number goes in `rules/table.js`.

## 0. One command that checks everything
`node tools/check.js e3a79b4`, first, because the rest needs it. It runs the lot against an older commit and prints a short report. What's in it is at the end. Reuse the tools that are there.

## 1. Favours when you're in front
All of `spec/9-favours.md`. Its section on branches is replaced by this file.

## 2. A road partner who helps without being asked
A regular partner (`S.trips`, `rules/car.js`) now and then does something for you that you didn't ask for. It costs them something you can see. Nobody asks for anything back: no favour, no debt, no change in what they think of you.

**Who.** After three rides together, a partner who's fond of you (`CROSS.love`) and has never been let down: you've never left them behind (`left`), broken your word to them, or done anything that they've got a receipt for. They have to be fit and on the card.

**When.** Only when you need it. Each kind once a year, two in a year at most, and at least six shows apart. When the need turns up, it's 60% that they do it.

| You need | They do | It costs them |
|---|---|---|
| A bill's due, you're short, and they've got what's missing | Pay the difference, before you're asked what you want to do | That money |
| Somebody's come to collect a receipt outside the ring (`outside` in `rules/receipts.js`) | Stand in the way. The receipt's settled | The Body that you'd have lost |
| Your Office is under 30, and theirs is higher | Have a word with the booker, before the next card's made | Five Office. You get five |

- The page says what they did and what it cost: “The man's already been. Colt paid the $22 that you hadn't got.” “Ox was standing there first. He took it for you. His Body down 9.” “Birdie's been in with the booker. She did most of the talking. Your Office up five, hers down five.” Give everybody their own line for each of the three.
- **It never tells you what they'll do later.** The roll doesn't look at their aim, their plans, or if they've been asked to sell you. Somebody who's paid for you can still turn on you in November, as often as they do now. Nothing in the words or the face hints at it.
- The year's last page remembers it, in what it says about the partnership: “At Dry Fork, Colt paid the man for you.”

**They know what's at home.** Once in a partnership, after three rides, one line about your burden, in their own voice, on the page with the glove box. Ten people and six burdens, so sixty lines. Pills and drink are written straight: no jokes, and no amounts. Like this: “Is your dad eating?” says Ox. He's looking at the road.

## 3. July
It sags. Somebody going for the belt is in the title match on 44% of show 13s, and then on 22%, 16% and 15% of shows 16, 17 and 18. By show 16, Apollo has the belt in half of all years.

**Show 14.** Pin up Apollo's contract here, and not at show 16 (`visitor` in `story/kinds.js`). It says: “The booker pins up Apollo's contract. At Halloway he loses. If he's champion, whoever faces him is booked to take the belt.” Under it: “The last night's shot gets decided at Fallow Cross. The best two without a match for the belt wrestle for it.”
- From then until show 17, the board says who the two would be tonight, and where you are.
- It's true already that he always loses at Halloway. Don't change that.

**Show 17, Fallow Cross.** One match on the card is for the last shot.
- It's the two highest in line who are fit, haven't got the doctor's report against them, and aren't in the title match. Never Apollo. It goes on just before the main event. A call out waits.
- Ordinary rules, and the booker has a winner in mind, as ever. Whoever wins it, by whatever way, faces the champion at Halloway. If they had to cross the booker to do it, it costs what it always costs.
- It works like winning the battle royal does (`marks.royal`, `hasRoyal`), with its own mark and its own words. It still counts if the belt changes hands or is vacant.
- If the champion's already promised somebody the next shot, the promise stands, and there's no such match: “The last night's shot has been promised.” Nobody can ask for that promise on the night of the match.
- The scout's in the balcony that night as well. Results already saved keep what they had.
- Poster, board, road page, result and the copied summary all say what it's for.

**What it should do.** Somebody going for the belt is in the title match or that match on at least 40% of show 17s, up from 16%, and in the title match on at least 25% of show 18s. If it falls short, make asking the booker and calling somebody out count for a bit more in shows 14 to 16. Don't touch anything else.

## 4. January's cage
The tour already ends in a cage. The trouble is that nobody tells you until you're there.
- On show 4, the booker pins it up: “At Halloway, whoever's champion goes in the cage with whoever's first in line. A promised shot comes first.”
- On shows 4 and 5, the board says who it would be tonight, and what you'd need to be one of them. The road page after each of them says it in one line, in place of something less useful.
- It's only words. `book()` doesn't change. In 1,187 test years the one who got the cage was first in line in 92% of them, so check the other 8% and make sure that nothing on the page is untrue for them.

## 5. Burnout in two steps
Nothing happens until 65, and then everything does.

| Burnout | Called | Hall starts | Moves are | Microphone |
|---|---|---|---|---|
| 50 to 69 | Frayed | 2 quieter | 10% riskier | 5 points less sure |
| 70 and over | Careless | 5 quieter | 40% riskier | 20 points less sure |

- One function works out the step. `rules/kit.js`, `rules/match.js`, `rules/backstage.js` and `screens/play.js` all have their own 65 at the moment.
- The number at the top goes amber when you're frayed and red when you're careless, with the word on the page about you. Don't rely on the colour alone.
- Where you choose to sleep, say it if the night would take you over a line or back under one: “You'd wake up frayed.”
- Change the words about it in `story/start.js` and `screens/start.js`.
- The harm over a year should come out about the same as now.

## Checks: you do these, and you fix what fails
Claude reads the result afterwards and doesn't repair it. So it isn't finished until `node tools/check.js e3a79b4` says that everything passed. If something fails, fix it and run that part again. If you can't, leave it failing and say so.

`tools/check.js` does all of this, and ends with one line: everything passed, or what didn't.
1. `npm test`, `node tools/ui.js 1`, `node tools/ui.js 2 "" 375 667` and `node tools/pages.js`.
2. **Old saves.** It takes the old commit out of git into a temporary folder and runs `tools/saves.js` on it. Part-way matches, nights and tours are included.
3. **Nothing else moved.** With the new numbers set back to the old rules (no help from partners, no match for the last shot, Burnout at 65), it replays 200 old years, choice for choice. Every one ends the same.
4. **How hard it is.** 1,200 years each, before and after, on starts that you haven't used for tuning: going for the belt alone, going for it with a loyal partner, casual, and doing nothing. Before, it's about 56%, 60%, 21% and under 5%. None of them moves by more than 4 points. If one does, adjust the numbers in this job and nothing else, and say what you changed.
5. **How often.** Help from a partner, by kind. The match for the last shot, and who's in it. Title matches by show in July. Nights frayed and careless. Betrayals by a partner, before and after, which should be the same within luck.
6. **Repeats.** Read every page of 200 years. None of the new lines of story comes up twice in a year. Buttons, numbers and explanations of a rule can. He's complained about that three times.
7. **Fit to publish.** `art/sounds/list.json` is still `[]`. No sound or picture has been added. No keys, email addresses or real names. No code file is over 300 lines, apart from the ones that already were.
8. **What to update.** A list of every file that the page uses and that's different from the old commit, one to a line.

New tests go in `tests/` for every rule above. Include these: a partner with a receipt for you never helps; helping doesn't change what they do later, on the same start; the match for the last shot in each of its odd cases (promise, report, vacant belt, belt changing hands that night); the step for 49, 50, 69 and 70.

Look at every changed page yourself, at 390 by 844 and 375 by 667. Nothing spills, and the main button's on the screen.

Before you say that it's finished, merge the latest `claude/project-thread-zoc9u0` in, run the check once more, and put the report in `HANDOVER.md` in under forty lines. Bring `spec/1-rules.md` into line.
