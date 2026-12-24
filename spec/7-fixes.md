# 7. Fixes to step 1

The owner has played all ten nights of step 1. They said that it is more like a game, and that they would go again. They enjoyed working out if somebody had enough in the car to drive off with. **Keep that.** What got in the way was the wording: they didn't understand several screens, the ending didn't explain itself, and the humour had gone.

**How to do it.** Stay on `codex/step-1`, merge `claude/project-thread-bekhcl` into it (it only adds to `spec/` and `AGENTS.md`), and update pull request 3. Do everything on this page, and nothing from `8-more-ways.md` yet. Don't change how the six decide, or any number: that is for the next round. Then stop. Where a fix changes a screen, change `3-screens.md` to match. At the end, run `npm test` and the browser check, and put new pictures of the changed screens in the pull request.

## 1. Write in sentences

The dot has become the game's grammar: "Dropped · Birdie", "Belt · Silk", "Silk · Look after Colt · Stay down", "You · The Company Man · The solicitor · $0". The owner couldn't read these.

- Use " · " only for a date and a town, or a label and a number. Anything that says who did what is a sentence.
- This covers the paper, the morning notes, the wall, the promise on your card, "Shaken on", the board and the last page. The code is `paperLines()` in `story/match.js`, `morningNotes()` and `proof()` in `story/morning.js`, `slip()` in `story/said.js`, `standings()` and `reveal()` in `story/lastpage.js`, and `board()` in `screens/room.js`.
- "Silk and You" should be "You and Silk".

| Now | Instead |
|---|---|
| Dropped · Birdie | Birdie was dropped last night. |
| $280 in the tin. Belt · Silk | There is $280 in the tin. Silk has the belt. |
| Your word · Vic · Look after Vic / Vic · Stay down | You promised to look after Vic. Vic promised to stay down. |

## 2. Explain the call

On the car page, the owner read "A packed case, a passenger and $300 in the car. Either of you could take the job from night 3." They didn't know what it meant, and asked why somebody must be left behind. It also said "either of you" about two other people.

**What to say, in these words or close to them:** the National has one job. It goes to whoever rings him first and brings $400 on nights 3 and 4 and $300 from night 5. You can only do it while the other one is in the café, because nobody would let you drive away with the boys' money. So whoever was riding with you is left at the garage. **You never have to do it.** You can also stay, look after the tin, and win on New Year's Night.

- **Say it once, properly,** before the first ride, on a page of its own. No more than 80 words. Then again in one line on the first night that the phone works.
- **The car page says what is true of that car tonight,** with the names in it. Samples:
  - *There is $280 in Vic and Birdie's car. The National wants $300, so nobody can go in it tonight.*
  - *From night 5, there is $335 in Vic and Birdie's car. That is enough. If one of them has packed a case, they could ring tonight, drive off with it, and leave the other at the garage.*
  - For your own car, say "you", and say if your own case is packed.
- **Put a "How it works" button on the room,** with the call, packing, the tin, the keys, the belt, the shirt and the wall, two sentences each. Nobody should have to remember the first page.
- **When you choose what you came for, say which kind each one is.** The Company Man: *You are here to stay. You can't ring. Your job is to see that nobody else does.* The Receipt: *You have to go.* The others: *You can go or stay.* The Company Man stays in the game as he is, and can be offered in the first season. The owner chose him, set out never to ring, and enjoyed it.

## 3. The wall

The owner saw "On the wall · Colt pinned this on Silk. Colt · Look after Silk · Cover light / Silk · Look after Colt · Stay down". Nothing said which promise was broken, or what pinning does. The receipt already holds the broken promise (`proof.term`). Use it:

> *Colt has pinned a note on the wall for everybody to read. Silk promised to look after him on Thursday, and failed to protect him. Silk loses 2 Word.*

The first time that this happens, add: *Word is how far the boys believe somebody. It decides who gets the tin.*

## 4. The last page has to tell the story

"The finale needs more explaining rather than just a list." The page called "The six" gave each person's reason by name only, and nobody remembers seven names that they never chose. In this order:

1. **What happened, in three or four sentences.** For the owner's season it would have been: *Ten shows, and nobody rang. There is $515 in the tin, and the bank wanted $400. You finished as champion. You came to keep the company alive, and you did.*
2. **Why you won or didn't.** What you came for in a sentence, each thing it needed, and if you had it.
3. **How close it came,** from what really happened. The owner's "Not tonight" page was empty. It could have said: *There was $300 or more in a car on seven nights. Nobody in it had packed. Silk packed on 13 December, and from the 18th nobody would ride with him.*
4. **The two or three moments that mattered most (see file 10),** as sentences: the biggest lie that you believed, a promise broken to you, and the night that somebody nearly went. Leave out any that didn't happen.
5. **The six, one at a time, with their face.** What they wanted in a sentence, how far they got, and one thing that you didn't know. No reason is ever shown by its name alone. Samples from the owner's season:
   - *Silk was looking after Ox. He had to give Ox $145 and see him paid up, and he did. He had also packed his case on 13 December.*
   - *Vic wanted to drive off and leave Silk at the garage. He never packed. He took $20 out of the tin on the third night.*
   - *Ox wanted to be the biggest name on the poster. He got to 8 Over. You had 10.*
6. **Then "Every night, one by one"** behind a button, for anybody who wants it: the deals, the votes and the lies, in sentences.

"$0" and "The solicitor" become *paid up*, or *still owed the solicitor $60*. Say "got what he came for", not "Won". The copied text follows the same order.

## 5. Asking and telling

"Who you're supposed to choose is confusing." At present you pick a topic, then one of six faces, with nothing to say who any of them is tonight.

- **Start with the person in front of you.** The first choices are whole questions about them: *What will you do in our match tonight? What did you come for? Is your case packed?* Then *Ask about somebody else*.
- **Under every face in a list, say who they are tonight:** "your match", "counts your match", "has the tin", "wrestles Vic", "in your car".
- **Only offer people that the question makes sense for.** "Tonight's finish" is for people with a match, and the two who have the shirt and the tin.
- Telling works the same way, and shows the whole sentence before you say it: *Tell Vic: "Silk's case is packed. I saw it."*

## 6. Who has the shirt

The owner didn't know who was refereeing. "Shirt" is one word on a small badge, and nothing says what it means.

- Put tonight at the top of the room in plain words: *You wrestle Silk, and you are booked to win. Colt has the shirt, so he counts it.* Then the other match in one line, with its referee.
- The badge says "counts your match". Your card and the count say who is counting as well.

## 7. Backing out must not cost you the conversation

Opening somebody's face and going back uses up the only talk that you get with them that day. In the owner's season it happened ten times, in 36 conversations. In `rules/talk.js`, `meet()` marks the two as met before anything has been said.

- Looking costs nothing. A talk is used up when a handshake is accepted or refused.
- Until the bell, you can open the same face again and carry on. Keep today's limits on questions and counter-offers, but count them over the day and not the visit.
- When you really have finished with somebody, their badge says "you've talked".
- Add a test: open your opponent, go back, open them again, and shake hands.

## 8. The humour

The jokes are there in the hellos and the car. They are missing from every moment that matters, because those are labels. Most of it is already written. **Read each line again before you use it,** as `spec/6-words.md` says: no towns lost, no traitor, and nobody who isn't in this game.

- **Use the voices that nothing calls.** Each of the six has lines in `story/voices/` for these moments, and step 1 never shows them:

| List | When | For example |
|---|---|---|
| `heard` | You have just told them something | "Noted," says Birdie. She does actually note it. She has a very small pencil for this. |
| `kept` | You kept a promise that they know about | "You kept your word," says Silk. "How extraordinary. Are you feeling all right?" |
| `broke` | You broke one that they know about | "You gave me your word," says Birdie. "I had it here. I had made a space for it." |
| `glad` | You have said yes to their offer | "Good," says Vic. "That is a weight off." He does look lighter. He forgets his boots. |
| `nothing` | They won't answer about somebody | Ox thinks about {X}. You wait. "Big feet," says Ox, in the end. |
| `up`, `aim` | They tell you about somebody else | "I should sit on him, if I were you. I should sit on him and read a magazine." |
| `want`, `give`, `no` | They make, change or refuse an offer | "It was on my hand, but I had a bath." |

- `kept` and `broke` may only use what that person has seen or been told. `nothing` must look the same whether they know or not.
- **The room.** When you come in, one line about the town (`TOWN`) and one about what somebody is doing (`SEEN`), both in `spec/old-words/nightwords.txt`. *Silk is explaining to the desk that he has a booking. He has not got a booking. He will have one in a minute.*
- **The night.** `QUIET` in the same file. Several are in already. Use the rest, and don't cut them down. *You put a chair against the door. In the morning, you find that the door opens the other way.*
- **Late, sharing a room.** `HEAR` in the same file: one true thing about each of them, once a season. These are the sad ones, and they make the funny ones work.
- **The drive.** Some of `stories.txt`: Vic and the bins, Silk who was discovered in a hotel. Shorten each to one page and one answer.
- **The paper.** A line of small court notices, from `troubles-*.txt` and `road.txt`: *Room 6 against Room 7, in the matter of a wall.*
- Colt has two lines about Dutch, who isn't in this game. Change them.
- A joke never replaces the information. Say what happened, then the joke. Pills and drink stay straight.
- **Leave for step 4:** court itself, the ribs, and the troubles on the road.

## 9. Say who a lie is about

On the last page, "Your case is packed", said by Silk to Ox, was about the player. Always say who it is about.

## 10. A pointless counter-offer

Ask Silk for $5 and he can answer "you give $5, you get $5". Never offer the same thing on both sides.

## 11. A change of mind isn't a lie

If somebody tells you their plan, then shakes on something else and does that, the last page lists it with the lies. Say that they changed their mind, and leave it out of the lie count. Report the lie number again: 82% is probably too high.

## 12. The scene when you are left behind

The words say that the car has gone, and the picture shows you sitting in it. Use the phone box until the new picture arrives. The spec asked for this picture, so correct it there.

## 13. Plainer words at the garage

Use the lines from `spec/mock`: "It would pay what you owe", "It is what you came for". Move "If two ring, both are caught" above the buttons.

## 14. Starting again

There is no way to leave a season before it ends. Add a small "Start a new season", with a second tap to confirm.

## Before you say that it is finished

Play one season on a screen 390 × 664 as somebody who has never seen the game, and answer these from the screen alone:

1. Why might somebody drive off tonight, and who would be left?
2. Who is counting your match?
3. What was broken when a note goes up on the wall?
4. What did each of the six want, and did they get it?

If any answer needs the spec, that screen isn't finished. Keep to the limit of 40 words before the first button, except on the first page about the call, "How it works" and the last page.
