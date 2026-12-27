# The next job

The owner has played a whole year, from January to midnight. This is everything that came out of it, and somebody to ride with. It’s one plan, in three parts, and it replaces every earlier version of this file.

- **Part one: what they ran into.** Receipts in the wrong place, crossing the booker for nothing, a line that never says why, and an ending that fizzles out.
- **Part two: the same car.** Somebody to ride with, who finds out what you’d rather they didn’t. Then one of you has to choose. It’s the biggest thing here.
- **Part three: more to be afraid of.** New Year’s Eve, debts, and towns that take a side.

Build it in this order. Each part has to be able to go into the owner’s game without the next. When a part’s finished and its checks pass, push it, and say so at the top of `HANDOVER.md`. If you have to stop, stop between two sections.

Read `AGENTS.md`, `HANDOVER.md` and `spec/1-rules.md` on `codex/chase` first. A year saved anywhere, in any tour, must carry on, and so must the book of past years. The figures here were measured on `codex/chase` with `spec/chase-fixes.patch` on it, unless it says otherwise.

What the owner has loved most is the fight over a finish: kicking out with the coins, at bad odds, getting pinned for two, and turning it round. Don’t touch the odds in the ring, or that wait, to make anything in here work.

## 0. Before you build
1. Make `codex/road` from `codex/chase`, and push it.
2. `git fetch origin claude/project-thread-zoc9u0`, then `git checkout FETCH_HEAD -- spec/5-plan.md spec/chase-fixes.patch`. Take the two files and don’t merge the branch, because its `HANDOVER.md` is older than yours.
3. `git apply spec/chase-fixes.patch`, commit it on its own, and delete the patch. It’s already in the owner’s game. All 139 tests pass with it. It has the lines for a receipt, a button that copies the whole year, the champion’s banner off the name, and Titan’s notes in plain words.
4. `rules/flow.js` is 323 lines and `rules/match.js` is 315. Move something out of each before you add to them.

# Part one: what they ran into

## 1. Receipts, where they’d really happen
The owner: “The receipts kind of don’t make sense with them randomly coming out at the start of the match and hurting you. After the match would make more sense I think? Or they do it backstage maybe? Or in the ring with you if they’re your match for the night.” They’re right on all three.

Now, `collect()` in `rules/chase.js` runs at the opening bell. About four times a year somebody who isn’t in your match walks out, hits one of you once, and goes home. Most of the time it’s you that’s hit, and it’s 14 Body before you’ve locked up, which spoils your odds at the end.

- **Nobody comes out at the opening bell. Ever.**
- **If they’re in the match with you, it’s in the match.** Somewhere in the first half, after you’ve got going, and not before. You both still carry on as booked. Nobody’s crossed the booker.
- **If they aren’t, it’s afterwards.** You’re back through the curtain, or by the car, and there they are. It’s one page, with their face, and what it’s for: “You told Chip about me.” It’s after your match, so it never touches the odds of the one you’ve just had. It’s tomorrow’s problem.
- **Between two of the others,** it’s a line in the results. It isn’t in your match.
- **The one exception was promised.** If you turn somebody down when they come to collect, they say that they won’t tell you which night. They can still turn up at the finish, where a run-in belongs. The line has to remind you who they are and what you said to them.
- **Not more than one a night,** wherever it comes from.

**You always get a say.** When you’re hit:
- **Take it.** It’s settled, and the boys saw.
- **Give one back.** In the ring, it’s a worse match and a sore morning for you both. Backstage, you’re both hurt, it isn’t settled, and it might be court.
- **Talk.** In the ring you say “Easy” in their ear, and it works if they respect you. Backstage you can pay, or owe them one, the way you already can when they ask.

**When it’s yours to give,** you choose where. If they’re your match, it’s in there, and you choose how hard: a stiff one settles it, and a proper one opens them up, and might hurt them for longer than you meant. If they aren’t, you wait for them afterwards.

**It’s the title of the game, so there should be plenty of it.** Three to five a year in your own matches, and two to four outside them, counting both ways. Real shots during a match happen about once a year now to somebody going for the belt.

- **Chip’s accidents** happen about once in two years. Decide afterwards if you’re owed for it, or if he didn’t mean it.
- New lines for all of it. The eight in `story/chase.js` for somebody who’s in the match will move over. The eight for somebody who isn’t won’t. Nobody should read the same one twice in a year.
- A match that was saved after the old kind of receipt still has to open.
- Receipts are part of what slows the leader down in autumn. Moving them to after the bell makes them weaker. Measure the chase again, and put the difference somewhere fair.

## 2. Crossing the booker costs something afterwards
The owner refused to lose in three title matches in one spring, won all three, finished on Office 0, and was champion every night of it. Then, as a babyface, they got themselves thrown out on purpose to keep the belt. Their words: “I kept getting a minus to office but it doesn’t go below zero so what did I have to lose?” In summer they turned heel and did it at the first two shows running. They won the year with ten nights. Six of those were a finish that they stole, or a chair. They’re right. There are three holes.

Measured over 800 years each, on the same starts. “The chair” means getting thrown out on purpose to keep the belt, whenever the referee is at least 80% likely to see it.

| | Wins now | Wins with the new rules, as I tried them |
|---|---|---|
| Never crosses him | 57% | 55% |
| Fights when the odds are 40% or better | 63% | 57% |
| The chair, and never fights | 63% | 58% |
| Both | 67% | 64% |

The second column has the enforcer, the rematch, one chair a tour, and 8 off Over. It doesn’t have the fine in it. An earlier copy of this file said 74% for fighting. That was from 100 years, and they were lucky ones.

Refusing also gets about a quarter of a star more than lying down, win or lose, and winning that way is worth 6 Over on top. Both are in the figures above. Leave them: a crowd does love a real fight.

The odds in the ring stay as they are. What’s missing is the next night.

**The enforcer**
- That’s the owner’s name for him. It’s a job, in lower case, and never anybody’s ring name: a real wrestler was billed that way.
- Win a title match that you were booked to lose, and at the next one you defend against the enforcer. He’s one of the hard ones, Ox, Rev, the Matron or Dutch, and never your partner. He’s booked to win. The poster says “Sent by the office”.
- **It has to be fair. The owner asked.** So:
  - You’re told before you do it. The first time in a tour that you’re champion and booked to lose, the booker says what he’ll do about it.
  - He can be beaten. My first try gave you 9%, which isn’t a match. Aim for about 40% in the middle, and 30 to 55 most of the time. I got there by not counting your earlier refusals against you, and adding 12. The odds are on the button, as ever.
  - Beat him, and that’s the end of it. Nobody else is sent for the rest of the tour.
  - Lose one clean, when you’re told to, and he’s called off.
- The last night of a tour, a promised shot, and a night when the belt isn’t on the line all come first. Then he’s at the show after.

**Thrown out on purpose**
- The champion still keeps the belt. That’s real, and it stays. New Year’s Eve is the exception, as it is now.
- **A babyface who does it loses fans.** Today it costs the same as it does for a heel. Take about 8 off Over, say so on the button, and let the crowd say so. For a heel it’s a night’s work, and they don’t lose any extra.
- **The next title match is a rematch, with no disqualification,** against whoever you did it to. A promised shot or the enforcer goes first. The booker says so that night, and the poster says it too.
- **Once in a tour.** After that he’s told every referee, and the button’s gone, with a line to say why. Without this it’s the safest way to be champion. Norris sees a chair every time.

**Office at nothing**
- You can’t lose what you haven’t got, so he takes it out of your envelope. Whatever Office couldn’t be taken off you costs $4 a point, on top of the half that he docks already. It never takes more than what’s in the envelope. I haven’t tried this one, so check that it’s noticed and doesn’t ruin anybody.
- Say it before you choose, once Office is too low to cover it. Show it as its own line in the envelope.

All of it’s the same for anybody who does it, and not only for you.

**Aim for:** never crossing him, fighting, or the chair within 6 points of each other, and both together within 10. Stealing one should still be the best story of the year. The owner has seen all of this, and wants it in.

## 3. Four lines, and what’s in the way
The page before a show has 6 to 10 lines on it, and folds away what doesn’t fit. **Four at most, and no fold.** In this order: anything red; what’s different about your match tonight; the belt or the race; one thing about the town or the referee. Everything else is on the Board already, or goes there. Nothing that could cost somebody the belt may be on the Board only.

**Say what’s in the way.** In summer the owner lost the belt to Apollo at Port Calder, won their next three matches, and never got near it again. The game was doing what it’s meant to. They’d crossed the booker twice that tour and Office was on the floor. In 160 test tours like that one, 18 got another title match before the end. For somebody who’d never crossed him, it was 127 in 166. But nothing told them.

- **When you’re in the bottom half of the line, give the biggest thing holding you there.** About half the time now, the reason on the board is a good one: “Is owed a return match”, next to ninth. The town page only says “You’re ninth in line for the belt.”
- Say it in words, and say what would help: the booker hasn’t forgiven you, you’ve had a go already, you’ve been losing, the crowd’s gone off you. In the top half, keep the good reasons.
- It’s one of the four lines when you’re not in the title match. It isn’t a fifth.

**And when the year’s as good as won, say so.** They went into autumn on nine nights, with Vic next on three and six shows left. Only Vic could catch them, by being champion after all six, and nothing said that.
- With three or fewer who can still catch the leader, name them, and say what the nearest one needs. Do it for whoever’s leading, and not only for you.
- A lead of five or more at the end of summer happened in about one test year in 100. A good player will do it more often. Leave them their great year. Don’t change how the year’s won, and don’t make the last nights worth more.
- **Give them something else to go for: the record.** It’s twelve nights in a year, it’s Vic’s, and it’s been on the office wall since 1969. Two test years in 400 reached it. Put it with the race once somebody’s on eight, and in the book of past years. Beat it, and the record’s yours. It changes nothing else.

## 4. The end of the year
The owner: “The end of year wrap up does need improving.” Twenty-four shows, and it goes: who has the belt, a table, Titan, your aim, page after page of lists, and then a heading and two buttons. The tours before it have a better last page than the year does.

What it should be, one tap each, and **eight pages at the very most:**

1. **Midnight.** Who has the belt. It’s good. Leave it.
2. **The nights.** The table, and above it the belt’s whole year on one strip: 24 small squares, with a gap between tours, and each one showing who had it. Yours stand out. Tap one for the town, and what happened. If it was level, say who had it last.
3. **Titan.** As it is now, with the patch on.
4. **Home.** What you came for, all four tours of it and not only autumn’s, and how it stands at home. Only autumn’s is in the save now, so write each one down as its tour ends. In a year that’s already going, show the ones you’ve got.
5. **The year you had.** Four to six things that happened, picked from the save, each with a face and one or two dry sentences. This is the page to get right. Choose from:
   - the first night that you had the belt, and the longest that you kept it;
   - your best match, and who you had it with;
   - a finish that you stole, or one that was stolen from you, with the odds, once you’re saving them;
   - the worst thing somebody did to you, and if you ever found out;
   - your worst lie, and if anybody ever found out;
   - what the debt did;
   - who you rode with, and how it ended, once part two’s built.

   Pick the ones that mattered most this year. Two different years should give you two different pages. If nothing happened, leave it out. The narrator never makes anything up.
6. **Everybody else.** One page, not four: what each of them came for in autumn, and if they got it, in a table like the one at the end of the other tours. Under it, who kept their word to you and who didn’t, the worst three, and the rest folded away.
7. **New Year’s Day.** How you did, in the big letters. Your numbers in January, next to your numbers now. The record, if you’re near it or past it. Then “Copy this year”, “Start another year” and “Past years”. The caretaker’s line stays.

**And the last night needs the winner in it.** The owner had won the year by the end of November, and spent New Year’s Eve in the match before the main event, while Chip took the belt off Dutch. In 82 test years that you’d already won, you were in the last title match in 38.
- **Once nobody can catch the leader, the leader’s in the main event on New Year’s Eve,** whoever they are, as long as they can stand and the doctor’s passed them. If they’re the champion, they defend it. If they aren’t, they’re the challenger. Who’s been crossing the booker doesn’t matter for this one. “I don’t have to like you,” he says. “They’ve bought the tickets.”
- Somebody who won the place at Kettle Point keeps it. So does somebody who was promised a shot. Then the leader’s in the match before, as now.
- It can’t change who wins the year. It can change who has the belt at midnight, and the record.
- **While the year’s still open, leave it as it is.** The leader’s in that match about half the time, and the ones chasing them get the first look. That’s what keeps it open.

- “Copy this year” is in the patch: `yearText()` in `story/copy.js`. Add page 5 to it.
- Somebody who won the year should feel it. Use the crowd, the bell and the picture with the belt. Somebody who didn’t gets their year as well: it’s the same page 5.
- A year that was saved on any of the old pages still gets to the end.

**The book of past years.** Each finished year keeps the winner, your nights, your debt, your aim, Titan and your best match. Keep page 5 as well, folded away under the year. At the top, the record, and the eight aims that you can be given, ticked if you’ve ever managed one. It unlocks nothing. Years that are already in the book haven’t got these, and they still have to open: leave the line out.

# Part two: the same car

## 5. A partner on the road
You choose a car every night, liking goes up by one, and by the next night it’s forgotten. Over a year you ride with whoever you ride with most about five or six times in twenty.

- **How it starts.** Once you’ve ridden with somebody twice in a tour, and they don’t dislike you, one of you suggests keeping it going. It’s a page on the road, with a yes and a no. One partner at a time. They come back after a break unless one of you has ended it.
- **They’ve got partners too.** Two or three pairs among the others, with reasons that fit. You can see who rides with whom. It’s kept as pairs of seats, so that later a partner can be one of the owner’s friends.
- **What it’s good for.** Half the petrol, half the motel, and an easier night. They’ll vote for you in court. They’ll stand with you, more likely than anybody else would. They tell you what they’ve heard, and from a partner it’s true.
- **What it costs.** Their trouble’s yours. Somebody with a receipt for one of you can take it out on the other. If you’re on opposite sides, every night in that car is another chance of being seen. Riding with somebody else is allowed, and your partner knows by the morning.
- **It’s one choice, on the page that’s already there.** Your partner’s at the top: “Same car?” Nobody has to look after a new score. Backstage, their face says that they ride with you. No new button.

### What they find out
**You learn something about each other every few nights, and all of it’s true in the save.** What you came for. Where you’re really hurt. The pills in the glove box. Whoever you lied to, and haven’t been caught by. Who you’ve been running down to the booker. The two of you find out at about the same rate. A page called “In the glove box” says what each of you knows about the other. It’s never a guess.

Each thing can be used once, by either of you, the way that Mrs Lamb’s papers are (`rules/dirt.js`): tell the booker, tell the doctor, tell the person it’s about. Use the same code. **Using one ends it.** They’ll know that it was you, because nobody else could have.

### Who they are in a car
Ten people can be a partner. Not Apollo, who has his own car and goes home in July. Give each of them three pages of their own: the first week, the one where they tell you something, and the one after you’ve told them something. Then six or so that anybody can have. These are where to start. Check each against `story/` before you use it, and change it if it doesn’t fit what’s there.

- **Vic.** His wife has written his retirement speech. He’s found it, and read it, and put it back.
- **Silk** can’t sleep with the light off.
- **Colt** has a ticket stub with your name on it, from years before he met you.
- **Birdie** has written down everything that you’ve promised since January. She offers to read it out.
- **Ox** posts half his wage to a man he hurt once.
- **El Presidente** posts a letter from every town, and says that he can’t discuss it. The mask stays on, and nobody asks. Nobody finds out who he is, here or anywhere.
- **Rev** wants to know if you’d come to his funeral, and who else you think would.
- **Dutch** laughs because it’s quiet otherwise.
- **The Matron** can tell what’s really wrong with you from the way you get out of the car. She’s waiting for you to say it.
- **Chip** wanted to be a vet. Nobody asked him.

**The police stop.** Once, with a partner, on a night when there’s something in the glove box. It’s theirs, or it’s yours, from the save. Say that it’s yours and miss a show. Say that it’s theirs. Or say nothing, with the odds shown. If it’s yours, they get the same choice, and you have to watch them make it. Written straight: no jokes and no amounts.

## 6. One of you has to choose
This is what the partner’s for. It’s the story that the owner wants to tell afterwards: somebody that you rode with for weeks, and what one of you did.

- **It’s always worth thinking about.** Each thing you know has a price that you can see: a place in the line, a shot, a debt paid, somebody’s Office. It should be worth most when you like them most and you’re both near the belt.
- **The booker asks.** He already wants somebody to turn on their closest friend. If you’ve got a partner, that’s who he means. Half the time he asks them and not you.
- **They decide too,** by who they are, what they came for, what you’ve done to them, and who’s in front. It’s settled before the show, like any other plan. Some of them would never do it. Say which ones you’ve made that way in `HANDOVER.md`, and nowhere in the game.
- **You can see it coming, if you look.** They leave true things behind them: they were in with the booker, they’ve asked for their own room, they paid you back early. All of those happen for innocent reasons too. Nothing on the page is false, and their face never gives it away.
- **You can ask them.** They might lie. What they say is in quotation marks, and nothing around it says that it’s true.
- **Fallow Cross, Friday 30 November.** Show 22 has nothing of its own. If you’ve still got a partner, you’re in the ring with them that night. It’s for the belt if either of you is the champion and you’re both free to be. The night before, in the car, you agree how it ends. Then either of you can keep to it or not. Use the promises and the count that are there already. If somebody has already been promised that title match, they keep it, and yours goes on before it.
- **When it’s over, it’s over.** Whoever was turned on has the biggest receipt in the game, and the whole room knows. Nobody else offers you a regular seat for the rest of that tour. If it’s you that was left, somebody unexpected offers you a lift.
- **If neither of you ever does it,** that’s a good ending as well, and it should be a rare one. Say it on the page about the year you had: who you rode with, how far, what they knew, and that they never said it.

**Aim for,** over 400 years each: never having a partner, always loyal, and always the one who turns all win the year within 8 points of each other. A partner turns on somebody who treats them well in 15% to 25% of years, and on somebody who doesn’t in 40% to 60%.

# Part three: more to be afraid of

## 7. New Year’s Eve cuts both ways
The belt can go on a count out or a disqualification that night, and the board has said so since November. But nobody you wrestle ever tries it, so in your own match the rule can only hurt you.

- **Two old tricks, for either side.** Hand the champion a chair, fall over, and let Norris turn round. Or hold the champion’s foot from under the ring until ten. You can do both to a champion, with the odds on the button. They can do both to you.
- **You can find out.** It’s a plan, made before the show. Hang Out, a partner, or the referee can tell you.
- **You can stop it.** Tell Norris before the bell, and he watches for that one. Or stay off the floor, for less noise.
- The count to ten gets the same wait as two does. Nothing before it gives it away.

## 8. A debt should frighten somebody who’s winning
Somebody going for the belt got **one warning in 220 years.** Somebody muddling through got one in 20 of 120. I tried putting the price up by a third for every night with the belt, up to 80% more. It gave two warnings in 60 years. Money won’t do it, because by summer they’ve got it.

**So once a tour, from spring, whoever you owe wants something that money won’t fix.** You hear about it one show ahead. Two or three choices, and every one of them costs you something that you’d miss.

- **Pills.** He’s heard who’s booked to win on Saturday. He’d like it to be somebody else. If you’re booked to win, he wants you to lose.
- **The ex.** There’s a hearing, on the afternoon of a show that matters. Go, and get there late with time for one thing. Or send the solicitor’s card, and lose what the card was for.
- **Family.** Nell’s in something at school. It’s the only night that it’s on.
- **Drink.** He’s one short behind the bar tonight. It’s straight, there’s no joke in it, and saying no has a price.
- **Parents.** The ward has rung. You could be there by the morning, if you drove all night.
- **In love with the business.** The school’s best student is on tomorrow’s card, against you. He’d like you to make her look good.

Missing it isn’t the end. Missing it twice in a year is what the warning’s for. **Aim for:** it changes somebody’s plans in most years, for every debt. Win rates for the six are within 12 points of each other. Now they run from 43% for drink to 70% for parents, with 37 years of each.

## 9. Towns that take a side
Being a babyface or a heel changes dirty tricks, and who you can be seen with. It doesn’t change where you are.

- **Port Calder and Dry Fork like a heel. The Lakes and Kettle Point like a babyface.** Fallow Cross and Halloway go by what you did there last, which the game already remembers.
- The right side starts louder. The wrong side starts quieter, and gets something that only the wrong side gets: a babyface in Port Calder can win them over, and a heel at the Lakes can empty the place.
- One thing in each town that isn’t in the ring: a free supper, or somebody waiting by your car.
- The Board shows it for the whole tour, so that being asked to turn is something to work out.

## Check before you say it’s done
Do whatever applies at the end of each part, and all of it at the very end.

- `npm test`, `node tools/ui.js 3`, and `node tools/ui.js 2 "" 375 667`. A test for each real rule in here. One that a partner’s page says the same thing whether or not they’re about to turn. One that everything in the glove box is true in the save.
- Saves made by `codex/chase` with the patch on, from every kind of page in all four tours, play on to the end of the year. A year that’s already in autumn can still find a partner, if there’s time.
- The figures in `HANDOVER.md` again, over 400 years each at least: 100 gave me an answer that was 11 points out. **The chase has to stay open:** settled before show 19 under 12%, before New Year’s Eve under 40%, and in the title match in autumn 45% or more for somebody going for the belt. Doing nothing wins about 5% on my starts. Get it under 3% if you can.
- Every new page at 390 by 844. The champion’s banner doesn’t cover anything, on any poster.
- Whoever’s already won the year is in the last main event, unless somebody was promised it or they can’t stand.
- Read five whole endings: won easily, won on the last night, lost by one, lost by miles, and nothing happened.
- Read ten whole partnerships from the first ride to the last page: three that hold, four where they turn, three where you do. Nothing repeated. Nothing given away.
- `HANDOVER.md` and `spec/1-rules.md` are true, and this file’s cut down to whatever’s left.

## Leave alone
The odds and the wait in the ring. The noise bars. Hurting somebody on purpose before the show. How the year’s won. What’s in Titan’s notebook. Playing with friends, and anything on `antigravity/post-office`. The match types saved for year 2. No new pictures: use the ones that are there, and list what you’d like in `HANDOVER.md`.
