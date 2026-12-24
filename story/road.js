// Nothing here takes a case, a card or an unspent call as an argument.
const yes = {
  presidente: [
    '“You may ride with me. Wave when I wave.”',
    '“I accept. I’ll sit in the front, where they can see me.”',
    '“The motorcade leaves in ten minutes.” It is the one car.',
    '“Yes. You can be in charge of the horn.”',
    '“Very good. We leave after the applause.”',
    '“I appoint you minister of maps.”'
  ],
  vic: [
    '“Of course. I was going to ask you. I thought I already had.”',
    '“I’ll come round the front. Don’t stand out in this.”',
    '“Yes. I hope you like the wireless. I can’t get it off.”',
    '“Lovely. I do like to have somebody to tell me where to turn.”',
    '“Now there’s an idea. Let me get my other shoe.”',
    '“You’ll have the good side. There’s only the one draught on that side.”'
  ],
  silk: [
    '“I get the window. Both of them, if it rains.”',
    '“Yes. Give us the keys. You’ll want to see the scenery.”',
    '“Fine. You can tell me about yourself on the way back.”',
    '“I’ll ride. You can say you brought me.”',
    '“I’ve got a very good tape. You’re about to hear it.”',
    '“Lovely. Get in before anybody sees what I’ve agreed to.”'
  ],
  colt: [
    '“Yes please. Is it all right if I bring the jacket?”',
    '“I’ve got a map. I did the folds again last night.”',
    '“I can drive if you want. I can sit very still if you don’t.”',
    '“Thank you. I’ll get the ice off first.”',
    '“I’m ready now. I’ll be ready then as well.”',
    '“Yes. I’ll take the bags round while you get changed.”'
  ],
  birdie: [
    '“Right. Five minutes after the bell. I mean five.”',
    '“You drive. I’ll do the arguing at the desk.”',
    '“Get in. Wipe your feet. In that order if you must.”',
    '“Yes. There’s a blanket. The clean end is yours.”',
    '“We’ll go the short way. That’s the one on the map.”',
    '“Done. When I put my hand out, give me the change.”'
  ],
  ox: [
    '“Aye. Move my coat.”',
    '“I’d like that.”',
    '“I’ll come out when you do.”',
    '“Plenty of room. Once I’m in.”',
    '“All right. Mind your head.”',
    '“Right. I’ll get it warm.”'
  ]
};
const no = {
  presidente: [
    '“Not tonight. The seat has been promised.”',
    '“I’d be delighted. No.”',
    '“I can’t be seen to have favourites.”',
    '“I regret the vote went against you.”',
    '“The motorcade is spoken for.”',
    '“We must be seen arriving separately.”'
  ],
  vic: [
    '“I’d only keep you waiting. I know what I’m like.”',
    '“I ought to say no now. It’ll be much worse at the door.”',
    '“I’m going to have to let you down. I hate that.”',
    '“I don’t think I can. I’ve made such a muddle of tonight.”',
    '“I’d never get both our things in. Look at the size of this.”',
    '“Any other night. You know I’d say yes any other night.”'
  ],
  silk: [
    '“No. I’ve seen what you do to a clutch.”',
    '“For that I’d have to sit in the back.”',
    '“No offence. I’d like to arrive with my hair dry.”',
    '“I don’t think we want the same thing out of a journey.”',
    '“Not at that price. Not in that car.”',
    '“No. I’m saving you the trouble of asking twice.”'
  ],
  colt: [
    '“Sorry. I’ll have to see to my own things.”',
    '“I’d better not. You’ll want to get away sharpish.”',
    '“I can’t do that tonight. I should have said sooner.”',
    '“I think I’ll be too long getting ready.”',
    '“I’d slow you down. Honestly.”',
    '“I don’t think I can. Thank you for asking me.”'
  ],
  birdie: [
    '“No. I’d be doing all the driving.”',
    '“Not together. We’d still be arguing at breakfast.”',
    '“No. You take the long way round everything.”',
    '“No. I’ve got plans for that seat.”',
    '“It’s a long way to sit next to you.”',
    '“No. I like a bit of quiet when I finish work.”'
  ],
  ox: [
    '“I need the room.”',
    '“No. Bad night for it.”',
    '“Better off apart.”',
    '“Sorry. I’ll be late.”',
    '“No. I’ll see you there.”',
    '“I’d rather go quiet.”'
  ]
};
export function rideLine(pg, id, ok) {
  const lines = (ok ? yes : no)[id];
  const n = pg.log.filter((e) =>
    ok ? e.k === 'ride' && [e.a, e.b].includes(id) && [e.a, e.b].includes('you') : e.k === 'refused' && e.by === id && e.to === 'you'
  ).length;
  return lines[Math.max(0, n - 1) % lines.length];
}
const drive = {
  presidente: [
    'El Presidente waves at every car that you pass. Some of them wave back.',
    'He makes a short speech to the man at the petrol pump. The man claps. You get the stamps.',
    'You ask him who voted for him. “I’d only gone in to use the telephone,” says El Presidente.',
    'He sings all the way to the bridge. He knows the first verse of everything.',
    'El Presidente tips the boy who wipes the windscreen. The boy does the back as well.',
    '“The people have spoken.” The people want you to dip the lights.'
  ],
  vic: [
    'Vic adjusts the mirror so he can see you when he talks. He talks all the way to the lights.',
    '“They used to leave the hall lights on till I got out,” says Vic. “Electric was cheap then.”',
    'Vic tells you the name of every man who ever ran this road. Halfway along he starts on their wives.',
    'Vic moves his seat forward a notch. “There’s plenty of room behind me now.” There’s nobody behind him.',
    '“I had a flat along here once,” says Vic. He means a house. You had got as far as the spare wheel.',
    'Vic holds his gloves to the heater. The fingers come up one at a time.'
  ],
  silk: [
    'Silk turns the mirror round. “I’ve got a very good side. We’ve been showing them the other one.”',
    'Silk is writing a postcard on the dashboard. “My agent,” he says, before you ask.',
    '“See that sign?” says Silk. “I opened that place.” He waits. “With a brick.”',
    'Silk has a comb in the sun visor. It is the third one you have seen him use.',
    '“Turn that up,” says Silk. You do. “Oh dear. I thought it was me.”',
    'Silk has the heater on his shoes. They cost more than the car. He tells you twice.'
  ],
  colt: [
    'Colt holds the map under the little light. He turns it round each time the car does.',
    '“They think I’m a champion at home,” says Colt. “They’ve been asking about tickets.”',
    'Colt has his good jacket over his knees. The price is still on the sleeve.',
    '“If we see a postbox,” says Colt. He holds up a letter with a stamp on it already.',
    'Colt knows the words to the advert. He gets to the phone number and the station goes.',
    'Colt has saved you the seat with the headrest. He sits very straight.'
  ],
  birdie: [
    'Birdie has taken her boots off. “If you’re going to stop, tell me a mile before.”',
    '“Three years I held that belt,” says Birdie. She moves the seam of her coat away from her hip.',
    'Birdie is counting the white posts. Every tenth one she taps the glass.',
    '“Pass the paper.” Birdie looks for the result with a torch the size of a lipstick.',
    'Birdie folds the directions into a bird. “I know the rest from here.”',
    '“I like this bit,” says Birdie. For a mile the road runs right along the water.'
  ],
  ox: [
    'Ox has rolled his coat up against the window. You can hear the sea or a lorry.',
    '“I was good,” says Ox. “You wouldn’t know. I was really good.”',
    'Ox points across the road. A fox stops in the light. “There,” he says.',
    'Ox unfolds a note very carefully. He smooths it out and puts it away flat.',
    'Ox has got a whole loaf on his knee. He breaks you off the end.',
    '“Wake me at the bridge.” At the bridge he wakes you.'
  ]
};
export function wheel(pg, id) {
  if (!id) {
    const alone = [
      'The passenger seat is full of your coat. The heater is doing its best.',
      'You try all the stations once. For the next forty miles the only sound is the parcel shelf.',
      'Nobody to ask which way. You go round the island again for a better look.',
      'You stop at the top of the hill. The little lights down there are where you came from.',
      'In the back seat one of your boots falls over. You turn round and speak to it.',
      'There is a handprint on the other window. It comes up white when you breathe.'
    ];
    return alone[(pg.nights.slice(1).filter((n) => !n.cars.you).length - 1) % alone.length];
  }
  const times = pg.nights.slice(1).filter((n) => n.cars.you === id).length;
  return drive[id][(times - 1) % drive[id].length];
}
export const left = {
  presidente: 'The car has gone. There is a signed photograph on your bag. To my people.',
  vic: 'Two coffees. Your bag is on the step. He has done up the little pocket that never stays shut.',
  silk: 'The car has gone. He has left you the bill for the petrol.',
  colt: 'He has brushed the snow off a square of pavement for your things. The square is going white again.',
  birdie: 'Both cups are hot. Her boots have gone from under the seat. The seat has gone.',
  ox: 'Two coffees. One set of tyre tracks. He has put your bag under the roof, where it won’t get wet.',
  you: 'Two lids, two little spoons. The snow is filling up the tracks.'
};
const leaving = {
  presidente: [
    'He is standing on a chair, and everybody in the café is listening. He has got to the part about loyalty.',
    'El Presidente sees the car move, and raises one hand. The whole café waves with him.'
  ],
  vic: [
    'Vic is standing very straight at the window with the cups.',
    'Vic waves you past, smiling. He thinks you’re coming round for him.'
  ],
  silk: [
    'Silk looks at his watch. He puts both cups down on your bill.',
    'Silk has saved you the window seat. He pulls it out with his foot.'
  ],
  colt: ['Colt is trying to get the door open with his elbow.', 'He is holding both cups up, so you can see he got the lids.'],
  birdie: ['Birdie takes one sip. She puts your cup on the sill.', 'Birdie writes your name in the steam. Your lights go across it.'],
  ox: ['Ox watches your lights go by. One cup in each hand.', 'Ox holds the door for you. He is still holding it when you turn.']
};
export const mirror = (id, trust) => leaving[id][Number(trust > 0)];
const quiet = [
  '“Thanks.” The lid comes off. You lend a hand.',
  '“Thank you.” You both wait for it to cool.',
  '“Ta.” The first mouthful fogs the windscreen.',
  '“Thanks.” You pass the little bag of sugar back and forth.',
  '“Thank you.” One of you has to get out again for milk.',
  '“Thanks.” Two wet rings on the dashboard.'
];
export const coffees = (d) => quiet[(d - 1) % quiet.length];
export const near = [
  'had the coins ready. X was getting the coffees.',
  'could have driven away. X was looking for change.',
  'knew the number. X had gone in for milk.',
  'stopped beside the phone. X was at the counter.',
  'had the fare out. X had two cups on a tray.',
  'could have gone. X was holding the door.'
];
