# 11. The count, the moves and the profiles

Part of the third round, with `10-third-round.md`. The owner asked for all three:

> when you choose to screw them over in a match and refuse to lose, it count 1,2 as they pin you, and 3 you have won. Obviously that's not how it works lol. And I think the match description could do with referring to actual wrestling moves rather than just droppped on head. And each wrestler should have a profile you can view with stats, like Vic, what his gimmick is, experience, finisher, plus the how over they are, how true to their word they are - basically the in game stats we have already.

**No number in the rules changes because of this page.** It is all words and screens.

## 1. The count

**The fault.** `beats()` in `story/match.js` always says *One. Two. Three.* and puts the winner on the end, whoever it is. It never says who is pinning whom. So it is wrong both ways round: when the player gets up, and when somebody gets up on the player.

**The rule: whoever is being pinned can't win on that count.** Every finish starts by saying who has hit what, and who is covering whom.

W was booked to win, and L was booked to lose.

| What happened | What the player sees |
|---|---|
| **As booked** | W hits their finisher, and covers L. *One. Two.* **Three.** W wins |
| **L gets up** | W hits their finisher, and covers L. *One. Two.* **L kicks out.** A gap. L hits *their* finisher, and covers W. *One. Two.* **Three.** L wins |
| **W holds L down** | W covers L, and leans. *One. Two. Three.* Nobody claps |
| **The count is bent for W** | W covers L. *One.* Then two and three come together. W wins |
| **It is bent for L, who gets up** | W covers L. *One.* The count stops, and starts again. *One. Two.* L kicks out, and the rest is as above |
| **It is bent for L, who stays down** | The count stops, and starts again. *One. Two. Three.* W wins anyway |

- **The kick-out is the best second in the match,** so it gets a beat to itself, and the gap goes before it. A stolen finish can take up to ten beats. The others stay at seven.
- **Holding on hides a secret.** If W held L down, W never finds out if L tried to get up. The words must be the same for both. If the player is L and did try, they can have one more line, because they know: *You push. Nothing moves.* The same goes for a count bent for W.
- A count can go wrong by accident. Use the same words as for a bent one.
- The two lines about the other match say it properly too: *Birdie kicked out of the Bronco Kick, and pinned Colt with the Birdcage.*

**For example,** Vic is booked to beat the player, who gets up:

> Vic has you in the Long Goodnight. You go down, and he covers you.
> One.
> Two.
> You kick out. The front row stands up.
> Vic looks at the shirt. He looks at you. This wasn't what you said.
> You hit him with everything that you have got left, and cover him.
> One. Two.
> Three. You win. It was stolen, and everybody knows.

*This wasn't what you said* is only for when there was a deal.

**Tests:** for each row of the table, both ways round: whoever wins is the one covering when the count gets to three, and a kick-out never comes after three. With W holding on, W's page and words are the same whether L tried or not.

## 2. The moves

Everybody has three safe moves, two big ones, and a finisher that nobody else uses. "Something small" is one of their safe moves, and "something big" is one of their big ones. **The one doing the move is the one who is looking after your neck,** so it is their list that you are on the end of.

| | How they wrestle | Safe | Big | Finisher |
|---|---|---|---|---|
| **Vic** | Old, slow and clever. He does very little, beautifully | A headlock. A hip toss. A snapmare | A belly-to-back suplex. A piledriver | **The Long Goodnight.** A sleeper, and then he lays you down |
| **Silk** | Shows off, and cheats when he remembers to | An arm drag, with a bow. A snapmare. A knee to the ribs | A top-rope elbow. A vertical suplex, held up for the photograph | **The Silk Tie.** A swinging neckbreaker |
| **Colt** | Fast, and always half a step early | A dropkick. An arm drag. A sunset flip | A flying cross-body. A back body drop | **The Bronco Kick.** Off the ropes, both feet |
| **Birdie** | The best wrestler of them all, and she knows it | A wristlock. A drop toe hold. A monkey flip | A German suplex. A butterfly suplex | **The Birdcage.** She ties you up so that you pin yourself |
| **Ox** | Careful. He hardly moves, and then you do | A body slam. A bear hug. A shoulder block | A press slam. A powerslam | **The Slaughterhouse.** A running powerslam. He puts his hand behind your head |
| **El Presidente** | Fearless. Everything starts with a wave to the crowd | An arm drag, spun twice. A headscissors. A chop, after an announcement | A dive through the ropes. A backbreaker | **The Veto.** A moonsault off the top rope. He raises one hand first (the owner's choice) |
| **The player** | | A headlock. A body slam. An arm drag | A suplex. A piledriver | **They choose one of six on the first night,** and can name it |

**The player's six finishers:** a piledriver, a sleeper, a superkick, a top-rope splash, a DDT, a figure-four leglock. (The last one ends with the other's shoulders on the mat, so that there is a count.) It changes the words, and never the odds.

**How a line is built.** What they did, and then how it landed. At most 16 words.

| | For example |
|---|---|
| Something small, looked after | *Vic hip-tosses you. You could have done it in your sleep.* |
| Something small, dropped | *Ox body-slams you, and lets go early. Everybody sees it.* |
| Something big, looked after | *Birdie's German suplex. You land where she meant you to.* |
| **Something big, and it went wrong** | *Vic's piledriver. Your head hits the mat. You can't tell if he meant it.* |
| Hurt on purpose | *Silk's elbow from the top. He puts the point of it in. He meant that.* |

- **A liberty and an accident have the same line,** picked with the same dice, as now.
- When a move goes wrong, say *where it hurt*: the neck or the back, whichever lost a box. Never say why.
- Get the first word right too. "X dropped you" only for a move where they were holding you. For a dive or a dropkick, *it landed wrong.*
- At least four lines for each result, not counting the names of the moves. The move that was used longest ago goes first.
- Real moves, and made-up names for finishers. Never the name of a real wrestler's finisher.
- Everybody's finisher should turn up in the paper and on the wall as well: *Silk kicked out of the Slaughterhouse on Thursday.*
- **Step 2** still sells the dangerous moves in `1-rules.md`. Those change the numbers. These don't.

## 3. The profiles

**The programme.** A small printed page for everybody, as sold at the door for fifty cents. A *Who's who* button in the room opens it, and so does tapping a face while you talk to them. **Looking never uses up a visit.**

**The top half is what the office printed.** It is the same every season, and it is a gimmick. It is allowed to be nonsense.

| | In the ring | From | Years | The programme says |
|---|---|---|---|---|
| **Vic** Marlowe | "Gentleman" Vic Marlowe. A tuxedo jacket, and a handshake for the front row | The big city | 27 | *A gentleman of the old school. The school has since closed.* |
| **Silk** Delacroix | The most beautiful man in professional wrestling. Mirror, comb, robe | Paris, France, by way of the bus station | 9 | *Has been photographed over one thousand times, mostly on request.* |
| **Colt** | The young cowboy. The hat is new | A ranch. He has seen one | 2 | *A future champion. He can be written to, care of the office.* |
| **Birdie** Vance | The former champion. No costume, no nonsense | Down the road | 22 | *Champion for three years. Never beaten for it.* |
| **Ox** | The Slaughterman. He carries a chain, and is careful where he puts it | Over the hill | 30 | *Please do not touch him.* |
| **El Presidente** | El Presidente | Parts unknown. He says that it is lovely | In his fourth term | *Elected by a landslide. Thanks the people for their support.* |
| **The player** | What they called themselves | They choose | New here | *First season.* After that, what happened in the last one |

Then the finisher, with its name in big letters.

**The bottom half is what you know,** and it fills in as the season goes on. It comes only from the player's own page.

| | What it shows |
|---|---|
| **Over** | The number. Everybody can see it |
| **Word** | The number, with *what the boys believe*, and what moved it in public |
| **Their word to you** | *Kept 3 promises out of 4.* Each one, and when. "Nobody knows" is counted by itself, and never as broken |
| **What they have told you** | What they said they came for, what they said about their case, and about other people. If the player has since seen that it wasn't true, it says so. If they haven't, it says *you only have his word for it* |
| **In the ring** | Won, lost and stolen. How your matches with them went |
| **Trusted with** | The nights that they had the tin, the truck, the shirt or the belt. The nights that something went wrong near them |
| **Riding** | Who with |
| **Between you** | Receipts and favours, both ways |
| **Office, cash, hurts and what they owe** | *You don't know,* unless they have been seen or told, and then who by |

- **Never show how honest somebody is.** There is no bar, star or word for it, only what they did. Vic starts on *no promises yet*, exactly like Birdie. Nothing on the page may come from `seats/temper.js`, or from what they really came for.
- The printed half must not hint at it either. It never says that somebody is a liar, or can be trusted.
- It replaces the list that you get now by tapping somebody that you have already talked to (`story/remember.js` has most of it).
- **The player's own page** has all six numbers, and *What they have on you*: only the receipts and rumours that the player knows about.
- **El Presidente** never has another name, and "parts unknown" is all that anybody gets. Nobody's page gives a weight.

**Tests:** play the same season twice with somebody's temperament and reason swapped, stopped before they have done anything. Their page must be identical. Nothing on a page that isn't in the player's own page. Opening one leaves the save unchanged.

**Pictures:** none needed. Use the faces, and the bodies that are already made if a full-length picture fits. Ask before adding those: they are references, and not finished art.
