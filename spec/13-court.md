# 13. The fifth round: wrestlers' court

**Do this straight after file 12, in the same round, in commits of its own.** Every test for file 12 has to pass before this is started. The owner asked for it to come back, so it comes ahead of the cupboard and the money. It doesn't need anything from step 2. This page replaces section 15 of `1-rules.md`.

There are five drawings of it at the end of `mock/round-4.html`. The picture is `art/places/court.jpg`, and the judge is `art/faces/rev.jpg`.

## 1. What it is for

By Sunday, a lot of things have gone wrong, and nobody can prove anything. Court is where everybody has to say a name out loud. **It can be right, it can be wrong, and it can be used to ruin somebody.**

| | Ringing the office | Court |
|---|---|---|
| What it costs | Your one call | Nothing, unless you are wrong |
| Who decides | You | Three of the six who aren't accused |
| When | Any night when calls are allowed | After shows 5 and 8 |
| Do they know that it was you? | Yes | Yes. Hands go up |

The court never says that somebody is leaving, and it doesn't have to pick anybody.

## 2. How it goes

**The night of shows 5 and 8, before bed**

1. **The silly charge.** Rev has a towel on his head, and nobody is allowed to mention it. He reads out one charge about something that really happened this week, and decides it there and then. If it is against the player, they get to plead: *Guilty* costs $5 and gets 1 Word, because everybody likes that. *Not guilty* costs $5, and gets nothing. Rev has never found anybody not guilty.
2. **Who is leaving us?** One name each, or *I don't know*. It is sealed with the rest of the night, after the name for the tin.

**The next day**

3. **The charge.** The most named is accused, if at least two people wrote the name. On a tie, it is the one with the least Word. If nobody has two names, or the office has caught the accused in the night, there is no trial: Rev folds the towel up. From now until the case is opened or the vote fails, Rev sits on it. Nobody can pack it or unpack it.
4. **The accused says one of three things:**

   | | What it does to the votes |
   |---|---|
   | *Open it, then.* | Anybody who isn't sure leans towards shut. Anybody who has seen it packed doesn't |
   | *Ask {X} what he did on Wednesday.* | Points at somebody who was near something on *What went wrong*. Those who trust {X} less than the accused lean towards shut. {X} leans towards open |
   | *I've got nothing to say.* | Nothing |

   None of them opens the case. Somebody who has packed can say any of them, and so can somebody who hasn't.
5. **Two others speak,** one against and one for, if there is one. They say something that is on their own page: a trouble that the accused was near, a broken promise, what they saw in the case, who told them what. They can lie, as they can anywhere.
6. **Anybody with a receipt on the accused can put it on the bench.** It is spent. Everybody hears it, and it counts for more than talk. It takes no Word off by itself, which is why somebody might pin it up instead.
7. **Everybody but the accused votes:** *Open it* or *Leave it shut*. It is sealed with the match card, on a screen of its own. The player can still go round the room before that, and make deals about it. *I'll vote your way in court* is a new promise that can be kept or broken.

**After the show, before the cars leave**

8. **Hands go up.** Everybody sees who voted for what.
   - **Fewer than three:** it stays shut, and nobody ever finds out until the last page. The accused remembers who had their hand up. **If they had packed, they can still go tonight.**
   - **Three or more, and it is packed:** they are caught. They lose all their Word, and they can't ring the National.
   - **Three or more, and it isn't:** everybody who voted to open it loses 1 Word, and the accused gets 1. They choose a sentence for whoever spoke against them, from three silly ones. It is served at the next show, and the paper reports it.

## 3. When it is you

You are asked the same things as anybody else. You pick one of the three answers, you can go round the room to ask for votes before the show, and you watch the hands go up. If it is opened, the things come out one at a time.

A company man has never packed, so court is a chance for him to be believed. He should want to be accused.

## 4. The six

- They write the name of whoever they most think has packed, from what is on their own page. Somebody who has packed can write any name but their own, and will often write somebody who isn't.
- **Their answer must not give it away.** Across 2,000 seasons, no answer can be more than 10 points more likely from somebody who has packed than from somebody who hasn't. The same goes for how long they take, and for their picture.
- El Presidente will conduct his own defence. He would like it noted that he is the president. He is no likelier to say so when he is lying.

## 5. The words

Start from the court in `old-words/tuesday.txt`. The owner found those scenes the funniest in the game. Keep the towel, the road atlas, *mind the lacquer*, and the way that it stops being funny.

- **The silly charges** come from `notices` in `story/match.js`, and from the week: a shared bed, a cold car, a hat, a sandwich, somebody who won when they were told not to. Twelve at least, and none twice in a season. **The ones about the week have to be true.**
- **What comes out of a case:** four things for each person. Three are always there and are about who they are. The fourth is a packed thing, or it isn't. Don't show it until the end.
- **Sentences:** carry somebody's bags, do the ring announcing, wear Silk's robe, sweep up with a towel on, sleep in the bath. Nothing about anybody's body, and nothing to do with pills or drink.
- Rev decides who speaks. He doesn't take a side, and he doesn't know.

## 6. The screens

By the rules in file 12: the silly charge, the name, the charge, the vote, the bench. Up to 60 words are allowed on the charge. Nothing else is added to the room, except one line in place of your match, on the day: *Silk is in court tonight. Three votes open his case.* Tapping it shows the charge again.

On the last page: who wrote which name, who voted for what, what was in a case that stayed shut, and the one lie that swung it.

## 7. The tests and the targets

The swap, the secrets and the save tests cover all of it: names, votes, a case that stayed shut and what Rev sat on. Also:

1. A trial never happens with fewer than two names, and never about somebody who has gone or been caught.
2. Nobody can pack or unpack a case that Rev is sitting on.
3. A vote that was promised and not given is a broken promise, and gives a receipt.

| 4,000 seasons of each kind of player | Has to be |
|---|---|
| Court nights with a trial | 80% or more |
| The accused has packed | 45% to 65% |
| The case is opened | 45% to 70% |
| Somebody gets away in the season | Still 50% to 75% |
| Votes the way the evidence points, against votes at random | Wins at least 3 points more often |
| A lie changed what somebody did, for the player who waits | 45% or more. It is 36.5% now |
| Accuses somebody who hasn't packed, to be rid of them | It has to work sometimes, and cost something most times |

In the first simulation of the whole game, with six seats, court took getaways from 66% to 62% of seasons. If it takes off more than that now, use four votes in place of three before changing anything else.

Update pull request 3, and stop. The owner will be asked: **who did you put in court, and were you right?**
