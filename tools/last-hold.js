// node tools/last-hold.js
import assert from 'node:assert/strict';
import { act, newGame } from '../rules/flow.js';
import { settleBout } from '../rules/result.js';
import { wages } from '../rules/night.js';

for (const office of [60, 20, 0]) {
  const total = { office, paid: 0, returned: 0, fine: 0, purseLeft: 0, heldCash: 0 };
  let accepted = 0;
  for (let seed = 1; accepted < 500; seed++) {
    const S = newGame({ seed });
    Object.assign(S, { show: 4, stage: 'back', champ: 'you', wonAt: 2 });
    const b = { a: 'you', b: 'colt', win: 'colt', lose: 'you', pos: 4, title: true };
    S.card.bouts = [b];
    S.plus.belts = { you: { owed: 40 } };
    S.people.you.office = office;
    act(S, { do: 'booker', k: 'beltHold' });
    act(S, { do: 'plus', k: 'hold' });
    if (S.plus.page.answer !== 'paid') continue;
    act(S, { do: 'ok' });
    settleBout(S, b, { winner: 'colt', how: 'shoot', shooter: 'you', stars: 3 });
    const w = wages(S);
    assert.equal(w.beltPaid, 40);
    assert.ok(w.beltBack <= 40 && w.total >= 0);
    accepted++;
    total.paid += w.beltPaid;
    total.returned += w.beltBack;
    total.fine += -(w.fine || 0);
    total.purseLeft += w.total;
    total.heldCash += w.beltPaid - w.beltBack;
  }
  console.log(total);
}
