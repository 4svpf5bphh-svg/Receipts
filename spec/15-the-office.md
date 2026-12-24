# 15. The seventh round: fair warning, and the man from the office

**File 14 is built and reviewed, and it is good. This is the round to do now.** It puts right what the owner's last season showed, and then it finishes step 2 of `4-build.md`. Where it differs from files 1 to 14, it wins.

The drawings are in `mock/round-7.html`. Tap through them, or add `#all`. The rules for screens in file 12 still hold.

Two commits, and every test has to pass before the second is started: **A,** fair warning. **B,** the office.

---

# A. Fair warning

The owner played six nights. They came to make El Presidente champion, bent a count for him, and voted to keep his case shut. Then Silk drove off with the truck and the belt, and left Colt. It ended everybody's season. **Silk didn't get what he came for by going, and the owner had never been shown one sign that he had packed.** That isn't bad luck. It is how the numbers are set, and all of this was measured on round six, over 2,000 seasons.

## 1. Nobody goes for nothing

Half of all seasons end because one of the six drives off. **In 55% of those, going was no use to them.** They came to see somebody paid up, or to keep somebody champion, and went anyway because they were impatient. It looks like bad writing, and it ends everybody else's season.

In `seats/temper.js`: `impatient: 0.05`, `later: 0.03`, `ring: 4`. Somebody who goes for nothing should be somebody in trouble: caught up in what they owe, or out of time.

## 2. A sign that you could have seen

Of those same seasons, the player had been shown a sign of packing on that person in 34%. The rest came from nowhere. In `rules/table.js`: `clue: 0.2`.

**And say it at the end.** On the last page, under *How close it came*, one or two lines called **What gave them away:** what you were shown, and what somebody else saw and would have told you if you had asked. *Ox saw Silk folding shirts on Saturday. Nobody asked him.* It has to be true, from that person's own page. If nobody saw anything, say so: *Nobody saw a thing. He was good.*

## 3. What you came for has to be something that you can do

Won by the player who waits, over 2,000 seasons of round six: The Company Man 48%, The Last Run 36%, The Belt 28%, and **The Kingmaker 12%, The Draw 11%, The Receipt 10%.** The four middling ones are fine. These change, for everybody:

| | Now | From this round |
|---|---|---|
| **The Kingmaker** | X has to be champion when it ends | **X has to win the belt once,** and not be left behind. After that, nobody can take it away from you |
| **The Draw** | 5 Over, and nobody higher | 5 Over, and **no more than one person higher** |
| **The Receipt** | Drive off and leave X | The same, **or be the reason that they are caught:** you rang the office about them, you pinned up what was in their case, or your hand was up when court opened it. Then stay, and pay what you owe |
| **The Company Man** | 5 Office | **6 Office** |

Change the words with them, everywhere that a reason is explained. For The Kingmaker: *Get El Presidente the belt. Once is enough. Don't leave him behind.*

**All of 1, 2 and 3 were tried together in a copy.** Somebody gets away in 50% of seasons, down from 59%. 71% of those who go have a reason, up from 45%. The player saw a sign in 52% of them, up from 34%. The Kingmaker wins 23%, The Draw 23%, The Company Man 40%. The Receipt is still 11%, because the player in the simulation never tries to get anybody caught. Teach it to.

## 4. Things on the last page

1. *Birdie miscounted for Ox. It was Birdie.* Say *Birdie bent the count for Ox, on purpose.* The same for the tin, the truck and a fall: *Silk dropped Birdie on purpose.* An accident is still *An accident.*
2. *You miscounted for El Presidente. It was you.* Say *You bent the count for El Presidente.* Then what it did: *He won.*
3. A line inside a line: *Birdie told Colt "I am getting up," says Birdie. "You asked…"* Quote only what was said.
4. *Promises were kept.* five times is a refrain. Leave it out, and only list the broken ones.

## 5. Two small things on the new screens

- On *Who wins?* and *Will you use the razor?* the small words are on the right, and about 11 pixels high. Put them under the name, as on the cupboard. **Nothing on any screen under 14 pixels.**
- Both lessons on the mattress show the blank bump card. Leave the picture out, and use the room for the words.

## 6. The locker room

The owner, about the pages for the other wrestlers: *"too hidden away, I have to go to 'You' and then 'Who's Who', instead maybe we have a 'locker room' button somewhere?"*

- **A fourth button on the main screen: *Locker room*,** between *The board* and *You*. Four in one row, with one or two short words under each: *Seat empty. No notes. Who's who. $106.* The main screen still fits at 390 × 664, and nothing on it gets smaller than 14 pixels. Take *Who's who* off the page about you.
- **It opens on the six faces,** each with their Over and their Word. One tap on a face opens their page. *Your page* is there too, under them.
- **Their page has what you want first:** the finisher, Over, Word, good guy or bad guy, and what they are wearing or carrying that everybody can see. Then who they are, in two lines. Then *What you know*, as it is now. It is only ever what you are allowed to know.
- *Next* goes to the next person, so you can look through all six without going back.
- **From a talk as well.** Tapping the face of whoever you are talking to opens their page already, but nothing says so. Put a small *›* by their name. *Back* has to go back to the talk with everything that you had picked still picked.
- Looking at anybody costs nothing, and nobody knows that you looked.

**Two targets from file 14 are changed, not missed:** lying all the way has to be at least 2 points worse than waiting, and the alley at least 1 point worse than never. Both are met. Leave them alone.

---

# B. The man from the office

He has been a tie-break and a hat. In this round he starts to want things. He isn't a villain. He writes everything down, he is polite, and he is frightened of the bank.

## 7. A push, and being buried

**After shows 3 and 6,** he picks somebody to push and somebody to bury.

- **A push:** up 1 Over, and booked to win their next two matches.
- **Buried:** down 1 Over, and booked to lose their next two.
- He pushes whoever he trusts most, and buries whoever he trusts least. Nobody gets the same one twice. Somebody who has been caught can't be pushed.

**Before he picks, anybody can put in a word.** On the card at shows 3 and 6, one more question: *He's making a list. Whose name will you give him?* Six faces, or *Say nothing.* Then, *Push them* or *Bury them.* It costs you 1 Office, and counts as 2 for them. You can't give him your own name. He thanks you, and writes it down.

- **He tells the two of them why, to their face, and he tells the truth.** *Two people spoke up for you.* Or, *Somebody mentioned your timekeeping.* He never says who.
- So *I'll put in a word for you* is a promise that can be sold, and broken. *Did you bury me?* is a thing to ask, and to lie about. Who gave which name is on the last page.
- This is how a Kingmaker makes a king. It is also how you ruin somebody without touching them.

## 8. The slate

On the cupboard screen, when you can't afford something, or the day before a payment that you can't make: *Ask him to lend you it.* $20 at a time, up to $60. He takes $10 out of every envelope until it is paid. Nothing is lent after show 7, and whatever is left is added to the last payment.

**While you owe him, he can ask you for something,** once before each show, and not every time. One screen, and two answers.

| He asks | If you do it |
|---|---|
| *Colt's booked to beat you tonight. I'd like you to get up. He can't know that I asked* | You try to steal a match that you are booked to lose. See below |
| *What did {X} tell you?* | He hears it, true or not. If it was about a case, he may look in it |
| *Have a look in {X}'s case for me* | You look tonight, if you share a room. They know that it has been moved |

- Do it, and $10 comes off the slate. Say no, and you lose 2 Office, and he doesn't mention it again.
- **Why he asks you to get up.** He books every match, so he never needs anybody to lose one. What he can't do is go back on a finish that he has promised somebody to their face. So he only ever asks this of the person who is booked to *lose*, and he wants it to look like your idea.
  - He never asks it in the barn, where nobody is booked, or in the collar.
  - You answer him in the morning, and you still choose on the card. If you said yes and then stayed down, that is saying no: 2 Office. If you got up, $10 comes off, **even if you were held down and it didn't work.** That only shows on your own page. The person who held you must see exactly what they see now.
  - It is a stolen win in every other way: they are robbed, everybody sees it, and if you had promised to stay down, you broke it, and they have a receipt on you. **The one difference is that you don't lose the 2 Office.** For the Outlaw it counts as one of the two.
  - *The office told me to* is a new thing that you can say afterwards. It can be true, and it can be a lie, and he will say that he has no idea what you mean. The last page knows.
- **Nobody knows who is on the slate.** Somebody can tell you, and it can be a lie. The six can borrow, and be asked, by the same rules.

## 9. The hat

If the company is behind the mark by $30 or less after a show, counting what is banked, the hat goes round. *Nothing, $5* or *$10,* sealed. In the morning, Rev says only what was in it. *Seven of you, and eleven dollars. I counted it twice.* If it gets the company over the mark, everybody who put something in goes up 1 Office. Who put in nothing is on the last page.

## 10. Good guys and bad guys

On the first night, after the envelope: *Are you a good guy or a bad guy?* One question, and two answers. Everybody knows everybody's, and it is on their page.

| | |
|---|---|
| **A good guy** | Doesn't go down for being robbed. The crowd is sorry for them |
| **A bad guy** | Goes up 2 for a robbery, and not 1. The crowd loves to hate them |

- Vic and Silk are bad guys. Birdie, Colt and Ox are good guys. El Presidente says that he is a good guy, and nobody in the building has the heart.
- **You can turn once.** After you steal a win: *Say sorry to them,* or *Enjoy it.* A good guy who enjoys it is a bad guy from tomorrow. A bad guy who says sorry is a good guy. It is in the Courier, and it puts you up 1 Over the first time.
- It is what the crowd thinks, and nothing to do with who can be trusted. The six know the difference, and might say so.

---

## 11. The six, the screens and the words

- By the same rules as everybody. They put in a word for somebody they like, or against somebody that they have a receipt on. A Kingmaker always does. Silk borrows. Ox never does. Colt puts $10 in the hat, and tells people.
- **Nothing here may give away who has packed.** Somebody who borrows, puts nothing in the hat, or gives him a name has packed no more than 15 points more often than somebody who hasn't. A frightened person and a leaver should look alike.
- No ordinary day has more taps than now. The list, the hat and the slate each add one or two, only on their own days, and never two of them on one day with the cupboard as well. If they would meet, the cupboard goes first and the hat waits.
- The office is `places/office.jpg`, and he is `faces/office.jpg`. The owner may make a picture of the hat. If `art/items/hat.jpg` is there, use it. If it isn't, use the words. Don't make any.
- Save key `receipts-call-6`, and codes `C6.` and `R6.`

## 12. The tests and the targets

The swap, the secrets and the save tests cover who gave which name, who is on the slate, what he asked, and what each of them put in the hat. Also: a push is booked to win the next two and no more; nobody is asked for a favour that they can't do, and nobody who is booked to win is ever asked to do anything about a match; the page of whoever was robbed, or held on, is the same whether the office asked for it or not; the slate can't make a debt that never ends; *What gave them away* is only ever something that somebody really saw.

| 4,000 seasons of each kind of player | Has to be |
|---|---|
| Somebody gets away | 45% to 65% |
| Of those who go, it got them what they came for | 60% or more. It was 45% |
| When one of the six goes, the player had seen a sign | 45% or more. It was 34% |
| Each of the eight reasons, for somebody who plays towards it | **15% to 42%.** The Kingmaker 20% or more |
| Pushed by somebody else's word | At least one push in three |
| Somebody borrows | 40% to 80% of seasons |
| Borrowing whenever you can, against never | Within 3 points either way |
| The hat goes round | 15% to 40% of seasons |
| Good guy against bad guy, for the player | Within 3 points |

Add a player to `tools/bots.js` for each reason, who plays towards it: a Kingmaker who bends counts, votes and gives names, and a Receipt who tries to get their person caught. Judge the reasons by those, and not by the one who waits.

If a target is missed, change a number and not a rule, and say so in the pull request, as you did in round six.

Update pull request 3, and stop. The owner will be asked: **when somebody drove off, did you think "I should have seen that"?**
