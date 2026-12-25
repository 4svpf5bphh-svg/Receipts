// What everybody does in the ring, and what it says about them in the programme.
export const finishers = ['Piledriver', 'Sleeper', 'Superkick', 'Top-rope splash', 'DDT', 'Figure-four leglock'];
export const cast = {
  vic: {
    small: ['headlock', 'hip toss', 'snapmare'],
    big: ['belly-to-back suplex', 'piledriver'],
    fin: 'The Long Goodnight',
    detail: 'A sleeper, and then he lays you down',
    style: 'Old, slow and clever. He does very little, beautifully',
    name: 'Vic Marlowe',
    gimmick: '"Gentleman" Vic Marlowe. A tuxedo jacket, and a handshake for the front row',
    home: 'The big city',
    years: '27',
    copy: 'A gentleman of the old school. The school has since closed.'
  },
  silk: {
    small: ['arm drag, with a bow', 'snapmare', 'knee to the ribs'],
    big: ['top-rope elbow', 'vertical suplex, held up for the photograph'],
    fin: 'The Silk Tie',
    detail: 'A swinging neckbreaker',
    style: 'Shows off, and cheats when he remembers to',
    name: 'Silk Delacroix',
    gimmick: 'The most beautiful man in professional wrestling. Mirror, comb, robe',
    home: 'Paris, France, by way of the bus station',
    years: '9',
    copy: 'Has been photographed over one thousand times, mostly on request.'
  },
  colt: {
    small: ['dropkick', 'arm drag', 'sunset flip'],
    big: ['flying cross-body', 'back body drop'],
    fin: 'The Bronco Kick',
    detail: 'Off the ropes, both feet',
    style: 'Fast, and always half a step early',
    name: 'Colt',
    gimmick: 'The young cowboy. The hat is new',
    home: 'A ranch. He has seen one',
    years: '2',
    copy: 'A future champion. He can be written to, care of the office.'
  },
  birdie: {
    small: ['wristlock', 'drop toe hold', 'monkey flip'],
    big: ['German suplex', 'butterfly suplex'],
    fin: 'The Birdcage',
    detail: 'She ties you up so that you pin yourself',
    style: 'The best wrestler of them all, and she knows it',
    name: 'Birdie Vance',
    gimmick: 'The former champion. No costume, no nonsense',
    home: 'Down the road',
    years: '22',
    copy: 'Champion for three years. Never beaten for it.'
  },
  ox: {
    small: ['body slam', 'bear hug', 'shoulder block'],
    big: ['press slam', 'powerslam'],
    fin: 'The Slaughterhouse',
    detail: 'A running powerslam. He puts his hand behind your head',
    style: 'Careful. He hardly moves, and then you do',
    name: 'Ox',
    gimmick: 'The Slaughterman. He carries a chain, and is careful where he puts it',
    home: 'Over the hill',
    years: '30',
    copy: 'Please do not touch him.'
  },
  presidente: {
    small: ['arm drag, spun twice', 'headscissors', 'chop, after an announcement'],
    big: ['dive through the ropes', 'backbreaker'],
    fin: 'The Veto',
    detail: 'A moonsault off the top rope. He raises one hand first',
    style: 'Fearless. Everything starts with a wave to the crowd',
    name: 'El Presidente',
    gimmick: 'El Presidente',
    home: 'Parts unknown. He says that it is lovely',
    years: 'In his fourth term',
    copy: 'Elected by a landslide. Thanks the people for their support.'
  },
  rev: {
    small: ['headlock', 'arm wringer', 'short clothesline'],
    big: ['side suplex', 'flying headbutt'],
    fin: 'The Collection',
    detail: 'A backslide. Both of your shoulders, and one hand raised',
    style: 'Gentle, and very hard to move',
    name: 'Rev',
    gimmick: 'He wears the collar. He has never said which church',
    home: 'The last town, or the one before it',
    years: '19',
    copy: 'He would like to see you afterwards.'
  },
  dutch: {
    small: ['bear hug', 'body slam', 'hip toss'],
    big: ['avalanche', 'big splash'],
    fin: 'The Dyke',
    detail: 'He sits down, and you were there',
    style: 'Heavy, cheerful, and always a second late',
    name: 'Dutch',
    gimmick: 'He laughs all the way to the ring. Nobody has told him why',
    home: 'Up the coast. He won’t say how far',
    years: '14',
    copy: 'He put the ring up for six years before anybody let him stand in it.'
  },
  you: {
    small: ['headlock', 'body slam', 'arm drag'],
    big: ['suplex', 'piledriver'],
    fin: 'Piledriver',
    detail: 'Piledriver',
    style: '',
    name: 'You',
    gimmick: '',
    home: 'Parts unknown',
    years: 'New here',
    copy: 'First season.'
  }
};

export function printed(pg, id) {
  if (id !== 'you') return cast[id];
  const { alias, home, fin, move, last } = (pg.me || {}).print || {};
  const detail = finishers.includes(move) ? move : finishers[0];
  return {
    ...cast.you,
    name: alias || 'You',
    home: home || cast.you.home,
    fin: fin || detail,
    detail,
    copy: last || 'First season.'
  };
}
