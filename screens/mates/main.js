import { FRIENDS_RULES, hasFriends } from '../../mates/plus.js';
import { freshRoll, localTour } from '../../mates/save.js';
import { tourLength, CLOSER_RULES, SHOW_COUNT, boutSeats, rival, winterBills } from '../../mates/table.js';
import { roadOutcome } from '../../mates/road.js';
import { roadPage } from './road.js';
import { offerChanges, projectVisit } from '../../mates/offers.js';
import { refDraft } from '../../mates/referee.js';
import { signed, sumChanges } from '../../story/mates/changes.js';
import { burnout } from '../../rules/table.js';
import { plan } from '../../story/debts.js';
import { BURNOUT_NAME, STATS } from '../../story/start.js';
import { replayPages, statsView } from '../../story/mates/replay.js';
import { placeInLine } from '../../story/mates/look.js';
import { ropeRule } from '../../story/mates/rope.js';
import { jacksRule } from '../../story/mates/ringside.js';
import { greeting, nextGreeting } from '../../story/mates/people.js';
import { billed } from '../../story/mates/three.js';
import { bookingReasons } from '../../story/mates/info.js';
import { hallPlace } from '../../story/mates/title.js';
import { BURDENS, HOW, REF, TOWNS, visitProse, vb, who } from '../../story/mates/words.js';
import { season } from '../art.js';
import { faceSetup } from './face.js';
import { screenFor } from './screen-save.js';
import { always, snd } from '../ui.js';
import { $, backButton, call, control, goButton, head, mug, p, page, portrait, text } from './ui.js';
import { fees, firstVisit } from './first.js';
import { secondVisit } from './second.js';
import { playback, ending } from './replay.js';
import { bagPage } from './bag.js';
import { studioPage } from './studio.js';
import { pickAim } from './aims.js';
import { aboutYou } from './you.js';

const game = localTour();
let root = () => {};
const ORDER = ['over', 'office', 'word', 'body', 'burn', 'cash'];
export function tourPosition() {
  const v = game.current?.view;
  if (!v) return 'Six shows, one belt';
  if (v.done) return 'The six shows are over';
  return `Show ${v.show} of ${tourLength(v)} · ${TOWNS[v.card.town].n}`;
}
const startSetup = () => setup({ step: 'number', count: 3, seed: freshRoll() });
function clear() {
  $('#top').textContent = '';
  call('');
  season(1);
  snd.hush(false);
  snd.hold(false);
}
function topBar(v, delta = {}) {
  const me = v.me, tired = burnout(me.burn).key, level = BURNOUT_NAME[tired];
  const style = { body: me.body < 35 ? 'bad' : '', burn: tired, cash: me.cash < 12 ? 'bad' : '' };
  $('#top').innerHTML = `<button class="stats" data-a="six-you" aria-label="About you"${level ? ` aria-description="Burnout ${text(level)}"` : ''}>${ORDER.map(k => `<i class="${style[k] || ''}"><span>${text(STATS[k][0])}</span><b>${k === 'cash' ? '$' : ''}${me[k]}</b>${delta[k] ? `<u class="${(delta[k] > 0) === (k !== 'burn') ? '' : 'down'}">${signed(delta[k])}</u>` : ''}</i>`).join('')}</button>`;
}
always['six-you'] = () => {
  if (!game.active || !game.current) return;
  const { screen, draft } = game.current;
  if (screen.page === 'you') return;
  game.update({ page: 'you', prev: screen }, draft);
  run();
};
export function multiplayer(back, dialog = 'lobby') {
  root = back;
  game.activate(false);
  clear();
  snd.tune('title');
  globalThis.history?.replaceState?.({ receipts: 'mates', dialog }, '');
  const v = game.current?.view;
  if (dialog === 'how') return page('how', 'How it works', [...HOW, ...(!v || v.rules >= CLOSER_RULES ? [
    'Three wrestle for the belt on shows four and six.',
    'The Lakes has lumberjacks. Kettle Point has ropes.',
    'Set your moves and hear what people have to say.',
    'After the pay, something happens on the road.'
  ] : []), ...(!v || hasFriends(v) ? [
    'A wrestler who’s with you will do you a favour, one a night. It’s free.',
    'You’ve got a reason of your own for being here. It doesn’t change who wins, only what the last page calls it.',
    'There are cards on shows two and four, and television before show five.',
    'Whoever’s got the belt keeps it in a bag. Bags get opened.'
  ] : [])].map(line => p(line)).join('') + backButton(), { back: () => multiplayer(root) }, 'board');
  if (dialog === 'replace') {
    return page('replace', 'Start another six shows?', backButton() + p('The six shows you’re playing will be ended.') + goButton('Start again', 'new'), { new: startSetup, back: () => multiplayer(root) }, 'stagedoor');
  }
  page('lobby', 'Multiplayer', backButton() + p('For now, the computer plays your mates.') +
    (v ? control('new', 'Start another six shows') : '') + control('how', 'How it works') +
    (v ? goButton(v.done ? 'Read the last page' : 'Carry on', 'continue', tourPosition()) : goButton('Start six shows', 'new')), {
    continue: () => { game.activate(true); run(); },
    new: () => {
      if (!v || v.done) return startSetup();
      return multiplayer(root, 'replace');
    },
    how: () => multiplayer(root, 'how'),
    back: root
  }, 'stagedoor');
}
export function resumeMultiplayer(back) {
  root = back;
  if (globalThis.history?.state?.setup) { setup(globalThis.history.state.setup); return true; }
  if (!game.active) { multiplayer(back, globalThis.history?.state?.dialog); return true; }
  run();
  return true;
}
function setup(d) {
  globalThis.history?.replaceState?.({ receipts: 'mates', setup: d }, '');
  clear();
  const choose = (step, changes = {}) => setup({ ...d, ...changes, step });
  const toLobby = () => multiplayer(root);
  if (d.step === 'number') {
    page('number', 'How many of you?', backButton() + [3, 2, 4].map(n => control('n', `${n} wrestlers`, n === 3 ? 'The usual table' : '', n)).join(''), { n: n => choose('side', { count: Number(n) }), back: toLobby }, 'stagedoor');
  } else if (d.step === 'side') {
    page('side', '', backButton() + '<h2>When you come through that curtain, who are you?</h2>' +
      '<div class="side"><button data-a="side" data-v="face"><b>A babyface</b><span>They cheer you. Fight fair, or you’ll lose them.</span></button>' +
      '<button data-a="side" data-v="heel"><b>A heel</b><span>They boo you. Dirty tricks go down very well.</span></button></div>', {
      side: side => choose('burden', { side }), back: () => choose('number')
    }, 'curtain');
  } else if (d.step === 'burden') {
    page('burden', '', backButton() + '<h2>Why do you need the money?</h2>' +
      Object.entries(BURDENS).map(([id, [label]]) => control('burden', label,
        id === 'business' ? 'One Office after every match.' : plan(id)[1], id, false,
        { end: '$' + winterBills(id).reduce((sum, [, bill]) => sum + bill, 0) })).join(''),
    { burden: burden => choose('face', { burden }), back: () => choose('side') }, 'motelroom');
  } else if (d.step === 'face') {
    faceSetup(d, face => choose('face', { face }), () => choose('burden'), face => choose('name', { face }));
  } else {
    const amount = winterBills(d.burden).reduce((n, [, bill]) => n + bill, 0);
    page('name', 'What’s it going to say on the poster?',
      backButton() + '<label>Your ring name <input id="six-name" maxlength="18" type="text" autocomplete="off" placeholder="You"></label>' +
      goButton('Start six shows', 'start', `Winter bills · $${amount}`), {
      start: () => {
        const nickname = $('#six-name').value.trim() || 'You';
        const players = [{ name: nickname, face: d.face, side: d.side, burden: d.burden }];
        while (players.length < d.count) players.push({ bot: true });
        game.start({ seed: d.seed, players, rules: FRIENDS_RULES, length: SHOW_COUNT });
        globalThis.history?.replaceState?.({ receipts: 'mates' }, '');
        run();
      },
      back: () => choose('face')
    }, 'hall-gym');
    const input = $('#six-name');
    input.value = d.nickname || '';
    input.addEventListener('input', () => {
      globalThis.history?.replaceState?.({ receipts: 'mates', setup: { ...d, nickname: input.value } }, '');
    });
  }
}
function run(quiet = false) {
  clear();
  const { view: visible, draft, screen: savedScreen } = game.current;
  const v = visible.aimOptions?.[draft.aim] ? { ...visible, aim: visible.aimOptions[draft.aim] } : visible;
  const screen = screenFor(savedScreen);
  const stats = { ...statsView(v, screen) };
  const roadEffects = (screen.page === 'road' && draft.road === undefined) ? [] : roadOutcome(v.road, draft.road, v.prevRoll, v.seat).changes;
  if (v.visit === 1 && !['replay', 'board', 'ending'].includes(screen.page)) {
    const projected = projectVisit(stats.me, v.offer, draft.offer, roadEffects);
    stats.me = { ...refDraft({ ...v, me: projected }, draft), cash: projected.cash - fees(v, draft) };
  }
  if (screen.page === 'board' && v.road && draft.road !== undefined) stats.me = projectVisit(stats.me, null, null, roadEffects);
  let bump;
  if (v.rules >= CLOSER_RULES) {
    if (screen.page === 'changed') {
      const pending = v.changes.filter(({ reason, stat }) => reason !== 'road' && reason !== 'offer' && (reason !== 'ref' || stat === 'cash'));
      bump = game.showBumps(`changed-${v.show}`, sumChanges(pending));
    } else if (screen.page === 'replay' && replayPages(v)[screen.step]?.kind === 'pay') {
      bump = game.showBumps(`pay-${v.last.show}`, sumChanges(v.last.changes));
    } else if (screen.page === 'road' && draft.road !== undefined) {
      const effects = Object.fromEntries(roadEffects.map(([stat]) => [stat, stats.me[stat] - v.me[stat]]));
      bump = game.showBumps(`road-${v.show}`, effects);
    } else if (screen.page === 'offer' && draft.offer) {
      const before = projectVisit(v.me, null, null, roadEffects);
      const me = projectVisit(before, v.offer, draft.offer);
      const effects = Object.fromEntries(offerChanges(v.offer, draft.offer).map(([stat]) => [stat, me[stat] - before[stat]]));
      bump = game.showBumps(`offer-${v.show}`, effects);
    } else if (screen.page === 'ref' && draft.things.some(a => a.do === 'ref')) {
      const me = refDraft(v, draft);
      const effects = Object.fromEntries(ORDER.map(k => [k, me[k] - v.me[k]]));
      bump = game.showBumps(`ref-${v.show}`, effects);
    }
  }
  topBar(stats, bump);
  const move = (page, extra = {}, sheet = draft, softly = false) => { game.update({ ...extra, page }, sheet); run(softly); };
  const write = (sheet, page = screen.page, extra = {}) => move(page, extra, sheet);
  const seal = sheet => { game.seal(sheet); run(); };
  const leave = () => multiplayer(root);
  snd.tune(screen.page === 'replay' ? 'ring' : v.done ? 'title' : 'locker');
  const common = { v, draft, screen, move, write, seal, leave, answer: action => game.answer(action),
    hello: id => greeting(game.hello(id, heard => nextGreeting(v, id, heard))) };
  if (screen.page === 'you') {
    aboutYou({ v: stats, draft, back: () => { game.update(savedScreen.prev || { page: v.visit === 1 ? 'first' : 'changed' }, draft); run(); } });
  } else if (screen.page === 'company') {
    page('company', 'Who’s here', v.humans.map(id => portrait(v, id, v.roster[id].bot ? 'Played by the computer' : 'Your seat')).join('') +
      goButton('Tonight’s card'), { next: () => move('card') }, hallPlace(v));
  } else if (screen.page === 'card') {
    const town = TOWNS[v.card.town];
    const my = v.myBout;
    const title = v.card.bouts.find(b => b.title);
    const bout = my || title;
    const opponent = rival(my, v.seat);
    const pair = bout?.c ? boutSeats(bout) : my ? [v.seat, opponent] : boutSeats(bout);
    const booked = title && who(v, title.win, true);
    const titleLine = title ? `${billed(v, title)} for the belt. ${booked} ${vb(booked, 'is', 'are')} booked to win${title.c ? ` over ${who(v, title.lose)}` : ''}.` : 'No title match tonight.';
    const stamp = my ? (my.win === v.seat ? 'You’re booked to win' : 'You’re booked to lose') : 'You’re off the card';
    const poster = `<div class="poster"><p class="bill">National Wrestling League presents</p>${bout?.c ? `<div class="three-bout">${pair.map(id => `<div>${mug(v, id)}<b>${text(who(v, id, true))}</b></div>`).join('')}</div>` : pair.length ?
      `<div class="bout">${mug(v, pair[0])}<div><b>${text(who(v, pair[0], true))}</b><span>against</span><b>${text(who(v, pair[1], true))}</b></div>${mug(v, pair[1])}</div>` : ''}
      <p class="stamp${my?.win === v.seat ? ' win' : ''}">${stamp}</p>${title?.c && my && !my.c ? `<div class="three-bout">${boutSeats(title).map(id => mug(v, id)).join('')}</div>` : ''}${p(titleLine, 'under')}${bout?.kind === 'rope' || title?.kind === 'rope' ? p(ropeRule, 'under') : title?.kind === 'jacks' ? p(jacksRule, 'under') : ''}</div>`;
    const notes = [placeInLine(v.me.place) + '.',
      v.court && `${who(v, v.court.who, true)} ${v.court.who === v.seat ? 'are' : 'is'} up in court.`, bookingReasons(v).join(' ')];
    page('card', '', backButton('Multiplayer', 'leave') + head(`Six shows, show ${v.show}`, v.card.date) + `<h2>${text(town.n)}</h2>` +
      p(`${town.hall}. ${REF[v.card.ref]} is the referee.`, 'dim') + poster + `<div class="tags">${notes.filter(Boolean).map(line => `<p><span>${text(line)}</span></p>`).join('')}</div>` +
      p(visitProse(v), 'say') + goButton('Go in'),
    { next: () => move(v.aimOptions?.length && draft.aim === undefined ? 'aim' : v.bagClue && !draft.bagAnswer ? 'bag-missing' : 'first'), leave }, hallPlace(v));
  } else if (screen.page === 'aim') pickAim(v, draft, write, move, hallPlace(v));
  else if (['bag-hold', 'bag-missing', 'bag-take'].includes(screen.page)) bagPage(v, draft, screen, write, move);
  else if (screen.page === 'studio' || screen.page === 'studio-target') studioPage(v, draft, screen, move, write);
  else if (screen.page === 'road') roadPage(v, draft, move);
  else if (screen.page === 'replay' || screen.page === 'board') playback(common);
  else if (screen.page === 'ending') ending({ ...common, start: startSetup });
  else if (v.visit === 1) firstVisit({ ...common, v: { ...v, me: projectVisit(v.me, v.offer, draft.offer, roadEffects) }, quiet });
  else secondVisit({ ...common, quiet });
}
