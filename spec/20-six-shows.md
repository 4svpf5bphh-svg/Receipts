# Six shows with your mates: the rules

The solo game’s finished. This is the first version of playing it with friends: one tour, six shows, one belt, and whoever’s been champion for the most nights wins. The owner has read the plan and said yes to it, on 29 December.

**In this job, nothing goes online.** The owner tries it alone first, in the game that’s there now, with the computer playing the mates. But every choice goes through the same door that a friend’s phone will use later. How that’s built, and the checks, are in `spec/21-six-shows-build.md`.

These are settled. Don’t change them:
- Three people. It has to work with two or four as well.
- Two visits a show.
- Every match is planned beforehand, against anybody. Nobody picks moves live.
- You can only lie down when you’re booked to win as part of a deal, or for a favour that you owe. From the fourth show, never for whoever’s in front.
- The winner’s always one of the people. A computer wrestler can hold the belt and get in the way.

"A person" below is anybody in a person’s seat, even if the computer’s playing them for now. "A computer wrestler" is one of the five.

## 1. The way in
After "Tap to start" there are two buttons, and nothing else:
- **Single player.** Under it, where your year is ("Winter, show 3 of 6, Dry Fork"), or that you haven’t started one. It opens the title page as it is today: carry on, a new year, past years, how it works and the sound. A year that’s under way carries on from exactly where it was.
- **Multiplayer.** Under it, "Six shows, one belt", or where your six shows are. It opens a page with: carry on (if there’s one under way), start six shows, how it works, and back. It says plainly: "For now, the computer plays your mates."

The two never touch each other. Starting one never ends the other. Starting new six shows over a set that’s under way asks first.

Starting: how many of you (two, three or four, with three picked), babyface or heel, why you need the money, a face and a name. Those pages are there already, so use them. The mates get a face, a name, a side and a reason of their own.

The computer’s mates come from this list, leaving out the face that you’ve picked: Walt Pickering (`you1`), Dora Flint (`you4`), Gil Rooker (`you7`), Moth Delaney (`you8`). Wherever they’re first shown, it says that the computer’s playing them.

**Not in this version:** the secret aim. The belt’s enough to be going on with.

## 2. Who’s there
There are always eight, so there are always four matches. Vic, Silk, Ox, Dutch and El Presidente are the five. With two people, Birdie comes as well. With four, Dutch stays at home. Vic starts as champion.

People start level: the numbers in `start`, in `rules/table.js`. Towns, referees and dates are the six shows of the solo winter, with the cage at Halloway.

**What everybody can see:** the card and the reasons for it, results, who has the belt, nights, everybody’s Over and place in line, who’s hurt, court, and what went for how much at Mrs Lamb’s. **What’s yours alone:** your Office, Word, Body, Burnout, money and debts, what you’ve been offered, what you said, and what you planned. Nobody’s face changes because of a secret.

## 3. The first visit: before the doors
1. **Last night’s show**, played back (section 6). Not on the first night.
2. **Tonight’s card.** Who you’ve got, who’s meant to win, the referee and the town. Then the title match, who’s booked to win it, and why he picked them.
3. **Three things.** The four buttons, the booker, the microphone and the referee, as now. Against a computer wrestler, you get your answer there and then. To a mate, it goes in an envelope.
4. **Mrs Lamb’s tin**, from the second show. It doesn’t cost a thing.
5. "That’s me." After that, the visit’s shut.

Once you’ve done a thing, it’s done. Shutting the page and opening it again gives the same answers and the same choices left.

### What you can put in an envelope
One envelope a night to each mate. Each costs one of your three things. First pick what you want, then what you give for it.

| Button | What you can ask a mate for |
|---|---|
| Talk Business | Stay down tonight, as booked. Lie down for me (they’re booked to beat you). Kick out tonight (they’re booked to lose to somebody else). A shot at the belt at the next show (they’re champion) |
| Money & Favours | Lend me $10, $20 or $30. Your vote in court, and which way. What I owe you, paid back. The favour that you owe me |
| Hang Out | Ride with me tonight. Or, if they’re your opponent, work it with me: take it easy, work the crowd or go all out |

Never more than four on a page, and never one that can’t happen tonight.

**What you give:** nothing, $10, $20 or $30, or a favour that they can call in later. The money leaves your pocket when the envelope’s sealed. If they say no, or don’t answer, you get it back. If they say yes, it’s theirs, whatever they do afterwards.

Calling in a favour is the one thing that they can’t say no to. They can still say yes and not mean it. If you ask somebody to lie down and it’s against the rule in section 7, the row isn’t there.

**Stir It Up** is once a night and doesn’t cost a thing. Tell a mate or a computer wrestler something about somebody else. It’s either true, and you found it out, or you’ve made it up. Three made-up stories to pick from at most: they’re going to kick out on you tonight, they’ve been to the booker about you, somebody’s paying them to beat you.
- A mate just reads it: "Kev says that Daz has been to the booker about you." Nothing says if it’s true. What they do about it is up to them.
- A computer wrestler believes it or doesn’t (use the numbers in `STIR`), and does what they always do. Vic asks to their face: whoever it’s about is told who’s been talking. Silk and El Presidente go to the booker: 8 off that person’s Office. Ox, Dutch and Birdie hold a receipt for them.

### Computer wrestlers
The solo rules for what they agree to, but they ask for more: put 8 on every price in `ASK` when a person’s asking. They’ll still deal, lend and lie. Their word’s as good as it’s always been, by `loyal`. Each of them would lend to one person tonight at most, and a computer champion would promise the next shot to one person at most. Who that is gets drawn before the doors open, so you still get a straight answer there and then.

### Things that two people could both want
Your answer to these comes at the start of the second visit, once everybody’s in: a change of finish, the referee, and a word with the booker about the next shot. The page says so before you spend the thing: "He’ll tell you before the bell." A finish changes at most once a night. If two people get a yes on the same match, one draw settles it.

## 4. The second visit: before the bell
1. **What’s changed.** If the finish of a match has changed, everybody sees it. It doesn’t say who asked.
2. **Your envelopes**, one at a time. Yes. No. Or "Say yes, and don’t mean it". The one who sent it is told the same thing either way.
   - Mean it, and your plan’s filled in to match. Don’t mean it, and your plan’s your own.
   - A loan, paying somebody back and a ride happen there and then, so those are yes or no.
   - You can’t say yes and mean it to two things that can’t both happen. The second one offers no, and yes without meaning it.
   - Nobody’s sent you anything? One of the five has something to say instead. At most one.
3. **Court**, if there is one (section 8).
4. **Your match** (section 5).
5. **Tonight.** Where you sleep, and whose car. If a bill’s due and you might not have the money, what you’ll do about it: pay part, ask the booker or say that you haven’t got it.
6. "Ring the bell."

You can go back and change any of these until you ring it. The page gives you everything that you’ve chosen, on one screen, before you do.

## 5. Your plan for the match
Four choices, one to a page or all on one, whichever’s quicker to use. Numbers go in `mates/table.js`. These are where to start: tune them to the checks.

**How you’ll work it**

| | What it takes out of you | Stars |
|---|---|---|
| Take it easy | 0.6 of the wear | Half a star less |
| Work the crowd | The usual | |
| Go all out | 1.4 times the wear, and twice the chance of getting hurt | Up to a star more |

If the two of you agreed one and you both stick to it, it’s half a star better and 10% less wear. Break it and you’re 10 up if it turns into a real fight. They get a receipt, and there’s a case in court.

**How rough**
- **Clean.**
- **Stiff.** Takes 8 off their Body. If you had a receipt for them, that’s it settled. If you didn’t, they’ve got one for you.
- **Something dirty.** 6 up in a real fight. A heel gets 3 Over and a babyface loses 4. If the referee sees it (the `dq` on the trick, and tonight’s referee, as solo), it costs 4 Office. Nobody’s thrown out for it, or a champion could keep the belt that way.

**The finish.** Only what’s true for you tonight:
- Booked to lose: stay down. Kick out and fight for it, with the odds on the button. If you’re champion, the chair, once a tour, by the solo rules.
- Booked to win: take it. Or lie down, but only when section 7 lets you.

The odds are what they’d be if the other one fights back in the ordinary way, and the button says so: "About 45%, if they fight fair." A person’s hidden plan never changes the number that you’re shown. That would give it away.

**If they cross you.** That’s kicking out on you, breaking what you agreed, or being rough when you weren’t. One answer:
- **Hit back for real.** 8 up in the fight. It takes 6 off both of you, there’s a 12% chance that they’re hurt, and it costs you 3 Word.
- **Fight for the finish.** The ordinary way.
- **Take it, and keep the receipt.** 6 down in the fight, and 3 Word up. Their case goes to court for certain.

A computer wrestler has a plan too, from who they are: `loyal`, `shoot`, `tough`, and what they hold against you. It’s settled before your odds are shown and it isn’t in what you’re shown.

## 6. Watching it back
When everybody’s in, the whole night’s settled at once: replies and money, court, the four matches from the bottom up, the belt, pay and bills, Mrs Lamb, beds and cars. Then you watch your own.

It should feel like a match and not like a report. Five or six pages: how it starts; the middle; whether what you agreed held; the end, with the solo count, the wait and the sounds; and what it meant. Any crossing gets its own page, at the moment that it happens: "You were booked to win this. Nobody’s told Kev’s shoulder." Use the solo moves, spots, halls and pictures. You can skip it.

If somebody else had the title match, it’s next, on two pages, with the count. The other matches get a line each.

Then: what you were paid, what you paid, who sleeps where, and what you found out. Then the board: nights, who has the belt, and the line.

**The report.** A button copies four lines for the group chat:

> SHOW 5, KETTLE POINT. Daz beat Kev for the belt, as booked. Somebody paid $32 into Mrs Lamb’s tin. Court sits tomorrow, and Ox is up. Nights: Daz 1, Kev 2, You 0.

It’s made only from what everybody saw. It never says who lied, who asked or who bid, and it says the same on everybody’s phone, so it uses names and never "you" (the "You" above is somebody who left their name as You).

## 7. The booker
In the solo winter, somebody going all out gets one and a half title matches in six shows, and in 23% of winters none. That won’t do here.

- Show 1 is Vic against Silk, and he keeps it. The people meet computer wrestlers, or each other if there’s nobody else.
- From show 2, there’s at least one person in every title match. If the champion’s a person, the challenger is too, unless there’s nobody fit. The same two people never have it three times running: a computer wrestler gets the third.
- With two or three people, nobody goes more than two shows running without being in one. With four, three shows. This gives way only if they’ve missed a show, aren’t fit, or refused a finish in the last two shows.
- After that, he goes by: a shot that the champion’s promised; who’s been in the fewest; and the solo line (Over, Office, a call out, a word with him, results).
- **Who’s booked to win.** A person’s about 65% to be booked over a computer champion, and 80% by show 3 if no person’s had it yet. Between two people, it leans to whoever’s had fewer nights, gently. The longer somebody’s had it, the more he wants a change. He never books it by seat number, and never by which one’s the owner.
- **Refuse a finish and win the belt.** You keep it, and pay for it: the solo Office and Word, a receipt, and a case in court. The next show, you defend it against a person and you’re booked to lose. That takes the place of the enforcer. Refuse again and the fight’s harder each time, as it is now.
- The last night’s in the cage: no chair, and nobody’s thrown out.
- **He gives his reasons**, on the card, for the challenger and for the winner. They’re the real ones. "Dora. She hasn’t had a shot since The Lakes, and you’ve had two."

**Lying down when you’re booked to win.** Only for a person, and only if you’ve said yes to it in an envelope tonight, or they’ve called in a favour. From show 4, not if it’d put the belt on whoever’s first on nights, or level first, counting before tonight, once anybody’s had a night. The row says why it isn’t there, once, on the envelope page. It costs 6 Office if the booker works it out: 60% of the time.

**The end.** Most nights wins, counting people only. Each show that you finish as champion is a night. If two are level at the top, whoever of them has the belt wins; if neither has it, whoever had it last. If no person’s had a night, whoever’s highest in the line wins, and the page is honest about it.

## 8. Everything else, briefly
- **Court.** One case a show at most, about the night before, by the solo rules for what counts. Everybody can see who’s up in the first visit, so votes can be asked for and paid for. The accused owns up, denies it, or buys the drinks. Everybody else says guilty or not. A person’s vote counts as two and a computer wrestler’s as one. Whoever has the most Word breaks a tie. The count’s read out, and the names aren’t. Not the accused, and not whoever’s complaining, has a vote.
- **Mrs Lamb.** One thing a night in the tin, from show 2, by sealed bid: the watch (your next change of finish is 85%), the coachload (as solo), a photograph of one of the five (they can’t say no to you, once), the lesson (6 up in every real fight), and a page out of somebody’s diary. One of each, in an order that nobody knows. The page is one true thing that a mate has done and not told anybody. Two of the five bid as well. The losers get their money back. Everybody hears what it went for. Only the winner knows who it was. Strapping’s there for $12 if you’re hurt.
- **Money.** Solo pay, winter debts, one warning, and then it happens. Each person has their own reason, so nothing can read one `burden` for everybody. The reason’s own page of home life is written straight, as now. The ring school is no use in one tour, so being in love with the business gives you one Office after every match instead.
- **Beds and cars.** The motel, the car and the bar, as solo. Ride with a mate and the motel’s $6 and petrol $2. And you each find out one true thing that the other did today. If there’s something about you, it’s that. If there’s nothing, "Kev was asleep before the county line." You aren’t told what they found out about you.
- **Too hurt to work.** Under 22 Body, you find out in the first visit. Take something for it, by the solo rule, or sit out. A champion who sits out loses the belt, and two others wrestle for it.
- **A visit that nobody makes.** No first visit: nothing sent, nothing asked for, your money stays where it is. No second visit: say no to everything, vote nothing, work it as booked, clean, take it and keep the receipt, and sleep at the motel if you can pay for it and in the car if you can’t. Miss both visits two shows running and the computer plays you, honestly, until you’re back. It can’t happen while you’re playing alone, but it’s built and tested now.

**Left out of this version:** the card table, the studio, the afternoon show, the belt in your bag, the wild nights, Connie, special matches other than the cage, requests from home on the telephone, a regular partner, Apollo, Titan and New Year’s Eve. The solo game keeps all of them.

## 9. The last page
Who won, and with how many nights. Then the thing that everybody’s waited six days for: **every lie.** Show by show, with names:

> Show 4. Kev took $30 from you to kick out. He never meant to.
> Show 5. Dora told you that Kev had been to the booker. He hadn’t.

- Every yes that wasn’t meant and was broken. If they said it without meaning it and then did it anyway, say that too: it’s the best kind.
- Every story that was told and wasn’t true, and who told it.
- Every vote against you, every bid, and every change of finish and who asked.
- Then one line for each person: how many lies, how many kept words, and how much money changed hands over it.

Copy it all for the group chat, or play another six.
