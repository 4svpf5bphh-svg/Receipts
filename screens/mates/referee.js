import { MT, T } from '../../mates/table.js';
import { REFS, WHO } from '../../story/people.js';
import { refLabel, refSays } from '../../story/office.js';
import { REF_NOTE } from '../../story/mates/info.js';
import { backButton, control, p, page, portrait } from './ui.js';

export function refereePage(v, draft, money, back, act, room) {
  const ref = v.card.ref;
  const [label, detail] = refLabel[ref];
  const spoken = draft.things.some(a => a.do === 'ref');
  const noMatch = ref === MT.bribeRef && !v.myBout;
  const note = ref === 'dot' ? 'Burnout −4, Body +5.' : ref === 'norris' ? 'Word +2.' : REF_NOTE;
  const head = portrait({ ...v, roster: { ...v.roster, [ref]: { name: WHO[ref].full, face: ref } } }, ref, REFS[ref].line, false);
  return page('ref', WHO[ref].full, backButton('Everybody') + head + p(REFS[ref].eye, 'dim small') +
    (spoken ? p(noMatch ? 'Teddy takes the chair beside you. There’s nothing for him to count tonight.' :
      ref === MT.bribeRef ? 'He’ll give you an answer before the bell.' : refSays({ k: ref })[0], 'say')
      : control('choose', noMatch ? 'Sit a minute' : label, noMatch ? 'Nothing to pay.' : note || detail,
        'pay', draft.things.length >= T.things || (!noMatch && ref === MT.bribeRef && money < MT.refCost))),
  { choose: act, back }, room);
}
