import { lines } from '../rules/deals.js';
import { T } from '../rules/table.js';
import { N } from '../story/start.js';
import { draw, face, place } from './ui.js';
import { back, row } from './steps.js';

const terms = {
  cage: ['The cage', '$30 in the house. The shirt stays outside. You both lose a knee box.'],
  collar: ['The dog collar', '$30 in the house. You both take the drop.']
};
const offerFor = (kind) => ({ give: [kind], want: [kind] });

export function specialOffer(ctx, prepared) {
  const { q, pg, go, view, v } = ctx;
  const kinds = lines(pg, 'you', q.to).filter((k) => T.specials.includes(k));
  const incoming = !prepared && q.offer?.give.find((k) => kinds.includes(k));
  const picked = kinds.includes(v.specialKind) && v.specialKind;
  place(incoming || picked || 'arena');
  if (picked) return draw(
    back('What goes on the poster?') + '<h2>' + terms[picked][0] + '</h2><p>' + terms[picked][1] + '</p>' +
    row('offer', 'Make the offer'),
    { back: () => view({ ...v, specialKind: null }), offer: () => go({ offer: offerFor(picked) }) }, 'steps'
  );
  draw(
    back(N(q.to)) +
    (incoming
      ? face(q.to, '<p class="say">“' + terms[incoming][0] + ',” says ' + N(q.to) + '. “You and me.”</p>')
      : '<h2>What goes on the poster?</h2>') +
    kinds.map((k) => row('pick', incoming === k ? 'Shake on it' : terms[k][0], terms[k][1], '›', k)).join('') +
    row('ordinary', 'An ordinary match'),
    { back: () => view({ home: true }), ordinary: () => incoming ? go({ no: 'price' }) : view({ home: true }),
      pick: (k) => k === incoming ? go({ yes: true }) : view({ ...v, specialKind: k }) }, 'steps'
  );
}
