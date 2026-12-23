# 2. The six, and how they decide

The six are Vic, Silk, Colt, Birdie, Ox and El Presidente. Each sits in a seat that a friend will take one day. **So an NPC can do nothing that a person can't, and knows nothing that a person wouldn't.** The code on this branch already works like that. Keep it.

## 1. The seat

- The game gives a seat its **page**: only what that wrestler has seen, been told, or done. The seat gives back an answer. There is nothing else.
- An NPC decides from its page, its temperament (`seats/temper.js`) and a dice throw that is labelled with the season, the day, the seat and the question. **Never throw dice in the order that things happen to be called,** or the swap test breaks.
- NPCs never see your card, your case, your cash, your Office or what you came for, unless their page says that they found out.
- **An NPC must react the same way to a liberty and to an accident.** It doesn't know either.

**The questions that a seat is asked**

| When | Question | Answer |
|---|---|---|
| Day | Who do you go to? | A name, or nobody |
| Day | What do you say to them? | An offer, a question, a claim, or leave |
| Day | They offer you this. Well? | Yes, no with a reason, or a counter-offer |
| Day | They ask you this. Well? | A claim, or silence |
| Bell | Your card | Neck, their neck, the finish. Or the shirt. Or the tin |
| After the show, if you can't pay | How? | One of three |
| Road | Riding with the tin, holding keys, at the garage | Pocket $20, delay, coffees, sit, bank or National |
| Night | One unused call | Name a case for the office |
| Night | Where you sleep, and if you look in their case | |
| Night | Pack, unpack, or leave it | |
| Night | Spend a receipt? | Which, and how |
| Night | A name for the tin | |

## 2. Would they ring?

This is what the whole game leans on. **Everybody can go. Nobody has to.** Even Ox has a night when he would.

**Packing.** Each night from show 2, if the case isn't packed: chance = `itch × 0.2`, and 0.15 more if they are behind with what they owe. Add half their itch if their car carries the tin, belt or keys. El Presidente adds 0.2 on nights 2 and 3. The Company Man never packs.

**Ringing.** These chances apply to the National when the car can go. Sitting and the bank are separate options in section 4 of the rules.

- If it wouldn't pay what they owe: no.
- If going tonight, and leaving *you* there, would give them what they came for: `itch × 2.6`.
- If not: `itch × (0.14 + 0.07 × the number of the show)`.
- Then multiply by `1 − 0.12 × how much they trust whoever is in the car` (trust goes from −3 to 3).
- Never more than 95%.

So being good to somebody makes them slower to leave you. It doesn't make you safe.

**Write down every no.** When somebody could have rung and didn't, keep the night, who was in the car and how close it was. The last page needs it.

**Who they ride with.** For each pair, each side scores the other, and the lower score counts:

- Start at 0.5. Add 0.6 × trust.
- Add 0.5 for a free bed, and 0.15 more for each box that they have lost. Otherwise add 0.2.
- From show 3 a car meeting tonight’s price adds 1.6 times trust and subtracts 0.95 and 1.1 times danger. On cheaper rides with another carrier, use 0.15 times Word less 1.1 times danger. Packing adds a pull towards valuable cars and the Receipt target. Both scores must exceed 0.3.
- Trouble adds 0.12 danger shared between the people nearby. Hearsay depends on trust in the speaker. An observed packed case counts six and a denial cannot clear it.
- Price each side by cash, later payment risk, favours, trust, the job and tonight’s ride. Ask for more or refuse a poor deal. Call in favours and trade silence for unpacking. The road and telephone chances are in `seats/temper.js` following file 8.

**Who they write down for the tin:** trust, and 0.35 × Word, less 1.2 × how much they seem like somebody who would go, and never somebody whose packed case they have seen. If they promised you their vote, they keep it as often as they keep anything.

## 3. What they are like

The same code runs all six. Only the numbers are different. These are the ones that the simulation used, and the rest are already in `seats/temper.js`.

| | Itch: wants to go | Keeps their word | Gets up | Holds on | Looks after you | Looks in cases | Holds a grudge | Takes from the tin |
|---|---|---|---|---|---|---|---|---|
| **Vic** | 0.53 | 0.60 | 0.30 | 0.30 | 0.75 | 0.25 | 0.3 | 0.15 |
| **Silk** | 0.74 | 0.35 | 0.55 | 0.50 | 0.50 | 0.60 | 0.4 | 0.45 |
| **Colt** | 0.45 | 0.90 | 0.20 | 0.15 | 0.85 | 0.15 | 0.1 | 0.04 |
| **Birdie** | 0.48 | 0.95 | 0.50 | 0.55 | 0.70 | 0.20 | 0.9 | 0.02 |
| **Ox** | 0.40 | 0.95 | 0.08 | 0.30 | 0.85 | 0.08 | 1.0 | 0.05 |
| **El Presidente** | 0.54 | 0.70 | 0.75 | 0.20 | 0.80 | 0.15 | 0.20 | 0.20 |

**What a player can learn, and never be certain of**

| | How they lie | What makes them go |
|---|---|---|
| **Vic**, 48 | He tells you what you want to hear, and the next person something else | He thinks that everybody else is going to |
| **Silk**, 31 | About what he will do. Never about money | Money. He is ready before anybody |
| **Colt**, 23 | He doesn't. He repeats other people's lies, and believes them | Somebody has told him that he should |
| **Birdie**, 43 | She leaves something out. Ask her straight, and she tells you | You broke your word to her |
| **Ox**, 51 | He says nothing, and you have to notice | He has been hurt by somebody that he looked after |
| **El Presidente** | He tells the truth as if it were a joke, and jokes as if they were true | He said that he would |

- **What somebody came for changes them.** Birdie with the Receipt isn't Birdie with the Company Man. A player who has learned the six should be right about two times in three, and not nine in ten.
- **Your own reputation** starts as the new one: they expect nothing of you. By about the fourth deal or match, they go by what they have seen.
- **Trust** moves on what happened, and never on what was said nicely. A kept deal +0.4 (0.5 for a big one that came off, 0.2 for a small one). Got up on: −0.7, or −1.6 if there was a deal. Hurt: −1.5. A big one that went wrong: −0.7, **whatever the reason.** Dropped on something small: −1.1. A night in the same room: +0.3.

## 4. What they say

- An NPC talks only through offers, answers, questions and claims, told in its own voice. `story/voices/` has the pattern.
- Each seat picks one story about why they came for the whole season. A bluff uses a different reason, with a name when needed. Do not volunteer a bluff about leaving the listener behind.
- **A lie uses the same line as the truth.** Whoever writes a line has to read it twice: once as if it is true, and once as if it isn't. If it only works one way, rewrite it.
- When a claim is a lie, it should be a lie *for a reason*: to get into a car, to get the tin, to stop somebody else getting it, or to send you after the wrong person. **At least three seasons in four should have a lie told to the player that changed something.** In the last build, it was three in five.
- **They want things from you.** Somebody who has packed starts being nice to whoever can get them the tin, just as you would. That is the only sign, and it looks exactly like somebody being nice.
- **They do things without you.** Every morning, the board should show at least one thing that two of them have arranged, and one that you wouldn't have expected.

## 5. When a friend takes a seat

Later, a person can sit in any of the six. They get the page, the burden and what that wrestler came for. The temperament and the written lines are switched off. Nothing else changes. Don't build this now. Don't make it harder either.
