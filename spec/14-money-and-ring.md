# 14. The sixth round: the money and the ring

**Files 12 and 13 are built and reviewed, and they are good. This is the round to do now.** It is most of step 2 in `4-build.md`. Where it differs from files 1 to 13, it wins. It replaces "The cupboard", "Moves" and "Kinds of match" in section 17 of `1-rules.md`, apart from what section 8 below keeps for later.

The drawings are in `mock/round-6.html`. Tap through them, or add `#all` to see every screen. Copy the layout and the styles. Every rule about screens in file 12 still holds: one question each, nothing scrolls, no more than four answers or six faces.

**Why it goes in.** After every payment, half of the seats still have $75 or more, and nothing to do with it. Money has to be able to get you something. **Everything here has to change what somebody else thinks or does.** If it only changes a number, it is wrong.

Do it in three commits, and each one has to pass every test before the next is started: **A,** what was left over from court. **B,** the cupboard, the mattress and the alley. **C,** kinds of match, and colour.

---

# A. Left over from court

## 1. Things to put right

1. **"I saw signs of packing" was never a lie.** It was said 820 times in one sample, by nobody who was lying, and 99% of the accused had packed. So it was proof. In `evidence()`, use every `sight` of the accused and not only the packed ones, with `against: !!e.packed`. Let `sight` be turned round in `hear()`, as `case` and `heard` are. For the accused it reads *I had a good look at him on Wednesday. Nothing.* Tried in a copy: the accused had packed 78% of the time that it was said, and 45% of those who said it were lying. It has to stay between 55% and 80%.
2. **Being right in court has to be worth something.** If the case is opened and it is packed, everybody whose hand was up gets 1 Word.
3. **The target for evidence was the wrong one.** One vote in six, once or twice in a season, can't be worth 3 points. The new target: somebody who votes by the evidence is right at least 65% of the time, and somebody who votes at random is right 45% to 55% of the time. It is 70% and 50% now.
4. **Lying all the way is as good as waiting.** It has to cost something when it comes out. When a case is opened in court or in a shared room, **everybody who was told the opposite that same day, and can now see it, gets a receipt on whoever told them.** Only the same day, because a case can change overnight, and only if they said that they saw it themselves. Repeating somebody else isn't a lie. The reason on the note is *what you told me about {X}'s case*. If a second case (section 2) makes an honest person look like a liar, good. The last page puts it right. If this isn't enough for the target in section 11, make an exposed lie cost more trust before you try anything else.
5. **The rules have changed, so the save key is `receipts-call-5`,** and replay codes begin `C5.` and `R5.`. An older season offers a new one.

---

# B. Something to buy

## 2. The cupboard

The man from the office has the only key. All of it used to be somebody's.

**When:** after shows 2, 4, 6 and 7, once the envelopes are out, and before the cars. **Four things are on the shelf each time,** drawn from the list with a labelled throw. Razors are always there. There is one of each on the shelf, except razors.

**How:** everybody seals one thing, or nothing. If two people want the same thing, it goes to whoever the office trusts most, then a throw. The other one keeps their money, and is told that it has gone, and not who has it. Nobody can spend more than they have. Your bag holds three things.

| | Price | What it does | Who else it matters to |
|---|---|---|---|
| **Boots** | $25 | The next four times that you are dropped, your back is fine | **Everybody can see them.** You look like somebody who will say yes to a big one |
| **An entrance tape** | $40 | Up 1 Over, for good. Choose slow, fast or nasty. One each, and three in the season | **Everybody hears it.** It can put you in the match for the belt |
| **A robe** | $30 | Up 1 Over, for good, until somebody bleeds on it. Then down 1, and it is gone | **Everybody can see it.** Somebody who has a receipt on you, and a razor, will be thinking about it |
| **A razor and tape** | $5 | Colour, twice. See section 6 | The tin, and anybody's robe |
| **A padlock** | $15 | Nobody can look in your case in a shared room. The office and the court cut it off | **Everybody can see it.** Why would you need one? |
| **A second case** | $20 | It has a clean shirt in it. The first time that anybody opens your case, this is the one they get. Then it is gone | **Nobody can see it, but everybody can see that it has gone from the shelf.** After that, an empty case isn't proof |
| **A camera** | $35 | One picture. See section 3 | The same. Somebody has a camera, and nobody knows who |

- **Boots, tapes, robes and padlocks** go on the person's page, for everybody: *A padlock on his case since Wednesday.* So do tomorrow's words about them.
- **The second case and the camera** are a line in the next day's Courier, or on the board: *The second case has gone from the cupboard.* Never who. The people who turned it down know that it wasn't them, so they can say so, and they can lie about it. *Did you buy the second case?* is a new thing to ask and to tell, in the same list as the others.
- **A second case works on the office, on the court and in a shared room,** whichever comes first. What everybody is told is exactly what they would be told about a real empty case. The last page says that it was the second one. Whoever rang the office still loses their 2 Word.
- An empty case still counts in somebody's favour with the six, but by half as much from the moment that the second case has gone.

## 3. The camera

On the card before a show: *Who gets the camera?* Six faces, or *Keep it in the bag.* It works once.

**If that person made something go wrong on purpose tonight,** at the tin, with the shirt, in the truck or with somebody's neck, you get a receipt on them, with the picture as proof. It counts in court for as much as an open case, and it can be pinned up like any other.

**If they didn't,** the picture shows them doing their job. It doesn't say that they were innocent of anything, only that there was nothing to see: *It's Vic, with a tin.* If something did go wrong near them, you now know that it was an accident, or somebody else.

This is the only thing in the game that can tell a liberty from an accident before the last page. It only tells the person who had the camera. **The person in the picture never knows that it was taken** until it is used. The test for a liberty and an accident has to pass for every other seat.

## 4. Something to learn

On the mornings of shows 3, 5 and 7, there is one more line in the room: *Rev has put a mattress down.* One screen, and one question. Anybody can learn, and what you have learned is on your page, because somebody has to catch you.

| | From | Price | When you do it | If it goes wrong |
|---|---|---|---|---|
| **Off the top** | Rev | $50 | $25 in the house, and you go up 2 Over | **You are out.** You finish tonight and miss the next show, whatever boxes you had |
| **The big lift** | Dutch | $30 | $20 in the house, and you both go up 1 Over | You both lose a box off your back |

- Each is one more answer to *What will you let them do to you?* It goes wrong exactly as often as something big, for the same reasons, and it can be dropped on purpose in the same way. It costs the other person a box off a shoulder, as something big does.
- **Off the top puts your season in somebody's hands.** So it is worth asking for *look after me* first, and it is worth paying for. Before one, *look after me* is worth twice as much to the six.
- With the big lift, they get hurt too. That is why somebody might trust you with it.
- The finishers and the move names in file 11 stay as they are. *Off the top* uses the name of whatever that person does from the top rope, if they have one. El Presidente's is the Veto, and he already knows how to do it. He pays nothing, and he has never been told that it is dangerous.

## 5. The man in the alley

Only on a day when a part of your body has no boxes left. One line in the room: *There's a man in the alley.*

**$10. That part works tonight. It never gets that box back,** so it has one at most for the rest of the season. If it happens to the same part twice, that part is finished.

It is written straight, and it isn't funny. Nobody is clever for doing it, and nobody makes a speech. The six can go as well, by the same rules, apart from El Presidente. Anybody who rode with you can see it, and will not say anything to you about it. **It must never be the best answer:** somebody who always goes has to win at least 2 points less often than somebody who never does. It isn't offered any differently to a player whose burden is pills.

---

# C. Something to put on the poster

## 6. Colour

If you have a razor, the card asks one more thing: *Will you use the razor?*

- $20 in the house, you go up 1 Over, and you lose a box off your neck. It needs a neck with a box on it. If you are held down, you don't go up.
- **It ruins a robe on either of you.** The robe's owner sees who did it. It gives them a receipt.
- Everybody sees it. Rev looks at the towel and doesn't say anything.
- Written straight. No detail about how it is done. No jokes about it.

## 7. Kinds of match

**You ask for one in a deal,** with the person that you are wrestling. It is one more thing on the list, *Make it a cage*, and it needs both hands. The six ask as well. From show 4, one special match a night, and each kind once in the season. If two pairs want one, it goes to the pair with the most Over between them. The room is told before the bell.

| | |
|---|---|
| **The cage** | $30 in the house. Whoever has the shirt is outside, so the count can't be bent, and it can't go wrong. You both lose a box off a knee. It can be for the belt |
| **The dog collar** | $30 in the house. You are both dropped, and you both go up 1 Over. Nobody can look after anybody. **Nobody gets a receipt, and it isn't on *What went wrong*.** It can't be for the belt |
| **Falls count anywhere** | Show 5, at Dry Fork. **Always, and both matches.** There isn't a ring. It is in a barn |

**In the collar,** the question about their neck has two answers. *Pull it,* and they lose one box off their neck. *Hurt them,* and they lose two. One time in six, somebody who only pulled it takes two off as well, so nobody can ever be sure. It is the one place where somebody can settle up, and leave nothing behind. Hurting them there spends your receipt, if you have one. It doesn't make a new one.

**In the barn,** nobody is booked to win. It replaces the question about the finish. *Who wins?* You each write a name.

| | |
|---|---|
| **You agree** | That is the finish. $20 more in the house. It pays and counts as an ordinary win |
| **You both write your own** | It is a real fight. Whoever has more boxes left wins, then a throw. The winner goes up 2 Over, the loser goes down 1, and you both lose a box off a hand and a knee. Nobody has robbed anybody |
| **You both write theirs** | Forty minutes in a barn, very politely. It brings nothing, and nobody goes up |

- *I'll write your name* is a promise that can be made in a deal, and kept or broken. It replaces *stay down* and *cover them light* on that day.
- The count, in file 11, is different here. There is a tractor, there are hay bales and there is a dog. Nothing happens to the dog.
- Whoever has the shirt still has something to do in the barn. They can bend it to one of the two, and that decides it if you both wrote your own.

---

## 8. Not in this round

These stay in step 2, and they are the round after. **Don't build any of them now:** the slate, a push and being buried, the hat, good guys and bad guys. Knee pads, resin, the sling, ice, smelling salts, carbon paper and the pennies wait as well, and so does the sleeper. The mask and the bus ticket are in step 5.

**The camera has moved here from step 4,** because court has made proof worth paying for.

## 9. The six

- They get a view of the shelf, their bag and their cash, and nothing that a person in their seat couldn't have.
- **They keep back what they owe** at the next payment, more or less, by how careful they are. Silk doesn't.
- What each of them likes is a weight in `seats/temper.js`. Silk wants the robe, and then a tape. Vic wants a padlock, and says that it is because of Silk. Birdie wants boots. Ox buys nothing unless somebody has hurt him, and then he wants a razor. Colt will learn anything. El Presidente already has a robe in mind, and would like a tape as well.
- **What somebody buys must not give away that they are leaving.** Somebody who buys the padlock has packed no more than 15 points more often than somebody who hasn't. The same for the second case, for anybody who finds out who bought it. It should make people wonder, and it should often be nothing.
- They only agree to the collar with somebody that they have a receipt on, or that they trust. They ask for the cage when they don't trust whoever has the shirt.

## 10. The screens and the pictures

| Screen | Drawing | Picture |
|---|---|---|
| The shelf, the thing, sold, bought | `cupboard`, `case`, `tape`, `sold`, `bought` | `places/cupboard.jpg` |
| Somebody asks for a kind of match | `card` | `places/curtain.jpg` |
| What will you let them do | `top` | `places/ring.jpg` |
| The razor | `colour` | `places/ring.jpg` |
| Who gets the camera | `camera` | `places/curtain.jpg` |
| Who wins, in the barn | `barn` | `places/barn.jpg` |
| The mattress, the alley | The same layout as `case` | `places/ring.jpg`, `places/curtain.jpg` |

- What you owe, and when, is on the shelf. Nothing on it is greyed out without saying why.
- Your bag is on your own page. It isn't a new button in the room.
- **An ordinary day has no more taps than it has now.** A day with the cupboard has up to three more. A screen is only shown to somebody who has something to decide on it.
- `art/items/` has a picture for everything in the cupboard. The owner made them: `boots.jpg`, `razor.jpg`, `tape-slow.jpg`, `tape-fast.jpg`, `tape-nasty.jpg`, `robe.jpg`, `padlock.jpg`, `case.jpg` and `camera.jpg`. Don't make any.
- **The cork board is here too,** in `art/places/corkboard.jpg`. Use it in place of the drawn cork in `screens/steps.css`: `#pane.cork{background:url(../art/places/corkboard.jpg) top/100% 100% no-repeat}`. It has been tried at 390 × 664 and 420 × 790 with one note and with three, and it needs nothing else.
- **On the last page:** what everybody bought, who had the second case and when it worked, what was in the picture, and what each pair wrote in the barn.

## 11. The tests and the targets

The swap, the secrets and the save tests have to cover all of it. By name: who has the second case, who has the camera, what somebody wrote down in the barn, who only pulled the chain, and what somebody wanted from the shelf and didn't get. Also:

1. Two people want one thing. One gets it, and one keeps their money. Nobody is ever charged for something that they didn't get.
2. An empty second case and an empty real one are the same for every page but the owner's.
3. Nobody bends or miscounts a cage. Nobody gets a receipt from a collar.
4. Every seat has the same view of the collar, whichever answer was picked, on both sides of the one time in six.
5. A robe can't be ruined twice, and nobody goes below 1 Over for it.

| 4,000 seasons of each kind of player | Has to be |
|---|---|
| Somebody misses a payment | 20% to 35%. It is about 10% now |
| Seats that buy at least one thing | 60% to 90% |
| Buys whatever they can, against buying nothing | Within 3 points either way. **If one is much better, there is no decision** |
| Any one thing on the list, bought every time it is there | Wins no more than 4 points more often than never buying it |
| Seasons with a cage or a collar | 50% to 80% |
| The barn: they agree, both me, both them | At least 15% each |
| Always goes to the alley | At least 2 points worse than never |
| An empty case that was really the second one | 10% to 30% of them |
| Lies all the way, against waiting | At least 3 points worse |
| Nobody can ring all season | 10% or less |
| Somebody gets away | Still 50% to 75% |

**One price was tried.** In a copy of round four, a player who bought a tape at show 2 for $40 won 22.6% of the time, and one who didn't won 22.6%. For the Belt it was 32% against 26%. $40 thrown away took it to 20.6%. So $40 is right, and the other prices should be judged by it.

If a target is missed, change a number in `rules/table.js` or `seats/temper.js`, and not a rule. Say in the pull request which ones were missed, as you did in round five. That was useful.

Update pull request 3, and stop. The owner will be asked: **what did you buy so that somebody would trust you, and did it work?**
