# The wild side of 1984

The owner’s idea, 28 December: “wrestling back then was mental”, and the game’s too tame. Somebody going for the belt meets the man in the bar who says it’s fake in 6 years out of 100, and the man with the chair leg in 2. This job makes the nights matter. The words are in `spec/12-wild-words.md`.

**What he agreed.** Trouble finds you more when you go out. It still finds you when you stay clean, less often. Each page once a year at most.

**Branch.** `codex/wild`, from the latest `claude/project-thread-zoc9u0`. If it’s already there, carry on with it. Push it before you build anything. After each section: tests pass, commit, push, and bring the list at the top of `HANDOVER.md` up to date. If a section’s long, push every half an hour and say that it’s half done. Don’t merge it into anything.

**Files.** Rules in `rules/wild.js` and `rules/wild-pages.js`, words in `story/wild.js` and one or two more, screens in `screens/wild.js`. None over 300 lines. `flow.js` and `talk.js` are full: add a call to them and nothing else. Every number goes in a `WILD` table in `rules/table.js`.

## 0. Three small faults first
From the review of the last job.
1. On the page after the match, a partner who helped is printed inside the newspaper cutting. Move it out of the paper, to where the money is. When it’s a receipt, say who had come: “Ox was standing there first. He took it for you. Vic went home. Ox’s Body down 9.”
2. When the main button sticks to the bottom of the screen, the page can be seen through the gap under it. Close the gap.
3. “The Matron won at Fallow Cross. The Matron is in the main event.” Say the name once.

## 1. How it works
**Two moments in a night, never both.**
- **The yard**: after the bills and before you choose where to sleep.
- **Late**: after you’ve chosen where to sleep, and before who you’re riding with. It depends on where you are: the bar, the motel or the car.

**One page to choose on, and one for what came of it.** Then the night carries on where it was. Both have to survive closing the browser, and nothing’s decided until you press.

**How often.** At least one show between two of them, except for the coach. None on the night of show 1. On the night before New Year’s Eve, nothing that can cost you a show. If more than one could happen, take one you haven’t seen, by weight.

| | Pages a year, on average |
|---|---|
| **Clean**: never the bar, and always the safe way out | 3 to 5 |
| **Casual** | 5 to 8 |
| **Wild**: the bar every other night, and says yes | 8 to 10 |

Start with a 30% chance in the yard when a page fits. Late, start with 70% at the bar, 18% at the motel and 8% in the car. Add 10 at the motel when your Burnout’s 50 or more. Then move them until the table’s right.

**The save.** `S.wild` holds what’s been seen, the last show it happened, how many times you’ve joined in, and what you owe your body for it. `rules/mend.js` adds an empty one to an old year. A year that has seen `real` or `punch` counts as having seen “Is it fake?” or “The man by your car”.

**The switch.** `WILD.on`. With it off, every roll, choice and result is what it is at `fdd7bf8`, and `real` and `punch` are back in the pool. With it on, those two are gone, because the new pages replace them. The rolls here have their own draw, like `rules/car-help.js`, so that they don’t move anything else.

**Rules for every page.**
- There’s always a safe way out. It costs you pride and not much else, and it’s never switched off for want of money.
- **The button says what it costs before you press.** If it can cost you a show, it gives the chance, and “You’d miss the Lakes.” If you’re champion: “You’d miss the Lakes, and lose the belt.” Use the real chance and the real next town.
- Nobody dies. Nobody’s shot. Nobody’s hurt so badly that they’re gone for good.
- What it costs goes through what’s there: Body, Burnout, Word, Office, Over, money, receipts, favours, court, Mrs Lamb’s table and the police stop. No new numbers for the player to watch.
- The face on the page says how they feel about you. It never says what they’ll do.

## 2. The room at the end of the corridor
The big one. It’s the quickest way there is to get rid of Burnout, and it comes back.

**When.** Late, at the motel or the bar. Once in each tour at most, and each tour has its own page: Silk in winter, Dutch in spring, a man who sells swimming pools in summer, and Chip in autumn. If the host’s hurt, away or champion in autumn, Colt takes Chip’s place, with his name in the same words. It weighs double when your Burnout’s 50 or more.

| Join in | Burnout tonight | Next two mornings | Not waking up in time |
|---|---|---|---|
| First time this year | −25 | +5, +5 | none |
| Second | −20 | +7, +7 | none |
| Third | −14 | +8, +8 | 15% |
| Fourth | −8 | +10, +10 | 30% |

- Body down 6 every time. The button gives all of that: “Burnout down 14 tonight. It comes back over two mornings. 15% that you don’t wake up, and you’d miss Dry Fork.”
- Not waking up works as it does with pills (`slept`). It isn’t rolled on the night before New Year’s Eve, and the button says so by leaving it out.
- **It leaves something behind.** 50% that somebody had a camera: log a `photo` of you, and it turns up at Mrs Lamb’s like any other. If there’s no photograph, 40% that something’s in your coat: that’s a packet, and the police stop can find it. Give the police page its own words for that, because they aren’t your pills.
- The camera is in the words before you choose, in winter, spring and summer, so nobody’s surprised. There isn’t one in autumn: only the coat.
- **One and leave.** Burnout down 5, Word up 1.
- **Shut the door.** Nothing gained, and the host likes you a little less.
- **In autumn it’s different.** There’s no party. Chip’s on his own, and he’s had too much. Join in, sit with him till it’s light (Burnout up 6, Word up 4, he owes you one), or shut the door (he’s in hospital for the night: out for one show, 60%, and never if he’s champion).
- If your burden’s Drink, “one and leave” is a lemonade. If it’s Pills, use the extra line. There’s no joke in either.

**Photographs of you now only come from something you did.** With the switch on, `papers()` still rolls for you at the motel, so that nothing else moves, but logs nothing. Everybody else stays as they are. The sources for you are this room, Connie’s first page and nothing else.

**At home.** If a photograph of you is sold, or is out on the table, and your burden’s Family or Ex, the next telephone call has the line for it in the words file, and Burnout goes up 6. Once a year.

## 3. Heel heat
These are for a heel who’s doing the job properly.

**The man by your car.** Yard. You’re a heel, and either you won tonight or your Over’s 55 or more.
- *Hit him first.* The chance is 35% plus half your Body, between 40% and 80%. Win: Over up 5, Word up 2, Body down 3. Lose: Body down 14.
- *Let {partner} have a word.* Only with a regular partner who’s fit. Ox, Dutch, Vic or the Matron: it’s over, and you owe them one. Anybody else: their Body goes down 10, and 50% that you get a receipt for it. Say which it’ll be on the button.
- *Go back in and wait.* Burnout up 4, Word down 3.

**The crowd round the car.** Yard. You’re a heel at the Lakes or Kettle Point.
- *$20 to the policeman.* It works.
- *Drive.* 55% that you get through, and Over goes up 3. If not, a $35 bill for the glass, two shows from now, with its own words and its own name in `billWho`.
- *Sit there till they get cold.* Burnout up 9, Body down 2.

**The man in the ring.** This one’s a moment in the match (`rules/moments.js`), for a heel, and for a babyface at Port Calder or Dry Fork, where they like it the other way round. Give the three answers numbers like the moments beside it. Same rules as the rest: once a year.

## 4. The bar and the motel
**“Is it fake?”** The bar. Takes the place of `real`.
- *Put a hold on him.* The same chance as the man by your car. Win: Over up 5, Word up 4. **Lose: Over down 6, Office down 8, Word down 4, Body down 5.** Losing to a man in a bar is the worst thing that you can do for the business, and the button says so.
- *Ask {tough one} to show him.* Only if Ox, Dutch, Vic or the Matron is at the bar. You owe them one.
- *Buy him a drink.* $6, or nothing if you haven’t got it. 35% that one of the boys saw, and you’re up in court for it: a new charge, `laughed`.

**The hotel bill.** Bar or motel. One of Dutch, Silk, Colt or Chip put the television through the window, and the night manager’s got everybody’s bags. Whoever it was, they were in that motel or bar tonight.
- *Pay him.* $60. Word up 6. Whoever it was owes you $60, in the same way as any other debt.
- *Tell him who it was.* Office up 2, Word down 5, and a receipt.
- *Go out of the window.* Body down 5, Over down 2. Your boots are still in there.

**The wrong door.** The motel. One of Vic, Silk, Colt, Birdie, Dutch, Chip or the Matron, who’s staying there tonight. Pick the highest in line.
- *Shut it.* 60% that they saw you, and owe you one.
- *Buy the film off the man with the camera.* $15. You’ve got the photograph, as if you’d won it at Mrs Lamb’s.
- *Tell everybody at breakfast.* Two of the others like you more. A receipt from whoever it was, and a photograph of them is logged.

**The snake in the bath.** The motel, July only. There’s no cost worth worrying about. It’s there because it’s funny.

**The call from the cells.** Bar, motel or car. It’s your regular partner, or somebody in the first four in line, and they’d been out tonight.
- *Drive over and pay.* $40. They owe you a favour.
- *Ring the booker.* He gets them out, and he’s furious. Their Office down 10, yours up 3, and a receipt.
- *Go back to sleep.* They miss the next show, and it’s a receipt that they’ll collect first.
- **If it’s the champion**, the booker won’t leave the belt in a cell. If you go back to sleep, he fetches them himself. They turn up and defend it, with Body down 15 and Office down 8, and you still get the receipt. The button says so. Nobody loses the belt because of a telephone.
- **El Presidente has his own**, in the words file. It isn’t about drink, and nobody finds out who he is.

## 5. Connie
A woman who works the motels on the route. She’s a person with a plan. She isn’t a joke, she isn’t a reward, and nothing explicit goes on the page. The narrator doesn’t have an opinion about her job. She does.

1. **The ice machine.** Winter or spring, late, at the motel or the bar.
   - *Let her in.* Word up 2. 35% that somebody gets a picture of her leaving, which logs a `photo` of you. The button says that somebody might.
   - *Go and talk to the man.* The same chance as the man by your car. Win: Word up 5. Lose: Body down 8.
   - *“Try the desk.”* Nothing happens to you.
2. **The film.** At least four shows later, spring or summer, if you helped her. The night porter’s been selling the room next to hers to a man with a camera. She wants the film, and she’s got a plan.
   - If there’s a photograph of you that nobody’s bought yet, it’s on there. If there isn’t, there’s one of whoever’s highest in line and has one. The words say which. If there’s neither, this page doesn’t happen.
   - *Keep the porter talking.* 65%. Win: if it was yours, it’s burnt, and can’t be sold. If it’s somebody else’s, you’ve got it. Lose: Over down 3, and he puts the price up: $15.
   - *Give her the money for it.* $25. The same as winning.
   - *Stay out of it.* She does it on her own. If it was yours, she burns it, and you owe her nothing. She remembers.
3. **Autumn.** What happened to her depends on you.
   - If you helped her, even once: she’s got the diner on the Halloway road. Breakfast. Body up 8, Burnout down 10, and she tells you one true thing that she’s heard, through `learn()`. If you gave her the $25, you get it back.
   - If you told her to try the desk: she tells the Courier exactly that, with your name in it. It’s true. Over down 4, Word down 2.
   - If you never met her, there’s nothing.
   - This one has one button. It doesn’t count towards how many pages you get.

## 6. The gun
Once a year at most, and in about a third of years. Shows 8 to 22, in the yard. **No jokes on either of these pages.** Nobody’s shot, and nobody says “it wasn’t loaded”.

- **On the bonnet.** Vic, Silk or Dutch, with a receipt for you that’s at least four shows old, who can’t stand you (−3 or less).
  - *Give him tonight’s money.* All of tonight’s pay that you’ve still got. The receipt’s settled.
  - *Say what you did.* Out loud, with people listening. The receipt’s settled. Word down 6, Burnout up 8.
  - *Tell him to put it away.* 50%. He does: Word up 5, and the receipt stays. He doesn’t: he takes your car. $20 to get it back, or Body down 8 if you haven’t got it, and Burnout up 15.
- **The takings.** Anybody. A boy has come for the ticket money, and you’ve walked in on it.
  - *Give him your envelope.* Tonight’s pay that you’ve still got. Office up 8, because the booker kept his.
  - *Stand still.* He goes, with the booker’s money. Burnout up 8, Office down 2.
  - *Talk to him.* 45%. He puts it down: Office up 10, Over up 5. He doesn’t: he takes your envelope as well, and Burnout goes up 15.

## 7. The coach
Every year, on the night of show 20, in the yard, whoever you are. The booker’s hired a coach to take everybody for a steak and back, and there’s a bar on it. It takes the place of any other page that night.
- *Sit at the front with the booker.* Office up 4, Burnout up 4. Silk gets the scissors to Colt’s hair. Colt has a receipt for Silk, Over down 4.
- *Go to the back.* Burnout down 18, Body down 6. The same happens to Colt, and you were holding the torch. A receipt from Colt, and 40% that you’re up in court for it at the next session, as `coach`.
- *Take the scissors off him.* Body down 5, Word up 5. Colt likes you a lot more, and Silk less. Colt keeps his hair.
- If either’s away or hurt, use Dutch for Silk and Chip for Colt.

## 8. What it remembers
- The last page of the year gets one line for the wildest thing that you did, and one if you never went through a single door. Both go in the saved year.
- No new aims, no prizes, and no counter on the screen.

## What to leave alone
- El Presidente is never in anything with drugs, sex or a gun, and never takes the mask off.
- Drugs are written straight. No amounts, no prices, nothing on how. “Cocaine” is said once in winter, and after that everybody knows.
- What sex the player is never comes up.
- No real names, and nothing that points at a real night. The owner’s made the pictures, and they’re in `art/` and listed in `screens/art.js`: places `party`, `carcrowd`, `coach` and `connies`, and one face for Connie, `connie`. The words file says which goes where. Don’t make any others.
- Not agreeing how to work the match, not mates, not a second year.

## Checks
You run these and fix what fails, before you say that it’s finished.
1. `node tools/check.js 8c3be05`. All of it. That’s `fdd7bf8` with the new pictures in, and no change to the rules. Against `fdd7bf8` itself, the check stops at the pictures. The replay turns `WILD.on` off as well as the others, and has to match every choice.
2. Two new players in `tools/bots.js`: **wild** (goes for the belt, the bar every other night, joins in every time) and **clean** (goes for the belt, never the bar, always the safe way out. It lets Connie in: staying clean isn’t the same as being unkind).
3. 1,200 years of each, before and after. The climber, the loyal climber and casual win within 4 points of now. **Wild and clean are within 5 points of each other.** If wild wins by more, make the mornings worse. If clean does, make them better. Don’t touch the odds in the ring.
4. A table of how often each page turns up, for clean, casual, climber and wild, and shows missed because of it. Every page turns up for somebody in at least 5% of years. No year has two guns, or two rooms in a tour.
5. `tools/pages.js wild` takes a picture of every page and every ending in this job, at both sizes, with the longest names. **Look at every one.** Nothing cut off, nothing under the button, no sentence that starts with a small letter.
6. Repeats: no line from here is seen twice in a year.
7. Old years: open some from the middle of a night at `fdd7bf8`, some that have seen `real` or `punch`, and one saved on each new page. Reload each.
8. A test that the button’s cost and the real cost are the same, for every choice on every page, champion and not.
9. A test that El Presidente can’t be picked for a room, the wrong door, the gun or the bill.
10. `spec/1-rules.md` says what the game does now.

**The report** goes at the top of `HANDOVER.md`, under forty lines: what passed, the two tables, the files that the page needs, and anything here that turned out not to be true.
