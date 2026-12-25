# Receipts playtest 1

## The ten things to fix first

I played the five seeds by hand on `80d35d5` with Node 24. Each block is the output of `node tools/play.js where`. Read the sequence leading up to the last screen as well. Some contradictions span several shows.

### 1. Waiting for Ox stranded him

On the drive after show 5 I chose Stay in the car, then Wait for him. The game said “You drove off without Ox”, then “Ox comes out with two cups. You’re still there.” Show 6 listed him as “not here · Tin”. I replayed this and got the same result. I expected us to leave together. This turned my attempt to protect my chosen champion into a betrayal. It happened with Colt in candle too.

```sh
node tools/play.js start ember
node tools/play.js 1 1 1 1 2 3 2 5 1 1 1 13 2 3 2 1 1 1 1 1 1 1 1 1 1 2 3 1 1 1 1 1 1 1 1 13 5 2 1 14 1 1 1 1 1 3 1 5 7 1 1 3 1 1 1 1 13 3 3 2 1 1 1 1 1 1 2 3 3 1 1 5 7 1 1 1 2 4 1 1 13 2 3 2 1 1 1 1 1 1 1 1 1 2 2 1 5 7 1 1 1 1 1 1 1 1 1 1 1 1 1 2 3 3 2 1 1 5 7 1 2 2 1 1 1 3 4 1 1
```

### 2. The booker kept giving me jobs after I confessed

I signed on show 2, told everyone immediately and put the $50 back. After the 15th came off he moved me to the 16th, then the 18th, then the 23rd. The final account even says “You had been paid for that one.” I expected the deal to end when I gave the money back. If he’s trying to recruit me again, let me answer him.

```sh
node tools/play.js start ember
node tools/play.js 1 1 1 1 2 3 2 5 1 1 1 13 2 3 2 1 1 1 1 1 1 1 1 1 1 2 3 1 1 1 1 1 1 1 1 13 5 2 1 14 1 1 1 1 1 3 1 5 7 1 1 3 1 1 1 1 13 3 3 2 1 1 1 1 1 1 2 3 3 1 1 5 7 1 1 1 2 4 1 1 13 2 3 2 1 1 1 1 1 1 1 1 1 2 2 1 5 7 1 1 1 1 1 1 1 1 1 1 1 1 1 2 3 3 2 1 1 5 7 1 2 2 1 1 1 3 4 1 1 13 3 3 2 1 1 1 1 1 1 1 1 1 1 3 2 2 1 1 5 7 1 1 1 3 4 1 1 1 1 1 1 1 14 2 2 2 1 1 1 1 1 1 2 4 2 1 5 7 1 1 1 3 1 1 3 4 1 1 7 4 7 4 3 3 3 2 3 1 13 2 3 2 2 1 1 1 1 1 1 1 2 1 1 7 1 3 2 3 6 4 1 1 1 1 1 6 4 6 3 2 3 3 3 1 2 4 5 3 3 3 3 3 1 13 2 2 1 1 1 1 1 1 1 1 1 1 1 2 1 2 2 1 4 7 1 2 2 1 1 1 1 1 3 3 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2
```

### 3. The wrong man got the judge’s towel

In the barn I drove the truck. Colt refereed and stopped the main event. I stood up against him for signing. The game announced El Presidente’s case instead and told me “You had the shirt tonight, so you are the judge.” I could bar Colt from jobs. A replacement judge makes sense when the referee is accused. Say who stood in and why, and tell me what happened to my own charge.

```sh
node tools/play.js start bridge
node tools/play.js 1 1 1 1 3 3 2 6 1 1 1 8 2 1 8 2 2 1 2 2 2 1 4 3 2 4 1 1 1 1 13 3 2 2 1 1 1 1 1 3 1 1 1 3 3 1 1 1 1 1 1 2 1 1 1 9 4 1 1 12 1 14 2 3 2 1 1 1 1 1 2 1 1 7 1 2 3 1 1 1 8 2 2 1 2 2 2 1 2 3 1 1 13 1 1 1 1 1 1 1 1 1 4 2 2 1 1 1 7 1 1 1 1 4 1 1 1 3 1 5 2 2 1 2 6 1 1 13 2 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 7 1 3 4 1 1 1 1 3 3 1 6 2 5 1 1 2 5 2 1 2 5 1 6 1 1 3 1 14 2 2 1 1 1 1 1 1 1 1 1 1 2 3 4 3 1 1 1
```

### 4. The wrestlers testified about the wrong injury

In the barn El Presidente’s neck went on the powerslam, then went again in the fight. Court offered “Sunday. He was in the ring when El Presidente’s back went.” I used it and Colt backed me. I expected the testimony to match what I saw, or to be marked as something I’d be making up. The match never showed a back injury.

```sh
node tools/play.js start apple
node tools/play.js 2 2 1 1 1 1 1 1 7 2 2 3 1 1 1 2 2 2 1 4 2 2 4 1 1 1 1 13 2 2 1 2 2 1 1 1 1 1 1 1 1 1 1 3 1 1 1 1 1 1 1 2 1 14 2 2 2 1 1 1 1 3 1 2 1 2 2 3 7 1 2 1 2 3 1 1 13 2 2 1 1 1 1 1 2 1 2 3 1 2 3 3 1 3 4 1 1 3 7 1 2 1 2 2 1 2 3 1 1 2 3 2 4 1 1 1 1 1 1 1 5 1 5 1 7 1 1 13 2 2 3 2 1 1 1 1 1 1 1 1 1 1 2 1 2 2 1 3 7 1 2 3 1 1 1 10 1 14 2 2 1 1 1 1 1 14 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 3 5 4 1 1 1 1 1 1
```

### 5. The prosecution defended the accused with evidence from the future

Birdie brought her poster because Silk had kicked out on the 15th. Silk admitted it. Birdie then stood up with Colt to say “He kept his word to me.” Two others said “The 25th’s all right” with ten days still to go. I expected evidence about this promise, and a guilty plea to take us straight to sentence.

```sh
node tools/play.js start dagger
node tools/play.js 1 1 1 1 5 3 2 2 1 1 1 1 13 2 3 2 1 1 1 1 1 2 1 1 3 1 1 1 1 1 1 1 1 1 1 3 14 2 3 2 1 1 1 1 1 1 1 7 1 1 2 3 1 1 12 4 6 1 1 1 5 1 1 5 3 3 3 1 1 13 2 2 1 1 1 1 1 1 3 3 1 1 2 7 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 3 2 1 1 1 3 1 1 1 1 1
```

### 6. I couldn’t vote for the man who got the match

After Christmas El Presidente owned up. The game asked who should face him and offered Vic, Silk, Colt or Birdie. I picked Vic. It announced Ox, who'd gone home for Christmas and wasn't on the ballot. I expected to see all eligible candidates and the tally, or an explanation of how Ox got in. My own vote matters for The Receipt.

```sh
node tools/play.js start apple
node tools/play.js 2 2 1 1 1 1 1 1 7 2 2 3 1 1 1 2 2 2 1 4 2 2 4 1 1 1 1 13 2 2 1 2 2 1 1 1 1 1 1 1 1 1 1 3 1 1 1 1 1 1 1 2 1 14 2 2 2 1 1 1 1 3 1 2 1 2 2 3 7 1 2 1 2 3 1 1 13 2 2 1 1 1 1 1 2 1 2 3 1 2 3 3 1 3 4 1 1 3 7 1 2 1 2 2 1 2 3 1 1 2 3 2 4 1 1 1 1 1 1 1 5 1 5 1 7 1 1 13 2 2 3 2 1 1 1 1 1 1 1 1 1 1 2 1 2 2 1 3 7 1 2 3 1 1 1 10 1 14 2 2 1 1 1 1 1 14 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 3 5 4 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 3 6 1 2 2 1 2 3 1 1 1 1 1 7 1 5 1 7 13 3 3 2 1 1 1 1 1 1 1 1 1 1 4 3 1 1 3 6 1 2 2 1 3 3 1 1 1 14 2 2 1 1 1 1 1 1 2 1 3 1 2 2 1 3 6 1 2 2 1 3 3 1 1 2 7 5 4 2 4 1 4 4 1 5 3 1 1 13 3 3 2 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 1 3 6 1 2 2 1 3 3 1 1 3 2 3 1 1 1 1 1 2 7 4 6 3 2 3 4 1 3 3 1 1 5 1 13 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1
```

### 7. The game told me the road had been clear after a breakdown

Colt and Silk got stuck on the hill after show 3. The next bank vote reminded me that Vic, Silk and Birdie had warned of trouble on the road, then said “There wasn’t.” Later the hill incident was evidence in court. If the reminder means we didn’t need to pay for a replacement ring, say that. I was using this to decide whose judgement to trust.

```sh
node tools/play.js start candle
node tools/play.js 1 1 1 1 4 2 2 4 1 1 1 13 2 2 2 1 1 1 1 1 1 1 1 3 3 1 1 1 1 1 2 1 1 1 14 1 1 1 1 1 2 1 1 7 1 1 3 1 1 13 3 2 2 1 1 1 1 1 1 1 1 1 2 3 2 2 1 1 1 7 1 2 2 1 1 1 1 4 1 1 3 5 1 7 3 1 1 13 2 3 2 2 1 1 1 1 1 1 1 1 1 1 3 7 2 1 1 1 1 1 1 1 1 1 1 1 7 1 2 2 1 1 4 1 1 5 1 3 7 1 14 1 1 1 1 1 1 1 1 1 1 1 4 2 1 1 7 1 1 4 1 1 1 3 9 6 1 1 13 3 3 2 1 1 1 1 1 1 1 1 1 1 1 5 1 1 1
```

### 8. I could sell a vote I couldn’t cast

Birdie offered to owe me one for naming her for the tin. I accepted. At the vote the game reminded me of the promise and offered only Vic and Ox. Later I could still offer to call the favour quits. I expected the deal to say “next time she’s eligible” or lapse if she couldn’t stand.

```sh
node tools/play.js start dagger
node tools/play.js 1 1 1 1 5 3 2 2 1 1 1 1 13 2 3 2 1 1 1 1 1 2 1 1 3 1 1 1 1 1 1 1 1 1 1 3 14 2 3 2 1 1 1 1 1
```

### 9. My last envelope didn’t add up

On the last show I gave Colt $30 and $20, got down to zero, then borrowed $10. The locker said $10. I earned $29 and the envelope showed $79 in my pocket, before the owner arrived. I expected $39 or a line showing where the other $40 came from. I’d spent my final conversation on a loan because I thought I couldn’t afford the last $10 of my aim.

```sh
node tools/play.js start apple
node tools/play.js 2 2 1 1 1 1 1 1 7 2 2 3 1 1 1 2 2 2 1 4 2 2 4 1 1 1 1 13 2 2 1 2 2 1 1 1 1 1 1 1 1 1 1 3 1 1 1 1 1 1 1 2 1 14 2 2 2 1 1 1 1 3 1 2 1 2 2 3 7 1 2 1 2 3 1 1 13 2 2 1 1 1 1 1 2 1 2 3 1 2 3 3 1 3 4 1 1 3 7 1 2 1 2 2 1 2 3 1 1 2 3 2 4 1 1 1 1 1 1 1 5 1 5 1 7 1 1 13 2 2 3 2 1 1 1 1 1 1 1 1 1 1 2 1 2 2 1 3 7 1 2 3 1 1 1 10 1 14 2 2 1 1 1 1 1 14 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 3 5 4 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 3 6 1 2 2 1 2 3 1 1 1 1 1 7 1 5 1 7 13 3 3 2 1 1 1 1 1 1 1 1 1 1 4 3 1 1 3 6 1 2 2 1 3 3 1 1 1 14 2 2 1 1 1 1 1 1 2 1 3 1 2 2 1 3 6 1 2 2 1 3 3 1 1 2 7 5 4 2 4 1 4 4 1 5 3 1 1 13 3 3 2 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 1 3 6 1 2 2 1 3 3 1 1 3 2 3 1 1 1 1 1 2 7 4 6 3 2 3 4 1 3 3 1 1 5 1 13 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 1 5 6 1 2 2 1 1 1 3 3 1 1 1 4 4 5 3 1 5 4 4 4 1 4 4 5 4 3 4 1 4 5 2 1 4 1 13 3 3 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 3
```

### 10. Tag night promised me a partner while I was driving

“You’ve got a partner, and at some point you’ll be reaching for a hand.” My assignment was the truck. The only hand I saw afterwards was Ox reaching for El Presidente. I expected the introduction to tell me who was tagging and whether I had any part in it. I went looking for a choice I didn’t have.

```sh
node tools/play.js start apple
node tools/play.js 2 2 1 1 1 1 1 1 7 2 2 3 1 1 1 2 2 2 1 4 2 2 4 1 1 1 1 13 2 2 1 2 2 1 1 1 1 1 1 1 1 1 1 3 1 1 1 1 1 1 1 2 1 14 2 2 2 1 1 1 1 3 1 2 1 2 2 3 7 1 2 1 2 3 1 1 13 2 2 1 1 1 1 1 2 1 2 3 1 2 3 3 1 3 4 1 1 3 7 1 2 1 2 2 1 2 3 1 1 2 3 2 4 1 1 1 1 1 1 1 5 1 5 1 7 1 1 13 2 2 3 2 1 1 1 1 1 1 1 1 1 1 2 1 2 2 1 3 7 1 2 3 1 1 1 10 1 14 2 2 1 1 1 1 1 14 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 3 5 4 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 3 6 1 2 2 1 2 3 1 1 1 1 1 7 1 5 1 7 13 3 3 2 1 1 1 1 1 1 1 1 1 1 4 3 1 1 3 6 1 2 2 1 3 3 1 1 1
```

## Each season in a few lines

| Season | My wrestler and aim | What I thought and what the last page said |
| --- | --- | --- |
| apple | Ring school, sleeper, Shepherd for Colt. Victory. Paid up, gave him only $50 of $60. | I suspected Vic on 2 and Ox on 4. Both innocent. Ox thought someone was hurt. El Presidente alone signed on 7. His confession on 4 was premature. I only believed him when he owned up on 9. Birdie faked the injury for her own reasons. |
| bridge | Ward, DDT, Company Man. Defeat on 6, with $168 banked. | I had Colt and Ox by 5 and missed Silk. Colt faked the injury on 4 but genuinely feared for the wrestler on 5. Ox deliberately took the coast road on 6 even though his paid date was Christmas. |
| candle | Solicitor, superkick, Last Run. Refused at first and stayed out after Vic lent me $20. Defeat on 9, owing $20. | I defended Colt on 8 and was right. Missed both signers, Ox and Silk. Ox sabotaged the car on 7. The Christmas truck failure was genuine. I’d blamed the driver for the wrong incident. |
| dagger | Man in the alley, piledriver, Belt. Major victory after 8. | I signed on 2. I suspected Ox on 8 and he was the only other signer. He sabotaged the car. I got the job with $240 in the car against $170 required and $72 in my pocket. Vic’s unpaid bill sank the company afterwards. |
| ember | Family, top-rope splash, Kingmaker for Ox. Defeat on 10. Owed $100. | I confessed on 2. I suspected El Presidente on 6 because he said he took the money. He actually signed on 9. Just us two. I was wrong about Silk and the truck. It really broke down. |

## The best moment and the dullest moment

**Best** was the phone in dagger. I’d spent several journeys trying to get somebody into my car. Birdie took my money and still went with somebody else. Then my second choice was worth enough. The ticks came up, it rang twice, and the whole café waved as I left him. I knew exactly whom I’d hurt and why I’d done it.

**Dullest** was waiting to pay the school on Christmas Day in apple. I had $98 against $90 due and had already locked in my count. Five messages about Ox and the 15th came between me and the collector. We’d already convicted him. I wanted one fresh reason to doubt the verdict.

## Is being right about people worth it?

Sometimes. Trusting Silk with a light cover cost me two Over. Trusting Vic in the same spot earned me two with the big move. Those two counts taught me more than the advice screens. But when I needed the purse, leaning was an easy choice. I could get the win and still gain Over by going big.

The strongest return came from knowing **what was in a case**. In apple I got $50 for reporting an innocent man. In bridge I believed Ox about the locks and still reported him because I had $45 and needed $60. The reward was the same. Nobody needed to persuade me he’d signed. I’d like a cost for publicly hurting somebody who can explain the bag.

I kept quiet when asked to repeat things I’d never heard. There’s no plain “He hasn’t told me.” I lied to Birdie about giving the pen back and used Christmas as a cover story with three people. The reminder of what I’d already said made that feel risky. In candle I defended Colt on the strength of the coffees against a room full of people repeating one another. That was the closest it came to the game of reading people I wanted.

## Everything else

- I reached an ending on all five runs. No endless loop or dead end. I used the terminal’s replay commands to undo an accidental date answer in each honest run. I left the programme fields blank. I didn’t inspect game logic.
- I saw no conclusive early label for an intentional breakdown. “Caught” proves a packed case at most. Vic was the best false lead. “It landed the way that it should” sounded unusually certain about a move that still hurt me.
- “You did ask me” and “You asked me straight” came from people I hadn’t questioned. “Ox has signed. I’d put money on it” sounded like one voice coming out of several mouths. A count of who heard it first would help more than a count of repetitions.
- “Over” and “Word” meant little when the numbers first changed. The explanation under You helped. “On top” was easy to mistake for down to win. “Shirt” clicked once I saw the count. The opening bus puzzled me after the four cars.
- The National’s price was a mystery until I reached the phone. Show the target and what each passenger or item contributes before I rank the cars. The fourth person I tapped after ranking three gave no visible response in the terminal.
- On dagger the phone said El Presidente would still be at the counter. He came out with two cups before I rang, then saw me leave from the café. On ember I was stranded on the road when the booker found me in the corridor.
- The $90 Christmas debt became $100 when I couldn’t pay. I wanted the extra $10 explained before deciding whether to borrow. In ember the last envelope showed $23 and $305 banked, then the split was $338. A short reckoning would help.
- The ward ending stayed with me. “Not tonight” on Tuesday and Wednesday said more about losing the company than the defeat screen did.

### Phone checks

- I played fresh apple sessions through the arrival at show 4 in touch-enabled Chromium at 390 × 844 and 375 × 667. These were viewport checks, with no physical iPhone, Safari toolbar or software keyboard.
- At 390 × 844 the six portraits, five lower buttons on show 2, debt and Get changed all fitted. The pen, car rankings, bank result and garage choices were reachable without sideways scrolling. I saw no trapped controls.
- At 375 × 667 the first debt list hid most of The business under the Scroll down fade. Scrolling about 38 pixels exposed it. The aim screen hid the end of Victory and all of Minor victory. There was empty space above Back on both screens. I’d use some of that first.
- The short screen still fitted the locker, Vic’s handwritten note, all seven bank votes and the garage. Packed sits across the top of Vic’s tiny portrait at the vote. I recognised him by his face, but the terminal vote gives just seven unlabelled lines. Add names there.
- Selecting Vic for the car shifted the whole grid up by about 60 pixels as That’ll do appeared below. My finger was almost on the next row. Reserve space for the button. The dim programme placeholders and small role badges were the hardest text to read.

### Show notes

Each entry records my read at the time and the choice it affected. The notes stop where each run ended.

### apple

1. Vic admitted his knee was bad.<br>
    I paid $10 for mutual care and stayed down. The fee mattered with $50 due.
2. Refused the pen.<br>
    I trusted Silk enough to cover light after his plea about his hands. He kicked out and cost me two Over.
3. Took the main road and left cash for a spare ring.<br>
    Vic's packed case and upset win persuaded me to spend my call.
4. The $50 came through.<br>
    I leant on Vic, but my pick for referee, Ox, stopped it. El Presidente claimed he'd taken the money.
5. Let the barn fight finish.<br>
    Ox kept the belt and several people named him, so I voted guilty. I thought we had him.
6. Refused Silk another chance to kick out.<br>
    Trusted Colt with the tin and pushed for a count. All $284 was there.
7. Took the obvious road.<br>
    I wanted Colt in the car again and got El Presidente again. Sleeping free cost me a shoulder.
8. Silk refused $30.<br>
    Colt lent me $20. I needed the win and leant again. A missing truck and Birdie's withdrawal halved my pay.
9. Sold El Presidente first pick and a favour for $20 to clear the school bill.<br>
    Counted straight. I picked Wait but the game said I left him.
10. Gave Colt $50.<br>
    Borrowed the last $10 too late to speak again. I pinned Vic safely. The letter cleared both men I'd punished.

### bridge

1. Heard Silk ask Colt to spare his knee through the pipes.<br>
    Paid Vic $10 and promised to stay down for his tin vote. A gamble on a future vacancy.
2. Refused the 18th, checked the promise on my poster and pinned Colt firmly.<br>
    Vic voted for me. His boots were all I saw in his case.
3. Vic's answer about the boots matched, so I rode with him.<br>
    Wanted a count more than emergency cash. We were $10 short.
4. Birdie said it was all there.<br>
    I doubted her. Kept my promise to lose, but Ox was late and Colt pulled out. Banking hurt.
5. Colt stopped the barn match on the date everyone said he'd given.<br>
    I prosecuted and barred him from jobs. I believed Ox about the locks but needed the $50.
6. The call paid for my place.<br>
    I protected El Presidente and planned to lean. Ox took the coast road and we had no spare ring. My count vote haunted me.

### candle

1. Spared El Presidente's hands and took the earliest rematch.<br>
    His heavy cover made me nervous.
2. Passed on Christmas.<br>
    Vic and I exchanged car promises. Paid for privacy with my permanently packed case.
3. Trusted Vic with a light cover and gained two Over.<br>
    Kept the spare ring money loose. El Presidente claimed he'd signed.
4. Refused $20 for safe work to chase my big match.<br>
    El Presidente kicked out and kept the belt. Getting him fined with the poster felt earned.
5. Refused to sell him my tin vote.<br>
    Believed Vic about a shortage and voted to count. Exactly $20 was missing.
6. Chose the safe pin on Silk.<br>
    Colt's injury cost us the main event. I kept quiet at court because a stalled car proved little.
7. Going alone stranded me without pay.<br>
    Took Colt as company when I couldn't get Vic. The garage told me I both left him and waited.
8. Vic lent me $20 off the books.<br>
    That settled it. I could turn down the National and still face him. Defended Colt because he trusted me with the car.
9. Bargained for a light cover, went big and promised to stay down.<br>
    Silk's warning about Vic came too late. The truck failed and I never learnt what Vic would do.

### dagger

1. Colt's case was packed before the offer.<br>
    I spared his back but kicked out for the belt. Worth a point of Word.
2. Signed for the 15th, pinned Ox hard and packed in private.<br>
    I sold Birdie a vote I couldn't cast.
3. Told Birdie I'd given the pen back.<br>
    Banked the spare ring fund and tried to ride with Silk to strand him. Got stranded myself.
4. Paid from the roadside.<br>
    Silk spoiled my plan by winning a match that still counted. The booker moved me to the 16th. Kept quiet in court.
5. Told Silk Christmas.<br>
    Faked a bad back just after it healed. Saved my belt and ruined my night with one press.
6. Repeated Christmas to Ox and Vic.<br>
    Paid Birdie $10 to pair up and drove straight to protect the company until I could leave. Alone again.
7. Trusted Birdie's light cover but lost to a quick count.<br>
    Tried to split up the cars by accusing Colt. Only my hand went up.
8. Borrowed from Birdie and agreed to pair up.<br>
    Suspected Ox after the hill and two tips. My second choice El Presidente brought enough. I left him.

### ember

1. Wanted Vic's belt so I could lose it to Ox later.<br>
    Tried to kick out. Vic leant and I picked the earliest return.
2. Signed for the 15th, then stood up and returned the $50 immediately.<br>
    Trusted Birdie with the tin after seeing her open case. A real price for a second chance.
3. Told Silk the date again.<br>
    Ox won the belt too early. I backed him for the tin and kept the emergency money available.
4. Leant on Vic and paid the bank.<br>
    Trusted Ox for a ride but went alone. The breakdown cost me the shirt for his title match.
5. No say in the barn.<br>
    Vic won the belt back. I kept the tin loose and waited for Ox at the garage. Apparently I also drove off.
6. Ox made it by milk float.<br>
    I needed a big win over Colt after paying my last dollar. Three successes meant we could bank safely for survival.
7. Counted Ox's win straight, with no belt at stake.<br>
    Silk's packed case fitted his housing story. I saved my call and slept free.
8. El Presidente declined my $20 deal.<br>
    I planned to stay down anyway. Silk's late truck cost us the ring. Gambled my call on the man who claimed he'd signed.
9. His case was nearly empty.<br>
    Vic and Ox refused deals. I chose the main road but couldn't pay. Backed Vic for the last match and got Silk.
10. I wrote my own name and hoped for a lift.<br>
    My passenger got one and I didn't. The forfeit decided everything before I could face Silk.
