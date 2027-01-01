import { aimWords } from './aims.js';
import { FRIENDS } from '../../mates/plus.js';
import { MT } from '../../mates/table.js';
import { cap, name, pronoun } from './words.js';

export const FRIEND_WORDS = {
  vic: [
    'Vic’s friends get a word put in with the booker.',
    'Have a word with him for me', `Up the line for the next card. Office +${FRIENDS.vic.office}`
  ],
  silk: [
    'Silk’s friends get to know what’s in other people’s cases.',
    'Have a look in somebody’s case', 'You’ll know at the next show. They won’t'
  ],
  ox: [
    'Ox stands next to his friends. That’s all he does, and it’s usually enough.',
    'Come out with me', `Anybody who crosses you loses ${-FRIENDS.ox.body} Body afterwards`
  ],
  dutch: [
    'Dutch’s friends don’t find fish in their boots. Other people do.',
    'Do somebody a rib', `Burnout +${FRIENDS.dutch.burn}, Over −${-FRIENDS.dutch.over}. They’ll know that it was Dutch. They won’t know who asked`
  ],
  presidente: [
    'El Presidente walks out with his friends, so that people know where to look.',
    'Walk out with me', `Over +${FRIENDS.presidente.over}, win or lose`
  ],
  birdie: [
    'Birdie sees to her friends’ backs. She doesn’t ask first.',
    'Have a look at my back', `Body +${FRIENDS.birdie.body}, and what’s hurt mends a show sooner`
  ]
};

export function withFriend(v, who) {
  const seat = v.friends?.[who];
  return seat ? `With ${seat === v.seat ? 'you' : name(v, seat)}` : '';
}

export function wordWith(v, who) {
  const person = v.friends?.[who];
  const wrestler = name(v, who);
  return !person ? `${wrestler}’s with nobody. A word might do it.`
    : person === v.seat ? `${wrestler}’s with you. Keep it that way.`
    : `${wrestler}’s with ${name(v, person)}. You’d have to like ${pronoun(v, who).him} better than ${pronoun(v, person).he} does, and show it.`;
}

export function friendDetails(v, who) {
  if (!v.friends || !FRIEND_WORDS[who]) return [];
  const { he, his } = pronoun(v, who);
  return [FRIEND_WORDS[who][0],
    ...(v.show === MT.jacks.show ? [`${cap(he)}’ll look after ${his} friends at ringside.`] : []),
    ...(v.court && v.court.who !== who && v.court.by !== who ? [`${cap(he)}’s got a vote tonight.`] : [])];
}

export function favourUnavailable(v, who, why) {
  const { he, him } = pronoun(v, who);
  return {
    opponent: `You’ve got ${him} tonight.`,
    unfit: `${cap(he)}’s not fit.`,
    last: 'It’s the last night.',
    match: 'You haven’t got a match.',
    well: 'Nothing’s wrong with you.',
    targets: 'They’ve all been ribbed.'
  }[why];
}

export const shelfLine = (v, lines, index) => index >= 0 && index < lines.length / 2
  ? lines[(v.shelf || 0) * lines.length / 2 + index] : '';

const ASKED = {
  vic: [
    '“I’ll catch him when he’s counting,” says Vic. “He’ll agree to anything if he’s got to start again.”',
    '“Leave it with me,” says Vic. He writes your name on his hand. There are two others there already, and he licks his thumb and rubs one of them out.',
    '“Again?” says Vic. He’s already got his jacket on.',
    '“He owes me for a tyre,” says Vic. “It was 1966. He’ll remember.”',
    '“I’ll say it as though it was his idea,” says Vic. “They’re all his ideas. He’s had some very good ones.”',
    '“He’s started hiding,” says Vic. “I know where. I showed him.”'
  ],
  silk: [
    '“I wouldn’t dream of it,” says Silk. He’s already looking at the locks.',
    '“Give me as long as it takes them to have a shower,” says Silk. “I’ve done it in less. I’ve done it to you.”',
    '“I’ve kept the key,” says Silk. “It seemed a shame only to use it the once.”',
    'Silk takes a comb out, and then he does something to the end of it. “It’s a sort of a key,” he says.',
    '“People ought to lock things,” says Silk. He sounds as if he really minds.',
    'Silk shows you both his hands, to prove that they’re empty. Then he goes and sees to it.'
  ],
  ox: [
    '“Where do you want me?” says Ox. You show him. He goes and stands there now, to see how it feels.',
    '“I’ll just stand,” says Ox. “If I do anything else, I get told off.”',
    '“Same place?” says Ox. It’s the same place. He’s left his hat there, so that he’d know.',
    '“What if nobody does anything?” says Ox. You say that’s the idea. He’s quite relieved.',
    '“I’ll wear the good shirt,” says Ox. It’s the same shirt. He’s done the top button up.',
    'Ox asks the man with the chairs if he’ll be in anybody’s way. He won’t. He’s glad he checked.'
  ],
  dutch: [
    '“Say no more,” says Dutch. He asks how big their feet are.',
    '“Is it their birthday?” says Dutch. It isn’t. “It is now.”',
    'Dutch wants to know if you can get hold of a goose. You can’t. “I’ll manage,” he says.',
    'Dutch has been saving something in a bucket. “I’ve been waiting for somebody to deserve it,” he says.',
    '“I never tell,” says Dutch. “It’s not honour. It’s that they all think that it was somebody else, and I like to watch.”',
    'Dutch rubs his hands together. There’s something on them already.'
  ],
  presidente: [
    '“You will be seen with me,” says El Presidente. “It is a great deal to give a person. I give it.”',
    '“Walk half a step behind,” says El Presidente. “It is not for me. It is so that they can work up to you.”',
    '“You may hold the cape,” says El Presidente. “Not there. There.”',
    '“I will say your name,” says El Presidente. “I will say it slowly. They will think that they knew it already.”',
    '“Naturally,” says El Presidente. He has his cape on. He’d had it on before you asked.',
    '“Every night they ask me who you are,” says El Presidente. “I am patient. I will tell them again.”'
  ],
  birdie: [
    '“Lie down,” says Birdie. It’s the floor. She puts a towel on it, and that’s the nice part over.',
    '“When did you last stand up straight?” says Birdie. You start to tell her. “It wasn’t a question.”',
    '“I thought you’d be back,” says Birdie. She’s already got the towel down.',
    'Birdie finds the place with one thumb. You hadn’t told her which side.',
    '“This’ll hurt,” says Birdie. She’s always been honest with you.',
    '“Breathe out,” says Birdie. “No. All the way out.”'
  ]
};

export const askedFavour = (v, who) => shelfLine(v, ASKED[who], v.friendTimes?.[who] || 0) || `That’s ${v.friendTimes[who] + 1} favours ${name(v, who)}’s done you.`;

const VIC = [
  'The booker says that he’s been thinking about you. He says that it came to him while he was counting.',
  'You’ve moved up. Vic’s looking the other way, and whistling.',
  'You’re further up than you were. The booker says that it’s to stop Vic humming.',
  '“I’ve had an idea,” the booker tells you. It’s Vic’s. He’s even got Vic’s way of saying it.',
  'Your name’s higher on the sheet, in a different pen.',
  'The booker’s written you in higher up. He’s pressed so hard that it’s come out on next week.'
];
const RIB = [
  'There’s a fish in your boot. It’s been in there since last night. So had the heating.',
  'Your trunks have been sewn up at the legs. It’s nice work. You find out about it in front of eleven people.',
  'All your left things are gone. There’s a left boot, a left sock and a left glove on the roof of the hall, and a ladder that somebody’s taken away.',
  'Somebody’s filled your case with sand, to the top, and done it up again. “Heavy?” says Dutch.'
];

export function friendNews(v) {
  return [...(v.friendChanges || []).map(({ who, was, with: next, repeated }) => {
    const wrestler = name(v, who);
    const he = cap(pronoun(v, who).he);
    const line = next === v.seat ? `${wrestler}’s with you now.`
      : next && was === v.seat ? `${wrestler} isn’t with you any more. ${he}’s with ${name(v, next)}.`
      : next ? `${wrestler}’s with ${name(v, next)} now.` : `${wrestler} isn’t with anybody.`;
    return [who, repeated ? `${wrestler} · With ${next === v.seat ? 'you' : next ? name(v, next) : 'nobody'}` : line];
  }), ...(v.silkNews || []).flatMap(news => silkLines(v, news).map(line => ['silk', line])), ...(v.myFriendNews || []).flatMap(({ who, on, times }) => {
    if (who === 'vic') return [[who, shelfLine(v, VIC, times) || `Vic’s had a word with the booker for you. That’s ${times + 1}.`]];
    return [[who, on === v.seat
      ? `${shelfLine(v, RIB, v.show % 2)} It was Dutch. He won’t say who asked him.`
      : times ? `Dutch’s rib · ${name(v, on)}` : `Dutch did it. ${name(v, on)} doesn’t know that it was you.`]];
  })];
}

export function friendEntrance(v, result) {
  return (result.events || []).filter(e => e.k === 'friendEntrance').map(({ who, by, times }) => {
    const x = by === v.seat ? 'you' : name(v, by);
    const jacket = by === v.seat ? 'your' : `${x}’s`;
    const lines = who === 'ox' ? [
      `Ox comes out behind ${x}. He stands by the post with his arms folded. Then he unfolds them, in case it looks rude.`,
      'Ox is at ringside. A boy in the front row asks him to move, and he does, and says sorry to the boy behind.',
      `Ox comes out with ${x}. Somebody gives him a programme, and he holds it by the edges, so as not to crease it.`,
      'Ox stands in the corner with his back very straight. He waves to somebody. He puts the hand away again.',
      `There’s a big man by the steps, holding ${jacket} jacket as if it might be sick.`,
      `Ox goes the long way round to ${jacket} corner, so that nobody in the front row has to move their feet.`
    ] : [
      `El Presidente comes out first, and holds the ropes for ${x}. He bows. It’s a while before anybody notices that there are two people there.`,
      `“This one is with me,” El Presidente tells the front row. They look at ${x} as if it might be true.`,
      `El Presidente lifts ${jacket} arm in the air, and holds it there until the referee asks for it back.`,
      `El Presidente has them all on their feet. Then he steps to one side, and they’re on their feet for ${x}.`,
      `El Presidente points at ${x} for so long that people start to clap, to help him.`,
      `El Presidente has brought flowers. He throws them out one at a time, and says that they’re from ${x}.`
    ];
    return shelfLine(v, lines, times) || `With ${x} · ${name(v, who)}`;
  });
}

export function birdiePay(v) {
  if (v.last?.myBirdie == null) return '';
  return shelfLine(v, [
    'You can turn your head. You keep doing it.',
    'Something went back in. You heard it go.',
    'You reach the top shelf without thinking. Then you think.',
    'You’re three-quarters of an inch taller than you were. Birdie’s measured.',
    'It’s stopped hurting. You keep waiting for it to notice.',
    'You get your own boots off. You’d forgotten that people do.'
  ], v.last.myBirdie) || `Birdie’s seen to your back ${v.last.myBirdie + 1} times.`;
}

function favourRequest(v, who, on, by) {
  switch (who) {
    case 'vic': return 'Vic to have a word with the booker.';
    case 'ox': return 'Ox to stand by the ring.';
    case 'presidente': return 'El Presidente to do the introductions.';
    case 'birdie': return `Birdie to see to ${pronoun(v, by, true).his} back.`;
    case 'dutch': return `Dutch to do ${name(v, on)} a rib.`;
    case 'silk': return `Silk to go through ${name(v, on)}’s case.`;
  }
}

export function friendAudit(v) {
  const groups = new Map();
  for (const { who, by, on, show } of v.end?.friendAudit || []) {
    const key = `${by}:${who}:${on || ''}`;
    if (!groups.has(key)) groups.set(key, { who, by, on, shows: [] });
    groups.get(key).shows.push(show);
  }
  const rows = [...groups.values()];
  for (const { shows } of rows) shows.sort((a, b) => a - b);
  rows.sort((a, b) => a.shows[0] - b.shows[0] || v.humans.indexOf(a.by) - v.humans.indexOf(b.by));
  return rows.map(({ who, by, on, shows }) => {
    const when = shows.length === 1 ? `Show ${shows[0]}` : `Shows ${shows.slice(0, -1).join(', ')} and ${shows.at(-1)}`;
    return `${when}. ${name(v, by)} asked ${favourRequest(v, who, on, by)}`;
  });
}

export function friendAfter(v, result) {
  return (result.events || []).filter(e => e.k === 'oxAfter').flatMap(({ by, on, times }) => {
    if (on.includes(v.seat)) return [shelfLine(v, [
      'Ox is waiting for you behind the curtain. “I said I’d stand here,” he says. “I’m sorry about this next bit.”',
      'You’d forgotten about Ox. You remember him all at once.'
    ], times) || `On show ${v.last.show}, Ox stopped you behind the curtain.`];
    if (by !== v.seat) return [];
    if (!on.length) return [shelfLine(v, [
      'Nobody needed Ox. He says that he had a lovely time.',
      'Ox asks you if it’s finished. He’s still holding the jacket.'
    ], times) || `On show ${v.last.show}, nobody needed Ox.`];
    const target = name(v, on[0]);
    return [shelfLine(v, [
      `Ox doesn’t say anything to ${target} on the way out. He only shuts the door, with ${target}’s hand quite near it.`,
      `“You shouldn’t have done that,” Ox tells ${target}. He helps ${target} up, and then he does it again.`
    ], times) || `On show ${v.last.show}, Ox stopped ${on.map(id => name(v, id)).join(' and ')} behind the curtain.`];
  });
}

function silkLines(v, { on, aim, cash, owing, times, walletTimes }) {
  const target = name(v, on);
  if (!aim) {
    return [
      walletTimes ? `${target} · Wallet $${cash}` : `“${target}’s got $${cash},” says Silk. “I counted it, and I put it back, and nobody’ll ever believe me about the second bit.”`,
      ...(owing.length ? [`${target} owes ${owing.map(({ to, n }) => `${name(v, to)} $${n}`).join(' and ')}.`] : [])
    ];
  }
  const reason = aimWords(v, aim)[1];
  return [shelfLine(v, [
    `“They fold their socks,” says Silk. “And that’s not all.” ${target} is here for this: ${reason}.`,
    `Silk tells you out of the side of his mouth. ${target}’s got a bit of paper with a plan on it: ${reason}.`,
    `Silk had to move a sandwich to get at it. ${target} came for this: ${reason}.`,
    `“It was in the shoe,” says Silk. “It’s always the shoe.” What ${target} wants is this: ${reason}.`,
    `Silk found it in the lining. It’s what ${target} came here to do: ${reason}.`,
    `“I’d never read somebody’s private papers,” says Silk. “It was only the one paper.” ${target}’s here for this: ${reason}.`
  ], times) || `${target}’s aim is ${aimWords(v, aim)[0]}.`];
}
