// One new thing on each show, told on the morning that you need it.
import { BIG, T } from '../rules/table.js';
import { holidayName, lastNight, the, when } from './calendar.js';
import { partnerOf } from '../rules/state.js';
import { names, num, obj } from './people.js';

function tagNight(pg) {
  const teams = pg.tonight?.matches.filter((m) => m.kind === 'tag') || [];
  if (!teams.length) return ['A change of plan', ['There aren’t enough of you fit for a tag match. The booker’s changed the card.']];
  const mate = partnerOf(pg.tonight, pg.id);
  return ['Tag night', [names(teams.map((m) => m.w)) + ' against ' + names(teams.map((m) => m.l)) + '.',
    mate ? 'Your partner’s ' + obj(mate) + '. If one of you misses the other’s hand, somebody gets hurt.' : 'You’re outside the ring tonight. Watch who reaches for a hand, and who misses.', 'There’s a big night next. The two who win tonight choose the referee for it.']];
}

export const lessons = (pg) =>
  ({
    1: ['He owes you one', ['Who wins is decided before the bell. In this first week, whoever loses is owed one back, on a big night that they pick. It goes on a poster, with a promise on the back.', 'There are five big nights. If three of them fall through, there’s no company, and everybody in it is finished.']],
    2: ['The booker wants a word', ['He’ll see each of you alone, today or tomorrow. He says that you’re the only one. You aren’t.', 'If you aren’t in a match, you might have the tin, the truck or the referee’s shirt.']],
    3: ['Let’s bank it', ['After some shows you can vote to put the tin in the bank. It’s safe there, and nobody can borrow from it.', 'From tonight you stop for coffee on the way. If you go in alone, you’re trusting the other one with the car.']],
    4: ['The first big night', ['The two on top are in the main event. If either of them isn’t there, or somebody stops it, or there’s no ring, it falls through.', 'There’s a man in the door today. Everybody owes somebody $' + T.due[4] + '. If you can’t pay, you miss the show and owe $' + T.late + ' more.']],
    5: ['Wrestlers’ court', ['Once a season you can take somebody to court. The referee judges unless it’s their own case. Admit it and it’s straight to sentence.', 'It’s a barn tonight. Each wrestler writes down who wins.']],
    6: ['Somebody can go', ['From tonight, somebody who has signed can drive off from the garage, if their night has fallen through and their case has been packed for two nights.', 'They need enough in the car. The tin counts, and the truck, and the belt. So does whoever they’re sitting next to.']],
    7: tagNight(pg),
    8: ['Home for ' + holidayName(), ['Tonight you can say that you’d like to go home for ' + holidayName() + '. There are two seats on the bus. It mends everything, but you miss the show, and it’s a big one.']],
    9: [holidayName() + ' Day', ['It’s the last big night. Everybody’s paid double.', 'Anybody who signed gets a last chance to own up. Then you vote on any places left in Loser Leaves Town.']],
    10: [lastNight(), ['After the show the owner wants two names from you, for the spring. If either of them has signed, you’ll have nobody to wrestle, and no job. At midnight she reads out who signed.', 'Whatever you owe, you need it by then. She shares the bank money and what’s left in the tin between whoever stays.']]
  })[pg.day];

const winter = ['St Orrin has put up the Christmas lights. Half of them say Merry.', 'The Lakes are frozen. Somebody has driven a car on to one of them for a bet.', 'Port Calder, and it’s raining sideways. The whole town smells of fish and rope.', 'Halloway has one street, and it goes round.', 'Dry Fork has one road, one motel and one bar, and the bar’s somebody’s front room.', 'Port Calder smells of fish and rope again. The wind has changed ends.', 'In St Orrin, the other half says Merry as well.', 'The Lakes are still frozen. The car’s still there.', 'Port Calder has put a paper crown on the statue of the harbourmaster.', 'St Orrin is counting down to midnight. The clock over the door has stopped.'];
const spring = ['St Orrin has taken down the Christmas lights, except for one that nobody can reach. It says M.', 'The lakes have thawed. There’s a man out in a rowing boat, looking over the side for a car.', 'Port Calder, and it’s raining straight down, for a change. The whole town smells of fish and paint.', 'Somebody in Halloway has painted a handle on the door that’s painted on.', 'Dry Fork has a second bar now. It’s the same front room, with a curtain down the middle.', 'Port Calder has painted all its boats blue. There was some left over, and the harbourmaster has got it.', 'There are lambs on the road into St Orrin. They were there first, and they know it.', 'The man in the rowing boat has found the car. He doesn’t know what to do next.', 'Easter Sunday in Port Calder. Somebody has given the harbourmaster ears.', 'Easter Monday in St Orrin. The clock over the door is going again. It’s an hour out.'];
export const townLine = (day) => when(winter, spring)[day - 1];

// The three things that somebody needs before they start.
export const premise = () => [
  ['Seven of you, and one tin', 'Ten shows, up and down the coast in four cars. You all want the company to last until ' + lastNight() + '. At least, that’s what you’ve all said.'],
  ['Somebody’s selling it', 'The booker wants the company gone, and he’ll ask every one of you to help. Anybody who signs gets $' + T.sign + ', and a reason to want a big night to go wrong.'],
  ['So watch', 'A bad landing. A flat tyre. A referee who saw something. Any of it could be bad luck. Work out who isn’t unlucky, before it’s your turn to go in for the coffees.']
];
// Everything on one page, for whoever wants it. It says what a thing is, and never what to do about it.
export const help = () => [
  ['How it ends', 'You want to be here at midnight on ' + lastNight() + ', owing nobody, with whatever you came for. If three big nights fall through, the company’s finished, and so is everybody still in it.'],
  ['Big nights', num(BIG.length)[0].toUpperCase() + num(BIG.length).slice(1) + ' of them, from ' + the(BIG[0]) + ' to ' + the(BIG.at(-1)) + '. The two names on the poster both have to be there, fit, and allowed to finish. There has to be a ring.'],
  ['The promise', 'Whoever beat you in the first week owes you one. On the night, you’re booked to win and they’re meant to lie down. Only the two of you know if they mean to.'],
  ['Signing', 'You get $' + T.sign + ', and a night that he wants ruined. Once it has been, you can ring the National from the garage. They’ve got one job. Anybody else who signed is read out on ' + lastNight() + '.'],
  ['Driving off', 'From show ' + T.go + '. Your night has fallen through, your case has been packed for ' + num(T.packed) + ' nights, you still have your one call, there’s somebody at the counter getting the coffees, and there’s enough in the car.'],
  ['What’s in the car', 'The tin, $' + T.keys + ' for the truck, $' + T.belt + ' for the belt, and your own money. The National wants less if people come to see you, and less for every night that has fallen through.'],
  ['Over and Word', 'Over is how much people want to see you. It’s worth $' + T.payOver + ' a show for each point. Word is how much your promise is worth. It settles who gets the tin when it’s close.'],
  ['The tin, the truck and the shirt', 'Whoever isn’t wrestling has one. You vote on the tin. The two on top choose the referee, and after tag night it’s the two who won. The booker gives the keys to whoever’s left.'],
  ['The booker', 'He decides who wrestles whom, who wins and who drives the truck. He’s kind to people who do as they’re told. If somebody has signed, he might put them in with whoever’s on top tomorrow.'],
  ['Sore places', 'A bad landing on somewhere that’s already sore, and you miss the next show. It only mends if you’ve got a bed to yourself on a night when you haven’t wrestled.'],
  ['The owner', 'One call each, from show ' + T.garage + '. She’ll have one case opened in front of everybody in the morning. If you’ve used it on her, you can’t ring the National. A packed case isn’t always what it looks like. Somebody who really has been locked out of their house can prove it.'],
  ['Being found out', 'If court says that you signed, or your case is opened and you can’t explain why it’s packed, everybody knows. After that, it’s no help to you if the company goes under.'],
  ['Owning up', 'If you’ve signed, you can say so before the last night. Give the money back and take a place in Loser Leaves Town. If too many own up together, draw lots. Win it and she tears your name off the letter.'],
  ['The spring', 'After the last show you give the owner two names. Those are your matches in the spring. If either of them signed, they won’t be there, and neither will you.'],
  ['Court', 'One case each, from show ' + T.court.from + '. If they’re found guilty of signing, their name comes off every poster still to come, and yours goes over it if you’re free that night. If they aren’t, you pay them $' + T.court.fine + '.'],
  ['Money', 'Someone wants paying before shows 4, 6 and 9. Miss a payment and you miss the show, and it costs another $' + T.late + '. Some people who say they’re short aren’t. You can borrow from the tin if whoever has it says yes, or from the booker, who’ll want a favour.']
];
