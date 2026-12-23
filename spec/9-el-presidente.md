# 9. El Presidente

The owner wants a new wrestler in the game. **He goes in with the second round, after `8-more-ways.md` works with six.** Then do the balance once, for both. Where this page differs from files 1 to 8, it wins, and they should be changed to match.

He takes a **seventh seat**. Nobody makes way for him.

Write him with affection. The player should be glad every time that he walks in, and should still check the car afterwards.

## 1. Who he is

A proud masked wrestler in purple and gold, with a cape, a sash and a laurel wreath on his mask. He behaves as if he really was elected. Nobody knows by whom, and nobody has liked to ask.

- **Generous.** He tips people. He thanks the man who sweeps up, by name.
- **Mischievous, and afraid of nothing.** He says out loud what everybody else is hiding.
- **He makes speeches,** with one hand raised. They are short, and they usually end in applause.
- **When he is crossed, he goes quiet** and straightens his sash.

**Always**

- The joke is his swagger, or everybody going along with it.
- Plain, confident English, like the others. The big words are about votes, the cabinet, the people and the motorcade.
- He is "El Presidente" in every sentence. Under a small face, where that doesn't fit, use "Presidente". Never shorten it to "Pres" on a screen. In the code, his id is `presidente`.
- He sleeps in the mask, and nobody remarks on it.

**Never**

- **Never a joke about his size,** what he eats, or how much room he takes up. Ox and Birdie don't make one either.
- **No accent, no broken English, no Spanish phrases for colour,** and no jokes about a country.
- **Nobody learns who is under the mask.** Nobody asks, guesses or takes it off. He has no other name in the game, the code, the tests or the commit messages.
- **Never dealt the Pills, Drink or Sick parents burdens.** The other three only.
- **Never pitiful.** If he is left behind, he is already making a speech to the café.

## 2. What is different about him

Everybody else starts out straight. **He doesn't, and he tells everybody.**

- **On the first morning of every season,** the board says that he has made a speech, and that he is going to leave with the tin. It is there every season, whatever he came for and whatever he is going to do, so it proves nothing. Even the Company Man says it.
- He is likely to have packed by the third night. The others mostly haven't.
- He doesn't always go. In the prototype he was the one who left in about 1 in 5 of the seasons where somebody did, which is a little less than Silk.

So the player has somebody to watch from the first night, while the quiet ones get on with it.

**In `seats/temper.js`,** as a start:

| Itch | Keeps their word | Gets up | Holds on | Looks after you | Looks in cases | Grudge | Takes from the tin | Tells you his plan | Quiet | Greed |
|---|---|---|---|---|---|---|---|---|---|---|
| 0.6 | 0.7 | 0.75 | 0.2 | 0.8 | 0.15 | 0.2 | 0.2 | 0.6 | 0 | 0.1 |

One new number, `early: 0.8`, is added to his chance of packing on nights 2 and 3. It is 0 for everybody else. The Company Man still never packs, whoever has it.

| | How he lies | What makes him go |
|---|---|---|
| **El Presidente** | He tells the truth as if it were a joke, and jokes as if they were true | He said that he would |

## 3. Seven seats, and seven jobs

With six, whoever has the keys wrestles as well. With seven, somebody would have nothing to do on most nights. So **looking after the truck becomes a job of its own,** and there are exactly seven:

| Four wrestle | One has the shirt | One has the tin | One has the truck |
|---|---|---|---|

- **Whoever has the keys doesn't wrestle that night.** They have the truck, $10 for petrol, and the choice of the long way (`8-more-ways.md`, section 1).
- **Keep the truck on time and your Office goes up 1.** It makes up for a night off the card. When the truck is late, nobody gets it, whether it was snow or the long way. Otherwise the number would give it away.
- The keys can't go to whoever has the tin, to the champion on a title night, or on the first night to the player or Vic, who are wrestling each other.
- If somebody is out hurt, fill the jobs in this order: tin, truck, four wrestlers, shirt. Rev counts if nobody is left.

**Seven is an odd number, so one person drives alone each night.** They can't leave anybody, and nobody can leave them.

- **The one alone can never have the tin or the keys.** If a ride would strand whoever has them, it can't be offered or agreed to. Say why in one line: *That would leave Ox on his own with the tin.*
- It isn't a punishment. Give the drive alone its own lines, as now.

**Later steps.** The union needs six of seven to sign. Court and the names need no change.

## 4. The screens

- Six faces in the room, and in every list of people, at 390 × 664 without scrolling sideways. Two rows of three.
- Every person must still be reachable in one tap from the room, and the limit of 40 words before the first button stays.
- "The five" becomes "the six" wherever the player can read it, and "the six of you" becomes seven. The last page has a part for him, like the others.
- **A season that was saved with six seats can't be carried on with seven.** Give the save a new number. Say that the company has a new wrestler, and start again. Don't let it fail, or carry on in the wrong place. Replay codes need the new number too.

**Pictures,** already in `art/faces/`: `presidente.jpg`, `presidente-friendly.jpg`, `presidente-guarded.jpg`. They are shown by the same rule as everybody else's (`story/looks.js`). **The look must never depend on whether he is lying, or has packed.** His neutral picture is already grinning, which is fine, because he always is.

## 5. What he says

These are to copy, and to write more like. He needs as many lines as everybody else, in `story/voices/`, `story/bench.js`, `story/road.js`, `story/ordinary.js` and `story/people.js`. Every line that he says about himself has to work when it is true and when it is a lie.

**The first morning, on the board.** One each season:

- El Presidente has addressed the locker room. He is leaving with the tin, the belt and, if there is room, the truck. Everybody laughed. He laughed last.
- El Presidente has announced that he will be robbing the company. He thanked everybody for their support.
- "One of us will drive away with everything," El Presidente told the locker room. "I would like it to be me." There was applause.

**Hello**

- “Ah. The people.” El Presidente shakes your hand. There is only one of you.
- El Presidente stands up, so that he can invite you to sit down.
- “My door is always open.” He is sitting in the corridor.
- “Walk with me.” You go as far as the sink, and back.

**Yes**

- “Signed.” He signs it on the air. There is a long bit at the end.
- “The motion is carried.” You look round for the others.
- He shakes on it with both hands, and turns you a little towards where the camera would be.

**No**

- “No. But I loved hearing it.”
- “I put it to the cabinet.” He opens his locker and looks in. “No.”
- El Presidente raises one hand until there is silence. It was quiet already. “No.”

**When he won't say**

- “No further questions.” That was the first one.
- He gives you a full answer. Afterwards, you can't find one in it.
- El Presidente waves to somebody behind you. There is nobody behind you.

**If you ask what his plan is**

- “I'm going to leave you all at a garage,” says El Presidente. He pats your arm. “I've been very open about it.”
- “I'm staying to the end,” says El Presidente. “They'd never cope.”

**Getting into a car: yes**

- “You may ride with me. Wave when I wave.”
- “I accept. I'll sit in the front, where they can see me.”
- “The motorcade leaves in ten minutes.” It is the one car.

**Getting into a car: no**

- “Not tonight. The seat has been promised.”
- “I'd be delighted. No.”
- “I can't be seen to have favourites.”

**On the road**

- El Presidente waves at every car that you pass. Some of them wave back.
- He makes a short speech to the man at the petrol pump. The man claps. You get the stamps.
- You ask him who voted for him. “I'd only gone in to use the telephone,” says El Presidente.
- He sings all the way to the bridge. He knows the first verse of everything.

**He has gone, and you are holding the coffees**

- The car has gone. There is a signed photograph on your bag. *To my people.*

**You go, and he is in the mirror**

- *If he trusted you:* El Presidente sees the car move, and raises one hand. The whole café waves with him.
- *If he didn't:* He is standing on a chair, and everybody in the café is listening. He has got to the part about loyalty.

**You kept your word:** “I'll be mentioning this,” says El Presidente. He means in a speech.

**You broke it:** El Presidente straightens his sash. It takes him a long time. “I see,” he says.

## 6. What was checked

The same prototype as in `8-more-ways.md`, with seven seats. 300 seasons for the first table, and 800 for each number in the second. Differences of less than about 4 are noise.

| | He is simply added | The truck is a job |
|---|---|---|
| People with nothing to do, each night | 0.9 | **Almost none** |
| Nights when the tin or the keys were alone | 5 in 1,984, before the rule above | **0** |
| Who goes | | Silk 31, him 26, Vic 19, Birdie 19, Colt 12, Ox 8, a player who only copies the five 21 |

| Wins | Six seats | Seven, truck is a job | And 1 Office for being on time |
|---|---|---|---|
| Stays, and trusts everybody | 17% | 11% | 13% |
| Stays, and uses everything | 20% | 15% | 15% |
| Waits for what they came for, and goes | 28% | 23% | 24% |
| Takes whatever the night offers | 31% | 25% | 27% |

**Weak spot: everybody wins less with seven,** because each of them wrestles less often, so they climb more slowly, and more of them go under. The Office helps a little, mostly the Company Man. Get the rest back with what people are paid or with how far they have to climb, and not by making the National easier. The targets in `8-more-ways.md`, section 8, are the same with seven.

**More targets**

| | Has to be |
|---|---|
| Of the seasons where somebody goes, he is the one | 10% to 25% |
| He has packed by the end of night 3, unless he is the Company Man | At least 70% |
| Any one of the six is the one who goes | Never more than 30% |

**New tests**

1. Every night with nobody hurt has seven different people in seven jobs.
2. The person alone never has the tin or the keys.
3. When the truck is late, no page and no number shows if it was meant.
4. The first morning's notice comes up in every season, and doesn't depend on his case or on what he came for.
5. He is never dealt the three burdens above.
6. His picture is the same whether he has packed or not.
7. A season saved with six seats starts again with a message.
