// Make test saves with BASE's own local tour writer.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function oldCases(source, playerCount) {
  const old = name => import(pathToFileURL(join(source, name)));
  const [{ localTour, TOUR_KEY }, { hexRoll, rival }, { fillVisit1, fillVisit2 }, { replayPages }, { finishOptions }] = await Promise.all([
    old('mates/save.js'), old('mates/table.js'), old('mates/bots.js'), old('story/mates/replay.js'), old('mates/choices.js')
  ]);
  const cases = new Map();
  const players = [{ name: 'W'.repeat(18), face: 'you1', burden: 'ex' }, ...Array.from({ length: playerCount - 1 }, () => ({ bot: true }))];
  for (let i = 0; i < 100; i++) {
    const seed = hexRoll('old pages', playerCount, i);
    let n = 0;
    const store = new Map();
    const storage = { getItem: k => store.get(k) || null, setItem: (k, v) => store.set(k, v) };
    const game = localTour(storage, () => hexRoll(seed, n++));
    game.start({ seed, players });
    const snapshot = () => JSON.parse(store.get(TOUR_KEY));
    const save = (label, page, screen = {}, draft, patch) => {
      if (cases.has(label)) return;
      const previous = store.get(TOUR_KEY);
      game.update({ page, ...screen }, draft);
      const s = snapshot();
      patch?.(s);
      cases.set(label, JSON.stringify(s));
      game.update(JSON.parse(previous).screen, JSON.parse(previous).draft);
    };
    save('company', 'company');
    while (!game.current.view.done) {
      const { view: v, draft } = game.current;
      const mate = v.humans[1], opponent = rival(v.myBout, v.seat);
      if (v.visit === 1) {
        save('card', 'card');
        save('first', 'first', {}, { ...draft, things: [{ do: 'booker', k: 'errand' }] });
        save('people', 'people', { group: 'hang' });
        save('ask', 'ask', { who: mate, group: 'money' });
        for (const page of ['value', 'give', 'cash-offer']) save(page, page, { who: mate, group: 'money', ask: 'lend', val: page === 'value' ? null : 20 });
        save('npc', 'npc', { who: v.npcs[0], group: 'hang' });
        if (v.npcs.includes(opponent)) save('npc-work', 'npc-work', { who: opponent, group: 'hang' });
        const action = { do: 'npc', who: v.npcs[0], k: 'hang' };
        save('answer', 'answer', { action, response: game.answer(action) }, { ...draft, things: [action] });
        save('mic-answer', 'answer', { action: { do: 'mic', k: 'sell' }, response: { ok: true } },
          { ...draft, things: [{ do: 'mic', k: 'sell' }] });
        for (const page of ['booker', 'mic']) save(page, page);
        if (v.canBuyRef) save('ref', 'ref');
        if (v.tin) save('tin', 'tin', { amount: Math.min(v.me.cash, 13) });
        save('stir-target', 'stir-target');
        for (const page of ['stir-about', 'stir-story']) save(page, page, { who: mate, about: 'presidente' });
        save('doctor', 'first', {}, draft, s => { s.tour.people.p1.body = 16; });
        save('funeral', 'first', {}, draft, s => { s.tour.people.p1.terms.funeral = 1; });
        save('funeral-answer', 'funeral-answer', {}, { ...draft, funeral: 'go' }, s => { s.tour.people.p1.terms.funeral = 1; });
        save('you-first', 'you', { prev: { page: 'cash-offer', who: mate, group: 'money', ask: 'lend', val: 20 } });
        const sheet = fillVisit1(v, 'mate');
        if (v.npcs.includes(opponent) && !v.me.out && sheet.doctor !== 'out' && sheet.funeral !== 'go') {
          const agreement = { do: 'npc', who: opponent, k: 'work', val: 'crowd' };
          if (game.answer(agreement).ok) sheet.things = [agreement, ...sheet.things.filter(a =>
            !(a.do === 'npc' && a.who === opponent && ['work', 'lie', 'stay'].includes(a.k)))].slice(0, 3);
        }
        game.seal(sheet);
      } else {
        const filled = fillVisit2(v, i % 3 === 0 ? 'kicker' : 'mate');
        const finishing = finishOptions(v, filled.replies);
        if (finishing.includes('chair')) filled.plan.finish = 'chair';
        else if (finishing.includes('lie')) filled.plan.finish = 'lie';
        save('changed', 'changed');
        if (v.incoming.length) save('reply', 'reply', { i: v.incoming.length - 1 });
        if (v.court && v.court.by !== v.seat) save('court', 'court');
        if (v.myBout) for (const page of ['work', 'rough', 'finish', 'cross']) {
          const plan = Object.fromEntries(Object.entries(filled.plan).slice(0, ['work', 'rough', 'finish', 'cross'].indexOf(page)));
          save(page, page, {}, { ...draft, replies: filled.replies, vote: filled.vote, plan });
        }
        for (const page of ['bed', 'ride', 'bill', 'review']) {
          if (page !== 'bill' || v.bills.some(b => b.due <= v.show)) save(page, page, {}, filled);
        }
        save('you-second', 'you', { prev: { page: 'review' } }, filled);
        game.seal(filled);
        for (const [step, entry] of replayPages(game.current.view).entries()) save('replay-' + entry.kind, 'replay', { step });
        save('board', 'board');
      }
    }
    save('ending', 'ending');
    if (cases.size >= 52) break;
  }
  return cases;
}
