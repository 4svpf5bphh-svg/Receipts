# Working the match

Two people about to have a fight stand behind a curtain and agree how it goes. Then either of them can break it, and still lose when they’re told to. That’s the next big thing in the game. After it: lying down for somebody on purpose, because it wins you the year.

The owner’s own year asked for the second half. He was champion in the triple threat at Kettle Point, one night ahead of the Matron, with two to go. He wanted Chip to pin him, so that the belt went to somebody who couldn’t catch him, and the Matron could only draw level. There’s no way to do it. `options()` in `rules/scrap.js` never offers it, and `endings()` only lets you lie down for the belt if you promised.

**Branch.** `codex/work`, from the latest `claude/project-thread-zoc9u0`. If it’s already there, carry on with it. Push it before you build anything. After each section: tests pass, commit, push, and bring the list at the top of `HANDOVER.md` up to date. On a long section, push every half an hour and say that it’s half done. Don’t merge it into anything.

**Files.** Rules in `rules/work.js` and `rules/lay.js`, words in `story/work.js` and one or two more, screens in `screens/work.js`. None over 300 lines. `flow.js`, `talk.js` and `booker.js` are full: add a call and nothing else. Every number goes in `WORK` in `rules/table.js`. The words given here are the ones to use, unless one isn’t true.

**The switch.** `WORK.on`. With it off, every roll, choice and result is what it is at `a09b47f`. Rolls that decide if somebody keeps to a plan have their own draw, like `rules/wild.js`.

## 0. One small thing first
The gun on the bonnet can now come from a receipt that’s two shows old. “He’s waited a long time to say it” isn’t true then. Leave that sentence out unless it’s four shows or more.

## 1. The plan
**Where.** Any ordinary match of yours, for the belt or not. That’s about 17 of the 24. A cage, a collar, a barn, a tag and every other kind of match with its own rules stays as it is. So does a match with the enforcer, and one with Apollo at Halloway in July.

**When.** It takes the place of “What do you show them first?”, so a match isn’t any longer. Whatever’s agreed, your first move comes from it: the best one that you know of that sort, from `kit()`, named on the button. What you’ve been taught still counts.

**The page.** Their face, one line of what they’d like, and three answers:
1. **Their way.**
2. **Your way.** One other plan, whichever suits you best tonight. They say yes or no like any other small favour, and the button gives the odds in the same words. If it’s no, you go out and call it there.
3. **Call it out there.** No plan. It’s the match that you have now, first choice and all.

| Plan | First move | What it does, if it’s kept |
|---|---|---|
| **Look after each other** | `work` | Every risk halved for both, all night. Body down 4 less for each. Noise down 6 |
| **Tear the house down** | `spot` | Noise up 14. Body down 5 for both |
| **Go long** | `work` | Noise up 9, Office up 3 for both. Body down 3, Burnout up 4 |
| **Work the bad knee** | `trick` | Noise up 12, and nobody’s touched. Only if one of you has something hurt. Say which part, and whose |
| **Make them look strong** | `spot` | For whoever’s booked to lose. They don’t lose any Over, and they like the winner more. The winner’s Word up 3 |

Start with those numbers, and tune them against the targets at the end. “Look after each other” takes over from the `clean` promise in Talk Business. If you’ve already asked for that before the match, that’s the plan, and there’s no page.

**What they ask for** comes from something true: they’re hurt, they’re tired, this town likes it, they’re booked to lose, or they’d like the scout to see it. It’s never picked because they mean to break it.

**What you can know.** Under what they say, two facts at most, and only true ones:
- What they’ve done before, with you or anybody: “Kept his last three.” “He caught Colt with one at the Lakes.”
- What’s between you: “He’s still got a receipt for you.”
- Never a percentage for whether they’ll keep it, and never a hint of what they’re planning. The face goes by how they feel about you.

## 2. Keeping it
Halfway through, the plan comes due. This takes the place of the moment that needs an answer (`rules/moments.js`), only in a match with a plan. It’s one short line of what’s happening, and two buttons:
- **Keep to it.** The button says what you’ll both get.
- **Take a liberty.** You hit them for real. The button says what it costs.

They choose at the same time, and neither of you knows.

| | They keep it | They don’t |
|---|---|---|
| **You keep it** | The plan pays. You like each other a bit more | Body down 10, and they’ve got an edge if it turns real at the end. You get a receipt for them |
| **You don’t** | Their Body down 10, and you’ve got the edge. They get a receipt for you. Word down 4. 40% that it’s court | Body down 8 each. Noise down 10. Nobody’s owed anything |

- The edge goes in `m.hand`, worth about 8. It only matters if somebody won’t lie down.
- On “Work the bad knee”, a liberty is on that knee. It’s hurt properly, at one step and never a lasting injury. On “Make them look strong”, there’s no blow: the winner doesn’t let them up. The loser’s Over goes down 4 more, and the winner’s up 3.
- The new charge is `plan`: “changing it halfway”. “{T} was promised one thing, and {X} did another. In front of everybody.”
- Whether they keep it goes by how loyal they are, what they think of you, a receipt, and whether they’re planning not to lie down anyway. Over a year, most keep it about 85% of the time. Silk and Vic are nearer 65%, and Colt and the Matron nearer 95%. El Presidente keeps to it, and tells everybody that it was his idea.
- Breaking a plan isn’t crossing the booker. Nobody in the office is told how you worked it, only who won.
- What somebody did is remembered in the save, and it’s what the facts on the next page come from. The road, court and the last page of the year can use it.

## 3. Lying down
**In an ordinary match.** When you’ve got them beaten, “Pull him on top” is offered for the belt as well, promised or not. It costs what not doing as you’re told always costs, and they owe you. Never with Apollo’s contract, and never where `endings()` leaves it out for another reason.

**In the triple threat.** This is the owner’s plan.

*Before.* Under Talk Business with either of the other two: “Pin me tonight”. It takes the place of “stand together” if you use it, and not both. What they say depends on them:
- They want the belt, and they’ll nearly always say yes. The exceptions are somebody who likes the other one a lot more than you, and somebody who’s promised.
- **They can smell a rat.** If you’ve got a receipt out on them, or you’ve lied to them or broken a plan with them this year, they say yes and don’t believe it. The page gives it away honestly, in what they do: “Chip says yes. He says it to the door.” He’ll hesitate in the ring.
- Somebody who likes the third one more than you may warn them: 40%. You’re told afterwards, not before.

*In the ring.* When the three of you are up (`three` in `options()`), there’s a fourth choice, “Lie down for Chip”. It’s there whether you asked first or not. Then:
1. **Do they cover you?** 95% if you asked and they believe you. 55% if you never asked. 40% if they smell a rat.
2. **Does the other one get there?** 25%. 50% if they’ve been warned. 10% if whoever you’re lying down for already sent them out.
3. If both go your way, it’s one, two, three, with the usual wait. If not, everybody’s up again, the third one has a receipt for you, and it goes on as booked. You get one go at it.

The button gives the real chance of the whole thing, and what it costs. It’s never hidden, and never called a trick.

*What it’s worth.* Under the button, one line of sums, and only when they’re true: “You’re two nights ahead. If Chip has it after tonight, the Matron can’t catch you.” “If Chip has it, the Matron needs the last night, and she’d only draw level.” Use `scores()` and the shows that are left. Say the same on the Board on the day, for anybody who’s in front and in the match, so that nobody has to think of it for themselves.

*What it costs.*
- If the booker wanted that, nothing.
- If he didn’t, it’s what lying down always costs: Office down 7 (`gave` in `rules/result.js`). It counts for any aim about going against him. It doesn’t cost you the match on New Year’s Eve, because `refused` in `rules/booker.js` leaves out `gave`. Leave that as it is, and say on the button what it does cost.
- Whoever you lay down for owes you a favour. The one you did out of it has a receipt, and likes you less.
- 50% that it’s court: `lay`, “lying down”. “{X} lay down for {T}. {X} picked who to lie down for.”
- The crowd hates it. Noise down 12. The Courier says that he’s seen better acting at the school.

**They can do it to you.** It has to work both ways. In the triple threat, a champion who’s there, who can’t stand you or means to stop you (`agenda`), and who likes the other one, can lie down for them: 35%, and once a year. You get one go at stopping it: the same `save` as now. If somebody’s told you beforehand, that’s a rumour like any other, and it’s true.

**What the year remembers.** “At Kettle Point, you lay down for Chip. The Matron was one second away.” Only the second sentence if it’s true. It goes on the last page, in the copied summary and in the saved year.

## 4. The words
About 130 short lines. Nobody sees the same one twice in a year.
- What each of the eleven asks for, in their own voice: one line for each plan that they’d ask for.
- For each plan: four lines for when it comes due, three for kept, three for when you break it, three for when they do, two for both.
- The lines for lying down.

These show how it should sound. Use them, and write the rest to match.

**What they’d like**
- Vic, look after each other: “‘I’ve got a daughter getting married on Sunday,’ says Vic. ‘I’d like to walk her in. Not be wheeled.’”
- Birdie, tear the house down: “‘There’s a balcony,’ says Birdie. You both look at it. ‘I’m only saying that there’s a balcony.’”
- Ox, make them look strong: “‘My mum’s in,’ says Ox. ‘Could I nearly win?’”
- Rev, go long: “‘Give them half an hour,’ says Rev. ‘Some of them have come on a bus.’”
- Silk, the bad knee: “‘Go for the knee,’ says Silk. ‘They’ll love it. Not actually the knee. Near the knee.’”
- El Presidente, tear the house down: “‘Tonight we make history,’ says El Presidente. ‘I have made it before. I will show you where to stand.’”

**When it comes due**
- Look after each other: “You’re both on one knee, breathing. This is where you get a minute each. Nobody’s holding a clock.”
- Tear the house down: “You’re on the top rope with your back to {him}. {X}’s meant to be under you. You can’t look.”
- The bad knee: “{X} puts the leg out for you, and looks away. {He}’s trusting you with it.”
- Make them look strong: “{X} has you down. This is where you let them get to two.”
- Go long: “It’s been eighteen minutes. You’re both supposed to have another ten.”

**Kept**
- “{He}’s there. {He} catches you, and nobody in the building knows that {he} did.”
- “You go nowhere near it. {X} screams the place down. Somebody’s nan is crying.”

**You broke it**
- “You put your whole weight on it. {X} doesn’t scream this time. {He} just looks at you.”

**They broke it**
- “{He} isn’t there. You land on the floor, on your side. {X}’s fixing {his} hair.”

**Lying down for Chip**
- “You lie down. There’s no other way to put it. You get on your back in the middle of the ring, and look at the lights. Chip looks at Norris. Norris looks at Chip.”
- He covers you: “He lies across you as if you might be hot. ‘Is this it?’ he says. ‘This is it,’ you say.”
- He doesn’t: “Chip stays where he is. ‘What’s the catch?’ he says. He’s got his hands up.”
- The Matron gets there: “Two. The Matron has him by the boot. She pulls him off you the way that she’d pull up a carpet. Then she looks down at you. She’s worked it out.”
- It works: “Three. Chip’s got the belt, and no idea why. The Matron’s got her arms folded. She’s doing the sum.”

## 5. What it should do
- The three you know (climber, loyal climber and casual) stay within 4 points of where they are at `a09b47f`.
- **Two new players** in `tools/bots.js`: `keeper`, who always keeps to it, and `breaker`, who never does. Neither beats the other by more than 5 points. The breaker should win more matches that turn real, and have fewer friends, more court and more receipts.
- A third, `layer`, who’s a climber and lies down in the triple threat when the sums say so. It wins the year more often than a climber who’s in the same spot and doesn’t, by 3 points or more. If it isn’t worth doing, it isn’t a plan.
- Lying down works between 45% and 70% of the time if you asked first and they’ve no reason to doubt you, and under 35% if they do.
- Stars across a year stay within 0.15 of now. Injuries stay within 10%.
- Each plan turns up in at least half of all years. No plan is more than a third of them.

## What to leave alone
- The odds of a real fight at the finish, apart from the edge above. The owner loves that bit.
- Four talking buttons, and three or four choices on a page.
- The wild side, July, and every match with its own rules.
- El Presidente’s never the butt of it, and nobody finds out who he is.
- Not mates, and not a second year. But keep both choices in section 2 in the save by seat, and never decide theirs from yours. One day the other one will be a person.
- No pictures: use `curtain` for the plan and `ring` for the rest.

## Checks
You run these and fix what fails, before you say that it’s finished.
1. `node tools/check.js a09b47f`. All of it, with the replay turning `WORK.on` off.
2. 1,200 years of each player in section 5, before and after, with the wins, stars, injuries, court, plans kept and broken by who.
3. Set up the owner’s own night: show 23, you as champion on 6, the Matron on 5, Chip on 3. Run it 2,000 times each way: asked, not asked, and with a broken promise behind you. Give the table.
4. A test that what the button says is what happens, for every choice, champion and not, including the line of sums.
5. A test that nothing on the page gives away that they’ll break it: the same words, face and facts come up as often before a kept plan as a broken one.
6. Pictures of every new page and ending at both sizes, with the longest names. **Look at every one.**
7. No line from here is seen twice in a year.
8. Old years: some from halfway through a match at `a09b47f`, some with a `clean` promise already made, and one saved on each new page. Reload each.
9. `spec/1-rules.md` says what the game does now.

**The report** goes at the top of `HANDOVER.md`, under forty lines: what passed, the tables, the files that the page needs, and anything here that turned out wrong.
