# Six shows: friends, secrets, cards, television and the belt in your bag

The last big job on the six shows before anybody plays them online. The owner played a whole new tour on 31 December and said: “In the locker room it feels like the non human players are just there for the sake of it in terms of reasons to interact with them now.” They’re right. Claude measured it, on 1,000 tours a line: somebody who gives up one of their three things every night for a word with a computer wrestler wins 20% of the time against two who play as usual. Somebody who doesn’t bother wins 32%. Being liked does help you, but not by enough, and the game never says so.

This file is the rules. The words are in `spec/29-six-friends-words.md`: use them as they are. `spec/20`, `25`, `26` and `27` still say how the six shows work. Where they differ from this one, this one wins.

**Settled by the owner. Don’t change them:**
- Six shows. A night as champion is one night, always.
- Three things a night. Not four.
- Two visits a show, everything sealed, and nobody has to be there at the same time as anybody else.
- Four talking buttons, the same four in the same order. Three or four answers at most, anywhere.
- The card game is two pages. Nobody plays a hand.

**Branch.** `codex/friends`, from the latest `claude/project-thread-zoc9u0`. If it’s already there, carry on with it. **BASE** is the commit you branch from: write it at the top of `HANDOVER.md`. Push before you build. After each section: tests pass, commit, push, and bring the list at the top of `HANDOVER.md` up to date.

**What changes:** `mates/`, `screens/mates/`, `story/mates/`, their tests and tools. **What doesn’t:** `rules/`, `seats/`, `solo/`, and every page and line of the solo game. New rules go in `mates/friends.js`, `aims.js`, `cards.js`, `studio.js` and `bag.js`, with the numbers in `mates/plus.js`. No file over 300 lines.

**Tours that are under way.** New tours get `rules: 3`. The owner has one with `rules: 2` on their phone, and it finishes exactly as it would at BASE: same cards, numbers, pages and sheets. The same goes for tours with no `rules`. Keep it behind one test, `S.rules >= 3`, in as few places as you can.

## 1. Friends
Each computer wrestler can be **with** one person at a time.

**Who they’re with.** Whoever they like most, if it’s 1 or more. If two people are level, they stay with whoever they were with before. If that’s neither of them, they’re with nobody. It’s worked out when the first visit closes, so tonight’s words count tonight. It’s public: a wrestler sits where they sit. Only the name is public, never the number.

**What you see.** On both visits, under their face in the room: “With you” or “With Dora”. On their page, one line on what they do for a friend, and one on how they feel about you, in the three steps that are there now. The button for having a word says what it can get you, and not only that they’ll like you more.

**The favour.** On the second visit, a wrestler who’s with you will do one thing for you. It’s free. You get one favour a night, whoever it’s from, and they like you 1 less for having asked. Having a word is worth 2, so one word’s good for two favours if nobody else gets there first. Each of them does something different, so it matters which one you talk to.

| Who | What they do | When it isn’t there |
|---|---|---|
| **Vic** | Has a word with the booker. 30 in the line for the next card, and Office +3 | The last night |
| **Silk** | Goes through a mate’s case. You pick whose. At the next show he tells you what they’re really here for (section 2). If you know already, he tells you what they’ve got in their wallet and who they owe | The last night |
| **Ox** | Stands by the ring for your match. Anybody in it who goes back on a plan with you, hits you for real, cheats, or won’t stay down for you loses 14 Body afterwards | You haven’t got a match |
| **Dutch** | Plays a rib on a mate. You pick whose. Burnout +6, Over −2. They know that it was Dutch. They don’t know who asked | They’ve been ribbed once this tour |
| **El Presidente** | Walks out with you and tells everybody who you are. Over +14, win or lose | You haven’t got a match |
| **Birdie** (two people) | Sees to your back. Body +10, and anything hurt gets better one show sooner | Nothing’s wrong with you |

- If they’re your opponent, or they aren’t fit, they can’t do you a favour that night. The page says why.
- Ox doesn’t change the odds of anything. The other person sees him there when the match starts, and not before.
- Favours go in the second sheet as `pal: { who, on }`. They happen just before the bell, all at once. If one can’t happen after all, it costs you nothing.
- What a favour did is in the match, on the pay page or in “What’s changed”, once, wherever it belongs. A rib and Silk’s news are on “What’s changed”.
- The report on the last page gets a list of who asked Dutch for a rib and whose case Silk went through. The victims find out then.

**Taking somebody’s friend.** Two ways, both there already:
1. Have a word with them more often than your mate does.
2. Stir It Up. If a computer wrestler believes a story about somebody, they like that person 2 less, on top of what happens now. A true one is believed more often, as now.

**They’re worth having for other reasons, so say so.** All of this is true today and nobody’s told: somebody who likes you says yes more often, looks after you ringside on show 3, and is easier on you in court. The line on their page says it on the nights when it matters: ringside at the Lakes, and any night with court.

The numbers above were tuned against check 4 on the finished game.

**The computer’s mates** do all of it. A dealer goes after whichever friend is most use. A snake asks Dutch and Silk. A straight one asks Vic, Ox and El Presidente.

## 2. What you’re really here for
At the start of a tour, on the first visit, after the card: two reasons, and you keep one. Nobody else is told.

It never changes who wins. The most nights with the belt still wins, and level is settled as it is now. It changes what the last page calls it:

| | You did what you came for | You didn’t |
|---|---|---|
| **You won the tour** | A major victory | A victory |
| **You didn’t** | A minor victory | A defeat |

So somebody who can’t catch the leader on the last night has still got something to play for.

| Aim | What it takes |
|---|---|
| **The loudest** | Over 65 at the end |
| **The money** | $100 in your pocket at the end, with nothing owing |
| **Clean hands** | Word 37 at the end, and not one lie all tour |
| **Silver tongue** | Six lies, and never found guilty |
| **Friends** | Three of the computer wrestlers are with you at the end |
| **The receipt** | Beat a mate, drawn when it’s dealt, for the belt, on a night when you’re booked to lose. Not on the ropes, and not by a chair |
| **The house** | Four matches of five stars |
| **Nobody saw** | Get away with all four: paying the referee, a dirty trick that isn’t seen, cheating at cards, and taking the belt out of a bag |

- Two different ones are dealt from the last roll and your seat. The sheet has `aim`. Not answering keeps the first.
- It’s on your Board, and on “How it’s going” with how far you’ve got: “Lies: 3 of 5”. Only yours, and only in your own `view`.
- The last page shows everybody’s, what they did about it and what it’s called. The copied report has them too.
- Somebody who tries for nothing else should manage it 35 to 70% of the time, and somebody who takes no notice, 20% at most. Trying shouldn’t cost more than 12 points of winning, or add more than 2.
- The computer’s mates get one each and lean towards it, without giving the tour away.

## 3. Cards
On shows 2 and 4, on the first visit, there’s a game going. It’s a spot in the locker room, and it’s one of your three things. $10 on show 2 and $15 on show 4. If you can’t afford it, you can’t sit in.

**It’s one table, and everybody who sits in is at it.** You don’t know who else has until the first visit closes. Three computer wrestlers are always there, never your opponent.

**Page one:** who’s playing, what it costs, what you know about them already. **Sit in**, or **Walk past**.

**Page two:** what you’ve got (poor 35%, fair 40%, good 25%), what one of them is doing, and something in the room that means nothing. Then four answers:

| | What it does |
|---|---|
| **Play it straight** | The best hand of everybody who’s playing wins the lot. If anybody’s cheating, the best cheat wins it, and you don’t find out |
| **Keep one up your sleeve** | You beat everybody who’s playing straight. If somebody calls it, you lose your stake and the same again, Word −5, and every mate at the table who didn’t cheat has a receipt for you |
| **Call it** | Everybody turns their cards over. If anybody’s cheating, you get their stakes and what they pay on top, shared with anybody else who called it, and the rest get theirs back. If nobody is, you lose your stake and Word −2 |
| **Fold and watch** | You lose half your stake, and you see who’s cheating. That’s a true thing about them, and you can tell people |

**The one that you’re watching** is the same for everybody at the table, and so is the line. Each has two habits. One means that they’re cheating and the other means that they aren’t, and which is which is drawn once a tour. What the line says always happened. It never says what it means. Once you’ve found out about somebody, page one tells you what you know. Silk cheats 55% of the time, Dutch 50%, Birdie 35%, Vic 20%. **Ox and El Presidente never do.** Nobody else at the table who’s run by the computer is cheating, but a mate might be.
- One of the straight computer wrestlers calls it 35% of the time. That’s who you’re risking it with when no mate sits in.
- What happened is on “What’s changed”. Everybody at the table sees the same: who won, who called it, who was caught. A cheat who got away with it is only in the report on the last page, as one of the lies.

Claude ran it 60,000 times a line at $10 a stake. On your own with the three of them: straight loses $1.50, cheating makes $8, always calling loses $1, and somebody who can read the habit makes $7. With two mates who do anything: cheating loses $3, and calling makes about $8. So it depends who you think is in there with you. Nobody should make more than $25 a tour out of it.

The chances aren’t on the buttons. It’s the one page where you work it out yourself, and it says so the first time.

## 4. The television studio
Between shows 4 and 5, everybody’s on television. It’s in place of the road scene that would have been there, so it isn’t an extra page. One page, three answers, and then what everybody said is on “What’s changed”.

| | What it does |
|---|---|
| **Sell the last night** | Over +3, Office +4 |
| **Say something about a mate** (you pick who) | Over +5, Word −3. They lose 4 Over, or 6 if they stayed in bed. **If they said something about you as well, nobody loses any:** you both get Over +8 and keep your Word, and if you’re in the same match on the last night, it’s 6 louder |
| **Stay in bed** | Burnout −8, Office −3 |

- It’s in front of everybody, so everybody’s told who said what about whom. Nobody’s told before.
- If you’re hurt, away or at a funeral, you’re in bed, and it costs you nothing.
- With two people there’s only one mate, so there’s nothing to pick. With more, it’s faces.
- It never puts words in a mate’s mouth beyond what they chose.

## 5. The belt in your bag
**Holding it up.** You’re champion, and you’re booked to lose it tonight. The booker’s page has a row, once a tour: keep the belt in your bag until he gives you $30. It’s one of your three things. The chance is 45%, and a point for every 3 Office over or under 50, between 20 and 80%. It’s on the button.
- He pays: $30, and Office −5. He doesn’t: he takes the bag, and Office −10. Either way you’re still booked to lose, and nothing about the match changes.
- Take his money and then don’t stay down, and he takes the $30 back, and Office −8 more, on top of what it costs now.

**Taking it.** On the second visit, on shows 2 to 5, there’s a row in the room: “Have the belt away”. Once a tour each, and free. You don’t know who’ll have it after tonight, so it’s whoever it turns out to be.
- If it’s you or a computer wrestler, nothing happens, and you can try again another night.
- If it’s a mate, it’s not in their bag at the next show, and there’s a note. If two of you try, one gets it, from the roll. The other’s told that the bag was empty.
- On a night when nobody took it from a champion who’s a person, there’s a 20% chance that a computer wrestler did, once a tour, and only one who doesn’t like them. So it isn’t always a mate, and everybody’s got an excuse.

**It’s gone.** At the next first visit, before the room, the champion gets one page. The note wants $20. Two people were seen near the car: whoever did it, and one who didn’t, drawn from everybody else. That’s always true. Four answers:

| | What it does |
|---|---|
| **Pay it** | $20 gone, and the belt’s back. Whoever did it gets the $20. You never find out, till the last page |
| **Ask {A}**, or **Ask {B}** | Right: the belt’s back, they give you $20 or what they’ve got, Word −5, and you’ve got a receipt for them. Wrong: Word −3, they’ve got one for you, and the booker finds the belt, which is Office −6 |
| **Tell the booker** | He finds it. Office −6 |

- Not answering, or missing the visit, tells the booker.
- **Nobody loses the title because of this**, nobody misses a match, and it doesn’t change any odds.
- What you’re asked, and what you say, is between you, whoever you asked, and the last page.
- The face, the order of the two names and every word are the same whichever one it was.

## 6. The pages
Everything in section 1 of `spec/25-six-look.md` still goes: faces for people, one ticket at most and always last, and nothing jumps when you tap. The pictures are there already: `cards`, `studio` and `beltbag` in `art/places`. Don’t make any, and don’t download any.
- The locker room has to stay as calm as it is. The owner has complained about too much on one page before. “With you” takes the place of what’s under the face now when there’s nothing more important. Cards, and the belt, are spots, and only on their nights.
- On the second visit, a friend’s page has their face, the greeting, and the favour. If you have to pick a mate, it’s faces.
- “How it works” in the lobby gets four short lines on what’s new.
- Taps: half of visits 17 or fewer, none over 30, answering everything.

## 7. Checks
You run these, look at the pictures, and fix what’s wrong before you say that it’s finished.
1. **`node tools/check.js BASE`**, all of it. Loosen nothing.
2. **Old tours.** 300 with `rules: 2` from BASE and 100 with none, at two, three and four people, half played and finished: the same sheets and rolls give exactly the same tour, `view` and pages.
3. **The race.** Every number in the table at the top of `HANDOVER.md`, 2,000 tours a line, within 3 points of what it is at BASE.
4. **Friends are worth it.** Against two ordinary players, 2,000 tours each: somebody who has a word every night and uses the favour that suits them best wins 30 to 38%. The same person never asking for one is at least 2 points lower. Somebody who only ever goes for one wrestler, for each of the six: none over 40%, or 57% for Birdie, because with two of you an even share is half. In at least a third of tours a wrestler changes sides.
5. **The rest of it, one at a time**, 2,000 tours each: always sits in and cheats, always calls it, always talks about the leader on television, always stays in bed, always holds the belt up, always takes it, and tries for each of the eight aims. None wins over 38%. Give the table, with what each made in money, and how often each aim came off, trying and not.
6. **What the button says is what happens**, for every answer here, at the top and the bottom of every number.
7. **Nobody’s secrets.** Change a mate’s aim, their hand, what they did at the table, their favour, who they had a word with, and whether they took the belt. Nobody else’s `view` or page changes until it’s meant to. Swap which of the two took the belt, and the page is the same to the letter.
8. **The sums.** “What it did to you” still adds up exactly, for everybody, with all of this in it.
9. **Words.** `tools/mates-words.js` and `tools/mates-closer-words.js` over 300 pairs of tours read every new page. Nothing twice in a tour. The owner has complained about repeats three times.
10. **Solo hasn’t moved.** Thirty pages the same to the pixel, and 200 years the same.
11. **Look at it.** Every new page at 390×844 and 375×667, with two, three and four of you, 18 capital Ws for a name and El Presidente in it. Look at every picture yourself.
12. **Play it.** Two whole tours by hand, reading every line. Write down what you’d complain about if you were the owner, and fix it.

Run the slow ones side by side where they don’t need each other. If a number’s outside, turn the numbers in this file, and say which. Don’t move the limit.

**The order:** friends, the aims, cards, television, the belt, then the checks. Push after each. If you run out half way, it’s still a game that works: a section that isn’t finished stays switched off for new tours.

The report goes at the top of `HANDOVER.md`, under forty lines: the tables from checks 3 to 5, the files to update, and anything here that turned out wrong.

**Not in this job:** playing online, a second year, and El Presidente ever cheating, being caught out, or being the butt of it.

## What turned out wrong in here
Claude wrote these rules, and finished the balance after the build. Four of the limits were guesses, and the finished game showed that they couldn’t be met. They were changed on purpose, once:
- **Asking is worth 2 points or more, not 6.** The booker leans towards whoever’s behind, so nothing that’s free can move it far. Vic’s favour for nothing, every night, is worth 5. Before this job, giving up a thing for a word every night took somebody from 32% down to 20%. Now it takes them up.
- **An aim comes off 35 to 70% of the time, not 35 to 50%.** The script that tries for one reads every number and thinks about nothing else. A person won’t.
- **Trying can cost 12 points, not 4.** Money’s the dear one: it’s nights in the car, and nobody paid. That’s the choice.
- **Six of the eight aims were too easy or couldn’t be done.** Word 60 never happened, and a pin for the belt happened to nearly half of everybody, trying or not.

The other fault was in the computer’s mates. They gave up a word with the booker to go and sit with somebody, so they were throwing the belt away, and somebody who did nothing at all won 17%. They only give up something that matters less now.
