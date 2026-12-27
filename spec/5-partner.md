# The same car

Somebody to ride with, who finds out what you’d rather they didn’t. Then one of you has to choose. After that, eight fixes.

Read `AGENTS.md`, `HANDOVER.md` and `spec/1-rules.md` on `codex/chase` first. A year saved anywhere, in any tour, must carry on, and so must the record of past years. Every figure here was measured on `codex/chase` with `spec/chase-fixes.patch` on it, unless it says otherwise.

**The owner is still playing. They may add to this file before you start, so fetch it again first.** What they’ve loved most so far is the fight over a finish: spring ended with them kicking out with the coins, at bad odds, getting pinned for two, and turning it round. Don’t touch the odds in the ring, or that wait, to make anything in here work.

## 0. Before you build
1. Make `codex/partner` from `codex/chase`, and push it.
2. `git fetch origin claude/project-thread-zoc9u0`, then `git checkout FETCH_HEAD -- spec/5-partner.md spec/chase-fixes.patch`. Take the two files and don’t merge the branch, because its `HANDOVER.md` is older than yours.
3. `git apply spec/chase-fixes.patch`, commit it on its own, and delete the patch. It’s already in the owner’s game. All 138 tests pass with it.
4. `rules/flow.js` is 323 lines and `rules/match.js` is 315. Move something out of each before you add to them.

The parts are in the order that matters. If you have to stop early, stop between two of them.

## 1. A partner on the road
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

## 2. One of you has to choose
This is what the partner’s for. It’s the story that the owner wants to tell afterwards: somebody that you rode with for weeks, and what one of you did.

- **It’s always worth thinking about.** Each thing you know has a price that you can see: a place in the line, a shot, a debt paid, somebody’s Office. It should be worth most when you like them most and you’re both near the belt.
- **The booker asks.** He already wants somebody to turn on their closest friend. If you’ve got a partner, that’s who he means. Half the time he asks them and not you.
- **They decide too,** by who they are, what they came for, what you’ve done to them, and who’s in front. It’s settled before the show, like any other plan. Some of them would never do it. Say which ones you’ve made that way in `HANDOVER.md`, and nowhere in the game.
- **You can see it coming, if you look.** They leave true things behind them: they were in with the booker, they’ve asked for their own room, they paid you back early. All of those happen for innocent reasons too. Nothing on the page is false, and their face never gives it away.
- **You can ask them.** They might lie. What they say is in quotation marks, and nothing around it says that it’s true.
- **Fallow Cross, Friday 30 November.** Show 22 has nothing of its own. If you’ve still got a partner, you’re in the ring with them that night. It’s for the belt if either of you is the champion and you’re both free to be. The night before, in the car, you agree how it ends. Then either of you can keep to it or not. Use the promises and the count that are there. If somebody has already been promised that title match, they keep it, and yours goes on before it.
- **When it’s over, it’s over.** Whoever was turned on has the biggest receipt in the game, and the whole room knows. Nobody else offers you a regular seat for the rest of that tour. If it’s you that was left, somebody unexpected offers you a lift.
- **If neither of you ever does it,** that’s a good ending as well, and it should be a rare one. Say it on the last pages: who you rode with, how far, what they knew, and that they never said it.

**Aim for,** over 200 years each: never having a partner, always loyal, and always the one who turns all win the year within 8 points of each other. A partner turns on somebody who treats them well in 15% to 25% of years, and on somebody who doesn’t in 40% to 60%.

## 3. Crossing the booker costs something afterwards
The owner refused to lose in three title matches in one spring, won all three, finished on Office 0, and was champion every night of it. Then, as a babyface, they got themselves thrown out on purpose to keep the belt. Their words: “I kept getting a minus to office but it doesn’t go below zero so what did I have to lose?” In summer they turned heel and did it at the first two shows running. They’re right. There are three holes.

Measured over 800 years each, on the same starts. “The chair” means getting thrown out on purpose to keep the belt, whenever the referee is at least 80% likely to see it.

| | Wins now | Wins with the new rules, as I tried them |
|---|---|---|
| Never crosses him | 57% | 55% |
| Fights when the odds are 40% or better | 63% | 57% |
| The chair, and never fights | 63% | 58% |
| Both | 67% | 64% |

The second column has the enforcer, the rematch, one chair a tour, and 8 off Over. It doesn’t have the fine in it. An earlier copy of this file said 74% for fighting. That was from 100 years, and they were lucky ones.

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

**Aim for:** never crossing him, fighting, or the chair within 6 points of each other, and both together within 10. Stealing one should still be the best story of the year. The name and the idea of the enforcer are the owner’s to change. So are the fans, the rematch, once a tour and the fine: they’ve heard about most of these, and haven’t agreed them.

## 4. New Year’s Eve cuts both ways
The belt can go on a count out or a disqualification that night, and the board has said so since November. But nobody you wrestle ever tries it, so in your own match the rule can only hurt you.

- **Two old tricks, for either side.** Hand the champion a chair, fall over, and let Norris turn round. Or hold the champion’s foot from under the ring until ten. You can do both to a champion, with the odds on the button. They can do both to you.
- **You can find out.** It’s a plan, made before the show. Hang Out, a partner, or the referee can tell you.
- **You can stop it.** Tell Norris before the bell, and he watches for that one. Or stay off the floor, for less noise.
- The count to ten gets the same wait as two does. Nothing before it gives it away.

## 5. A debt should frighten somebody who’s winning
Somebody going for the belt got **one warning in 220 years.** Somebody muddling through got one in 20 of 120. I tried putting the price up by a third for every night with the belt, up to 80% more. It gave two warnings in 60 years. Money won’t do it, because by summer they’ve got it.

**So once a tour, from spring, whoever you owe wants something that money won’t fix.** You hear about it one show ahead. Two or three choices, and every one of them costs you something that you’d miss.

- **Pills.** He’s heard who’s booked to win on Saturday. He’d like it to be somebody else. If you’re booked to win, he wants you to lose.
- **The ex.** There’s a hearing, on the afternoon of a show that matters. Go, and get there late with time for one thing. Or send the solicitor’s card, and lose what the card was for.
- **Family.** Nell’s in something at school. It’s the only night that it’s on.
- **Drink.** He’s one short behind the bar tonight. It’s straight, there’s no joke in it, and saying no has a price.
- **Parents.** The ward has rung. You could be there by the morning, if you drove all night.
- **In love with the business.** The school’s best student is on tomorrow’s card, against you. He’d like you to make her look good.

Missing it isn’t the end. Missing it twice in a year is what the warning’s for. **Aim for:** it changes somebody’s plans in most years, for every debt. Win rates for the six are within 12 points of each other. Now they run from 43% for drink to 70% for parents, with 37 years of each.

## 6. Real shots, more often, and you get a say
Somebody with a receipt can already hit you for real in the first half of a match, and you both carry on as booked. It happens about once a year to somebody going for the belt, and twice to somebody muddling through. It’s the title of the game, so there should be more of it.

- **Three to five a year in your own matches,** counting both ways.
- **When you’re hit, you choose.** Take it, and it’s settled, and the boys saw. Give one back now, and it’s a worse match and a sore morning for you both. Or say “Easy” in their ear, which works if they respect you.
- **When it’s yours to give,** choose how hard. A stiff one settles it. A proper one opens them up, and might hurt them for longer than you meant.
- **Chip’s accidents** happen about once in two years. Decide afterwards if you’re owed for it, or if he didn’t mean it.
- You still lie down, or they do. Nobody’s crossed the booker.
- New lines for all of it. Nobody should read the same one twice in a year.

## 7. Four lines before you go in
The page before a show has 6 to 10 lines on it, and folds away what doesn’t fit. **Four at most, and no fold.** In this order: anything red; what’s different about your match tonight; the belt or the race; one thing about the town or the referee. Everything else is on the Board already, or goes there. Nothing that could cost somebody the belt may be on the Board only.

## 8. Towns that take a side
Being a babyface or a heel changes dirty tricks, and who you can be seen with. It doesn’t change where you are.

- **Port Calder and Dry Fork like a heel. The Lakes and Kettle Point like a babyface.** Fallow Cross and Halloway go by what you did there last, which the game already remembers.
- The right side starts louder. The wrong side starts quieter, and gets something that only the wrong side gets: a babyface in Port Calder can win them over, and a heel at the Lakes can empty the place.
- One thing in each town that isn’t in the ring: a free supper, or somebody waiting by your car.
- The Board shows it for the whole tour, so that being asked to turn is something to work out.

## 9. The book of past years
Each finished year keeps the winner, your nights, your debt, your aim, Titan and your best match. Add:

- the biggest double-cross, and who did it;
- the worst lie, and if anybody ever found out;
- what the debt did to you;
- who you rode with, and how it ended.

At the top, the eight aims that you can be given, ticked if you’ve ever managed one. You get four in a year, so write each one down as its tour ends. It unlocks nothing. Years that are already in the book haven’t got these, and they still have to open: leave the line out.

## 10. Say what’s in the way
In summer the owner lost the belt to Apollo at Port Calder, won their next three matches, and never got near it again. The game was doing what it’s meant to. They’d crossed the booker twice that tour and Office was on the floor. In 160 test tours like that one, 18 got another title match before the end. For somebody who’d never crossed him, it was 127 in 166. But nothing told them.

- **When you’re in the bottom half of the line, give the biggest thing holding you there.** About half the time now, the reason on the board is a good one: “Is owed a return match”, next to ninth. The town page only says “You’re ninth in line for the belt.”
- Say it in words, and say what would help: the booker hasn’t forgiven you, you’ve had a go already, you’ve been losing, the crowd’s gone off you. In the top half, keep the good reasons.
- It’s one of the four lines on the town page when you’re not in the title match. It isn’t a fifth.

**And when the year’s as good as won, say so.** They went into autumn on nine nights, with Vic next on three and six shows left. Only Vic can catch them, by winning all six and having the belt at midnight. The page says “You’re leading the year by six nights, and you haven’t got the belt.”
- With three or fewer who can still catch the leader, name them, and say what the nearest one needs. Do it for whoever’s leading, and not only for you.
- A lead of five or more at the end of summer happened in about one test year in 100. A good player will do it more often. Leave them their great year. Don’t change how the year’s won, and don’t make the last nights worth more.
- **Give them something else to go for: the record.** It’s twelve nights in a year, it’s Vic’s, and it’s been on the office wall since 1969. Two test years in 400 reached it. Put it with the race once somebody’s on eight, and in the book of past years if you beat it. After that, the record’s yours. It’s only there to be beaten, and it changes nothing. The owner hasn’t agreed this, so it’s theirs to change.

## Check before you say it’s done
- `npm test`, `node tools/ui.js 3`, and `node tools/ui.js 2 "" 375 667`. A test for each real rule in here. One that a partner’s page says the same thing whether or not they’re about to turn. One that everything in the glove box is true in the save.
- Saves made by `codex/chase` with the patch on, from every kind of page in all four tours, play on to the end of the year. A year that’s already in autumn can still find a partner, if there’s time.
- The figures in `HANDOVER.md` again, over 400 years each at least: 100 gave me an answer that was 11 points out. **The chase has to stay open:** settled before show 19 under 12%, before New Year’s Eve under 40%, and in the title match in autumn 45% or more for somebody going for the belt. Doing nothing wins about 5% on my starts. Get it under 3% if you can.
- Every new page at 390 by 844.
- Read ten whole partnerships from the first ride to the last page: three that hold, four where they turn, three where you do. Nothing repeated. Nothing given away.
- `HANDOVER.md` and `spec/1-rules.md` are true, and this file’s cut down to whatever’s left.

## Leave alone
The odds and the wait in the ring. The noise bars. Hurting somebody on purpose before the show. How the year’s won. Playing with friends, and anything on `antigravity/post-office`. The match types saved for year 2. No new pictures: use the ones that are there, and list what you’d like in `HANDOVER.md`.
