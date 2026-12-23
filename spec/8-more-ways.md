# 8. More ways to play

This is the second round on step 1. The owner agreed to it on 23 December. `7-fixes.md` is done and reviewed, so **this is the round to do now.** Then do `9-el-presidente.md`, in the same pull request. Where it differs from files 1 to 5, this page wins, and they should be changed to match.

**Why.** The owner liked guarding the tin, and wants more options and strategy, for good players and bad ones. Driving off and leaving somebody stays, as one way to play. What makes games like this good is quieter. El Presidente announces a robbery. Everybody else starts out straight. Then somebody does a job that they were trusted with a little bit badly, for a reason, and it looks like bad luck, or like somebody else.

Two things go in. Nothing else.

## 1. An honest job goes wrong one time in six

Step 1 has this already, for catching somebody. **Now it is true of all four jobs.** When something goes wrong, nobody but the person who did it knows if it was meant, until the last page.

| Job | What everybody sees | Doing it on purpose | Why you might |
|---|---|---|---|
| **Catching somebody** | They were dropped | Take a liberty. No change | You go up 1 Over. They get hurt |
| **The shirt** | The count was wrong, for one of the two. $10 less | Bend it. It no longer costs you 1 Word | A promise. A belt. Who loses twice |
| **The tin** | It is $20 short in the morning | Whoever has it can keep $20 at the count. **Whoever rides with them can take $20 on the road** | Money. Or so that somebody else is blamed, and isn't given it again |
| **The keys** | The truck is late, and everybody waits for it. **No car stops at the garage tonight, so nobody can ring.** $20 less in the tin | Take the long way | See below |

- **The long way is the best of them,** because both sides want it. Somebody who is staying uses it when the wrong two people are in a car with $400. Somebody who is going uses it when their own case isn't packed yet, or when a rival could go first.
- The seat with the keys is asked after the show, before the garage. They know what everybody knows: which cars meet tonight’s price.
- The chances: a big one goes wrong 1 time in 6, as now. The shirt gets one match wrong on about 1 night in 6. The tin is miscounted by $20 on 1 night in 6. It snows, and the truck is late, 1 time in 6.
- If a count goes wrong, a promise to *count it straight* is settled as "nobody knows", like a promise to look after somebody.
- The most that one person can take in a night is $20. The $40 and Rev's stubs go.
- **The tin starts with $100,** and not $40, because these things cost it money.

**What went wrong.** A page, one tap from the room. Each line is one night: what happened, and who was near it. *Tuesday. The tin was $20 short. Colt had it, and Birdie rode with him.* **It never says who did it, or if anybody did.** The player looks for the name that keeps coming up. It may belong to somebody unlucky.

**Blaming somebody.** One more thing to ask and tell: *Who do you think did it?* The answer is a name, or *nobody*, with *I saw it*, *somebody told me* or *I just think so.* All of them can be lies.

**The six notice too.** Each time that something goes wrong, everybody who was near it is a little harder to trust with a car (`danger()` goes up by 0.12, shared if there were two of them). They can suspect the wrong person, and that includes the player. They may only use what is on their own page.

**The last page** goes through what went wrong: which were meant, who meant them, and who got the blame.

## 2. One call, and three numbers

Everybody has one call for the whole season. Until now it had one use, and somebody who was staying had none. **Now the question is the same for everybody: when do I use it, and on what?**

| You ring | When you can | What happens | What it costs |
|---|---|---|---|
| **The National** | As now | As now. You go, with what is in the car, and leave your passenger | They are left behind, and the season ends |
| **The bank** | From show 3 to show 9, at the garage, if you have the tin | They send a man for it. Tonight's tin is safe for good. It still counts towards the mark, and nobody can steal it. The tin starts again from nothing. You go up 1 Word | Your call. The tin might have been worth more later. Everybody reads it in the morning |
| **The office,** and give a name | From show 2 to show 9, in the night | In the morning, that person's case is opened on the bench, in front of everybody. **Packed:** they are caught, and you go up 1 Word and 1 Office. **Not packed:** you lose 2 Word, they have a receipt on you, and they trust you much less | Your call. They might have unpacked it in the night |

And two things to do at the garage that don't use it:

- **Get the coffees.** As now. If they ring, you are left.
- **Sit with the car.** *Once a season.* You say that your leg has gone. Nobody can leave you tonight. If they tried to, they don't get to dial and they keep their call, but you have a receipt with proof. **If they didn't, they know what you thought of them:** you lose 2 Word, they trust you much less, and you sleep in the car.

Some rules that follow:

- If you ring the bank and your passenger goes to ring the National on the same night, they find you in the phone box. They can't go, and you have a receipt on them.
- "Engaged" is only for two people who ring the National. The other two numbers are always answered.
- If the tin runs out after the bank has taken it, the bank pays what is short.
- Everybody in a car with $400 on nights 3 and 4 and $300 from night 5 is now asked at the garage, whether their own case is packed or not. Whoever has the tin is asked too. Show only what this person can do tonight. Never more than four buttons, and the coffees are always one of them.

**Anybody can do any of it.** A thief can ring the office about somebody honest, to look loyal. Somebody loyal can take the long way. Nobody is told which side they are on.

## 3. What that gives each kind of player

| | |
|---|---|
| **Staying** | Ride with the one that you don't trust, and sit with the car. Get the tin, and bank it. Take the long way on a bad night. Name somebody |
| **Going** | Look honest until it is worth it. Take the long way until you have packed. Go |
| **Out for yourself** | Keep $20 now and then, and let somebody else be blamed. Find a packed case, and be paid to keep quiet |

**Being paid to keep quiet** is in the game already: a receipt, *I'll keep quiet*, and money. Nobody finds it. When you have a receipt for a packed case, say so on that person's face, with what you could ask for: money, their vote, or one new line, ***unpack it.*** They do it there and then, in front of you. It isn't in the simulation, so report how often it is used.

## 4. Make somebody nearly go

In the owner's season there was $300 or more in a car on seven nights, and nobody in it had packed. They were guarding the tin, and nobody ever tried to take it.

- **People pack when there is something worth taking.** Somebody who has the tin, the keys or the belt, or rides with whoever does, is more likely to pack that night. In the prototype it adds half of their `itch`.
- **Let the player see it coming.** In at least 80% of seasons, the player should get one true sign that somebody has packed, or see the case.
- **Tell the player what is being said about them.** Vic and Silk said "I saw it, the case is packed" ten times in the owner's season. All ten were false, five were about the player, and the player only found out on the last page. When somebody says no because of a rumour, they say so: *"Vic says that your case is packed."* Cut the accusations from about 13 a season to about 5, and mix the true with the false.

## 5. How the six decide

These were wrong in step 1. The plays above need them to be right.

**Trust has to matter before anybody gets into a car that is worth leaving in.** In `seats/worth.js`, `score()` says yes to a player with trust 0 or below. The six say yes to a ride 78% of the time at trust 0 to 0.5, and 78% above 0.5. The formula came from `spec/2-seats.md`, so change it there too. When the car would be worth $300 or more: at trust 0 they usually say no, and at trust 1 or more they usually say yes. Add a test. Use the same formula between NPCs.

**A handshake needs a price.** In `seats/words.js`, `respond()` agrees to almost anything if "You get" isn't empty. "Owe you one" for a ride or a vote gets a yes about 95% of the time, and nobody ever calls it in. Give each term a value to that person, on that night, with that much trust. Make them call favours in. Asking for something and giving nothing should usually be refused or countered. In the owner's season, seven rides were asked for with nothing offered, and six were given.

**One rumour is too strong.** In `danger()`, being told "Silk's case is packed" counts the same as seeing it. Colt's score for Silk goes from 0.70 to -5.00 on your word alone, and back to 0.70 as soon as Silk denies it. Weigh what is said by how much they trust whoever said it. A denial must not wipe out something that they saw. `W.hearsay`, `seek`, `demand` and `insist` are in the table and never used: use them or remove them.

**Vic and Silk give themselves away.** Asked about somebody else's case, they say "packed" about 91% of the time, whatever is true. Let them tell the truth more often, and lie when it gets them something.

**The new choices.** Starting chances from the prototype, all in `seats/temper.js`:

| | |
|---|---|
| Take the long way | If packed, and another car could go tonight but not theirs: `itch × 0.5`. If not packed, and another car could go: 0.12, or 0.24 for the Company Man |
| Take $20 on the road | `skim × 0.6`, and 0.2 more if they are behind with what they owe |
| Ring the bank | If not packed, with $250 or more in the tin: `honest × 0.1`, or 0.36 for the Company Man |
| Ring the office | If they have seen a packed case: `honest × 0.1`. On a run of bad luck alone, half of that. Vic and Silk, about somebody well liked: 0.03. Less if their own case is packed |
| Sit with the car | `0.24 × the other one's itch`, less 0.08 for each point of trust. 0.35 more for the Company Man |

## 6. What was checked

`more-ways.patch` is a rough working copy of sections 1, 2 and the first line of 4, on top of commit `02091ba`. It is there to read. **Don't merge it:** it has no words, no screens, and parts that aren't in the plan. `more-ways-results.txt` has everything that it printed. Made-up players can't show that it is fun.

**The same garage, played once for each answer.** 1,813 garages where the car could go. Seasons won, in per cent:

| Came for | Coffees | Sit | Office | Bank | National | Best |
|---|---|---|---|---|---|---|
| The Belt, early | 21 | 26 | 12 | 13 | **62** | Go |
| The Receipt | 4 | 3 | 0 | 0 | **28** | Go. It is the only way |
| The Shepherd, early | 46 | 59 | 46 | 59 | **74** | Go, and it shouldn't be this easy |
| The Last Run, early | 36 | 40 | 39 | **47** | 32 | Bank it |
| The Last Run, late | 31 | **43** | 31 | 36 | 42 | Sit, or go |
| The Kingmaker, late | 11 | 11 | 13 | **14** | 6 | Stay. Anything but going |
| The Company Man, late | 41 | **53** | 48 | **56** | can't | Bank it, or sit |
| The Outlaw, late | 32 | 32 | 30 | | 29 | It depends on the night |

"Early" is shows 4 and 6, and "late" is show 8. The bank is only possible with the tin, so its garages aren't quite the same ones. Differences of less than about 8 are noise.

**A whole season**

| | Wins |
|---|---|
| Stays, and trusts everybody | 17% |
| Stays, and uses the long way, the bank, sitting and naming | 21% |
| Waits for what they came for, and goes | 29% |
| Takes whatever the night offers | **31%** |

- **What goes wrong:** about 9 things a season, and 3 of them are meant. After show 6, the person who has been near the most of them did none of it on purpose in 41% of seasons. So a suspicion is worth having, and it can be wrong.
- Somebody gets away in 56% of seasons with a player who waits for what they came for, and in about 50% with one who stays and trusts everybody.

**Weak spots**

1. **Staying still wins less than going.** It suits the Company Man and the Last Run, and hardly helps the rest. Aim for 20% to 25% for a player who stays and does something about it.
2. **Getting the coffees is rarely the best answer.** Sitting was nearly always a little better, even at 2 Word, so it is once a season. If it still is, make it cost more.
3. **Reading people well still doesn't win more** (27% against 26%). The made-up players who can read people don't use any of the new plays yet. They should ring the office, sit, or take the long way when they are sure. That is the most important thing to get right in this round.
4. **Nobody has checked** blackmail, *unpack it*, or what happens when the player is blamed for something that they didn't do.

## 7. Left out, and why

| | |
|---|---|
| **Going with a partner,** and splitting it, or crossing them | It is a good story, but even a player who looked for it managed it in fewer than 1 season in 15. It needs two packed cases, two people who trust each other, and one rich car. Look at it again after this round |
| **Going alone, for less** | The tin and the keys never travel with only one person, and the belt alone is worth $200. It would be leaving with no risk, and the Belt is already the easiest reason to win |
| **A trap for thieves,** as a separate thing | It is already there: ride with somebody, let them see $400, and sit with the car |

## 8. The balance

`npm run seasons` has the players that are in the results file. Put the table in the pull request.

| | Has to be |
|---|---|
| Somebody gets away | 50% to 75% of seasons |
| Nobody could have rung, all season | Under 10% (file 10) |
| Everybody is still there at the end | At least 15% |
| Waits for what they came for | 22% to 35% |
| Stays, and does something about it | 20% to 25%, and at least 4 points more than staying and trusting everybody |
| Reads people right, against wrong | At least 5 points more wins |
| The best answer at the same garage | No answer is best for more than half of the eight reasons |
| Things that go wrong on purpose | 30% to 50% of them |
| Any one reason | Under 40% in the waiting sample. The Shepherd and the Belt are too easy |

**New tests**

1. For each of the four jobs, play the same night twice, once meant and once not. Every page except that of the person who did it must be identical, and so must every word.
2. "What went wrong" lists everybody who was near, and nothing on it depends on who did it.
3. The bank's money can't be stolen, counts towards the mark, and is spent before the company shuts.
4. One call each, whichever number it was. Sitting with the car and driving the long way don't use it.
5. An NPC never names somebody because of something that isn't on its own page.

## 9. The later steps still hold

**Nothing in `4-build.md` is dropped, and the order is the same.** This round comes before step 2. These are the places where a later feature meets the new rules. They are for when each step is built, so don't build any of them now.

| Step | Feature | What changes |
|---|---|---|
| 2 | **The padlock and the second case** | They work on the bench as well. A padlock doesn't stop the office, because they cut it off. A second case can be put there in place of the real one, once |
| 2 | **The cage** | Nobody can bend the count in there, and it can't go wrong either |
| 2 | **The dog collar** | Everybody is dropped, so it isn't on the "What went wrong" page |
| 2 | **The hat** | What the bank has taken counts towards the mark |
| 2 | **Prices** | People can now take $20 on the road, and the tin starts higher. Check the "misses a payment" target again when there is something to buy |
| 4 | **Court** | It uses "What went wrong". The silly charge comes from it, and so does the evidence. Ringing the office is quick and costs you your call. Court costs no call, but it needs three votes |
| 4 | **Taking a receipt to the office** | It isn't the same thing as ringing them. It spends a receipt, and not your call. Call it *Have a quiet word with him* |
| 4 | **The camera** | It is the only way to prove who took money, now that Rev's stubs are gone. It has to be able to catch somebody at the tin |
| 4 | **Troubles on the road** | A trouble can be the reason that something went wrong. It never says so |
| 5 | **The union** | It still locks the tin until after show 8, and costs nobody a call. While it is locked, nobody can ring the bank |
| 5 | **Christmas** | The tin may have been banked already, so check that the last night still has something worth taking |
| 5 | **The second season** | The six remember what you did badly on purpose, because the last page told them |

## 10. Left over from the first round

Small things that the review of `7-fixes.md` found. Everything else on that page is right, so don't change it.

1. **Telling somebody why you came** still shows the name alone: *Tell Vic: "I came for The Receipt (Ox)."* Say what it means, there and everywhere that a reason is offered as a button or repeated as a claim: *I came to leave Ox behind.*
2. **"How close it came" is thin.** *Of 3 chances to ring, the seven of you took 2* is a sum. Name the night, the car and the two people: *Thursday, on the way out of Port Calder. Silk had you in the car, and $310. He had packed. He got the coffees.*
3. **The last page repeats itself.** In the owner's season, "paid up. The company survived." comes up six times. Say once that the company survived, and then only name who didn't pay.
4. **"Every night, one by one" is a list of handshakes.** One night has more than 30 lines. Lead with what went wrong, who lied and who packed. Put kept promises in one line: *Everybody else kept their word.*
5. **"Highest eligible Office score"** in "How it works" is a rule, and not a sentence. *The man from the office gives them to whoever he likes best, if they didn't have them last night.*
6. **Quotation marks** are straight in the old voices and curly in the new ones. Use curly ones everywhere.
