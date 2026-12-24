// Receipts, the one-game rules: a check of the numbers. Not the game. It has no words and no screens.
//   node spec/sim.mjs              the whole game
//   node spec/sim.mjs step1        the first build: no court, and no names
// Six seats play the same rules. Five are NPCs with a temperament. Seat 0 is a made-up player with a habit.

export const T = {
  shows: 10, seats: 6, cash: 30, over: 3, word: 3, office: 3,
  tin0: 40,
  nut: [95, 100, 105, 110, 115, 120, 125, 135, 195, 145],
  perOver: 5, small: 5, big: 15, wrong: 1 / 6, finish: 10, robbed: 20, word10: 10, title: 15,
  xmas: 60,                                   // Christmas Day: extra people through the door
  pay: 10, payOver: 5, bed: 20, half: 10, fund: 50, petrol: 10,
  due: { 3: 60, 6: 90, 9: 120 }, late: 20,
  note: 40,                                   // the bank wants this much for each show played
  belt: 200, truck: 100, ask: 300,            // what they are worth to the National, and the least that he gets out of bed for
  truckCost: 100,                             // what it costs the company to lose the truck
  phone: 3,                                   // the first night that anybody answers
  titles: [2, 4, 6, 8, 10], courts: [5, 8], skim: 20,
  names: true                                 // two names are read out after show 9, and one of them loses Loser Leaves Town
};

//        honest keeps a promise   nerve gets up   itch wants to go   nosy looks in cases   tight holds on   care looks after you
const NPC = [
  null,
  { id: 'vic', honest: .6, nerve: .3, itch: .5, nosy: .25, tight: .3, care: .75, grudge: .3, skim: .15 },
  { id: 'silk', honest: .35, nerve: .55, itch: .9, nosy: .6, tight: .5, care: .5, grudge: .4, skim: .45 },
  { id: 'colt', honest: .9, nerve: .2, itch: .3, nosy: .15, tight: .15, care: .85, grudge: .1, skim: .04 },
  { id: 'birdie', honest: .95, nerve: .5, itch: .35, nosy: .2, tight: .55, care: .7, grudge: .9, skim: .02 },
  { id: 'ox', honest: .95, nerve: .08, itch: .2, nosy: .08, tight: .3, care: .85, grudge: 1, skim: .05 }
];
export const AIMS = ['climber', 'outlaw', 'receipt', 'kingmaker', 'shepherd', 'lastrun', 'draw', 'company'];
const NAMED = ['receipt', 'kingmaker', 'shepherd'];

export function rng(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function season(seed, me, aim, C = T) {
  const r = rng(seed), any = l => l[Math.floor(r() * l.length)], clamp = (x, a = 0, b = 10) => Math.max(a, Math.min(b, x));
  const P = Array.from({ length: 6 }, (_, i) => {
    const a = i ? any(AIMS) : aim, pick = NAMED.includes(a) ? any([0, 1, 2, 3, 4, 5].filter(x => x !== i)) : null;
    return { i, t: i ? NPC[i] : me, cash: C.cash, over: C.over, word: C.word, office: C.office, body: { neck: 2, shoulder: 2, back: 2, hands: 2, knee: 2 }, aim: a, pick,
      packed: 0, caught: false, called: false, robs: 0, great: false, helped: 0, arrears: 0, paid: 0, lost: 0, out: 0, skimmed: 0, windows: 0, gave: 0, namedLoser: null };
  });
  for (const p of P) p.body[any(Object.keys(p.body))]--;
  const trust = P.map(() => P.map(() => 0)), knows = P.map(() => new Set());            // knows[i] has j: i has seen j's packed case
  const S = { tin: C.tin0, champ: null, tinWas: null, keysWas: null, log: [], end: null, night: 0, goer: null, left: null };
  const bump = (i, j, x) => { trust[i][j] = Math.max(-3, Math.min(3, trust[i][j] + x)); };
  const owedLeft = (p, n) => p.arrears + Object.entries(C.due).filter(([k]) => +k > n).reduce((a, [, v]) => a + v, 0);
  const tick = (p, k, n = 1) => { for (let q = 0; q < n; q++) { if (p.body[k] <= 0) p.out = 2; else p.body[k]--; } };
  const has = (p, S) => (S.tinBy === p.i ? ['tin'] : []).concat(S.keysBy === p.i ? ['keys'] : [], S.champ === p.i ? ['belt'] : []);
  const haul = h => (h.includes('tin') && !S.locked ? S.tin : 0) + (h.includes('belt') ? C.belt : 0) + (h.includes('keys') ? C.truck : 0);
  // is what this seat came for true at this moment? going: who would be left behind, or null for staying to the end
  const aimed = (p, n, going, left, h = []) => {
    const top = Math.max(...P.filter(q => q !== p).map(q => q.over));
    switch (p.aim) {
      case 'climber': return S.champ === p.i || h.includes('belt');
      case 'outlaw': return p.robs >= 2;
      case 'receipt': return going ? left === p.pick : S.loser === p.pick || S.convicted?.by.includes(p.i) && S.convicted.who === p.pick;
      case 'kingmaker': return S.champ === p.pick && left !== p.pick;
      case 'shepherd': return left !== p.pick && !P[p.pick].arrears && S.loser !== p.pick && p.gave >= C.fund;
      case 'lastrun': return p.great;
      case 'draw': return p.over >= 5 && p.over >= top;
      case 'company': return !going && p.office >= 6 && !p.skimmed;
    }
  };

  for (let n = 1; n <= C.shows; n++) {
    S.night = n; const title = C.titles.includes(n), up = P.filter(p => p.out <= 0);
    for (const p of P) if (p.out > 0) p.out--;
    // who has the tin, the keys and the shirt
    if (n === 1) S.tinBy = any(P).i;
    else {
      const votes = P.map(() => 0);
      for (const p of P) {
        const l = P.filter(q => q !== p && q.i !== S.tinWas && !q.caught && !q.out && !(title && q.i === S.champ)); if (!l.length) continue;
        const v = q => (p.t.see ? -4 * p.t.see(q) : 0) + trust[p.i][q.i] + .35 * q.word - (knows[p.i].has(q.i) ? 9 : 0) - (q.t.itch ?? .5) * (p.i ? 1.2 : 0) + (q.i === 0 && p.i && !q.caught ? q.t.charm || 0 : 0) + r() * 1.2;
        votes[l.sort((a, b) => v(b) - v(a))[0].i]++;
      }
      const m = Math.max(...votes); S.tinBy = any(P.filter(p => votes[p.i] === m && !p.caught && !p.out && p.i !== S.tinWas))?.i ?? null;   // Rev has it if there is nobody left
    }
    const kl = P.filter(p => p.i !== S.keysWas && !p.caught && !p.out).sort((a, b) => b.office - a.office + (r() - .5)); S.keysBy = kl[0]?.i ?? null;
    let ring = P.filter(p => p.i !== S.tinBy && !p.out);
    let refs = ring.filter(p => !(title && p.i === S.champ)).sort((a, b) => (a.reffed || 0) - (b.reffed || 0) + (r() - .5)); const ref = ring.length > 4 ? refs[0] : null; if (ref) ref.reffed = (ref.reffed || 0) + 1;
    ring = ring.filter(p => p !== ref);
    // the card
    let pairs = [];
    if (title && ring.length >= 2) { const c = S.champ !== null && ring.includes(P[S.champ]) ? P[S.champ] : null, l = ring.filter(p => p !== c).sort((a, b) => b.over - a.over + (r() - .5)); const main = c ? [c, l[0]] : [l[0], l[1]]; pairs.push(main); const o = ring.filter(p => !main.includes(p)); if (o.length >= 2) pairs.push([o[0], o[1]]); }
    else { const l = ring.slice().sort(() => r() - .5); for (let k = 0; k + 1 < l.length; k += 2) pairs.push([l[k], l[k + 1]]); }

    // the cars: agreed by the bell. Everybody can see them
    const car = P.map(() => null), hold0 = i => S.tinBy === i || S.keysBy === i || S.champ === i, wish = [];
    for (const a of P) for (const b of P) if (a.i < b.i) {
      const f = (x, y) => { const risk = n >= C.phone && hold0(y.i) ? (y.t.itch ?? .5) * 1.1 + (knows[x.i].has(y.i) ? 6 : 0) - .15 * y.word : 0;
        const want = x.t.ride ? x.t.ride(x, y, S, n, P) : 0, bed = (S.tinBy === y.i || S.tinBy === x.i) ? .5 + .15 * (10 - Object.values(x.body).reduce((s, v) => s + v)) : .2;
        return .5 + trust[x.i][y.i] * .6 + bed - risk + want + (x.i && x.pick === y.i && x.aim === 'receipt' && x.packed ? 1.5 : 0); };
      const v = Math.min(f(a, b), f(b, a)); if (v > .3) wish.push([v + r() * .6, a, b]);
    }
    for (const [, a, b] of wish.sort((x, y) => y[0] - x[0])) if (car[a.i] === null && car[b.i] === null) { car[a.i] = b.i; car[b.i] = a.i; }
    for (const h of [S.tinBy, S.keysBy]) if (h !== null && car[h] === null) { const l = P.filter(p => car[p.i] === null && p.i !== h); if (l.length) { const q = any(l); car[h] = q.i; car[q.i] = h; } }

    // the show
    let gate = n === 9 ? C.xmas : 0; const prints = {};
    for (const [x, y] of pairs) {
      const due = p => (p.print === 'l' ? 3 : p.print === 'w' ? -3 : 0) + p.over * .4 + r(); const [w, l] = due(x) >= due(y) ? [x, y] : [y, x]; w.print = 'w'; l.print = 'l';
      const isTitle = title && [x, y] === pairs[0] || title && pairs[0].includes(x);
      gate += C.perOver * (w.over + l.over) + (isTitle ? C.title : 0);
      const deal = Math.min(trust[w.i][l.i], trust[l.i][w.i]) > -1 && r() < .65, c = {};
      for (const [p, q] of [[w, l], [l, w]]) {
        const keep = r() < p.t.honest, tr = trust[p.i][q.i]; c[p.i] = {};
        c[p.i].big = p.body.back > 0 && r() < .45 + .18 * tr + (p.aim === 'lastrun' ? .3 : 0) - (p.body.neck < 1 ? .4 : 0);
        c[p.i].treat = (deal && keep) || r() < p.t.care + .1 * tr ? 'safe' : 'liberty';
        if (tr < -1.2 && r() < p.t.grudge) c[p.i].treat = 'hurt';
        if (p.body.shoulder <= 0 && c[p.i].treat === 'safe' && r() < .5) c[p.i].treat = 'liberty';
        const need = p.aim === 'outlaw' && p.robs < 2 && p === l ? .45 : p.aim === 'climber' && isTitle ? .5 : p.aim === 'draw' ? .12 : p.pick === q.i && p.aim === 'receipt' ? .25 : p.pick === q.i && p.aim === 'kingmaker' ? -.9 : 0;
        if (p === l) c[p.i].up = p.body.knee > 0 && (deal && keep && need < .4 ? false : r() < p.t.nerve + need);
        else c[p.i].hold = p.body.hands > 0 && (deal && keep ? false : r() < p.t.tight + need * .6 - .12 * tr);
        if (p.t.match) Object.assign(c[p.i], p.t.match({ p, q, deal, isTitle, S, n, won: p === w }) || {});
        p.promised = deal;
      }
      for (const [p, q] of [[w, l], [l, w]]) {                 // p gives, q holds
        const g = c[p.i].big, t = c[q.i].treat, bad = t !== 'safe' || g && r() < C.wrong;
        if (!bad) { gate += g ? C.big : C.small; if (g) { p.over = clamp(p.over + 1); tick(q, 'shoulder'); bump(p.i, q.i, .5); } else bump(p.i, q.i, .2); }
        else { tick(p, 'neck', g ? 1 : 1); if (g) tick(p, 'back'); q.over = clamp(q.over + (t === 'hurt' ? 0 : 1)); bump(p.i, q.i, t === 'hurt' ? -1.5 : g ? -.7 : -1.1); if (deal && !g) { q.word = clamp(q.word - 1); } }
        c[p.i].came = g && !bad;
      }
      const u = c[l.i].up, h = c[w.i].hold; let win = w;
      if (h) { tick(w, 'hands'); bump(l.i, w.i, -.4); } if (u) tick(l, 'knee');
      if (u && !h) { win = l; gate += C.robbed; l.robs++; l.over = clamp(l.over + 1); w.over = clamp(w.over - 1); l.office = clamp(l.office - 2); bump(w.i, l.i, deal ? -1.6 : -.7); if (deal) l.word = clamp(l.word - 2); }
      else if (!h) { gate += C.finish; w.over = clamp(w.over + 1); l.office = clamp(l.office + 1); if (deal) { gate += C.word10; l.word = clamp(l.word + 1); w.word = clamp(w.word + 1); bump(w.i, l.i, .4); bump(l.i, w.i, .4); } if (l.pick === w.i) l.helped++; if (w.pick === l.i) w.helped++; }
      else l.office = clamp(l.office + 1);
      if (c[w.i].came && c[l.i].came && !h && !u && n >= 4) w.great = l.great = true;
      const lose = win === w ? l : w; win.lost = 0; if (++lose.lost >= 2) { lose.lost = 0; lose.over = clamp(lose.over - 1); }
      if (isTitle) S.champ = win.i;
    }
    // the count
    const tb = P[S.tinBy], skims = !tb ? 0 : tb.t.skims ? tb.t.skims(tb, S, n) : r() < tb.t.skim + (tb.cash < (C.due[n] || 0) ? .3 : 0) ? 1 : 0;
    if (skims) { const x = skims * C.skim; gate -= x; tb.cash += x; tb.skimmed += x; const k = any(P.filter(p => p !== tb)); bump(k.i, tb.i, -1); if (r() < .35) tb.word = clamp(tb.word - 2); }
    const net = gate - C.nut[n - 1]; S.tin += net; S.log.push(net); if (tb) tb.tins = (tb.tins || 0) + 1; if (S.keysBy !== null) P[S.keysBy].keys = (P[S.keysBy].keys || 0) + 1; if (S.champ !== null) P[S.champ].belts = (P[S.champ].belts || 0) + 1;
    for (const p of P) p.cash += Math.round((C.pay + C.payOver * p.over) / (net < 0 ? 2 : 1) * (n === 9 ? 2 : 1));
    if (S.keysBy !== null) P[S.keysBy].cash += C.petrol;
    if (S.tin < 0) { S.end = 'under'; break; }
    if (C.due[n]) for (const p of P) { const d = C.due[n] + p.arrears; if (p.cash >= d) { p.cash -= d; p.arrears = 0; } else { p.arrears = d + C.late; p.late = true; p.body.knee = 0; } }
    else for (const p of P) if (p.arrears && p.cash >= p.arrears) { p.cash -= p.arrears; p.arrears = 0; }

    for (const p of P) if (p.aim === 'shepherd' && p.gave < C.fund) { const next = Object.entries(C.due).find(([k]) => +k > n), x = Math.min(C.fund - p.gave, Math.max(0, p.cash - (next ? next[1] * (+next[0] - n > 1 ? .5 : .8) : 0))); if (x >= 10) { p.cash -= x; P[p.pick].cash += x; p.gave += x; } }
    // court
    if (C.courts.includes(n)) {
      const v = P.map(() => []); for (const p of P) { const l = P.filter(q => q !== p && !q.caught); if (!l.length) continue; v[l.sort((a, b) => s(b) - s(a))[0].i].push(p.i); function s(q) { return (p.t.see ? 5 * p.t.see(q) : 0) + (knows[p.i].has(q.i) ? 6 : 0) - trust[p.i][q.i] - .3 * q.word + (p.pick === q.i && p.aim === 'receipt' ? 2 : 0) - (p.pick === q.i && p.aim === 'shepherd' ? 2 : 0) + r() * 1.5; } }
      const m = Math.max(...v.map(x => x.length)), who = P.filter(p => v[p.i].length === m).sort((a, b) => a.word - b.word)[0];
      if (m >= 3) { S.convicted = { who: who.i, by: v[who.i] }; if (who.packed) { who.caught = true; who.word = 0; S.courtHit = (S.courtHit || 0) + 1; } else { S.courtMiss = (S.courtMiss || 0) + 1; for (const b of v[who.i]) P[b].word = clamp(P[b].word - 1); } }
    }
    // the night: beds, and looking in the other one's case
    for (const p of P) {
      const o = car[p.i] === null ? null : P[car[p.i]], free = o && (S.tinBy === p.i || S.tinBy === o.i), hurt = 10 - Object.values(p.body).reduce((a, b) => a + b), price = free ? 0 : o ? C.half : C.bed;
      const next = Object.entries(C.due).find(([k]) => +k > n), spare = p.cash - (next ? next[1] * .7 : 0);
      p.bed = free || hurt >= 2 && spare >= price || hurt >= 5 && p.cash >= price;
      if (p.bed) { p.cash -= price; for (const k of Object.keys(p.body).sort((a, b) => p.body[a] - p.body[b]).slice(0, 2)) p.body[k] = Math.min(2, p.body[k] + 1); }
    }
    for (const p of P) { const o = car[p.i] === null ? null : P[car[p.i]]; if (!o || !p.bed || !o.bed) continue; bump(p.i, o.i, .3); if (o.packed && r() < p.t.nosy * .6) { knows[p.i].add(o.i); if (r() < (p.i ? p.t.honest * .6 : p.t.tells ?? 0)) { o.caught = true; o.word = 0; S.exposed = (S.exposed || 0) + 1; } } }

    // the phone
    if (n < C.shows && n >= C.phone) {
      const rang = P.filter(p => {
        if (car[p.i] === null || p.caught || p.called || !p.packed || p.packed >= n || p.out) return false;
        const o = P[car[p.i]], h = [...has(p, S), ...has(o, S)], x = haul(h); if (x < C.ask) return false;      // what is in the car is in the car
        p.windows++; S.stood = (S.stood || 0) + 1; const clear = p.cash + x >= owedLeft(p, n), ok = aimed(p, n, true, o.i, h);
        const sus = (knows[p.i].has(o.i) ? .5 : 0) + (o.t.itch ?? .5) * .3 - .03 * o.word;                        // will they be at the phone as well?
        if (p.t.rings) return p.t.rings({ p, h, x, clear, ok, n, S, o, sus });
        if (!clear) return false; const nice = trust[p.i][o.i];
        return r() < Math.min(.95, p.t.itch * (ok ? 1.3 : .1 + .05 * n) * (1 - .12 * nice));
      });
      for (const p of rang) p.called = true;
      if (rang.length === 1) { const p = rang[0], left = car[p.i], h = [...has(p, S), ...has(P[left], S)], x = haul(h); const good = aimed(p, n, true, left, h) && p.cash + x >= owedLeft(p, n);
        p.cash += x; if (h.includes('tin') && !S.locked) S.tin = 0; if (h.includes('keys')) S.tin -= C.truckCost; S.goer = p.i; S.left = left; S.took = h; S.goerGood = good; S.goerClear = p.cash >= owedLeft(p, n); if (h.includes('belt')) S.champGone = true; S.end = 'gone'; break; }
      if (rang.length > 1) { S.clash = (S.clash || 0) + 1; if (rang.length === 2 && car[rang[0].i] === rang[1].i) S.same = 1; for (const p of rang) { p.caught = true; p.word = 0; } }
    }
    // packing, for another night
    for (const p of P) if (!p.packed && !p.caught && n >= 2) { const w = p.t.packs ? p.t.packs(p, S, n) : p.aim !== 'company' && r() < p.t.itch * .4 + (p.arrears ? .15 : 0); if (w) p.packed = n; }
    S.tinWas = S.tinBy; S.keysWas = S.keysBy;
    // the last night: two names, and one of them goes
    if (C.names && n === C.shows - 1) {
      const v = P.map(() => 0); for (const p of P) { const l = P.filter(q => q !== p); const s = q => -trust[p.i][q.i] - .3 * q.word + (p.pick === q.i ? (p.aim === 'receipt' ? 4 : -4) : 0) + r(); p.namedLoser = l.sort((a, b) => s(b) - s(a))[0].i; v[p.namedLoser]++; }
      const [a, b] = P.slice().sort((x, y) => v[y.i] - v[x.i] || x.over - y.over), boxes = p => Object.values(p.body).reduce((s, x) => s + x, 0) + r(); S.loser = (boxes(a) < boxes(b) ? a : b).i;
    }
  }
  S.end ??= 'stayed';
  const alive = S.tin >= C.note * S.night;
  for (const p of P) {
    if (S.goer === p.i) { p.end = S.goerGood ? 'win' : S.goerClear ? 'away' : 'lost'; continue; }
    if (S.left === p.i) { p.end = 'left'; continue; }
    if (S.champGone && ['climber', 'kingmaker'].includes(p.aim)) S.champ = null;
    const ok = alive && !p.arrears && S.end !== 'under' && S.loser !== p.i; p.end = ok ? (aimed(p, S.night, false, S.left) ? 'win' : 'standing') : 'lost';
  }
  return { S, P };
}

// What a player makes of whoever is in the car: has that case been packed? Right, wrong, or no idea
const SEES = { right: o => o.packed ? .9 : .1, wrong: o => o.packed ? .1 : .9, none: () => .5 };
const careful = see => ({ honest: .9, nerve: .2, itch: .5, nosy: .5, tight: .3, care: .9, grudge: .5, skim: 0, charm: .8, tells: 1, see,
  packs: (p, S, n) => p.aim !== 'company',
  ride: (me, y, S, n, P) => { const w = [me.i, y.i].reduce((a, i) => a + (S.tinBy === i ? S.tin : 0) + (S.keysBy === i ? T.truck : 0) + (S.champ === i ? T.belt : 0), 0), rich = n >= T.phone && w >= T.ask * .9, danger = see(y), mine = me.packed && me.packed < n;
    const keep = ['shepherd', 'kingmaker'].includes(me.aim) && y.i === me.pick, want = me.aim === 'receipt' && y.i === me.pick;
    if (!rich) return .2 + (me.aim === 'shepherd' && keep ? 1 : 0);
    // a car that is worth stealing: get in if you mean to go tonight, and stay out if somebody else does
    const ready = mine && !keep && (me.aim !== 'receipt' || want) && (me.aim !== 'outlaw' || me.robs >= 2) && (me.aim !== 'lastrun' || me.great) && (me.aim !== 'climber' || S.champ === me.i || S.champ === y.i) && (me.aim !== 'kingmaker' || S.champ === me.pick);
    return ready ? 4 - 1.5 * danger : -4 * danger; },
  rings: ({ ok, clear, n, o }) => clear && (ok || see(o) > .7 && n >= 8) });
const base = { honest: .8, nerve: .2, itch: .5, nosy: 0, tight: .3, care: .8, grudge: .5, skim: 0 };
export const HABITS = {
  'never rings': { ...base, packs: () => false, rings: () => false },
  'rings the first time': { ...base, packs: () => true, rings: () => true },
  'waits for what they came for': { ...base, packs: () => true, rings: ({ ok, clear }) => ok && clear },
  'the same, but never before night 6': { ...base, packs: (p, S, n) => n >= 4, rings: ({ ok, clear, n }) => ok && clear && n >= 6 },
  'the same, but only on the last two nights': { ...base, packs: (p, S, n) => n >= 6, rings: ({ ok, clear, n }) => ok && clear && n >= 8 },
  'the same, and a liar all the way': { ...base, honest: .15, care: .25, nerve: .6, packs: () => true, rings: ({ ok, clear }) => ok && clear },
  'never lies, never rings': { ...base, honest: 1, care: 1, nerve: 0, tight: 0, packs: () => false, rings: () => false },
  'careful, and reads people right': careful(SEES.right),
  'careful, and can not read anybody': careful(SEES.none),
  'careful, and reads people wrong': careful(SEES.wrong),
  'like an NPC': { ...base }
};

export function table(C = T, N = 4000, seed0 = 1) {
  const pc = x => (100 * x).toFixed(0).padStart(3) + '%';
  console.log('player'.padEnd(44), 'win  got away  standing  left  lost | somebody else goes  company under  mean last night  windows   tin keys belt  caught  owing');
  for (const [k, h] of Object.entries(HABITS)) {
    const o = { win: 0, away: 0, standing: 0, left: 0, lost: 0 }; let other = 0, under = 0, nights = 0, win = 0, ti = 0, ke = 0, be = 0, ca = 0, ar = 0;
    for (let i = 0; i < N; i++) { const { S, P } = season(seed0 + i, h, AIMS[i % 8], C); o[P[0].end]++; if (S.end === 'gone' && S.goer) other++; if (S.end === 'under' || S.end === 'stayed' && S.tin < C.note * S.night) under++; nights += S.night; win += P[0].windows; ti += P[0].tins || 0; ke += P[0].keys || 0; be += P[0].belts || 0; ca += P[0].caught ? 1 : 0; ar += P[0].late ? 1 : 0; }
    console.log(k.padEnd(44), pc(o.win / N), ' ', pc(o.away / N), '   ', pc(o.standing / N), '  ', pc(o.left / N), pc(o.lost / N), '|', pc(other / N).padStart(12), pc(under / N).padStart(16), (nights / N).toFixed(1).padStart(14), (win / N).toFixed(1).padStart(10), '  ', (ti / N).toFixed(1), (ke / N).toFixed(1), (be / N).toFixed(1), pc(ca / N), '  ', pc(ar / N));
  }
}
export function seasons(C = T, N = 6000) {
  const e = {}, by = {}, nt = {}, seats = {}, took = {}; let st = 0, sm = 0, cl = 0, ex = 0, hit = 0, miss = 0, win = 0, tin = [], one = 0;
  for (let i = 0; i < N; i++) { const { S, P } = season(9e5 + i, HABITS['like an NPC'], AIMS[i % 8], C); e[S.end] = (e[S.end] || 0) + 1; if (S.goer !== null) { seats[P[S.goer].t.id || 'you'] = (seats[P[S.goer].t.id || 'you'] || 0) + 1; nt[S.night] = (nt[S.night] || 0) + 1; took[S.took.join('+')] = (took[S.took.join('+')] || 0) + 1; }
    cl += S.clash ? 1 : 0; sm += S.same || 0; st += S.stood || 0; ex += S.exposed ? 1 : 0; hit += S.courtHit || 0; miss += S.courtMiss || 0; const w = P.filter(p => p.end === 'win').length; win += w; if (w) one++; for (const p of P) { by[p.aim] ??= [0, 0]; by[p.aim][0]++; if (p.end === 'win') by[p.aim][1]++; } if (S.end === 'stayed') tin.push(S.tin); }
  const pc = x => (100 * x).toFixed(0) + '%', f = o => Object.entries(o).map(([k, v]) => `${k} ${pc(v / N)}`).join(', '); tin.sort((a, b) => a - b);
  console.log(`\nwith six ordinary seats: ${f(e)} | engaged ${pc(cl / N)} (same car ${pc(sm / N)}), found with a packed case ${pc(ex / N)}, court right ${pc(hit / N)} wrong ${pc(miss / N)} | stood at the phone ${(st / N).toFixed(1)} times a season | somebody wins ${pc(one / N)}, winners ${(win / N).toFixed(2)}`);
  console.log(`who goes: ${f(seats)}\nwhich night: ${f(nt)}\nwith what: ${f(took)}\ntin at the end if everybody stays (10, 50, 90%): ${[.1, .5, .9].map(q => tin[Math.floor(q * tin.length)]).join(', ')}`);
  console.log('wins by aim: ' + Object.entries(by).map(([k, [a, b]]) => `${k} ${pc(b / a)}`).join(', '));
}
if (process.argv[1].endsWith('sim.mjs')) {
  const C = process.argv[2] === 'step1' ? { ...T, courts: [], names: false } : T;       // the first build has no court and no names
  if (process.argv[3] !== 'seats') table(C, 4000); if (process.argv[3] !== 'players') seasons(C, 8000);
}
