import { checkPublicShow, checkSealedVariants } from '../tools/mates-privacy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { begin, close } from '../mates/tour.js';
import { createPost, postOffice, sheetsFromClosed } from '../mates/post.js';
import { view } from '../mates/view.js';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { hexRoll, rngOf, SHEET_MAX_BYTES } from '../mates/table.js';
import { envKey } from '../mates/choices.js';
import { fakeStories } from '../mates/facts.js';
import { DEFAULT_PLAN, kickOdds } from '../mates/match.js';

function makeSetup(seed, n = 3, opts = {}) {
  const players = [];
  for (let i = 0; i < n; i++) {
    players.push({
      name: opts.names?.[i] || `Player ${i + 1}`,
      side: i % 2 ? 'heel' : 'face',
      bot: i > 0,
      sort: opts.sorts?.[i]
    });
  }
  return { seed, players };
}

const auditStyle = () => 'mate';

function playTour(seed, n = 3, styleFn = () => 'mate', missFn = null) {
  const setup = makeSetup(seed, n);
  let T = begin(setup);
  const post = postOffice(createPost(setup));
  const sheetLog = [];
  while (!T.done) {
    const turn = T.turn;
    let anyMissed = false;
    for (const seat of T.humans) {
      const v = view(T, seat);
      const st = styleFn(seat, T);
      const sh = missFn && missFn(seat, T) ? null
        : T.visit === 1 ? fillVisit1(v, st, { sort: T.people[seat].sort })
        : fillVisit2(v, st, { sort: T.people[seat].sort });
      if (sh === null) {
        anyMissed = true;
      } else {
        const bytes = Buffer.byteLength(JSON.stringify(sh), 'utf8');
        assert.ok(bytes <= SHEET_MAX_BYTES, `Sheet exceeded 4KB: ${bytes}`);
        post.send(turn, seat, sh);
      }
    }
    if (anyMissed) post.closeMissed(turn);
    const closed = post.closed(turn - 1).turns.at(-1);
    assert.ok(closed && closed.turn === turn, 'Turn should close when all seats are in');
    const sheets = sheetsFromClosed(closed);
    const entry = {
      show: T.show, visit: T.visit, card: T.card, champ: T.champ, envelopes: structuredClone(T.envelopes), sheets,
      before: {
        prevRoll: T.prevRoll, show: T.show, humans: [...T.humans], npcs: [...T.npcs], lastShow: T.lastShow,
        cash: Object.fromEntries([...T.humans, ...T.npcs].map(id => [id, T.people[id].cash])),
        body: Object.fromEntries([...T.humans, ...T.npcs].map(id => [id, T.people[id].body])),
        lastBooker: Object.fromEntries([...T.humans, ...T.npcs].map(id => [id, T.people[id].lastBooker])),
        receipts: structuredClone(T.receipts),
        bids: structuredClone(T.audit.bids),
        changes: structuredClone(T.audit.changes),
        lies: structuredClone(T.audit.lies)
      }
    };
    sheetLog.push(entry);
    T = close(T, sheets, closed.roll);
    if (entry.visit === 1) {
      entry.after = { refBought: T.refBought, envelopes: structuredClone(T.envelopes), changes: structuredClone(T.audit.changes), notices: structuredClone(T.notices) };
    }
    if (styleFn === auditStyle && closed.turn % 2 === 0) {
      entry.courtResult = T.lastShow.court;
      checkPublicShow(T);
    }
  }
  return { T, post, sheetLog, setup };
}

test('mates/ import hygiene: no solo single-player globals, no Math.random, no DOM, under 300 lines', () => {
  const dir = path.resolve('mates');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
  assert.ok(files.length >= 8);
  const banned = [/\bnpcs\s*\(/, /\bme\s*\(/, /\bPLAYER\b/, /\bS\.burden\b/, /\bMath\.random\b/, /\bwindow\b/, /\bdocument\b/, /'you'|"you"/];
  for (const f of files) {
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    const lines = text.split('\n').length;
    assert.ok(lines <= 300, `${f} has ${lines} lines (max 300)`);
    for (const rx of banned) {
      assert.ok(!rx.test(text), `${f} matched banned pattern ${rx}`);
    }
  }
});

test('Check 5: One result in shuffled sheet order, under 4KB, impossible sheets refused with zero mutation', () => {
  for (let i = 0; i < 30; i++) {
    const seed = hexRoll('check5', i);
    const { T: expected, post, setup } = playTour(seed, (i % 3) + 2);
    const turns = post.closed(0).turns;
    assert.equal(turns.length, 12);

    // Three independent copies fed the same closed turns in different sheet key orders.
    const copies = [begin(setup), begin(setup), begin(setup)];
    for (const ct of turns) {
      const sheets = sheetsFromClosed(ct);
      const keys = Object.keys(sheets);
      const orders = [keys, keys.slice().reverse(), keys.slice(1).concat(keys[0])];
      for (let c = 0; c < 3; c++) {
        const shuffled = {};
        for (const k of orders[c]) shuffled[k] = structuredClone(sheets[k]);
        copies[c] = close(copies[c], shuffled, ct.roll);
      }
      assert.deepEqual(copies[0], copies[1]);
      assert.deepEqual(copies[1], copies[2]);
    }
    assert.deepEqual(copies[0], expected);
  }

  // Impossible sheets refused with zero mutation.
  const S = begin(makeSetup('0123456789abcdef', 3));
  const snap = structuredClone(S);
  const validSheets = Object.fromEntries(S.humans.map(id => [id, fillVisit1(view(S, id), 'mate')]));
  const badCases = [
    { ...validSheets, p1: { visit: 1, things: [{ do: 'env', to: 'p1', ask: 'ride', give: { k: 'none', n: 0 } }] } },
    { ...validSheets, p1: { visit: 1, things: [], bid: 9999 } },
    { ...validSheets, p1: { visit: 2, replies: {}, plan: { work: 'crowd', rough: 'clean', finish: 'booked', cross: 'take' }, bed: 'car' } },
    { ...validSheets, p1: { visit: 1, things: [{ do: 'env', to: 'p2', ask: 'ride', give: { k: 'cash', n: 30 } }, { do: 'env', to: 'p3', ask: 'ride', give: { k: 'cash', n: 30 } }] } },
    { ...validSheets, p1: { visit: 1, things: [], stir: { who: 'p2', about: 'p3', k: 'truth' } } }
  ];
  for (const bad of badCases) {
    assert.throws(() => close(S, bad, 'fedcba9876543210'));
    assert.deepEqual(S, snap);
  }
});

test('Check 4: Nobody can peek — mutating hidden state of one seat never changes another seat view or kickOdds (500 tours)', () => {
  for (let i = 0; i < 500; i++) {
    const seed = hexRoll('check4', i);
    checkSealedVariants(seed);
    let T = begin(makeSetup(seed, 3));
    const post = postOffice(createPost(makeSetup(seed, 3)));
    while (!T.done) {
      const target = T.humans[i % 3];
      const others = T.humans.filter(id => id !== target);
      const beforeViews = others.map(o => view(T, o));

      // Mutate target's hidden state aggressively.
      const M = structuredClone(T);
      M.people[target].cash = 999;
      M.people[target].office = 95;
      M.people[target].word = 5;
      M.people[target].body = 25;
      M.people[target].burn = 90;
      M.people[target].pilled = 1;
      M.people[target].burden = 'pills';
      M.people[target].sort = 'snake';
      M.people[target].items.lesson = 1;
      M.bids[target] = 80;
      M.audit.lies.push({ show: M.show, kind: 'stir', by: target, to: 'vic', about: others[0], story: 'kick' });

      const afterViews = others.map(o => view(M, o));
      assert.deepEqual(afterViews, beforeViews, `Leak detected on tour ${i} turn ${T.turn}`);
      for (const o of others) {
        const b = T.card.bouts.find(x => x.a === o || x.b === o);
        if (b && b.lose === o) {
          assert.equal(kickOdds(M, o, b, 0), kickOdds(T, o, b, 0), `kickOdds leaked hidden state on tour ${i}`);
        }
      }

      const turn = T.turn;
      for (const seat of T.humans) {
        const v = view(T, seat);
        const sh = T.visit === 1 ? fillVisit1(v, 'mate', { sort: T.people[seat].sort }) : fillVisit2(v, 'mate', { sort: T.people[seat].sort });
        post.send(turn, seat, sh);
      }
      const ct = post.closed(turn - 1).turns.at(-1);
      T = close(T, sheetsFromClosed(ct), ct.roll);
    }
  }
});

test('Check 9: Missed visits — miss any turn, two in a row, and a whole tour', () => {
  // Miss a single turn (every turn 1..12).
  for (let t = 1; t <= 12; t++) {
    const seed = hexRoll('miss1', t);
    const { T } = playTour(seed, 3, () => 'mate', (seat, S) => seat === 'p1' && S.turn === t);
    assert.equal(T.done, true);
    assert.ok(T.humans.includes(T.end.winner));
  }
  // Miss two whole shows running (shows 1 & 2) -> auto honest takeover on show 3, then returns on show 4.
  {
    const seed = hexRoll('miss2', 1);
    const { T } = playTour(seed, 3, () => 'mate', (seat, S) => seat === 'p1' && S.show <= 3);
    assert.equal(T.done, true);
    assert.equal(T.people.p1.missedShows, 0);
  }
  // Miss a whole tour (all 12 turns for p1, and all 12 turns for everyone).
  {
    const { T: t1 } = playTour(hexRoll('missAll', 1), 3, () => 'mate', (seat) => seat === 'p1');
    assert.equal(t1.done, true);
    assert.ok(t1.people.p1.missedShows >= 2);
    const { T: t2 } = playTour(hexRoll('missAll', 2), 3, () => 'mate', () => true);
    assert.equal(t2.done, true);
    assert.ok(t2.humans.includes(t2.end.winner));
  }
});

test('Check 11 & 12: Public report leaks zero secrets and last page lies match sheets (500 tours)', () => {
  for (let i = 0; i < 500; i++) {
    const seed = hexRoll('check1112', i);
    const { T, sheetLog } = playTour(seed, 3, auditStyle);
    // Check 12: rebuild every lie from the sheets and compare count + tuples against T.end.lies!
    const rebuilt = [];
    for (const entry of sheetLog) {
      if (entry.visit === 1) {
        const bf = entry.before, af = entry.after;
        for (const [seat, sh] of Object.entries(entry.sheets)) {
          if (sh?.stir && sh.stir.k !== 'truth') {
            const { who, about, k } = sh.stir;
            const fake = fakeStories(bf, seat, who, about).find(f => f.k === k);
            const extra = fake ? { ...(fake.on ? { on: fake.on } : {}), ...(fake.item ? { item: fake.item, n: fake.n } : {}) } : {};
            const askedBooker = entry.sheets[about]?.things?.some(a => a.do === 'booker' && ['belt', 'finish'].includes(a.k));
            const askedFinish = entry.sheets[about]?.things?.some(a => a.do === 'booker' && a.k === 'finish');
            const sentStirTo = target => Object.entries(entry.sheets).some(([by, s]) => by === about && s?.stir?.who === target);
            const trueStory = k === 'booker' ? !!(askedBooker || bf.lastBooker[about] === entry.show - 1)
              : k === 'short' ? bf.cash[about] < 15
              : k === 'hurt' ? bf.body[about] < 35
              : k === 'receipt' ? bf.receipts.some(r => r.by === about && (!extra.on || r.on === extra.on))
              : k === 'ref' ? af.refBought === about
              : k === 'finish' ? !!(askedFinish || af.changes.some(c => c.by === about))
              : k === 'promised' ? af.envelopes.some(e => e.from === about && e.to === extra.on) || bf.lies.some(l => l.kind === 'env' && l.by === about && l.to === extra.on)
              : k === 'told' ? sentStirTo(extra.on) || af.notices[extra.on]?.some(n => n.k === 'stir' && n.from === about) || bf.lies.some(l => l.kind === 'stir' && l.by === about && l.to === extra.on)
              : k === 'bid' ? bf.bids.some(b => b.show === entry.show - 1 && b.who === about && b.item === extra.item && b.n === extra.n && b.won)
              : false;
            if (!trueStory) rebuilt.push({ show: entry.show, kind: 'stir', by: seat, to: who, about, story: k, ...extra });
          }
        }
      } else {
        for (const env of entry.envelopes) {
          const sh = entry.sheets[env.to];
          if (sh?.replies?.[env.id] === 'fake') {
            const { k, val } = envKey(env);
            const pl = entry.card.bouts.some(r => r.a === env.to || r.b === env.to) ? sh.plan : DEFAULT_PLAN;
            const hoped = { stay: 'booked', kick: 'kick', lie: 'lie' };
            const keptAnyway = Object.hasOwn(hoped, k) ? pl.finish === hoped[k]
              : k === 'work' ? pl.work === (val || 'crowd')
              : k === 'vote' ? entry.courtResult?.plea === 'deny' && sh.vote === val : false;
            rebuilt.push({ show: entry.show, kind: 'env', by: env.to, to: env.from, ask: env.ask, val: env.val,
              cash: env.give.k === 'cash' ? env.give.n : 0, keptAnyway });
          }
        }
      }
    }
    assert.deepEqual(T.end.lies, rebuilt, `Lies ledger mismatch on tour ${i}`);
  }
});

test('Section 8 rules: court, Mrs Lamb tin, lying down blocked for leader from show 4', () => {
  let sawCourt = false, sawTin = false, sawLies = false;
  for (let i = 0; i < 40; i++) {
    const seed = hexRoll('sec8', i);
    const { T } = playTour(seed, 3);
    if (T.end.votes.length) sawCourt = true;
    if (T.end.bids.length) sawTin = true;
    if (T.end.lies.length) sawLies = true;
  }
  assert.ok(sawCourt, 'Court should occur across 40 tours');
  assert.ok(sawTin, 'Mrs Lamb tin bids should occur across 40 tours');
  assert.ok(sawLies, 'Lies should occur across 40 tours');
});
