# 1. The rules

This is the whole game. It replaces every earlier set of rules. Numbers are starting values, checked with `spec/sim.mjs` (section 20). They all go in one file, `rules/table.js`.

Anything marked **[step 2]**, **[3]**, **[4]** or **[5]** arrives in that step of `4-build.md`. Everything else is in step 1.

## 1. The game in one minute

December 1984. Seven wrestlers, ten shows, and a company that is nearly bust. You owe money to somebody frightening, and you came for something that you haven't told anybody about.

The National has **one job**, and everybody has his number. You have one call for the season, shared between the National, the bank and the office. If you go, you take whatever is in the car with you, and you leave whoever you were riding with at a petrol station, 200 miles from home.

He won't get out of bed for less than **$400 on nights 3 and 4 and $300 from night 5**. He doesn’t believe the company is finished yet. You need that much aboard. So first you have to be trusted with something. Every night you ask yourself the same thing: *now, or wait?*

- **Wait,** and there is more to take. You may never be handed it again, and the person next to you may be thinking the same.
- **Ring the National,** and if anybody else is ringing the National on the same night, it is engaged. You are both finished, and everybody knows.
- **Never ring,** and if the company lasts until New Year's Night, everybody who has paid what they owe and got what they came for wins together.

**Everything else in the game has one job:** to change who trusts you, what is in the car, who is in the car, how badly you need to go, or how much you want to stay. If a feature does none of those, it isn't in.

## 2. Three things worth stealing

They are always on the main screen, with the face of whoever has them. **Each one comes from a different kind of trust,** so there are three ways to play.

| | Worth to the National | Who gives it to you | What it takes | The honest reason to want it |
|---|---|---|---|---|
| **The tin** | What is in it | The boys. Each night, everybody writes down one name for tomorrow | **Word** | Whoever has the tin, and whoever rides with them, sleeps in a bed for nothing |
| **The keys** to the ring truck | $100 | The man from the office, each morning | **Office** | $10 for petrol, every night that you have them |
| **The belt** | $200 | The crowd. You win it in the ring | **Over** | $15 more in the house, and your picture in the paper |

- **Nobody has the tin or the keys two nights running.** Tonight may be your only chance for a week.
- The belt stays with the champion until somebody beats them.
- The belt and the keys come to exactly $300, enough from night 5. The tin alone usually gets there at about the sixth show.
- Whoever has the tin doesn't wrestle that night.

**Giving out the tin.** In the night, each seat writes down one name. You can't write your own, whoever has it now, anybody who has been caught, anybody who is off the card, or the champion when the belt is on the line tomorrow. The most names wins. On a tie, the most Word, and then a lot. Nobody is told who wrote what until the last page. On the first night it is drawn out of a hat. If nobody is left who can have it, Rev looks after it, and it can't be stolen.

**Giving out the keys.** The office chooses the highest Office among those available, breaking ties by lot. Leave out yesterday’s driver, anyone caught, the tin holder, the champion on a title night and both Vic and you on opening night. The driver gets $10 for petrol and gains 1 Office on time. Neither snow nor the long way earns it.

**Seven jobs.** Give out the tin and the truck first, then book four wrestlers. The last person counts. Rev counts if an injury leaves the shirt empty. Every first morning El Presidente announces his intention to rob the company, whatever his reason for coming.

## 3. Who is in your car

Every night three pairs ride together and one person drives alone. The office pairs off the remaining riders at the bell. Nobody can offer or accept a ride that would strand the tin or keys. **Before the bell, you agree who you ride with,** or take your chances at the bell. It is one of the things that can go into a deal (section 9), it happens as soon as they say yes, and it can't be taken back. Everybody sees the cars, and what each car is worth.

- **What is in the car is in the car.** If one of you has the belt and the other has the keys, then there is $300 in it, and *either of you* could go from night 5.
- **The tin and the keys never travel alone.** If you have one and nobody has agreed to ride with you by the bell, the office puts somebody in with you, by lot, from whoever is on their own. The champion can go alone.
- The belt can change hands after the cars are settled. Work out what a car is worth again after the show.
- **Going alone** is safe. It costs you half a room, a free bed, and whatever you would have heard.

This is the question that everybody has to answer every night: *do I get in a car with somebody who has a perfectly good reason to leave me there?*

## 4. The phone

The keys holder can take the long way. Snow delays an honest truck one time in six. Either delay costs $20 and cancels every garage stop. The passenger riding with the tin can take $20 on the road.

On nights 3 to 9 both riders in a car meeting tonight’s price choose independently. The tin holder also chooses. Take coffees, sit with the car once a season, call the bank with the tin or call the National if eligible. Sitting or banking blocks a passenger before dialling, preserves their call and earns proof. Sitting without an attempt costs two Word, trust and a night in the car.

Banking protects the tin permanently, adds one Word and empties the travelling tin. Savings count towards the mark and cover shortfalls first. On nights 2 to 9 you can instead phone the office at bedtime. It opens a named case after packing. A packed case catches its owner and earns the caller one Word and one Office. A miss costs two Word and trust and gives the accused a receipt. Only the National can be engaged.

**The National.** **You can ring if all of these are true.** The phone screen shows them as a list, with a yes or a no beside each one:

1. It is after show 3 or later, and before show 10. Christmas night, after show 9, is the last time that he answers.
2. The car meets the asking price of $400 on nights 3 and 4 and $300 from night 5.
3. Somebody is riding with you.
4. **Your case was packed on an earlier night** (section 5).
5. You haven't used your call, and you haven't been caught.

It also shows, without stopping you: whether what is in the car would pay what you still owe, and whether going tonight would give you what you came for.

**What happens**

| | |
|---|---|
| Exactly one person in the company rings | They have gone. The season ends |
| Two or more ring on the same night, from any cars | It is engaged. All of them are **caught** (section 5), and have used their call. Everybody reads their names in the morning. The season goes on |
| Nobody rings | The petrol costs what it costs. Nothing is said. **The game writes down who could have,** for the last page |

**If somebody goes**

- They take everything in the car. If that was the keys, the company has to find another truck, and $100 comes out of the tin.
- Whoever was riding with them has been **left behind.** They can't win.
- It is morning for everybody else, and the game ends there (section 6).

**If you say "not tonight" and the other one rings,** you find out by walking back outside with two coffees. This is the most important screen in the game. Don't explain it. See `3-screens.md`.

## 5. The packed case

- In the night, from show 2, you can **pack your case,** or unpack it. It is free. Only you know.
- It has to have been packed on an earlier night before you can ring. So you have to make up your mind before you know if you will get the chance.
- **Somebody can find out.** Anybody who shares a room with you can look in your case. So can the court. Now and then, somebody will notice (section 10).
- Whoever sees it packed has a receipt on you (section 8), with proof. They can show everybody, keep quiet, or ask you for something.

**Caught** means that everybody knows you were going. Your Word drops to 0. You can't be given the tin or the keys again, and you can't ring the National. You can still wrestle, hold the belt, pay what you owe, and win by staying. Being caught is never the end of somebody's game.

## 6. How it ends, and who wins

The season ends when somebody goes, when the tin drops below nothing after drawing on the bank, or after New Year's Night.

**You win if you are out from under what you owe, and you got what you came for.** You can do that by staying or by going.

| | Out from under it | What you came for |
|---|---|---|
| **You went** | Your cash and what was in the car cover everything that you owe, up to Christmas | Section 11, "if you go" |
| **You stayed** | You are paid up to date, **and the company is alive** | Section 11, "if you stay" |

**The company is alive** if there is at least $40 between the bank and the tin for each show that has been played. That is the mark on the bar. After ten shows, it is the $400 that the bank wants.

So what was taken matters to the people who are left. If somebody goes with the tin, everybody else has nothing. If they go with the belt and the truck, the rest of you can still be standing.

| What the last page calls it | |
|---|---|
| **You got what you came for** | Both. The only win |
| **You got away** | You went, and it paid what you owe. You didn't get what you came for |
| **Still standing** | You stayed, you are paid up and the company is alive. You didn't get what you came for |
| **Left behind** | You are at the petrol station |
| **Went under** | Anything else |

More than one person can win. If the tin drops below nothing after a show, the company shuts that night, and nobody wins.

## 7. Six numbers

These are the stat block. They are on the main screen in one row, and tapping any of them says what moved it.

| | Starts | Who sees it | What moves it | What it is for |
|---|---|---|---|---|
| **Over**, 0 to 10 | 3 | Everybody | The ring | The belt. $5 in the house for each point, and $5 in your envelope |
| **Word**, 0 to 10 | 3 | Everybody | **What people know about,** and not what you did | The tin. Whose story is believed |
| **Office**, 0 to 10 | 3 | Only you | Doing as you are told, or telling him things | The keys. A push |
| **Cash** | $30 | Only you | | Everything |
| **Hurts**, 0 to 10 | 1 | Only you | The ring | Section 13 |
| **What you owe** | $270 | Only you | | Section 12 |

**Word is what they believe.** If you break a promise and nobody can prove it, your Word doesn't move. That is what makes it possible to be the nicest person in the company until Thursday.

| Word goes | |
|---|---|
| Up 1 | You and the person you wrestled had a deal, and you both kept it. Everybody in the hall can tell. Once a night |
| Down 1 | You promised to look after somebody, they gave you something small, and you dropped them |
| Down 1 | You voted somebody guilty, and their case wasn't packed **[4]** |
| Down 1 | You bent a count |
| Down 2 | You got up on somebody that you had a deal with |
| Down 2 | Somebody pinned up a receipt on you |
| To 0 | You were caught |

## 8. Receipts

You have a receipt on somebody when they owe you one and you both know it. It is the title of the game, and it is one object with several uses.

**You get one when**

| | Proof? |
|---|---|
| They broke something that they had promised you | Yes. A slip, with both halves of the deal on it |
| You saw their case, and it was packed | Yes |
| They tried to leave you or named your empty case | Yes |
| They hurt you on purpose (section 14) | No |
| You took their picture **[4]** | Yes |

**A big one that goes wrong gives you no receipt.** It says only: "He dropped you. You don't know if he meant it." You can hold it against them. The game won't tell you if you are right.

**You can spend it once**

| | What happens | Step |
|---|---|---|
| **Give it back in the ring** | Hurt them. You are square, and nobody thinks less of you | 1 |
| **Pin it to the wall** | Everybody sees it, with your name on it. They lose 2 Word. A packed case means that they are caught | 1 |
| **Ask for something** | "I'll tear it up" is something that you can put in a deal | 1 |
| **Take it to the office** | Your Office goes up 2. They are fined $15 and can't have the keys for two nights. They aren't told who it was | 4 |
| **Give it to Doreen** | It is in the paper in the morning, and nobody's name is on it. They lose 1 Word. If only one other person could have known, they will work it out | 4 |
| **Bring it to court** | Section 15 | 4 |
| **Say it into the microphone** | $20 more in the house. They lose 2 Word, and now they have a receipt on you | 4 |

## 9. Deals

You can have **one conversation a day with each person,** and there is no other limit. There are no hours or action points. What limits you is how many promises you can keep.

Two people at most come to you each day. They show on the main screen as "wants a word".

**A deal is what you give and what you get,** up to two things on each side. They say yes, no with a reason, or "make it this instead". You can go back and forth twice.

| Happens when you shake on it | Only their word |
|---|---|
| Ride with me tonight | I'll stay down / I'll cover you light |
| $5, $10 or $20 now | I'll look after you |
| I'll tear up your receipt | I'll count it straight / I'll bend it your way |
| Something out of my bag **[2]** | I'll write your name down for the tin |
| A match type (section 17) **[2]** | I'll give you $10 or $20 after the show |
| | I won't pin it up |
| | You can ask me for one thing, whenever you like |
| | I'll vote your way (court, the union) **[4, 5]** |
| | I'll cover for you on Christmas Day **[5]** |

- Lines that tonight rules out aren't offered. Your opponent is the only one who can stay down for you.
- **When a promise is settled:** the ring, the count and a vote, when the show is read out. Money, at the end of that night. The tin, never out loud: you only know that you didn't get it, and nobody says who wrote what. "I won't pin it up", when it is pinned up.
- If the match itself made it impossible to keep, it is neither kept nor broken.
- **If somebody was held down,** the winner is told: "You don't know if they would have stayed there."

**You can also ask, and tell.** Asking never ends the conversation.

- *Ask:* what will you do tonight? What do you make of (somebody)? What did you come for? Whose case is packed?
- *Tell:* any of the same, about yourself or anybody else. It can be a lie.

**A claim has a subject, what is said, and where it came from** (saw it, was told by X, or just says so). Any part of it can be untrue. The game keeps the truth for the last page.

**The one rule for the writing: a lie uses exactly the same words as the truth.** Neither the words, the picture nor the timing may ever give it away.

## 10. What you notice

Each morning there is a 20% chance, for each other person, that you notice one thing about them. **What the game shows you is always true.** What people say may not be.

| | Share | How it reads |
|---|---|---|
| Where they hurt | 40% | He is putting his coat on with one arm |
| They are short of money | 25% | She has been to the phone box three times, and come back slower |
| What they came for | 15% | He has been reading about the belt |
| Their case is packed | 20%, and only if it is | He has brought his good shoes in from the car |

- If there is nothing true to notice, there is nothing to notice. Never show a sign that means the opposite.
- Never show a sore knee on somebody who was held down that week. It would tell the winner that they had tried to get up.
- **Never make a list of clues, and never ask "who is it?"** Everybody may go, so there is nobody to find. Each sign sits under "You remember", with the person it is about.

## 11. What you came for

You are dealt two and keep one. So does everybody else, and each person's stays the same all season. The ones with a name are dealt a name. No more than two of the six opponents share a reason.

| | If you go | If you stay |
|---|---|---|
| **The Belt** | The belt is in the car | You are the champion after New Year's Night |
| **The Outlaw** | You have won two matches that you were booked to lose | The same |
| **The Receipt** (a name) | **They** are the one that you leave behind | They lose Loser Leaves Town, or they were found guilty and you voted for it **[4, 5]** |
| **The Kingmaker** (a name) | They are the champion, and you didn't leave them behind | They are the champion at the end |
| **The Shepherd** (a name) | You have given them $145, they are paid up, and you didn't leave them behind | The same, and they are still here |
| **The Last Run** | You have had one great match, from show 3 on: you both gave them something big, you both came down safely, and it ended the way it was booked | The same |
| **The Draw** | Nobody is more over than you, and you are at 5 or more | The same |
| **The Company Man** | **He can't.** He never packs | The company is alive, you have 5 Office or more, and you never took from the tin |

Nobody ever knows which of you the Company Man is, or if there is one.

**One line on the main screen always says what is missing:** *You came for the belt. You still need the belt, and somebody in your car.*

## 12. What you owe

At the start you choose one of six **burdens**: family, sick parents, the ex, pills, drink, in love with the business. El Presidente can only draw family, the ex or love of the business. It decides who you owe, who is on the phone, and how it is told. The money is the same for everybody.

**$60 after show 3, $90 after show 6, $120 after show 9.** It is taken after the envelopes. Somebody stands there while you count it.

**The envelope** is $13, and $5 for each point of Over. If the night lost money, it is half. On Christmas Day it is double.

**If you can't pay,** you owe it all the next time, and $20 more, and you choose how:

| | |
|---|---|
| **Take it from the tin** | Only with the tin, up to one $20 dip per person per night |
| **Ask somebody** | One other person can pay it. They are asked, and they know. You owe them whatever they want, once |
| **Take what is coming** | The hammer. Both boxes come off your knee. Tomorrow, everybody can see that you are limping. They can't see why |

The words are in `old-words/dread.txt` and `old-words/due.txt`. It should be the only frightening screen in the game that isn't the petrol station.

**The office's slate [2].** He will lend you $20 at a time, up to $60, and he takes $10 out of every envelope. While you owe him, he can ask you for something: lie down, tell him what somebody said, look in somebody's case. Say no, and you lose 2 Office.

**Home [4]** is a call from the same phone box, on some nights. It costs you what you would have heard. So "he was at the phone at midnight" might be nothing at all.

## 13. Your body, and a bed

**The bump card** has five parts with two boxes each. Everybody starts with one box gone. It opens from the main screen.

| | What takes a box | With no boxes left |
|---|---|---|
| **Neck** | Being dropped. Being hurt | The next one puts you out |
| **Back** | A big one that goes wrong | You can't take a big one |
| **Shoulder** | Catching somebody's big one | You drop half of the people that you try to look after |
| **Hands** | Holding somebody down | You can't |
| **Knee** | Getting up | You can't |

If a part with no boxes has to lose one, you are out: you finish tonight, and miss the next show. You still ride, talk, and have a vote.

**Where you sleep.** A bed gives back one box to each of your two worst parts.

| | Price |
|---|---|
| A room to yourself | $20 |
| Half a room, with whoever you rode with, if you both want it | $10 each |
| Riding with the tin | Free, for both of you |
| The car | Nothing, and you mend nothing |
| Out with the boys **[4]** | $10. You mend nothing. Somebody likes you better, and you hear one true thing |

**In a shared room, you can look in their case.** You see if it is packed, and what they came for. They will know that it has been moved.

## 14. The match

Four people wrestle, one has the shirt, and one has the tin. **The person that you are fighting is the person who catches you.**

Everything is decided on one card before the show, and nothing is asked in the middle of it. **Three questions, in under a minute:**

**1. Your neck. What will you let them do to you?**

*Something small,* or *something big.*

**2. Their neck. What will you do with it?**

*Look after them. Take a liberty. Hurt them.*

**3. The finish.** The board says who is booked to win.

Booked to lose: *stay down,* or *get up.* Booked to win: *cover them light,* or *hold them down.*

### Each neck

| | Look after them | Take a liberty | Hurt them |
|---|---|---|---|
| **Something small** | $5. Fine | They are dropped. **Everybody can tell that you meant it** | They are dropped, and you meant it |
| **Something big** | **Five times in six:** $15, they go up 1 Over, and it costs you a box off your shoulder. **One time in six it goes wrong** | It goes wrong | It goes wrong, and you meant it |

- **When a big one goes wrong,** it brings in nothing, they lose a box off their neck and one off their back, and *you go up 1 Over,* because you look dangerous. **It is exactly the same whether it was a liberty or an accident.** The words, the numbers and the pictures must be identical. Nobody but you ever knows, until the last page.
- **A promise to look after somebody** is settled the same way. If a big one went wrong, the slip says *nobody knows*, for a liberty and for an accident. Neither of you gets the $10 or the Word for keeping a deal that night, because that would give it away.
- When a small one goes wrong, they lose a box off their neck, and you go up 1 Over.
- **Hurting them** is never in doubt. They lose the same boxes, and you don't go up. If you had a receipt on them, you are square. If you didn't, they have one on you.

### The finish

Show the move and cover before counting. A kick-out ends that count. Only a second move and reversed cover can win it for the wrestler who got up. Use the six sequences in file 11. The programme and the names of moves change no odds.

| | They stay down | They get up |
|---|---|---|
| **Covered light** | As booked. $10. The winner goes up 1 Over | **Robbed.** $20. The loser goes up 1, the winner goes down 1. Everybody knows |
| **Held down** | As booked, and nobody claps. No money, nobody goes up | The same. **You never find out that they tried** |

- Getting up costs a box off your knee, and holding on costs one off your hands, whether it works or not.
- If you had a deal, and everybody could see that you both kept it: $10 more, and you both go up 1 Word.
- Lose twice running, and you go down 1 Over. They start to forget you.
- **Office:** up 1 if you lose as booked. Being held down counts, so it gives nothing away. Down 2 if you rob somebody.
- For the belt: $15 more, and any win counts.

**Booked to win:** whoever was booked to lose last time, then whoever is more over, then a coin.

**The belt is on the line at shows 2, 4, 6, 8 and 10.** The champion against whoever is most over of the others who are wrestling. At show 2, nobody has it yet, so it is the two who are most over. The champion never has the shirt on those nights.

**The shirt.** Whoever has worn it least. Count each match straight, or bend it to one of the two. Bent to the one booked to win: getting up doesn't work. Bent to the other: getting up works, even if they are held. An honest referee gets one count wrong on one night in six. Either way it costs $10 and nobody goes up. A promise to count straight stays uncertain.

## 15. Court [step 4]

It sits in the night after shows 5 and 8, wherever there is a boiler. Rev is the judge, with a towel on his head that nobody is allowed to mention. You swear on a road atlas.

1. **The silly charge** first. It comes from something that really happened this week. Rev decides it there and then.
2. **"Who is leaving us?"** Everybody writes down one name, sealed with the rest of the night. The most named is charged. On a tie, the least Word.
3. **The next day,** the charge is read out, with any receipt that was put with it. The accused has three answers. Two others say something. Rev is sitting on the case, so nobody can unpack it.
4. **Everybody but the accused votes,** sealed with the match card. Three votes make it guilty.
5. **After that show, before the cars leave,** the case is opened on the bench. If it is packed, they are caught. If it isn't, everybody who voted for it loses 1 Word, and the accused gets to choose the sentence. It is always a silly one, and the accuser serves it.

**The court never says that there is a traitor, and it doesn't have to find one.** It can be wrong, and it can be used to ruin somebody.

## 16. The ten shows

| | Town | Hall | What is special | Arrives in step |
|---|---|---|---|---|
| 1. Mon 10 Dec | St Orrin | $75 | One thing at a time (section 18) | 1 |
| 2. Wed 12 | The Lakes | $80 | **The belt** goes up. The cupboard opens. You can pack from tonight | 1 (the cupboard, 2) |
| 3. Thu 13 | Port Calder | $85 | **First payment. The phone is answered from tonight** | 1 |
| 4. Sat 15 | Halloway | $90 | **The belt.** The cage and the collar | 1 (the cage and collar, 2) |
| 5. Sun 16 | Dry Fork | $95 | No ring, in a barn: falls count anywhere. Court | 1 as an ordinary show, then 2 and 4 |
| 6. Tue 18 | Port Calder | $100 | **The belt. Second payment.** The verdict | 1 (the verdict, 4) |
| 7. Fri 21 | St Orrin | $105 | The union. Tag night | 1 as an ordinary show, then 5 |
| 8. Sun 23 | The Lakes | $115 | **The belt.** Court | 1 (the court, 4) |
| 9. Tue 25 | Port Calder | $175 | **Christmas Day.** $60 more in the house, double envelopes. **Last payment.** The last night that he answers the phone. Two names | 1 (going home and the names, 5) |
| 10. Mon 31 | St Orrin | $125 | **New Year's Night. The belt.** Loser Leaves Town | 1 (Loser Leaves Town, 5) |

**The tin** starts with $100. After each show: add $5 for each point of Over that the four wrestlers have, add what the matches brought, take away the price of the hall. Show the bar moving. **Never show the sum.**

**Whoever has the tin** can pocket $20. An honest count is $20 short one time in six. What went wrong names everybody nearby, including the passenger. Ask and tell who did it, even nobody, and give a source. Only the last page reveals intent. A packed-case receipt can buy immediate unpacking in front of the holder.

## 17. The rest of it

All of these stay. Each says which part of section 1 it is wired to.

### The cupboard [2]

The man from the office sells things out of it, and all of it used to be somebody's. You can open it once a day, before the bell. Your bag holds three things. **Every item has to matter to somebody else as well,** or it is cut.

| | Price | What it does | Wired to |
|---|---|---|---|
| **Boots** | $25 | Four big ones that can go wrong without costing your back a box | You can say yes to something big |
| **An entrance tape** | $40 | Up 1 Over, for good. One each | The belt |
| **A robe** | $35 | Up 1 Over on nights when you wear it. Blood ruins it | The belt |
| **A razor and tape** | $5 | Colour, three times: $20 in the house, and a box off your neck | The tin |
| **Knee pads** | $20 | Get up three times for nothing | The belt |
| **Resin** | $15 | Hold on three times for nothing | The belt |
| **A sling** | $10 | For three days, people believe that you are hurt | Who catches you, and how |
| **A bucket of ice** | $5 | One box back tonight without a bed | You don't need to ride with the tin |
| **A padlock** | $15 | Nobody can look in your case. **Everybody can see that you have bought one** | Being found out |
| **A second case** | $20 | It is always unpacked. You can put it on the bench in court, once | Being found out |
| **Smelling salts** | $10 | Once, you aren't put out | |
| **An instant camera** | $35 | Three pictures. Each makes a receipt out of something that you saw | Receipts [4] |
| **Carbon paper** | $10 | Spend a receipt, and keep it | Receipts [4] |
| **A roll of pennies** | $10 | One hurt that takes two boxes | Settling up |
| **A mask** | $25 | One night as The Stranger. Nothing that you do goes on your Word | Being trusted [5] |
| **A bus ticket** | $30 | Christmas Day at home, without asking anybody | Staying [5] |

**Pills** aren't in the cupboard. A man in the alley has them, for $10. A part with no boxes works for one night, and has one box fewer for the rest of the season. Written straight, and never the best answer.

### Moves [2]

Somebody teaches you, in a scene, on a mattress. You keep it for good, and it is a third answer to "your neck".

| | From | Price | |
|---|---|---|---|
| **Off the top** | Rev | $50 | $25, and you go up 2. If it goes wrong, two boxes off your neck |
| **The big lift** | Dutch | $30 | $20, and you both go up 1. If it goes wrong, you both lose a box off your back |
| **The sleeper** | Rev | $30 | When you hold somebody down, it still brings the $10 |

### Kinds of match [2, and 5 for tag]

Both wrestlers have to agree, in a deal. Once each in a season.

| | |
|---|---|
| **The cage** | $30. The shirt is on the wrong side of the door, so nobody can bend it. You both lose a box off a knee |
| **The dog collar** | $30. You are chained together. Nobody can look after anybody, everybody is dropped, and it leaves no receipts |
| **Falls count anywhere** | $20. Always at Dry Fork. **Nobody is booked to win.** You each seal *me* or *them*. If you agree, that is the finish, and it brings $20 more. If you both say *me*, it is a real fight, and whoever has more boxes left wins. If you both say *them*, you are in a barn for forty minutes, and it brings nothing |
| **Tag night** | Two against two. One more question: when your partner reaches for you, *take the tag,* or *let them reach.* Let them, and they are dropped twice, and you go up 2 |

### The office [2]

- **A push, and being buried.** After shows 3 and 6, he picks the most and the least trusted. A push is up 1 Over, and booked to win your next two. Buried is the opposite. He tells you why, to your face.
- **The hat.** If the tin is behind the mark by $30 or less, it goes round. Everybody puts in nothing, $5 or $10. In the morning, Rev says only the total.

### Good and bad [2]

Everybody starts as a good guy or a bad guy. **A bad guy** goes up 2 for a robbery. **A good guy** doesn't go down for being robbed. You can turn once: after a robbery, *say sorry to them,* or *enjoy it.* It is asked on the card.

### The microphone, Doreen and the camera [4]

These are ways to spend a receipt (section 8). One of the two in the main match has the microphone. Doreen runs the fan club and prints the newsletter. She knows where everybody slept, and you can leave her one line a night. **It doesn't have to be true.** If it isn't, and somebody can prove it, you lose 2 Word.

### The road [4]

- **A trouble on about half of the nights.** 24 of them: the fire alarm, the boy who steals car radios, the man who will pay to be shown that it is real. Twelve are written (`old-words/troubles-*.txt`). It happens whether you are there or not.
- **Each one has to touch the car, the case or the money.** The fire alarm gets everybody out on the pavement with their cases. The police look in the boot. Somebody steals the wrong car.
- **Ribs.** Dutch has an idea about twice a week, and needs one of you. Boots nailed to the floor, or a wake-up call at four. **Once a season, he writes somebody a letter from the National.** It isn't real. If they believe it, they pack.
- **The road stories:** the goose, pulled over with Vic, which door, and Dutch's letter (`old-words/road.txt`).
- **The women who follow the shows** are Doreen, Mrs Abbott, who has the motel at Halloway and hears everything through the wall, and Lorraine, who sings in the bar at Port Calder. They are people in the town with reasons of their own. They are never something that you win.

### The union [5]

Show 7. Everybody signs or doesn't, sealed with the card. **Six of seven, and the tin is locked** until after show 8: nobody can take from it, and it is worth nothing to the National. If it fails, everybody who signed loses tonight's envelope.

### Christmas [5]

Show 9. **Work, go home, or get somebody to cover for you.** Home gives you back four boxes, and you miss the double envelope. Whoever goes home isn't in a car that night. The tin is as full as it will ever be, everybody knows it, and it is the last night that he answers.

### Say the name, and Loser Leaves Town [5]

In the night after show 9, everybody writes down one name. **The two with the most are in Loser Leaves Town** on New Year's Night. On a tie, the least over, and then a coin.

Nobody is booked. They each seal *me* or *them*. One of each, and it is settled. Both *me*, and it is a real fight: **whoever has more boxes left stays.** So everything that you did to your body since the 10th of December is in that match. Both *them*, and nobody will do it, so the office tosses a coin in the ring. The loser can't win the season. If the champion is one of the two, the belt is in it as well.

### The second season [5]

The six remember. Whoever you left behind starts by trusting you less, and has something to say about it. A page called **The Road** keeps your seasons: how each one ended, the most that you ever drove off with, and everybody that you have left at Fallow Cross.

## 18. A day

The same stages for everybody. In the solo game, a stage closes when you have answered, and there is no waiting. With friends later, it closes at the time shown.

| | With friends | |
|---|---|---|
| **Morning** | 8am | The paper. The board: who wrestles, who has the shirt, the tin and the keys. What you notice |
| **The day** | Until 8pm | The room. Talk, deals, cars, the cupboard. In any order, as much or as little as you like |
| **The bell** | 8pm | Open offers lapse. Anybody with the tin or the keys and no passenger is given one. The cards are sealed |
| **The show** | | Nothing is asked. Two matches, the count, the envelopes, any payment |
| **The road** | Until 8am | The car, and the garage. Then where you sleep, the case, what you spend a receipt on, and a name for the tin |

**The first night teaches one thing at a time.** You are in with Vic, and he comes to you with a deal. There are no cars on show 1, no packing and no phone. Show 2 brings the cars and the case. Show 3 brings the phone. The first season says who you are and what you owe in two screens, and then you are in the room.

**If somebody misses a turn** (for later): something small, look after them, do what the board says, count it straight, take nothing, and keep any promise already made. Sleep in the car, write down whoever has the most Word, and **never ring.**

## 19. The last page

It is what everybody plays for. In order:

1. **How it ended,** as a scene. The petrol station, the gate of the National, or the ring at midnight.
2. **Who came for what,** what they owed and to whom, and who won.
3. **Every night, one line at a time.** Every deal, and who kept it. Who took from the tin. Who meant it, and which ones were accidents. Who would have got up. Who lied to you, with their exact words, and what was true.
4. **The nights that somebody nearly went.** Everybody who could have rung, and didn't, and who was in the car with them. *On Friday, Ox had the coins in his hand. You were getting the coffees.*

Then one button: **Go again.**

## 20. What was checked

`node spec/sim.mjs` plays thousands of made-up seasons with these rules. The full output is in `sim-results.txt`. It covers sections 2 to 7 and 11 to 16, with the names and Loser Leaves Town in a simple form. **It leaves out** claims, the shirt, everything in section 17 except that, and all the words. Made-up players can show that the rules hold together. They can't show that it is fun.

| | The whole game | Step 1 |
|---|---|---|
| Somebody gets away | 62% of seasons | 66% |
| It rings engaged | 4% | 6% |
| The last night, on average | 7.8 | 7.6 |
| Somebody could have rung, and didn't or did | 2.7 times a season | 2.9 |
| At least one winner | 62% | 63% |

**How different players do, in the whole game**

| | Wins | Gets away, without what they came for | Left behind |
|---|---|---|---|
| Rings as soon as they can | 17% | 46% | 1% |
| Waits until they would get what they came for | **25%** | 0% | 9% |
| The same, but only on the last two nights | 17% | 0% | 12% |
| The same, and lies to everybody all the way | 18% | 0% | 8% |
| Never rings | 12% | 0% | 14% |

So waiting pays, waiting too long doesn't, and a player who is horrible all the way is trusted with nothing.

**Known weak spots. Look at these again in the real code**

1. **Reading people saves you, but it doesn't win for you yet.** Somebody who can tell whose case is packed is left behind 4% of the time, and somebody who always gets it wrong, 8%. Their wins are about the same (25% and 23%). The test in `4-build.md` asks for more than this.
2. **Money isn't tight enough in the simulation.** Only about 1 in 17 misses a payment, because nobody there buys anything. When the cupboard goes in, one careful season in four should miss at least one. If not, raise the second and third payments first.
3. **The Kingmaker** wins least often (8%), and **the Last Run** and **the Shepherd** most (20%). The Receipt wins only 6% in step 1, because it can't be won by staying until court and the names arrive.
4. **Ringing at the first chance gets you away nearly half of the time.** That is meant to feel cheap. If players are happy with it, raise the $300 first.
5. Engaged is rare. If it never happens to a real player, make people who suspect each other more likely to ring.
