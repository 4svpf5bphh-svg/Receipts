# 16. The eighth round: what the six say, and what they do to each other

**File 15 is built and reviewed, and it is good. This is the round to do now.** It is step 3 of `4-build.md`. Where it differs from files 1 to 15, it wins.

The drawings are in `mock/round-8.html`. Tap through them, or add `#all`. The rules for screens in file 12 still hold.

Three commits, and every test has to pass before the next is started: **A,** small things and the clips. **B,** what they do to each other. **C,** what they say.

**Why this round.** On an ordinary night the six have about five conversations, and more than three of them are between two of the six, with an offer or a claim in it. The player is shown who met, and **not one word of what was said.** Nights full of deals and lies are going on in the next room, and it looks as if nothing is. All of this was counted on round seven.

---

# A. Small things

1. **The clips.** The owner has made two short silent films and three pictures. They are in `art/clips/` and `art/places/`. `spec/film.patch` puts them in, against `ba804e7`: `git apply spec/film.patch`. It has been tried. The garage has its own picture now, the phone has rain, and when somebody leaves you, you watch the car go.
   - The still is always there first. If a film can't play, nobody is told, and nothing waits for it. An iPhone on Low Power Mode won't play it, and *Reduce motion* turns it off.
   - `tests/rules.test.js` forbids `fetch(` anywhere, and it is right to. Allow exactly one: `screens/film.js`, for a path that starts with `art/clips/`. An iPhone won't play a film straight from a server that can't send part of a file, so the whole file is read first.
   - **The film of the car leaving only plays when somebody has left you.** Never on *engaged*, never when a car is blocked, and never before the player could know.
2. **`town.jpg`** is behind the Courier in the morning, in place of `motel`.
3. *From The big city* has a capital in the middle. *From the big city.*
4. **Targets from file 15 that were missed are accepted.** The hat goes round in 14% of seasons, and that is fine. Somebody who plays towards the Outlaw, The Last Run or The Draw wins about half the time, and that is fine too: several people can win. The ceiling for those is 55% from now on. Don't tune them.
5. **New pictures from the owner.** Each one replaces what is on that screen now.

| | Where |
|---|---|
| `places/mirror.jpg` | You have left somebody, and are looking back. In place of `carnight`. The snowy road is pale, so check that the words over it can be read |
| `places/mattress.jpg` | *Rev has put a mattress down* |
| `places/alley.jpg` | The man in the alley |
| `places/cage.jpg`, `places/collar.jpg` | The offer of that kind of match, once it has been picked or offered, and the match itself. While you are choosing between them, `curtain` stays |
| `places/votes.jpg` | Three hands go up. **Only once court has voted, and the case is being opened.** Never while anybody is voting, and never when it stays shut |
| `items/hat.jpg` | The hat going round, and Rev's count in the morning |
| `items/packed.jpg` | A case that has been opened in front of you, and was packed. **Never a hint, a claim, a sign or a picture on somebody's page** |
| `items/keys.jpg`, `items/belt.jpg` | The truck keys and the belt, wherever the tin already has a picture, and beside them in what is in the car |
| `places/boiler.jpg` | The two of them by the boiler, listening and walking in. Court keeps its own picture |
| `places/collector.jpg` | You can't pay, and he is at the door: asking for help, the hammer, and what he does after it. Never for a payment that you have made |
| `places/belt-up.jpg` | **You** win the belt, once the count has finished, and never before it. Not for one of the six, because the hands are nobody's in particular. The arms run down behind the first lines, so check that they can be read |
| `items/gloves.jpg`, `postcard`, `keyring`, `buckle`, `coat`, `medal` | What they leave with you: section 6, on the page about you, and when somebody goes. The buckle looks like the belt when it is small, so its name is always beside it |

---

# B. What they do to each other

Every one of these is for all seven seats, by the same rules. Numbers go in `rules/table.js`, appetites in `seats/temper.js`.

## 1. Listening

Once a night, from show 2, you can catch two of them at it. On the main screen, with *Rev has put a mattress down*, one line: ***Vic and Birdie are by the boiler ›***

It is a conversation that has really happened this morning, between two people who aren't you, with an offer or a claim in it. Choose it with labelled dice. If there wasn't one, there is no line. **Never choose it for what was said.**

| | |
|---|---|
| **Listen** | You hear one thing that was said, in their words. *Vic tells Birdie, "I saw it myself. Silk's case is packed."* Or what they shook on. 1 time in 4 they catch you |
| **Walk in** | They stop. One of them tells you what it was about, and it can be a lie. You can't be caught |
| **Leave them to it** | |

- **What you hear was really said. It doesn't have to be true.** That is the whole point of it. It goes in *What you know* under who said it, with *You heard it through a door.*
- Caught: they both think less of you (0.3 of trust), and they know what you heard.
- **They can listen to you.** After everybody has talked, each of the others may listen to one conversation, by how nosy they are. If they are caught, you are told: *Silk was on the stairs.* If they aren't, you aren't told, until the last page. Somebody who heard you promise a thing to two people can say so.
- Something overheard is a claim like any other. You can tell somebody else, and *How do you know?* gets one more answer: ***I heard them say it.*** That can be a lie too.

## 2. Not speaking

When somebody's trust in somebody else falls to −2 or lower, **they stop speaking.** It shows, because everybody can see it.

- It lasts for two nights. No more than two pairs at once, and nobody is in two of them. If there would be more, the worst goes first.
- **While it lasts, those two can't talk, can't make a deal and can't share a car or a room.** They can still wrestle each other, with nothing agreed. If one of them had promised the other a lift, it is off, and nobody has broken anything.
- A row takes a passenger away from somebody who may have been counting on one. **That is what it is for.** Never make a row, or stop one, because somebody has packed.
- On the main screen, their role changes to *not speaking to Ox*. For you, *won't speak to you*, and tapping the face gives you one line and a way back, not a dead button.
- It ends early if a message gets through (below), and then they each go back to −1.
- It can happen between you and one of them. It can never be more than one of them.

## 3. Passing it on

**You can ask somebody to tell somebody else something.** On *Tell him something*, one more line: *Ask him to pass something on.* Who to, then the same claims that you can already make. You can't use it for a deal.

**They ask you, too.** Mostly somebody who isn't speaking, and sometimes somebody who would like it to come from you. When you next open the other person's door, you have it with you: ***Vic asked you to tell him something.***

| | |
|---|---|
| **Say it as it was said** | |
| **Change it** | The same question, with your answer |
| **Keep it to yourself** | Nothing happens. If you don't go near them, this is what you did |

- **It arrives as *Vic told me*,** which the game has already. So a message is a claim, with a source, and the person who gets it can't tell if it has been changed. Nor can you, when one gets to you.
- **How each of the six passes it on:**

| | As it was said | Changed | Kept |
|---|---|---|---|
| **Vic** | 55% | 35%, to something kinder | 10% |
| **Silk** | 40% | 45%, to something that suits him | 15% |
| **Colt** | 100% | | |
| **Birdie** | 80% | | 20%, and if you ask her, she says so |
| **Ox** | 60% | | 40% |
| **El Presidente** | 75%, **and he tells the whole room** | 15% | 10% |

*Kinder* is *Nobody did it* for a blame, *I trust you* for trust, and *open* for a case. For anything else, Vic leaves it alone. *Suits him* is his own answer to the same question.

- **They compare notes.** The next time that those two talk, share a car or share a room, there is an even chance that they find out it was changed. The first time, whoever carried it loses 0.3 with each of them: *You could have misheard.* After that it is 1. Nobody gets a receipt for it.
- **A message about anything, passed on as it was said, between two people who aren't speaking, ends it.** Whoever carried it goes up 0.4 with both. So you can be the one who makes peace, and be thanked for it. Or you can change one word, and have a very good excuse.
- One message out, and one in, for each person, each night.

## 4. What it does to the rest

- The six use all of this. Somebody who hears that a case is packed acts on it as they would on any claim. A leaver isn't kinder or crueller with a message than anybody else.
- On the last page, a new line under each night where it happened: **What got changed on the way.** *You asked Silk to tell Ox that you trusted him. Silk told Ox that you didn't.* And who was listening to you. At most two for a night, the ones that changed somebody's mind first.

---

# C. What they say

**All of these words are written. Use them as they are, in curly quotes, and don't add to them.** They are in `16-words.md`.

## 5. They notice what happened

When you open somebody's door, they say one of three to five general things, whatever happened yesterday. That is most of what is thin about them.

**There are eight things that they can bring up,** in this order: you stole a match from them; they stole one from you; you hurt them; they hurt you; you share a tin; they have the tin; you rode together last night; you haven't spoken for three shows. The first that fits, and that hasn't been used with that person this season. If none of them does, a greeting, as now.

- **Only something that you both know.** So nothing here can give a secret away.
- **Hurt means the same words for a liberty and an accident.** Never look at which it was.
- It is the first line on the page. It costs no tap.

## 6. In the car

The drive has one line, and only Vic and Silk have a story. Now all six have three, one for each time that you ride with them: `16-words.md`, section 2.

- Their line, then two things that you can say back. Tap one, and they answer. No more than that. A fourth ride has the lines that are there now.
- **One of the two is the better answer, and it depends on who they are.** It is worth 0.2 of trust. The other is worth nothing, and never takes anything away. Don't say which was which.
- **The second story always leaves you with something of theirs:** his gloves, a postcard to post, a key ring, a buckle, a coat, a medal. It shows on the page about you, with their name. It isn't worth anything, and you can't sell it. It is only there so that you have it when you go.
- It has to be the same whether or not anybody in the car has packed, and whether or not anybody rings.

## 7. Whoever is left

The owner has left Birdie at the garage and didn't feel bad. **They should be allowed not to, and it should be harder.**

- **When you go,** after what you see in the mirror: what you still have of theirs, if they gave you something. Then who went back for them. Whoever liked them the most, and wasn't you. If nobody did, *{X} walked.*
- **When they leave you,** the same, the other way round.
- **On the last page, a letter,** in the hand of whoever was left. From the one who left you, if it was you. Two for each: one if they trusted you, and one if they didn't. Pinned up like a note from the board, on its own screen, before the sums. **It never says what was decided by dice, and never tells the player how to feel.**
- If two of the six left each other behind, there is a letter from that one as well, to whoever went. You get to read it.

## 8. Not a script

- At most one new screen on an ordinary day: the boiler. Messages and stories are on screens that are there already.
- No more than about 35 words on the screen before the player can do something.
- None of the words in `16-words.md` may be chosen by whether something is true. If you have to look at `S.secret` to pick a line, it is wrong, except on the last page.

---

# The tests and the targets

The swap, the secrets and the save tests cover who listened, what they heard, what was carried and what it was changed to. Also: what you overhear was really said, that day, by that person; a message that was changed looks the same to whoever gets it; two people who aren't speaking are never in a deal, a car or a room together; nobody can be shut out by more than one person; the line in the car doesn't change with a packed case or a call; a gift is never worth money.

| 4,000 seasons of each kind of player | Has to be |
|---|---|
| Somebody gets away | 45% to 65%, as now |
| Of those who go, it got them what they came for | 60% or more |
| When one of the six goes, the player had seen or heard a sign | 50% or more. It is 51% now, without anything overheard |
| A night has a pair who aren't speaking | 20% to 50% of nights |
| One of them won't speak to you | No more than 1 night in 8 |
| Packed, for people who aren't speaking against people who are | Within 10 points |
| Something you overheard was true | 55% to 85% |
| Listening every night, against never | Within 4 points either way |
| Changing every message, against passing on every message | Within 4 points either way |
| A message that you sent got changed or kept | 20% to 45% |
| Being told about each other | The player hears at least one claim that wasn't made to them in 9 seasons out of 10 |
| Each of the eight reasons, for somebody who plays towards it | 15% to 55% |

Add players to `tools/bots.js` who listen every night, who change everything, and who carry everything faithfully.

If a target is missed, change a number and not a rule, and say so in the pull request.

Save key `receipts-call-7`, and codes `C7.` and `R7.`

Update pull request 3, and stop. The owner will be asked: **who did you leave, or who left you, and did you feel bad?**

**Pictures.** Everything that this round needs is in `art/`. Don't make any.
