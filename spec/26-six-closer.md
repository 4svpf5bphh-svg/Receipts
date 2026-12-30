# Six shows: a closer race, and more of the solo game

The owner finished a whole tour with the computer’s mates on 30 December. They like it, and they want it “as close as possible” to the solo game. They also said: “with such a short window, it felt if I didn’t get a shot asap at the belt then I was never going to have time to catch anyone up.”

This file is the rules: what was broken, the booker, and the special matches. `spec/27-six-people.md` is the rest: people who react, the road, your own moves, and every check. Read both before you write any code. `spec/20` and `spec/21` still say how the six shows work. Where they differ from these two, these two win.

**Settled by the owner. Don’t change them:**
- Six shows. A night as champion is one night, always, the last one too.
- Two visits a show, everything sealed, and nobody has to be there at the same time as anybody else.
- Nobody picks moves live. Everything about a match is chosen before the bell.
- Four talking buttons, the same four in the same order. Three or four answers at most, anywhere.

**Branch.** `codex/closer`, from the latest `claude/project-thread-zoc9u0`. If it’s already there, carry on with it. **BASE** is the commit you branch from: write it at the top of `HANDOVER.md`. Push before you build. After each section: tests pass, commit, push, and bring the list at the top of `HANDOVER.md` up to date.

**What changes:** `mates/`, `screens/mates/`, `story/mates/`, their tests and tools. **What doesn’t:** `rules/`, `seats/`, `solo/`, and every page and line of the solo game. Import from them. If something in `rules/` only works for `'you'`, write a small version in `mates/`, and leave the old one alone.

## 1. Tours that are under way
The owner may have a tour half played, and a save is rebuilt from its closed sheets.
- `begin(setup)` takes `rules` (2 for every new tour) and `length` (6). A setup without them is an old tour. It plays to its end exactly as it does at BASE: same cards, same numbers, same pages, same sheets.
- Keep the old way behind one test, `S.rules >= 2`, in as few places as you can. Don’t copy whole files.
- **Length lives in one place.** Today 6 is written into `table.js`, `bots.js`, `choices.js`, `side.js`, `view.js`, `post.js`, `booker.js` and some pages. Read it from the tour. “The last night” means `show === length`, and so on. Only 6 has to play well. The owner may want longer one day, so it shouldn’t mean another hunt.
- `setup.shelf` (0 or 1) says which half of the new words and scenes a tour uses. The phone sets it from the tour’s number, so two tours running don’t share any.

## 2. Three things that were wrong
**The numbers at the top never move.** In the solo game a `+4` or `−20` pops up beside the number (`top()` in `screens/play.js`, `.stats u` in `screens/style.css`). The six shows have never had it. `topBar` in `screens/mates/main.js` needs the same, drawn the same way, with Burnout going up in the bad colour.
- They show once, when you first see the change: on “What’s changed” for the first visit, on the pay page for the match and the night, and straight away for a road answer or an offer (`spec/27`). Not after a reload, and not when you come back to the page. Keep what was last shown in the save, beside `beforeMatch`.
- They never show early. In the ring, the bar still has what you walked in with.

**“My burnout never seemed to change despite going to the bar.”** It did. The bar takes 20 off, but every match puts 14 on, and nothing says so.
- While a visit closes, write down every change to a person’s six numbers: what it was for, and how much it really moved after the limits of 0 and 100. That list is private to them, and it’s in `view().last` for their own seat only. It has to add up to the difference exactly.
- The pay page gets a box, **“What it did to you”**: a line for each number that moved, with its parts. “Burnout −6: the match +14, the bar −20.” Leave out what didn’t move. Money has its own box already.
- The night page says it before you choose. Under the bar: “Burnout −20. Tonight’s match puts 14 on.” Under the car: “Burnout +7, on top of the match’s 14.” If you haven’t got a match, it doesn’t mention one.
- No numbers change here.

**The referee.** Today there’s a button on Teddy’s two nights only, and his page hasn’t got a picture. In the solo game there’s always a referee, with a face, and you can always go and see them (`ref()` in `screens/rooms.js`).
- The Referee spot is there every night. The page has their face, their name, and the two lines about them from `REFS` in `story/people.js`: who they are and what they see.
- One row, and it’s one of your three things. The words are in `refLabel` and `refSays` (`story/office.js`).

| Referee | What it does |
|---|---|
| Teddy | As now: $15, and somebody else might have got there first. You only find out later |
| Dot | Burnout −4, Body +5, there and then |
| Norris | Word +2, there and then |

- Without a match you can see any of them. Teddy won’t take your money.
- The computer’s mates use all three.

**One more.** Somebody can say no to sharing a car by envelope, then pick you anyway, and you ride together with no explanation. Keep it, and say it on the pay page: “{X} said no, and then got in.”

## 3. A closer race
Claude tested about forty ways of doing this on thousands of tours. Making the tour longer made it worse, because whoever’s in front has longer to get away. This is what worked.

**A three-way for the belt on show 4 and on the last night.** The last night’s is in the cage.
- Three wrestlers: the champion, then the people with the fewest title matches so far, then place in line. If there aren’t enough people who are fit, the first computer wrestler in line.
- On the last night, people who can still win the tour go ahead of people who can’t. (Within one night of the leader: level on nights, the champion wins.)
- So everybody has had a title match by the end of show 4, unless they were hurt, sitting out or at a funeral.

**Who’s booked to win a three-way.** Draw from weights. For a person: `1 + 3 × (nights behind the leader) + 2 if this is their first title match`, then times `exp(0.03 × d)`, where `d` is their score in the line less the average of the people in the match, kept between −60 and 60. On the last night, somebody who can’t win the tour starts from `0.5`. For a computer wrestler, 0.5. The part with `d` is there so that nobody’s handed the belt for sitting about.

**Refusing to lose** keeps you out of the title picture for the next show, not the next two, and your wait carries on where it was. It’s still −24 in the line for two shows. The Board and the button’s note say the new rule.

Everything else about the booker stays. Shows 1, 2, 3 and 5 are booked as they are now.

**How a three-way works**
- The bout has `a`, `b` and `c`. One’s booked to win, and one of the other two is booked to be pinned. Everybody sees both. `boutOf` finds all three. `rival` gives one opponent today: look at every place that calls it, and decide there whether it means one of them or both.
- **The booked winner** keeps the booking, or lies down for one of the others if a deal or a favour says so. The rule about lying down hasn’t changed.
- **The two booked to lose** keep the booking, or fight for it. If one fights, it’s them against the booked winner, with the odds as now. If both do, it’s all three: each one’s chance goes by power, `exp(power / 11)`, the same as `odds()` in `rules/state.js`, with the booked winner’s usual edge. The button gives the chance if you’re the only one, and says so: “41% if the other one stays down.”
- No disqualification, so no chair.
- Envelopes work with either of them. You can agree with one how to work it, and not the other. Work, roughness and “if they cross you” are chosen once, and apply to whoever they’d apply to.
- All three get tired, get paid and get a title match on their record. The two who lose can still be hurt.
- If one of the three drops out before the bell, the next in the order above comes in. If nobody can, it’s an ordinary match.
- That leaves five for the other matches, so one wrestler has the night off. It’s never a person.
- **On the pages.** The poster has three faces. The ring has three across the top. The match tells you what all three did, and doesn’t give away who’s left until the count. Somebody can break up a count at two, whoever wins. The paper, the Board, the card and the copied report name all three.

**What it should come to**, 2,000 tours a line. Without the change is in brackets. Claude’s model wasn’t a real three-way, so the last figure may move a little.

| Three people | Should be about |
|---|---|
| Had a title match by the end of show 4 | 99% or more (91%) |
| Win it when their first title match was on show 2, 3 and 4 | 37%, 38% and 25% |
| Title matches each | 3.6 (2.9) |
| Settled before the last match | 25%, never over 30% (35%) |
| In front after show 3, and wins | 45 to 55% (47%) |

With four people, settled is about 16% (39%), and nobody goes without a title match (9%). With two it’s about 53% (69%).

`node tools/mates.js` has to pass everything it checks today, and check these as well. Two notes from the test. Idle players win under 8% only because of `d`. The friend who gives everything away is close to the limit of 10 points: Claude’s model had 11, against 10.6 for today’s rules on the same short run. If it’s over at 2,000 tours, the thing to change is the 3 and the 2 in the weights, or 0.03. Don’t move the limit.

## 4. Two different matches
Two of the six shows get a match that the solo game has. The poster says so, with a line on how it works, the way the solo game does (`story/kinds.js`). The places and the pictures are there already: `jacks.jpg` and `bullrope.jpg`.

**Show 3, the Lakes: lumberjacks round the belt match.** Everybody who isn’t in it stands round the ring, and it’s the one night when people without a title match can decide who gets one.
- On the second visit, everybody who’s fit and not in the belt match gets a spot in the room, **“Ringside”**, with both faces and three rows: look after one, look after the other, or put them both back fair. “Settled” needs it, like your plan.
- Looking after somebody: they get 3 Body back, and the other one loses 5. If somebody has a receipt for the one that they aren’t looking after, it’s 9, and the receipt’s used up.
- If the finish turns into a fight, everybody ringside is worth 3 points of the chance, either way, up to 12. The two in the match see “if everybody’s fair” beside their odds.
- Computer wrestlers go by what they think of the two. Somebody who misses the visit is fair.
- **Envelopes:** the two in the belt match can ask a mate to look after them, under Talk Business. Yes, no, or yes and don’t mean it. Saying yes and meaning it fixes the row, like a vote.
- It’s in front of everybody, so who did what is in the match and in the report. A promise that was broken is one of the lies.
- No disqualification, so no chair.

**Show 5, Kettle Point: bull ropes.** Every match with one of the people in it. The first to touch all four corners wins, and nobody’s pinned.
- “How rough?” becomes **“How do you pull?”** Drag them round: the crowd likes it (noise +5), and it costs you 3 Body. Let them drag you: it’s quieter (noise −3) and it’s worth 6 power if you go for the last corner yourself, because you’ve been touching them on the way past. Use the cowbell: 9 Body off them, Over +3 for a heel and −4 for a babyface, and the same receipt that Stiff gives.
- “As booked” is letting them have the last corner. “Kick out” is **“Go for the corner”**, with the same odds and the same price. No chair.
- The match counts corners, not to three. One, two and three each way, then the wait, then the fourth. Give both answers the same wait.
- Don’t let a line about a pin, a cover or a kick out into a rope match. The word check gets a list of them.

The last night’s cage stays as it is, with three in it.
