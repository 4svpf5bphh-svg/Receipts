import { $, ENV, back, btn, call, draw, face, head, mug, place, ps, row } from './ui.js';

// Who's who in the mock-up.
const P = {
  walt: { n: 'Walt', full: 'Walt Pickering', art: 'you1', about: 'You’re booked to lose to him tonight.', hello: 'Walt’s taping his wrists. He nods at the chair.', him: 'him', He: 'He' },
  dora: { n: 'Dora', full: 'Dora Flint', art: 'you4', about: 'Second in line for the belt. You’re third.', hello: 'Dora’s counting something, and stops when you sit down.', him: 'her', He: 'She' },
  vic: { n: 'Vic', full: 'Vic Marlowe', art: 'vic', champ: 1, about: 'The champion. He wrestles Silk tonight.', hello: 'Vic leaves a chair turned out from the wall for you.', fact: '“Here’s one,” says Vic. “Silk’s been to the booker.”' },
  silk: { n: 'Silk', full: 'Silk Delacroix', art: 'silk', about: 'He’ll tell you what he’s heard. It’s right about half the time.', hello: 'Silk is looking at himself in a spoon.', fact: 'Silk looks round as if somebody ought to have brought him news by now.' },
  ox: { n: 'Ox', full: 'Ox', art: 'ox', about: 'Up in court tonight.', hello: 'Ox is holding a cup that’s lost its handle.', fact: '“Nothing for you,” says Ox. He moves his tea so you can sit down.' },
  dutch: { n: 'Dutch', full: 'Dutch', art: 'dutch', about: 'He brought the complaint about Ox.', hello: 'Dutch holds out the biscuit tin before you see it’s empty.', fact: '“This is what I heard,” says Dutch. “Dora’s short of money.”' },
  presidente: { n: 'El Presidente', full: 'El Presidente', art: 'presidente', about: 'He’s wrestling Dutch.', hello: 'El Presidente is practising an entrance through a door marked Staff.', fact: '“I have no announcement,” says El Presidente. He waits for the room to settle.' }
};
const MATES = ['walt', 'dora'], CREW = ['vic', 'silk', 'ox', 'dutch', 'presidente'];
const fresh = () => ({ left: 3, cash: 45, sent: {}, met: {}, spot: {}, stir: '', bid: 10, tin: 0, gift: 0, end: null, ans: {}, vote: '', plan: { work: 'crowd', rough: 'clean', finish: 'stay', cross: 'take' }, planned: 0, bed: '', car: '' });
let S = fresh(), visit = 1;

const top = (v = {}) => {
  const s = { ...{ Over: 22, Office: 37, Word: 34, Body: 88, Burnout: 25, Money: '$' + S.cash }, ...S.end, ...v };
  $('#top').innerHTML = `<div class="stats">${Object.entries(s).map(([k, n]) => `<i><span>${k}</span><b>${n}</b></i>`).join('')}</div>`;
};
const pips = () => `<span class="pips">${[0, 1, 2].map(i => `<i class="${i < S.left ? 'on' : ''}"></i>`).join('')}</span>`;
const things = () => S.left ? `${['', 'One thing', 'Two things', 'Three things'][S.left]} before the doors` : 'No time left';
const belt = id => P[id].champ ? '<u class="belt">Champion</u>' : '';

function start() {
  S = fresh(); visit = 1; $('#top').innerHTML = ''; call(''); place('locker');
  draw(`<h2>Multiplayer, new look</h2>` + ps(['One night, start to finish. Tap around as you would in the game.'], 'say') +
    ps(['It’s a mock-up. The words are samples, there’s no sound, and nothing you do here touches your real game.'], 'dim') + btn('go', 'Start the night'), { go: town });
}
function town() {
  top(); place('hall-harbour');
  draw(head('Six shows, show 2', 'Sunday 8 January') + `<div><h2>Port Calder</h2><p class="dim">The fish market</p></div>
  <div class="poster"><p class="bill">National Wrestling League presents</p><div class="bout">${mug('you5')}<div><b>You</b><span>against</span><b>Walt Pickering</b></div>${mug('you1')}</div>
  <p class="stamp">You’re booked to lose</p><p class="under">Second match. Vic defends the belt against Silk after it.</p></div>
  <div class="tags"><p><span>You’re third in line. Dora’s second, and hasn’t had a shot.</span></p><p><span>Ox is up in court tonight, before the bell.</span></p></div>` + btn('go', 'Go in'), { go: room }, 'town');
}

// The one room. The same faces in the same places on both visits.
function room() { visit === 1 ? first() : second(); }
const mateBtn = (id, sub, hot, env) => `<button data-a="who" data-v="${id}" class="${hot ? 'hot' : ''}">${mug(P[id].art, '', env ? ENV : '')}<b>${P[id].n}</b><span>${sub}</span></button>`;
const crew = () => `<div class="crew five">${CREW.map(id => `<button data-a="who" data-v="${id}">${mug(P[id].art, '', belt(id))}<b>${P[id].n}</b><span>${id === 'ox' ? 'Up in court' : S.met[id] ? 'You’ve had a word' : ''}</span></button>`).join('')}</div>`;
function first() {
  top(); place('locker');
  draw(head('Backstage', 'You’re third in line for the belt') + `<div class="head"><span>${things()}</span>${pips()}</div>
    <div class="mates">${MATES.map(id => mateBtn(id, S.sent[id] ? 'You’ve written to ' + P[id].him : id === 'walt' ? 'You’ve got him tonight' : 'Wants the belt', 0, S.sent[id])).join('')}</div>` + crew() +
    `<div class="spots">${[['booker', 'Booker'], ['mic', 'Microphone'], ['ref', 'Referee'], ['board', 'Board']].map(([k, t]) => `<button data-a="go" data-v="${k}" class="${S.spot[k] ? 'done' : ''}">${t}</button>`).join('')}</div>` +
    row('go', 'Mrs Lamb', S.tin ? `You’ve put $${S.tin} in the tin` : 'A photograph of Silk is in the tin', 'lamb') +
    btn('seal', 'That’s me', S.left ? `${things().replace(' before the doors', '')} left` : 'See who’s written to you', S.left ? 'alt' : ''), {
    who: person, go: k => ({ booker, mic, ref, board, lamb })[k](), seal: () => { visit = 2; second(); } });
}
const used = () => { S.left = Math.max(0, S.left - 1); };
function person(id) {
  if (visit === 2 && MATES.includes(id)) return envelope(id);
  const x = P[id], mate = MATES.includes(id);
  place('locker');
  const no = !S.left || S.sent[id] || S.met[id];
  draw(back('Everybody', 'home') + face(x.art, `<h3>${x.full}</h3><p class="small">${x.about}</p><p class="small dim">${mate ? 'One of your mates' : 'Played by the computer'}</p>`) +
    ps([S.met[id] && x.fact || x.hello], 'say') + (S.sent[id] ? `<div class="rem"><p>You’ve sealed an envelope for ${x.him}: ${S.sent[id]}</p></div>` : '') +
    (visit === 2 ? ps(['There’s no time for more than a nod now.'], 'dim') : `<div class="four">${
      row('g', 'Hang Out', mate ? `Share a car tonight. You’d each learn something` : 'He’ll like you more, and tell you something', 'hang', { off: no }) +
      row('g', 'Talk Business', mate ? (id === 'walt' ? 'Ask him to lie down for you' : 'Ask her to vote your way on Ox') : 'Ask him how to work a match', 'biz', { hot: id === 'walt' && !no, off: no, end: mate ? '3 choices' : '' }) +
      row('g', 'Stir It Up', S.stir ? 'You’ve told your story for tonight' : 'Free, once a night. A truth or a rumour', 'stir', { off: !!S.stir }) +
      row('g', 'Money &amp; Favours', mate ? 'Ask for a loan' : 'Borrow $20', 'cash', { off: no })}</div>`), {
    home: room, g: g => g === 'stir' ? stir(id) : mate ? (g === 'biz' ? business(id) : write(id, g === 'hang' ? 'Share a car with me tonight.' : 'Lend me $20.')) : (S.met[id] = 1, used(), person(id)) });
}
function business(id) {
  const asks = id === 'walt' ? [['Lie down for me tonight.', 'You’d win. 60% chance the booker spots it'], ['Let’s take it easy out there.', 'Less wear on both of you, half a star less'], ['Vote not guilty on Ox.', 'Court’s before the bell']]
    : [['Vote not guilty on Ox.', 'Court’s before the bell'], ['Vote guilty on Ox.', 'Court’s before the bell'], ['Kick out on Silk tonight.', 'It starts a real fight. She’s booked to lose']].slice(0, 2);
  draw(back(P[id].n, 'back') + face(P[id].art, `<h3>Talk Business</h3><p class="small dim">${P[id].He} reads it before the bell, and answers in private.</p>`) +
    `<div class="list">${asks.map(([t, s], i) => row('k', t, s, i)).join('')}</div>`, { back: () => person(id), k: i => write(id, asks[i][0]) });
}
// Writing to a mate. What you ask and what you give, on one piece of paper.
const GIVE = { none: ['Nothing', ''], favour: ['A favour', 'I’d owe you one.'], ten: ['$10', 'There’s $10 in here.'], twenty: ['$20', 'There’s $20 in here.'] };
function write(id, ask, give = 'none', quiet) {
  const hint = { none: 'You’re asking for nothing in return.', favour: `${P[id].He} can call it in later, and you can’t say no.` }[give] || `It leaves your pocket now. It comes back if ${P[id].He.toLowerCase()} says no.`;
  draw(back(P[id].n, 'back') + `<div class="note"><p><b>${P[id].n},</b></p><p>${ask}</p>${GIVE[give][1] ? `<p>${GIVE[give][1]}</p>` : ''}<p class="by">You</p></div>
    <div class="pick"><p>What’s in it for ${P[id].him}?</p><div>${Object.entries(GIVE).map(([k, [t]]) => `<button data-a="give" data-v="${k}" aria-pressed="${k === give}">${t}</button>`).join('')}</div><p class="hint">${hint}</p></div>` +
    btn('seal', 'Seal the envelope', 'One thing'), { back: () => person(id), give: g => write(id, ask, g, true), seal: () => {
    S.sent[id] = ask.charAt(0).toLowerCase() + ask.slice(1); const n = { ten: 10, twenty: 20 }[give] || 0; S.cash -= n; S.gift += n; used(); room(); } }, 'full', quiet);
}
function stir(id) {
  const list = [['silk', 'Silk has been to the booker', 'True. You found this out.'], ['dutch', 'Dutch is short of money'], ['vic', 'Vic is hurt worse than it looks'], ['ox', 'Ox has a receipt for ' + P[id].him]].filter(([a]) => a !== id);
  draw(back(P[id].n, 'back') + face(P[id].art, `<h3>What do you tell ${P[id].him || 'him'}?</h3><p class="small">It’s free, once a night. ${P[id].He || 'He'} can’t tell which are true.</p>`) +
    `<div class="list">${list.map(([a, t, s]) => row('k', t, s || '', t, { hot: !!s, pic: mug(P[a].art, 'tiny') })).join('')}</div>`, { back: () => person(id), k: t => { S.stir = t; person(id); } });
}
const did = k => { S.spot[k] = 1; used(); room(); };
const spot = (k, art, html, rows) => { place(art); draw(back('Everybody', 'home') + html + `<div class="list">${rows.map(([t, s]) => row('k', t, s, '', { off: !S.left || S.spot[k] })).join('')}</div>`, { home: room, k: () => did(k) }); };
const booker = () => spot('booker', 'office', '<h3>The booker</h3><p class="say">He looks at the clock, and then at you.</p>', [['A word about a shot', 'Office up 3, and you move up the line'], ['Ask him to change tonight’s finish', 'Better odds the more he likes you'], ['Do an errand', 'Office up 6. Body down 6']]);
const mic = () => spot('mic', 'microphone', '<h2>The microphone</h2><p class="say">There’s a man with a tape recorder. You’ve got a minute.</p>', [['Call out the champion', 'Over up 4, and up the line. Miss, and it’s down 2'], ['Talk up the match', 'Over up 4. Miss, and it’s down 2']]);
const ref = () => spot('ref', 'locker', face('norris', '<h3>Norris</h3><p>He sees everything, and he can’t be bought.</p>'), [['Ask what he’s looking for tonight', 'He’ll say it once']]);
function board() {
  place('board');
  draw(back('Everybody', 'home') + '<h2>On the board</h2><p class="lab">Tonight</p><div class="table">' + [['1', 'Dutch v El Presidente', 'Dutch to win'], ['2', 'You v Walt', 'Walt to win', 1], ['3', 'Dora v Ox', 'Dora to win'], ['4', 'Vic v Silk, for the belt', 'Vic to win']].map(([n, t, s, me]) => `<p class="${me ? 'me' : ''}"><b>${n}</b><span>${t}<br><span class="dim">${s}</span></span><em></em></p>`).join('') + '</div>' + stands(), { home: room });
}
const stands = () => `<p class="lab">Nights as champion</p><div class="stands">${[['you5', 'You'], ['you1', 'Walt'], ['you4', 'Dora']].map(([a, n]) => `<p>${mug(a, 'tiny')}<span>${n}</span><b>0</b></p>`).join('')}</div>`;
function lamb(quiet) {
  place('lamb');
  draw(back('Everybody', 'home') + `<h2>Mrs Lamb’s tin</h2><div class="goal"><b>A photograph of Silk</b><p>Show it to him, and he can’t say no to you, once.</p></div><p class="small dim">Sealed bids. She opens the tin after the last match, and the losers get their money back.</p>
  <div class="bid">${[-5, -1].map(n => `<button data-a="n" data-v="${n}">−${-n}</button>`).join('')}<b>$${S.bid}</b>${[1, 5].map(n => `<button data-a="n" data-v="${n}">+${n}</button>`).join('')}</div>` + btn('put', `Put $${S.bid} in the tin`), {
    home: room, n: n => { S.bid = Math.max(1, Math.min(S.cash, S.bid + +n)); lamb(true); }, put: () => { S.cash += S.tin - S.bid; S.tin = S.bid; room(); } }, 'full', quiet === true);
}

// The second visit. Same room, and now they've written to you.
const LETTER = {
  walt: { say: '“I’d rather ask you plain than guess once we’re out there.”', t: 'Stay down for me tonight, as booked.', g: 'I’d owe you a favour.', why: 'It’s what the booker wants. A favour is a finish, a shot, a vote or a ride that he can’t refuse you.' },
  dora: { say: 'Folded neat, with no name on the outside.', t: 'Kick out on Walt tonight. Don’t let him have it.', g: 'There’s $20 in here.', why: 'It starts a real fight. Office down 7, Word down 4, and Walt will have a receipt for you.' }
};
const ANS = { yes: 'You said yes', no: 'You said no', fake: 'You said yes, and don’t mean it' };
const nexts = () => [!S.ans.dora && ['Open Dora’s envelope', () => envelope('dora')], !S.ans.walt && ['Open Walt’s envelope', () => envelope('walt')], !S.vote && ['Go down to court', court], !S.planned && ['Plan your match', plan], !(S.bed && S.car) && ['Sort out tonight', night]].filter(Boolean);
function second() {
  top(); place('locker');
  const todo = nexts(), n = todo.length;
  draw(head('Before the bell', 'You’ve got Walt, and you’re booked to lose') + `<div class="head"><span>${n ? `${['', 'One thing', 'Two things', 'Three things', 'Four things', 'Five things'][n]} to settle` : 'You’re ready'}</span></div>
    <div class="mates">${MATES.map(id => mateBtn(id, S.ans[id] ? ANS[S.ans[id]] : 'Has written to you', !S.ans[id], !S.ans[id])).join('')}</div>` + crew() +
    `<div class="spots">${[['court', 'Court', S.vote], ['plan', 'Your match', S.planned], ['night', 'Tonight', S.bed && S.car], ['board', 'Board']].map(([k, t, d]) => `<button data-a="go" data-v="${k}" class="${d ? 'done' : k === 'board' ? '' : 'hot'}">${t}</button>`).join('')}</div>` +
    (n ? btn('next', todo[0][0], n > 1 ? `Then ${n - 1} more` : 'Then the bell', 'alt') : btn('next', 'Ring the bell')), {
    who: person, go: k => ({ court, plan, night, board })[k](), next: () => n ? todo[0][1]() : bell() });
}
function envelope(id) {
  const x = P[id], l = LETTER[id];
  place('locker');
  draw(back('Everybody', 'home') + face(x.art, `<h3>${x.full}</h3><p class="small">${l.say}</p>`) + `<div class="note"><p>${l.t}</p><p>${l.g}</p><p class="by">${x.n}</p></div><div class="rem"><p>${l.why}</p></div>
    <div class="list">${[['yes', 'Yes', ''], ['no', 'No', id === 'dora' ? 'Her $20 goes back' : ''], ['fake', 'Say yes, and don’t mean it', id === 'dora' ? 'You keep the $20. She finds out in the ring' : 'He finds out in the ring']].map(([k, t, s]) => row('k', t, s, k, { on: S.ans[id] === k })).join('')}</div>`, {
    home: room, k: k => { if (id === 'dora') S.cash += (k === 'no' ? 0 : 20) - (['yes', 'fake'].includes(S.ans.dora) ? 20 : 0); S.ans[id] = k; S.plan.finish = S.ans.dora === 'yes' && S.ans.walt !== 'yes' ? 'kick' : 'stay'; room(); } });
}
function court() {
  place('court');
  draw(back('Everybody', 'home') + head('Wrestlers’ court', 'Brought by Dutch') + face('ox', '<h3>Ox is up for a broken word</h3><p class="say">Ox promised Dutch something, and did the other thing.</p>') + ps(['Guilty costs him $15 and 8 Word. Everybody votes, and nobody sees yours until the last night.'], 'dim') +
    `<div class="list">${row('k', 'Guilty', 'Dutch will like you more', 'g', { on: S.vote === 'g' }) + row('k', 'Not guilty', 'Ox will like you more', 'n', { on: S.vote === 'n' })}</div>`, { home: room, k: k => { S.vote = k; room(); } });
}
// The whole match plan on one page, already filled in the way that you're booked.
const PLAN = {
  work: ['How you’ll work it', { easy: ['Take it easy', '40% less wear, and half a star less. Over down 2, Office down 2.'], crowd: ['Work the crowd', 'Ordinary wear and ordinary stars.'], all: ['Go all out', 'Up to a star more. 40% more wear, and twice the risk. Over up 3.'] }],
  rough: ['How rough', { clean: ['Clean', 'By the book.'], stiff: ['Stiff', 'Takes 8 off his Body, and gives him a receipt for you.'], dirty: ['Dirty', 'A better chance in a real fight. Over down 4, and Norris sees most things.'] }],
  finish: ['The finish', { stay: ['Stay down', 'As booked. Walt wins.'], kick: ['Kick out', 'It’s a real fight from there. About 4 in 10. Office down 7, Word down 4.'] }],
  cross: ['If he crosses you', { hit: ['Hit back', 'Better odds in the fight. Body down 6 each.'], fight: ['Fight for it', 'Ordinary odds, and nothing lost.'], take: ['Take it', 'Worse odds. Word up 3, and he goes to court.'] }]
};
function plan(quiet) {
  place('curtain');
  const w = S.ans.walt, d = S.ans.dora, told = [w && w !== 'no' && 'You told Walt you’d stay down.', d && d !== 'no' && 'You told Dora you’d kick out.'].filter(Boolean);
  draw(back('Everybody', 'home') + face('you1', '<h3>You against Walt</h3><p class="small">Second match. You’re booked to lose.</p>' + (told.length ? `<div class="rem">${ps(told)}</div>` : '')) +
    Object.entries(PLAN).map(([k, [t, o]]) => `<div class="pick"><p>${t}</p><div>${Object.entries(o).map(([v, [n]]) => `<button data-a="p" data-v="${k}:${v}" aria-pressed="${S.plan[k] === v}">${n}</button>`).join('')}</div><p class="hint">${o[S.plan[k]][1]}</p></div>`).join('') + btn('ok', 'That’s the plan'), {
    home: room, p: v => { const [k, o] = v.split(':'); S.plan[k] = o; plan(true); }, ok: () => { S.planned = 1; room(); } }, 'full', quiet === true);
}
function night(quiet) {
  place('motel');
  const b = (k, t, s, e, n) => row('b', t, `${s}<strong>${n}</strong>`, k, { end: e, on: S.bed === k });
  draw(back('Everybody', 'home') + '<h2>Where are you sleeping?</h2><div class="shape"><p class="small">Your body’s in good shape. A match takes 10 to 20 off it.</p><div class="meter body"><i style="width:88%"></i></div></div><div class="list">' +
    b('motel', 'The motel', S.car && S.car !== 'alone' ? 'Your share of the room' : 'A bed', S.car && S.car !== 'alone' ? '$6' : '$12', 'Body up 17. Burnout down 3') + b('bar', 'You aren’t. The bar’s open', 'Good for your head, bad for your body', '$8', 'Body up 3. Burnout down 20') + b('car', 'The car', 'It saves the money', 'Free', 'Body up 5. Burnout up 7') +
    `</div><h3>Who’s in the car?</h3><div class="car">${[['walt', 'you1', 'Walt', 'Said he’d like to'], ['dora', 'you4', 'Dora', 'Hasn’t asked'], ['alone', 'you5', 'Just you', 'Petrol’s double']].map(([k, a, n, s]) => `<button data-a="c" data-v="${k}" aria-pressed="${S.car === k}">${mug(a)}<b>${n}</b>${s}</button>`).join('')}</div>` +
    (S.bed && S.car ? btn('ok', 'That’s tonight') : ''), { home: room, b: k => { S.bed = k; night(true); }, c: k => { S.car = k; night(true); }, ok: room }, 'full', quiet === true);
}

// The match, with the crowd and both bodies on the page the whole way through.
const bars = (crowd, you, him) => `<div class="bars">${mug('you5')}<div><p class="small">The crowd <span class="stars">${'★'.repeat(Math.floor(crowd / 20))}${crowd % 20 >= 10 ? '½' : ''}</span></p><div class="meter"><i style="width:${crowd}%"></i></div></div>${mug('you1')}</div><div class="two small dim"><div>Your body<div class="meter body"><i style="width:${you}%"></i></div></div><div>Walt’s body<div class="meter body"><i style="width:${him}%"></i></div></div></div>`;
const beats = l => `<div class="beats">${ps(l)}</div>`;
function bell() { place('ring'); top();
  draw(bars(30, 88, 91) + beats(['You get a cheer from near the steps. A second one comes from somewhere you can’t see.', 'You test Walt’s shoulder on the lock-up, and feel the weight behind it.']) + btn('on', 'On'), { on: middle }, ''); }
function middle() { draw(bars(50, 80, 82) + beats(['You twist Walt’s wrist round behind his back and march him into the far corner.', 'Walt claps you round both ears. For a moment, it’s very peaceful.', 'A man explains it to his wife. She already knew.']) + btn('on', 'On'), { on: turn }, ''); }
function turn() { draw(bars(60, 74, 77) + beats(['You’re on your knees, and Walt’s standing over you.', 'You put your hands together. He looks round, to see what they think. You hit him low.']) + btn('on', 'On'), { on: count }, ''); }
const kicked = () => S.plan.finish === 'kick';
let t = [];
function count() {
  t.forEach(clearTimeout);
  draw(bars(70, 70, 74) + beats(['Walt plants you under the lamps, and drops across you as the referee hits the mat.']), {}, '');
  t = [['One.', 700], ['Two.', 1700], [kicked() ? 'No!' : 'Three!', 3300]].map(([w, ms]) => setTimeout(() => call(w), ms));
  t.push(setTimeout(() => { call(''); kicked() ? fight() : over(false); }, 4700));
}
function fight() { draw(bars(80, 58, 60) + beats(['You were meant to stay down. Your shoulder comes up anyway, and Walt looks at you as the count stops at two.', 'It’s all elbows and breathing. Somebody at the curtain says “Oh no.”', 'You roll Walt up. It’s all knees and elbows, and you’re on top.']) + btn('on', 'On'), { on: () => over(true) }, ''); }
function over(win) {
  place(win ? 'ring' : 'lights');
  draw(bars(win ? 80 : 60, win ? 58 : 70, win ? 60 : 74) + `<p class="wide">${win ? 'You win' : 'Walt wins'}</p>` + ps([win ? 'The hall’s still making a noise when you get behind the curtain. The booker isn’t.' : 'They clap you both out. He squeezes your wrist. It’s a thank you, or it’s a cramp.'], 'say') + btn('on', 'Back through the curtain'), { on: () => paper(win) }, '');
}
function paper(win) {
  const pay = win ? 38 : 24, room$ = S.bed === 'motel' ? S.car === 'alone' ? 12 : 6 : S.bed === 'bar' ? 8 : 0, gas = S.car === 'alone' ? 4 : 2;
  const refund = S.tin + S.gift;
  S.cash += pay - room$ - gas + refund;
  place('curtain'); S.end = { Over: win ? 27 : 23, Office: win ? 30 : 37, Word: win ? 30 : 35, Body: win ? 71 : 85 }; top();
  draw(head('Six shows, show 2', 'Sunday 8 January') + `<div class="paper"><h2>Vic keeps the belt</h2><p><b>${win ? 'You beat Walt Pickering after the match turned real.' : 'Walt Pickering beat you, as booked.'}</b> <span class="stars">${win ? '★★★★' : '★★★'}</span></p><p>Vic Marlowe beat Silk Delacroix. <span class="stars">★★½</span></p><p>Dora Flint beat Ox. <span class="stars">★★★</span></p><p>Dutch beat El Presidente. <span class="stars">★★</span></p></div>
    <div class="sum"><p><span>Your wage</span><b>$18</b></p><p><span>For the stars</span><b>$${pay - 18}</b></p><p><span>Bed and petrol</span><b>−$${room$ + gas}</b></p>${refund ? `<p><span>Your own money, back</span><b>$${refund}</b></p>` : ''}<p class="tot"><span>In your pocket</span><b>$${S.cash}</b></p></div>
    <div class="goal"><p class="lab">What they said</p>${ps([S.sent.walt && 'Walt said no to you.', S.sent.dora && 'Dora said no to you.', !S.sent.walt && !S.sent.dora && 'You didn’t ask anybody for anything.'])}</div>
    <div class="goal"><p class="lab">Mrs Lamb opens the tin</p><b>Dora bought the photograph</b><p>She bid $14.${S.tin ? ` You bid $${S.tin}.` : ''}</p></div>` + btn('on', 'The Board'), { on: last }, '');
}
function last() {
  place('board'); 
  draw(head('The Board', 'After show 2 of 6') + stands() + '<div class="goal next"><p class="lab">Tuesday, at The Lakes</p><h3>Dora gets the shot at Vic. You’re second in line.</h3></div>' + btn('on', 'Play the night again') + ps(['That’s the end of the mock-up.'], 'dim small'), { on: start }, 'full');
}
start();
